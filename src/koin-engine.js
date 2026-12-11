const MAX_MINOR = 100000000000000;
const SYMBOLS = new Set(['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD']);
const MODES = new Set(['PROBABILITY','BATCH_QUOTA']);
const isoNow = () => new Date().toISOString();
const uid = () => crypto.randomUUID();
const json = (data, status=200) => new Response(JSON.stringify(data), {status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
const fail = (message,status=400,code='BAD_REQUEST') => json({ok:false,error:{code,message}},status);
const minorText = n => (Number(n||0)/100).toFixed(2);
const cleanReason = value => String(value||'').trim().slice(0,500);
const validDate = value => Number.isFinite(Date.parse(value||''));
export function parseKoinMinor(value) {
  const raw=String(value??'').trim().replace(',','.');
  if(!/^(?:0|[1-9]\d{0,11})(?:\.\d{1,8})?$/.test(raw)) throw Object.assign(new Error('Nominal Koin tidak valid.'),{status:400});
  const [whole,frac='']=raw.split('.');
  const firstTwo=(frac+'00').slice(0,2);
  let minor=Number(whole)*100+Number(firstTwo);
  if(frac.length>2 && /[1-9]/.test(frac.slice(2))) minor+=1;
  if(!Number.isSafeInteger(minor)||minor<=0||minor>MAX_MINOR) throw Object.assign(new Error('Nominal Koin berada di luar batas.'),{status:400});
  return minor;
}
export function calculateWinMinor(stakeMinor,factorBasisPoints) {
  if(!Number.isSafeInteger(stakeMinor)||stakeMinor<=0||!Number.isInteger(factorBasisPoints)||factorBasisPoints<8900||factorBasisPoints>9500||factorBasisPoints%100!==0) throw new Error('Parameter hadiah tidak valid.');
  return Math.ceil(stakeMinor*factorBasisPoints/10000);
}
export function calculateWinQuota(batchSize,targetBasisPoints) {
  if(!Number.isInteger(batchSize)||batchSize<1||batchSize>10000||!Number.isInteger(targetBasisPoints)||targetBasisPoints<0||targetBasisPoints>10000) throw new Error('Parameter batch tidak valid.');
  return Math.floor((batchSize*targetBasisPoints+5000)/10000);
}
export function secureRandomInt(maxExclusive) {
  if(!Number.isSafeInteger(maxExclusive)||maxExclusive<1||maxExclusive>0x100000000) throw new Error('Batas acak tidak valid.');
  const range=0x100000000, limit=Math.floor(range/maxExclusive)*maxExclusive;
  const data=new Uint32Array(1);
  let n;
  do { crypto.getRandomValues(data); n=data[0]; } while(n>=limit);
  return n%maxExclusive;
}
async function sha256(value) {
  const bytes=new TextEncoder().encode(value);
  const hash=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
}
async function ensureAccount(env,userId) {
  await env.DB.prepare('INSERT OR IGNORE INTO coin_accounts(user_id,available_minor,reserved_minor) VALUES(?,0,0)').bind(userId).run();
  return await env.DB.prepare('SELECT user_id,available_minor,reserved_minor,updated_at FROM coin_accounts WHERE user_id=?').bind(userId).first();
}
async function latestPolicy(env,scope,targetUserId,now) {
  if(scope==='GLOBAL') return await env.DB.prepare("SELECT * FROM winrate_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL AND effective_at<=? ORDER BY effective_at DESC,version DESC LIMIT 1").bind(now).first();
  return await env.DB.prepare("SELECT * FROM winrate_policy_versions WHERE scope='PER_USER' AND target_user_id=? AND effective_at<=? ORDER BY version DESC LIMIT 1").bind(targetUserId,now).first();
}
async function resolvePolicy(env,userId,now=isoNow()) {
  const global=await latestPolicy(env,'GLOBAL',null,now);
  if(!global||global.status!=='ACTIVE') throw Object.assign(new Error('Kebijakan Winrate Global belum dikonfigurasi atau tidak aktif.'),{status:503,code:'WINRATE_GLOBAL_UNAVAILABLE'});
  if(Number(global.paused)===1) throw Object.assign(new Error('Pembukaan ronde dijeda oleh Admin.'),{status:503,code:'WINRATE_GLOBAL_PAUSED'});
  const override=await latestPolicy(env,'PER_USER',userId,now);
  const overrideValid=Boolean(override&&override.status==='ACTIVE'&&(!override.expires_at||Date.parse(override.expires_at)>Date.parse(now)));
  return {
    scope:overrideValid?'PER_USER':'GLOBAL',
    targetBasisPoints:overrideValid?Number(override.target_basis_points):Number(global.target_basis_points),
    policyVersion:overrideValid?Number(override.version):Number(global.version),
    globalPolicyVersion:Number(global.version),
    perUserPolicyVersion:overrideValid?Number(override.version):null,
    globalPolicyId:global.id,
    userPolicyId:overrideValid?override.id:null,
    distributionMode:global.distribution_mode,
    batchSize:Number(global.batch_size||0),
    effectiveAt:overrideValid?override.effective_at:global.effective_at,
    targetUserId:overrideValid?userId:null
  };
}
async function createBatch(env,policy,userId) {
  const scopeKey=policy.scope==='GLOBAL'?'GLOBAL':'PER_USER:'+userId;
  const versionKey=String(policy.globalPolicyVersion)+':'+String(policy.perUserPolicyVersion||0);
  let batch=await env.DB.prepare("SELECT * FROM koin_batches WHERE scope_key=? AND policy_version_key=? AND status='OPEN' ORDER BY batch_number DESC LIMIT 1").bind(scopeKey,versionKey).first();
  if(batch) return batch;
  const last=await env.DB.prepare('SELECT COALESCE(MAX(batch_number),0) AS n FROM koin_batches WHERE scope_key=? AND policy_version_key=?').bind(scopeKey,versionKey).first();
  const number=Number(last?.n||0)+1, wins=calculateWinQuota(policy.batchSize,policy.targetBasisPoints);
  const id=uid();
  await env.DB.prepare("INSERT OR IGNORE INTO koin_batches(id,scope_key,policy_version_key,batch_number,batch_size,wins_quota,losses_quota) VALUES(?,?,?,?,?,?,?)")
    .bind(id,scopeKey,versionKey,number,policy.batchSize,wins,policy.batchSize-wins).run();
  batch=await env.DB.prepare("SELECT * FROM koin_batches WHERE scope_key=? AND policy_version_key=? AND status='OPEN' ORDER BY batch_number DESC LIMIT 1").bind(scopeKey,versionKey).first();
  if(!batch) throw Object.assign(new Error('Batch kuota tidak dapat disiapkan.'),{status:503,code:'BATCH_UNAVAILABLE'});
  return batch;
}
function chooseBatchOutcome(batch) {
  const wins=Math.max(0,Number(batch.wins_quota)-Number(batch.wins_used));
  const losses=Math.max(0,Number(batch.losses_quota)-Number(batch.losses_used));
  const remaining=wins+losses;
  if(remaining<1) throw Object.assign(new Error('Batch sudah penuh.'),{status:409,code:'BATCH_FULL'});
  return secureRandomInt(remaining)<wins?'MENANG':'KALAH';
}
function policyGuardSql(policy,now) {
  const base="EXISTS(SELECT 1 FROM winrate_policy_versions g WHERE g.id=? AND g.scope='GLOBAL' AND g.status='ACTIVE' AND g.paused=0 AND g.effective_at<=? AND g.id=(SELECT g2.id FROM winrate_policy_versions g2 WHERE g2.scope='GLOBAL' AND g2.effective_at<=? ORDER BY g2.effective_at DESC,g2.version DESC LIMIT 1))";
  if(policy.scope==='GLOBAL') return {sql:base,bind:[policy.globalPolicyId,now,now]};
  return {sql:base+" AND EXISTS(SELECT 1 FROM winrate_policy_versions p WHERE p.id=? AND p.scope='PER_USER' AND p.target_user_id=? AND p.status='ACTIVE' AND p.effective_at<=? AND (p.expires_at IS NULL OR p.expires_at>?) AND p.id=(SELECT p2.id FROM winrate_policy_versions p2 WHERE p2.scope='PER_USER' AND p2.target_user_id=? AND p2.effective_at<=? ORDER BY p2.effective_at DESC,p2.version DESC LIMIT 1))",
    bind:[policy.globalPolicyId,now,now,policy.userPolicyId,policy.targetUserId,now,now,policy.targetUserId,now]};
}
function safeRound(row) {
  const settled=row.status==='SETTLED';
  return {id:row.id,symbol:row.symbol,direction:row.direction,stake:minorText(row.stake_minor),durationSeconds:row.duration_seconds,status:row.status,
    startedAt:row.started_at,settleAt:row.settle_at,policy:{scope:row.policy_scope,targetWinrate:Number(row.effective_basis_points)/100,version:row.policy_version,globalVersion:row.global_policy_version,perUserVersion:row.per_user_policy_version,effectiveAt:row.policy_effective_at,mode:row.distribution_mode},
    outcome:settled?row.outcome:null,payoutFactor:settled&&row.payout_factor_basis_points?Number(row.payout_factor_basis_points)/10000:null,
    winAmount:settled?minorText(row.win_minor):null,totalPayout:settled?minorText(row.total_payout_minor):null,settledAt:row.settled_at};
}
async function settleRound(env,row) {
  const now=isoNow();
  const win=row.outcome==='MENANG',stake=Number(row.stake_minor),availableDelta=win?stake+Number(row.win_minor):0;
  const event=win?'ROUND_WIN_SETTLEMENT':'ROUND_LOSS_SETTLEMENT';
  const batch=await env.DB.batch([
    env.DB.prepare("UPDATE coin_accounts SET available_minor=available_minor+?,reserved_minor=reserved_minor-?,updated_at=? WHERE user_id=? AND reserved_minor>=? AND EXISTS(SELECT 1 FROM koin_rounds WHERE id=? AND status IN ('ACTIVE','RECONCILIATION_REQUIRED') AND settle_at<=? AND outcome IN ('MENANG','KALAH'))").bind(availableDelta,stake,now,row.user_id,stake,row.id,now),
    env.DB.prepare("UPDATE koin_rounds SET status='SETTLED',settled_at=?,last_settlement_error=NULL WHERE id=? AND status IN ('ACTIVE','RECONCILIATION_REQUIRED') AND settle_at<=? AND outcome IN ('MENANG','KALAH') AND changes()=1").bind(now,row.id,now),
    env.DB.prepare("INSERT INTO coin_ledger(id,user_id,event_type,available_delta_minor,reserved_delta_minor,reference_type,reference_id,idempotency_key,actor_user_id,note) SELECT ?,?,?,?,?,'KOIN_ROUND',?,?,NULL,? WHERE changes()=1")
      .bind(uid(),row.user_id,event,availableDelta,-stake,row.id,'round-settlement:'+row.id,win?'Ronde MENANG diselesaikan':'Ronde KALAH diselesaikan'),
    env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,NULL,'KOIN_ROUND_SETTLED','KOIN_ROUND',?,? WHERE EXISTS(SELECT 1 FROM coin_ledger WHERE user_id=? AND idempotency_key=?)")
      .bind(uid(),row.id,JSON.stringify({outcome:row.outcome,stakeMinor:stake,winMinor:Number(row.win_minor),policyScope:row.policy_scope,policyVersion:row.policy_version}),row.user_id,'round-settlement:'+row.id)
  ]);
  if(!(batch[0]?.meta?.changes>0)||!(batch[1]?.meta?.changes>0)||!(batch[2]?.meta?.changes>0)) return false;
  return true;
}
export async function settleDueKoinRounds(env,limit=100,userId=null) {
  const now=isoNow();
  const due=userId
    ? await env.DB.prepare("SELECT * FROM koin_rounds WHERE user_id=? AND status IN ('ACTIVE','RECONCILIATION_REQUIRED') AND settle_at<=? ORDER BY settle_at LIMIT ?").bind(userId,now,limit).all()
    : await env.DB.prepare("SELECT * FROM koin_rounds WHERE status IN ('ACTIVE','RECONCILIATION_REQUIRED') AND settle_at<=? ORDER BY settle_at LIMIT ?").bind(now,limit).all();
  const results=[];
  for(const row of due.results||[]) {
    try {
      if(await settleRound(env,row)) results.push({id:row.id,status:'SETTLED'});
      else {
        const fresh=await env.DB.prepare('SELECT status FROM koin_rounds WHERE id=?').bind(row.id).first();
        if(fresh&&fresh.status!=='SETTLED') {
          await env.DB.prepare("UPDATE koin_rounds SET status='RECONCILIATION_REQUIRED',settlement_attempts=settlement_attempts+1,last_settlement_error='Reservation atau akun Koin tidak cocok saat settlement' WHERE id=? AND status IN ('ACTIVE','RECONCILIATION_REQUIRED')").bind(row.id).run();
          results.push({id:row.id,status:'RECONCILIATION_REQUIRED'});
        }
      }
    }
    catch(error) {
      await env.DB.prepare("UPDATE koin_rounds SET status='RECONCILIATION_REQUIRED',settlement_attempts=settlement_attempts+1,last_settlement_error=? WHERE id=? AND status IN ('ACTIVE','RECONCILIATION_REQUIRED')")
        .bind(String(error?.message||'Settlement error').slice(0,300),row.id).run().catch(()=>{});
      results.push({id:row.id,status:'RECONCILIATION_REQUIRED'});
    }
  }
  return results;
}
async function createRound(request,env,user,body) {
  const idempotencyKey=String(request.headers.get('Idempotency-Key')||'').trim();
  if(!/^[A-Za-z0-9._:-]{8,128}$/.test(idempotencyKey)) return fail('Header Idempotency-Key wajib 8–128 karakter.',400,'IDEMPOTENCY_KEY_REQUIRED');
  const amount=parseKoinMinor(body.amount);
  const symbol=String(body.symbol||'').trim().toUpperCase();
  const direction=String(body.direction||'').trim().toUpperCase();
  const duration=Number(body.durationSeconds);
  if(!SYMBOLS.has(symbol)) return fail('Grafik referensi tidak tersedia.',400,'INVALID_SYMBOL');
  if(!['NAIK','TURUN'].includes(direction)) return fail('Arah ronde tidak valid.',400,'INVALID_DIRECTION');
  if(!Number.isSafeInteger(duration)||duration<1||duration>86400) return fail('Durasi ronde tidak valid.',400,'INVALID_DURATION');
  const canonical={amountMinor:amount,symbol,direction,durationSeconds:duration};
  const requestHash=await sha256(JSON.stringify(canonical));
  const previous=await env.DB.prepare('SELECT request_hash,status,response_json FROM coin_idempotency WHERE user_id=? AND operation=? AND idempotency_key=?')
    .bind(user.id,'create-round',idempotencyKey).first();
  if(previous) {
    if(previous.request_hash!==requestHash) return fail('Idempotency-Key telah dipakai untuk permintaan berbeda.',409,'IDEMPOTENCY_KEY_REUSED');
    if(previous.status==='COMPLETED'&&previous.response_json) return json({...JSON.parse(previous.response_json),replayed:true});
    return fail('Permintaan ronde dengan kunci ini masih diproses.',409,'IDEMPOTENCY_IN_PROGRESS');
  }
  const ticket=await env.DB.prepare("INSERT OR IGNORE INTO coin_idempotency(user_id,operation,idempotency_key,request_hash,status) VALUES(?,'create-round',?,?,'PROCESSING')")
    .bind(user.id,idempotencyKey,requestHash).run();
  if(!(ticket.meta?.changes>0)) {
    const raced=await env.DB.prepare("SELECT request_hash,status,response_json FROM coin_idempotency WHERE user_id=? AND operation='create-round' AND idempotency_key=?").bind(user.id,idempotencyKey).first();
    if(raced?.request_hash!==requestHash) return fail('Idempotency-Key telah dipakai untuk permintaan berbeda.',409,'IDEMPOTENCY_KEY_REUSED');
    if(raced?.status==='COMPLETED'&&raced.response_json) return json({...JSON.parse(raced.response_json),replayed:true});
    return fail('Permintaan ronde dengan kunci ini masih diproses.',409,'IDEMPOTENCY_IN_PROGRESS');
  }
  try {
    const now=isoNow(),settleAt=new Date(Date.parse(now)+duration*1000).toISOString();
    const policy=await resolvePolicy(env,user.id,now);
    const batch=policy.distributionMode==='BATCH_QUOTA'?await createBatch(env,policy,user.id):null;
    const outcome=batch?chooseBatchOutcome(batch):(secureRandomInt(10000)<policy.targetBasisPoints?'MENANG':'KALAH');
    const factor=outcome==='MENANG'?8900+secureRandomInt(7)*100:null;
    const winMinor=factor?calculateWinMinor(amount,factor):0;
    const totalPayout=outcome==='MENANG'?amount+winMinor:0;
    const id=uid(),guard=policyGuardSql(policy,now);
    const batchGuard=batch?" AND EXISTS(SELECT 1 FROM koin_batches WHERE id=? AND status='OPEN' AND ((?='MENANG' AND wins_used<wins_quota) OR (?='KALAH' AND losses_used<losses_quota)))":"";
    const statements=[
      env.DB.prepare('UPDATE coin_accounts SET available_minor=available_minor-?,reserved_minor=reserved_minor+?,updated_at=? WHERE user_id=? AND available_minor>=? AND '+guard.sql+batchGuard)
        .bind(amount,amount,now,user.id,amount,...guard.bind,...(batch?[batch.id,outcome,outcome]:[]))
    ];
    if(batch) statements.push(env.DB.prepare("UPDATE koin_batches SET wins_used=wins_used+CASE WHEN ?='MENANG' THEN 1 ELSE 0 END,losses_used=losses_used+CASE WHEN ?='KALAH' THEN 1 ELSE 0 END,status=CASE WHEN wins_used+losses_used+1>=batch_size THEN 'FULL' ELSE 'OPEN' END WHERE id=? AND status='OPEN' AND changes()=1 AND ((?='MENANG' AND wins_used<wins_quota) OR (?='KALAH' AND losses_used<losses_quota))")
      .bind(outcome,outcome,batch.id,outcome,outcome));
    const gate=batch?'changes()=1':'changes()=1';
    statements.push(env.DB.prepare("INSERT INTO koin_rounds(id,user_id,symbol,direction,stake_minor,duration_seconds,status,started_at,settle_at,policy_scope,effective_basis_points,policy_version,policy_effective_at,global_policy_version,per_user_policy_version,distribution_mode,batch_id,outcome,payout_factor_basis_points,win_minor,total_payout_minor,idempotency_key,request_hash) SELECT ?,?,?,?,?,?,'ACTIVE',?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,? WHERE "+gate)
      .bind(id,user.id,symbol,direction,amount,duration,now,settleAt,policy.scope,policy.targetBasisPoints,policy.policyVersion,policy.effectiveAt,policy.globalPolicyVersion,policy.perUserPolicyVersion,policy.distributionMode,batch?.id||null,outcome,factor,winMinor,totalPayout,idempotencyKey,requestHash));
    statements.push(env.DB.prepare("INSERT INTO coin_ledger(id,user_id,event_type,available_delta_minor,reserved_delta_minor,reference_type,reference_id,idempotency_key,actor_user_id,note) SELECT ?,?,'ROUND_RESERVE',?,?,'KOIN_ROUND',?,?,?,'Modal ronde direservasi' WHERE EXISTS(SELECT 1 FROM koin_rounds WHERE id=?)")
      .bind(uid(),user.id,-amount,amount,id,'round-reserve:'+id,user.id,id));
    const payload={ok:true,round:{id,symbol,direction,stake:minorText(amount),durationSeconds:duration,status:'ACTIVE',startedAt:now,settleAt,policy:{scope:policy.scope,targetWinrate:policy.targetBasisPoints/100,version:policy.policyVersion,globalVersion:policy.globalPolicyVersion,perUserVersion:policy.perUserPolicyVersion,effectiveAt:policy.effectiveAt,mode:policy.distributionMode}}};
    statements.push(env.DB.prepare("UPDATE coin_idempotency SET status='COMPLETED',response_json=?,completed_at=? WHERE user_id=? AND operation='create-round' AND idempotency_key=? AND status='PROCESSING' AND EXISTS(SELECT 1 FROM koin_rounds WHERE id=?)")
      .bind(JSON.stringify(payload),now,user.id,idempotencyKey,id));
    const results=await env.DB.batch(statements);
    const roundInsert=results[batch?2:1];
    if(!(results[0]?.meta?.changes>0)||!(roundInsert?.meta?.changes>0)||!(results[results.length-1]?.meta?.changes>0)) {
      await env.DB.prepare("DELETE FROM coin_idempotency WHERE user_id=? AND operation='create-round' AND idempotency_key=? AND status='PROCESSING'").bind(user.id,idempotencyKey).run();
      return fail('Saldo Koin tidak cukup atau policy berubah saat ronde diproses. Muat ulang lalu coba kembali.',409,'ROUND_CREATE_CONFLICT');
    }
    const stored=await env.DB.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=?').bind(id,user.id).first();
    return json({ok:true,round:safeRound(stored)},201);
  } catch(error) {
    await env.DB.prepare("DELETE FROM coin_idempotency WHERE user_id=? AND operation='create-round' AND idempotency_key=? AND status='PROCESSING'").bind(user.id,idempotencyKey).run().catch(()=>{});
    return fail(error?.message||'Ronde gagal dibuat.',Number(error?.status)||500,error?.code||'ROUND_CREATE_FAILED');
  }
}
async function adminPolicyUpdate(env,actor,scope,targetUserId,body,request) {
  const reason=cleanReason(body.reason);
  if(reason.length<5) return fail('Alasan perubahan minimal 5 karakter.',400,'POLICY_REASON_REQUIRED');
  const targetPct=Number(body.targetWinrate);
  if(!Number.isFinite(targetPct)||targetPct<0||targetPct>100||Math.abs(Math.round(targetPct*100)-targetPct*100)>1e-8) return fail('Target Winrate harus 0–100 dengan presisi maksimal dua desimal.',400,'INVALID_WINRATE');
  const targetBps=Math.round(targetPct*100);
  const now=isoNow(),effectiveAt=body.effectiveAt?String(body.effectiveAt):now;
  if(!validDate(effectiveAt)) return fail('Waktu efektif tidak valid.',400,'INVALID_EFFECTIVE_AT');
  const requestKey=String(request.headers.get('Idempotency-Key')||'').trim();
  if(!/^[A-Za-z0-9._:-]{8,128}$/.test(requestKey)) return fail('Idempotency-Key wajib 8–128 karakter untuk perubahan policy.',400,'IDEMPOTENCY_KEY_REQUIRED');
  let mode=null,batchSize=0,paused=0,active='ACTIVE',expiresAt=null,global=null;
  if(scope==='GLOBAL') {
    mode=String(body.distributionMode||'').toUpperCase();
    if(!MODES.has(mode)) return fail('Mode distribusi tidak valid.',400,'INVALID_DISTRIBUTION_MODE');
    batchSize=mode==='BATCH_QUOTA'?Number(body.batchSize):0;
    if(mode==='BATCH_QUOTA'&&(!Number.isInteger(batchSize)||batchSize<1||batchSize>10000)) return fail('Ukuran batch harus 1–10000.',400,'INVALID_BATCH_SIZE');
    paused=body.paused===true?1:0;
    active=body.active===false?'INACTIVE':'ACTIVE';
  } else {
    global=await latestPolicy(env,'GLOBAL',null,now);
    if(!global||global.status!=='ACTIVE') return fail('Policy Global harus dikonfigurasi sebelum override Per User.',409,'GLOBAL_POLICY_REQUIRED');
    mode=global.distribution_mode;
    batchSize=Number(global.batch_size||0);
    active=body.active===false?'INACTIVE':'ACTIVE';
    expiresAt=body.expiresAt?String(body.expiresAt):null;
    if(expiresAt&&(!validDate(expiresAt)||Date.parse(expiresAt)<=Date.parse(effectiveAt))) return fail('Waktu kedaluwarsa override harus setelah waktu efektif.',400,'INVALID_EXPIRY');
    const target=await env.DB.prepare("SELECT id,role,status FROM users WHERE id=? LIMIT 1").bind(targetUserId).first();
    if(!target||target.role!=='user'||target.status!=='ACTIVE') return fail('Akun pemain target tidak ditemukan atau tidak aktif.',404,'TARGET_USER_NOT_AVAILABLE');
  }
  const requestHash=await sha256(JSON.stringify({scope,targetUserId:targetUserId||null,targetBps,mode,batchSize,effectiveAt,expiresAt,active,paused,reason}));
  const existing=await env.DB.prepare('SELECT * FROM winrate_policy_versions WHERE request_key=? LIMIT 1').bind(requestKey).first();
  if(existing) {
    if(existing.request_hash!==requestHash) return fail('Idempotency-Key telah dipakai untuk perubahan policy berbeda.',409,'IDEMPOTENCY_KEY_REUSED');
    return json({ok:true,policy:{...existing,targetWinrate:Number(existing.target_basis_points)/100},replayed:true});
  }
  const previous=scope==='GLOBAL'
    ? await latestPolicy(env,'GLOBAL',null,now)
    : await latestPolicy(env,'PER_USER',targetUserId,now);
  const maxVersion=scope==='GLOBAL'
    ? await env.DB.prepare("SELECT COALESCE(MAX(version),0) AS n FROM winrate_policy_versions WHERE scope='GLOBAL'").first()
    : await env.DB.prepare("SELECT COALESCE(MAX(version),0) AS n FROM winrate_policy_versions WHERE scope='PER_USER' AND target_user_id=?").bind(targetUserId).first();
  const version=Number(maxVersion?.n||0)+1,id=uid();
  const record={scope,targetUserId:targetUserId||null,targetWinrate:targetPct,distributionMode:mode,batchSize,effectiveAt,expiresAt,status:active,active:active==='ACTIVE',paused:Boolean(paused),version,reason};
  const statements=scope==='GLOBAL'
    ? [
      env.DB.prepare("INSERT OR IGNORE INTO winrate_policy_versions(id,scope,target_user_id,version,target_basis_points,distribution_mode,batch_size,effective_at,status,paused,actor_user_id,reason,request_key,request_hash) VALUES(?,'GLOBAL',NULL,?,?,?,?,?,?,?,?,?,?,?)")
        .bind(id,version,targetBps,mode,batchSize,effectiveAt,active,paused,actor.id,reason,requestKey,requestHash),
      env.DB.prepare("INSERT INTO winrate_policy_audit(id,policy_id,actor_user_id,scope,target_user_id,version,before_json,after_json,reason) SELECT ?,?,?,'GLOBAL',NULL,?,?,?,? WHERE changes()=1")
        .bind(uid(),id,actor.id,version,JSON.stringify(previous||{}),JSON.stringify(record),reason),
      env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'WINRATE_GLOBAL_UPDATED','WINRATE_POLICY',?,? WHERE changes()=1")
        .bind(uid(),actor.id,id,JSON.stringify(record))
    ]
    : [
      env.DB.prepare("INSERT OR IGNORE INTO winrate_policy_versions(id,scope,target_user_id,version,target_basis_points,distribution_mode,batch_size,effective_at,expires_at,status,paused,actor_user_id,reason,request_key,request_hash) VALUES(?,'PER_USER',?,?,?,?,?,?,?, ?,0,?,?,?,?)")
        .bind(id,targetUserId,version,targetBps,mode,batchSize,effectiveAt,expiresAt,active,actor.id,reason,requestKey,requestHash),
      env.DB.prepare("INSERT INTO winrate_policy_audit(id,policy_id,actor_user_id,scope,target_user_id,version,before_json,after_json,reason) SELECT ?,?,?,'PER_USER',?,?,?,?,? WHERE changes()=1")
        .bind(uid(),id,actor.id,targetUserId,version,JSON.stringify(previous||{}),JSON.stringify(record),reason),
      env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'WINRATE_PER_USER_UPDATED','WINRATE_POLICY',?,? WHERE changes()=1")
        .bind(uid(),actor.id,id,JSON.stringify(record))
    ];
  const results=await env.DB.batch(statements);
  if(!(results[0]?.meta?.changes>0)) {
    const raced=await env.DB.prepare('SELECT * FROM winrate_policy_versions WHERE request_key=? LIMIT 1').bind(requestKey).first();
    if(raced&&raced.request_hash===requestHash) return json({ok:true,policy:{...raced,targetWinrate:Number(raced.target_basis_points)/100},replayed:true});
    if(raced) return fail('Idempotency-Key telah dipakai untuk perubahan policy berbeda.',409,'IDEMPOTENCY_KEY_REUSED');
    return fail('Policy berubah bersamaan dengan permintaan lain. Muat ulang dan kirim perubahan baru.',409,'POLICY_VERSION_CONFLICT');
  }
  return json({ok:true,policy:record},201);
}
async function provisionCoins(env,actor,body,request) {
  const targetUserId=String(body.userId||'').trim(),reason=cleanReason(body.reason),amount=parseKoinMinor(body.amount);
  const key=String(request.headers.get('Idempotency-Key')||'').trim();
  if(!targetUserId||reason.length<5||!/^[A-Za-z0-9._:-]{8,128}$/.test(key)) return fail('User, alasan, dan Idempotency-Key wajib diisi.',400,'PROVISION_FIELDS_REQUIRED');
  const target=await env.DB.prepare("SELECT id,role,status FROM users WHERE id=? LIMIT 1").bind(targetUserId).first();
  if(!target||target.role!=='user'||target.status!=='ACTIVE') return fail('Akun pemain target tidak ditemukan atau tidak aktif.',404,'TARGET_USER_NOT_AVAILABLE');
  const hash=await sha256(JSON.stringify({targetUserId,amount,reason}));
  const existing=await env.DB.prepare("SELECT request_hash,status,response_json FROM coin_idempotency WHERE user_id=? AND operation='provision' AND idempotency_key=?").bind(actor.id,key).first();
  if(existing) {
    if(existing.request_hash!==hash) return fail('Idempotency-Key telah dipakai untuk data berbeda.',409,'IDEMPOTENCY_KEY_REUSED');
    if(existing.status==='COMPLETED'&&existing.response_json) return json({...JSON.parse(existing.response_json),replayed:true});
    return fail('Provisioning masih diproses.',409,'IDEMPOTENCY_IN_PROGRESS');
  }
  const ticket=await env.DB.prepare("INSERT OR IGNORE INTO coin_idempotency(user_id,operation,idempotency_key,request_hash,status) VALUES(?,'provision',?,?,'PROCESSING')").bind(actor.id,key,hash).run();
  if(!(ticket.meta?.changes>0)) {
    const raced=await env.DB.prepare("SELECT request_hash,status,response_json FROM coin_idempotency WHERE user_id=? AND operation='provision' AND idempotency_key=?").bind(actor.id,key).first();
    if(raced?.request_hash!==hash) return fail('Idempotency-Key telah dipakai untuk data berbeda.',409,'IDEMPOTENCY_KEY_REUSED');
    if(raced?.status==='COMPLETED'&&raced.response_json) return json({...JSON.parse(raced.response_json),replayed:true});
    return fail('Provisioning masih diproses.',409,'IDEMPOTENCY_IN_PROGRESS');
  }
  const now=isoNow(),ledgerKey='provision:'+key,payload={ok:true,userId:targetUserId,amount:minorText(amount)};
  try {
    const results=await env.DB.batch([
      env.DB.prepare("UPDATE coin_accounts SET available_minor=available_minor+?,updated_at=? WHERE user_id=?").bind(amount,now,targetUserId),
      env.DB.prepare("INSERT INTO coin_ledger(id,user_id,event_type,available_delta_minor,reserved_delta_minor,reference_type,reference_id,idempotency_key,actor_user_id,note) SELECT ?,?,'PROVISION',?,0,'ADMIN_PROVISION',?,?,?,? WHERE changes()=1")
        .bind(uid(),targetUserId,amount,actor.id,ledgerKey,actor.id,reason),
      env.DB.prepare("UPDATE coin_idempotency SET status='COMPLETED',response_json=?,completed_at=? WHERE user_id=? AND operation='provision' AND idempotency_key=? AND status='PROCESSING' AND EXISTS(SELECT 1 FROM coin_ledger WHERE user_id=? AND idempotency_key=?)")
        .bind(JSON.stringify(payload),now,actor.id,key,targetUserId,ledgerKey),
      env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'KOIN_PROVISIONED','USER',?,? WHERE EXISTS(SELECT 1 FROM coin_ledger WHERE user_id=? AND idempotency_key=?)")
        .bind(uid(),actor.id,targetUserId,JSON.stringify({amount:minorText(amount),reason}),targetUserId,ledgerKey)
    ]);
    if(!(results[0]?.meta?.changes>0)||!(results[1]?.meta?.changes>0)||!(results[2]?.meta?.changes>0)) throw new Error('Pencatatan provisioning tidak lengkap.');
    return json(payload,201);
  } catch(error) {
    await env.DB.prepare("DELETE FROM coin_idempotency WHERE user_id=? AND operation='provision' AND idempotency_key=? AND status='PROCESSING'").bind(actor.id,key).run().catch(()=>{});
    return fail(error.message||'Provisioning gagal.',409,'PROVISION_FAILED');
  }
}
export async function handleKoinApi(request,env,user,path,method) {
  const adminPath=path.startsWith('/api/admin/winrate')||path.startsWith('/api/admin/koin');
  if(adminPath&&user.role!=='admin') return fail('Akses Admin diperlukan.',403,'FORBIDDEN');
  if(!adminPath&&path.startsWith('/api/koin/')&&user.role!=='user') return fail('Endpoint Koin hanya tersedia untuk akun pemain.',403,'FORBIDDEN');
  if(path==='/api/koin/balance'&&method==='GET') {
    const a=await ensureAccount(env,user.id);
    return json({ok:true,balance:{total:minorText(Number(a.available_minor)+Number(a.reserved_minor)),available:minorText(a.available_minor),reserved:minorText(a.reserved_minor),updatedAt:a.updated_at}});
  }
  if(path==='/api/koin/ledger'&&method==='GET') {
    await ensureAccount(env,user.id);
    const rows=await env.DB.prepare('SELECT id,event_type,available_delta_minor,reserved_delta_minor,reference_type,reference_id,note,created_at FROM coin_ledger WHERE user_id=? ORDER BY created_at DESC LIMIT 150').bind(user.id).all();
    return json({ok:true,entries:(rows.results||[]).map(r=>({...r,availableDelta:minorText(r.available_delta_minor),reservedDelta:minorText(r.reserved_delta_minor)}))});
  }
  if(path==='/api/koin/policy/effective'&&method==='GET') {
    try { const p=await resolvePolicy(env,user.id); return json({ok:true,policy:{scope:p.scope,targetWinrate:p.targetBasisPoints/100,version:p.policyVersion,globalVersion:p.globalPolicyVersion,perUserVersion:p.perUserPolicyVersion,mode:p.distributionMode}}); }
    catch(error) { return fail(error.message,error.status||503,error.code||'POLICY_UNAVAILABLE'); }
  }
  if(path==='/api/koin/rounds'&&method==='POST') {
    try { return await createRound(request,env,user,await request.json()); }
    catch(error) { return fail(error.message||'Data ronde tidak valid.',error.status||400,error.code||'ROUND_CREATE_FAILED'); }
  }
  if(path==='/api/koin/rounds/active'&&method==='GET') {
    await settleDueKoinRounds(env,50,user.id);
    const rows=await env.DB.prepare("SELECT * FROM koin_rounds WHERE user_id=? AND status IN ('ACTIVE','RECONCILIATION_REQUIRED') ORDER BY started_at DESC LIMIT 50").bind(user.id).all();
    return json({ok:true,rounds:(rows.results||[]).map(safeRound)});
  }
  const roundMatch=path.match(/^\/api\/koin\/rounds\/([0-9a-f-]{36})$/i);
  if(roundMatch&&method==='GET') {
    await settleDueKoinRounds(env,50);
    const row=await env.DB.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=? LIMIT 1').bind(roundMatch[1],user.id).first();
    return row?json({ok:true,round:safeRound(row)}):fail('Ronde tidak ditemukan.',404,'ROUND_NOT_FOUND');
  }
  if(path==='/api/admin/koin/rounds'&&method==='GET') {
    const url=new URL(request.url),requested=String(url.searchParams.get('status')||'ALL').toUpperCase();
    const allowed=['ALL','ACTIVE','SETTLED','RECONCILIATION_REQUIRED'];
    if(!allowed.includes(requested)) return fail('Filter status ronde tidak valid.',400,'INVALID_ROUND_FILTER');
    const limit=Math.max(1,Math.min(200,Number(url.searchParams.get('limit')||100)||100));
    const [rows,counts]=await Promise.all([
      env.DB.prepare("SELECT r.*,u.display_name,u.phone,b.batch_number,b.wins_quota,b.losses_quota,b.wins_used,b.losses_used,b.status AS batch_status FROM koin_rounds r JOIN users u ON u.id=r.user_id LEFT JOIN koin_batches b ON b.id=r.batch_id WHERE (?='ALL' OR r.status=?) ORDER BY r.started_at DESC LIMIT ?").bind(requested,requested,limit).all(),
      env.DB.prepare("SELECT COUNT(*) AS total,SUM(CASE WHEN status='ACTIVE' THEN 1 ELSE 0 END) AS active,SUM(CASE WHEN status='SETTLED' THEN 1 ELSE 0 END) AS settled,SUM(CASE WHEN status='RECONCILIATION_REQUIRED' THEN 1 ELSE 0 END) AS reconciliation FROM koin_rounds").first()
    ]);
    return json({ok:true,counts:{total:Number(counts?.total||0),active:Number(counts?.active||0),settled:Number(counts?.settled||0),reconciliation:Number(counts?.reconciliation||0)},rounds:(rows.results||[]).map(r=>({...safeRound(r),user:{id:r.user_id,name:r.display_name,phone:r.phone},outcome:r.outcome,payoutFactor:r.payout_factor_basis_points?Number(r.payout_factor_basis_points)/10000:null,winAmount:minorText(r.win_minor),totalPayout:minorText(r.total_payout_minor),batch:r.batch_id?{id:r.batch_id,number:r.batch_number,status:r.batch_status,winsQuota:r.wins_quota,lossesQuota:r.losses_quota,winsUsed:r.wins_used,lossesUsed:r.losses_used}:null,settlementAttempts:Number(r.settlement_attempts||0),lastSettlementError:r.last_settlement_error||null}))});
  }
  if(path==='/api/admin/koin/batches'&&method==='GET') {
    const rows=await env.DB.prepare('SELECT * FROM koin_batches ORDER BY created_at DESC LIMIT 200').all();
    return json({ok:true,batches:rows.results||[]});
  }
  if(path==='/api/admin/winrate'&&method==='GET') {
    const now=isoNow(),global=await latestPolicy(env,'GLOBAL',null,now);
    const users=await env.DB.prepare("SELECT p.*,u.display_name,u.phone FROM winrate_policy_versions p JOIN users u ON u.id=p.target_user_id WHERE p.scope='PER_USER' AND p.id=(SELECT p2.id FROM winrate_policy_versions p2 WHERE p2.scope='PER_USER' AND p2.target_user_id=p.target_user_id AND p2.effective_at<=? ORDER BY p2.effective_at DESC,p2.version DESC LIMIT 1) ORDER BY p.created_at DESC LIMIT 200").bind(now).all();
    const metrics=await env.DB.prepare("SELECT COUNT(*) AS completed, SUM(CASE WHEN outcome='MENANG' THEN 1 ELSE 0 END) AS wins, SUM(CASE WHEN outcome='KALAH' THEN 1 ELSE 0 END) AS losses FROM koin_rounds WHERE status='SETTLED'").first();
    return json({ok:true,global:global?{...global,targetWinrate:Number(global.target_basis_points)/100}:null,perUser:(users.results||[]).map(p=>({...p,targetWinrate:Number(p.target_basis_points)/100})),metrics:{completed:Number(metrics?.completed||0),wins:Number(metrics?.wins||0),losses:Number(metrics?.losses||0),actualWinrate:Number(metrics?.completed?Number(metrics.wins||0)/Number(metrics.completed)*100:0).toFixed(2)}});
  }
  if(path==='/api/admin/winrate/audit'&&method==='GET') {
    const rows=await env.DB.prepare('SELECT * FROM winrate_policy_audit ORDER BY created_at DESC LIMIT 300').all();
    return json({ok:true,entries:rows.results||[]});
  }
  if(path==='/api/admin/winrate/users'&&method==='GET') {
    const q=String(new URL(request.url).searchParams.get('q')||'').trim().slice(0,80);
    const rows=await env.DB.prepare("SELECT id,display_name,phone,status FROM users WHERE role='user' AND (?='' OR display_name LIKE ? OR phone LIKE ?) ORDER BY display_name LIMIT 50").bind(q,q+'%',q+'%').all();
    return json({ok:true,users:rows.results||[]});
  }
  if(path==='/api/admin/winrate/global'&&method==='POST') {
    try { const body=await request.json(); return await adminPolicyUpdate(env,user,'GLOBAL',null,body,request); }
    catch(error) { return fail(error.message||'Policy Global gagal disimpan.',error.status||400,error.code||'POLICY_UPDATE_FAILED'); }
  }
  const perUserMatch=path.match(/^\/api\/admin\/winrate\/users\/([0-9a-f-]{36})$/i);
  if(perUserMatch&&method==='POST') {
    try { const body=await request.json(); return await adminPolicyUpdate(env,user,'PER_USER',perUserMatch[1],body,request); }
    catch(error) { return fail(error.message||'Policy Per User gagal disimpan.',error.status||400,error.code||'POLICY_UPDATE_FAILED'); }
  }
  if(path==='/api/admin/koin/provision'&&method==='POST') {
    try { return await provisionCoins(env,user,await request.json(),request); }
    catch(error) { return fail(error.message||'Provisioning gagal.',error.status||400,error.code||'PROVISION_FAILED'); }
  }
  if(path==='/api/admin/koin/accounts'&&method==='GET') {
    const rows=await env.DB.prepare("SELECT u.id,u.display_name,u.phone,u.status,COALESCE(c.available_minor,0) AS available_minor,COALESCE(c.reserved_minor,0) AS reserved_minor FROM users u LEFT JOIN coin_accounts c ON c.user_id=u.id WHERE u.role='user' ORDER BY u.created_at DESC LIMIT 200").all();
    return json({ok:true,accounts:(rows.results||[]).map(r=>({...r,total:minorText(Number(r.available_minor)+Number(r.reserved_minor)),available:minorText(r.available_minor),reserved:minorText(r.reserved_minor)}))});
  }
  return null;
}
