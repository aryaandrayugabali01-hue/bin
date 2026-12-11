const SYMBOLS = new Set(['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD']);
const DIRECTIONS = new Set(['NAIK','TURUN']);
const MODES = new Set(['PROBABILITY','BATCH_QUOTA']);
const MAX_SAFE = Number.MAX_SAFE_INTEGER;

function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'}});}
function fail(message,status=400,code='BAD_REQUEST'){return json({ok:false,error:{code,message}},status);}
async function readJson(request){try{return await request.json();}catch{throw Object.assign(new Error('Format JSON tidak valid.'),{status:400,code:'INVALID_JSON'});}}
function uuid(){return crypto.randomUUID();}
function nowIso(){return new Date().toISOString();}
function toCents(value){
  const text=String(value??'').trim().replace(',','.');
  if(!/^(?:0|[1-9][0-9]{0,12})(?:\.[0-9]{1,8})?$/.test(text))throw Object.assign(new Error('Nominal Koin tidak valid.'),{status:400,code:'INVALID_KOIN_AMOUNT'});
  const [whole,fraction='']=text.split('.');
  const cents=Number(whole)*100+Number((fraction+'00').slice(0,2))+(/[1-9]/.test(fraction.slice(2))?1:0);
  if(!Number.isSafeInteger(cents)||cents<=0||cents>Math.floor(MAX_SAFE/100))throw Object.assign(new Error('Nominal Koin di luar batas.'),{status:400,code:'INVALID_KOIN_AMOUNT'});
  return cents;
}
function roundUpCents(numerator,denominator){
  if(!Number.isSafeInteger(numerator)||numerator<0||!Number.isSafeInteger(denominator)||denominator<=0)throw new Error('Invalid Koin integer arithmetic.');
  return Math.floor((numerator+denominator-1)/denominator);
}
function centsValue(cents){return Number((Number(cents||0)/100).toFixed(2));}
function randomInt(max){
  if(!Number.isInteger(max)||max<1||max>0x100000000)throw new Error('Invalid secure random range.');
  const range=0x100000000,limit=Math.floor(range/max)*max,buffer=new Uint32Array(1);let value;
  do{crypto.getRandomValues(buffer);value=buffer[0];}while(value>=limit);
  return value%max;
}
async function sha256(value){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
function canonical(value){
  if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';
  if(value&&typeof value==='object')return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}';
  return JSON.stringify(value);
}
function readIdempotencyKey(request){
  const key=String(request.headers.get('Idempotency-Key')||'').trim();
  if(!/^[A-Za-z0-9._:-]{16,128}$/.test(key))throw Object.assign(new Error('Idempotency-Key wajib 16 sampai 128 karakter.'),{status:400,code:'INVALID_IDEMPOTENCY_KEY'});
  return key;
}
async function findCommitted(env,userId,operation,key){
  if(operation==='koin-round-create'){
    const row=await env.DB.prepare('SELECT id FROM koin_rounds WHERE user_id=? AND create_idempotency_key=? LIMIT 1').bind(userId,key).first();
    if(row)return {roundId:row.id};
  }
  if(operation==='koin-owner-allocation'){
    const row=await env.DB.prepare("SELECT entity_id FROM audit_logs WHERE actor_user_id=? AND action='KOIN_INITIAL_ALLOCATION' AND json_valid(metadata_json) AND json_extract(metadata_json,'$.requestId')=? ORDER BY created_at DESC LIMIT 1").bind(userId,key).first();
    if(row)return {targetUserId:row.entity_id};
  }
  if(operation.startsWith('koin-policy-')){
    const row=await env.DB.prepare('SELECT policy_id FROM koin_policy_audit WHERE actor_user_id=? AND request_id=? LIMIT 1').bind(userId,key).first();
    if(row)return {policyId:row.policy_id};
  }
  return null;
}
async function beginIdempotency(env,userId,operation,request,payload){
  const key=readIdempotencyKey(request),hash=await sha256(canonical(payload));
  let old=await env.DB.prepare('SELECT request_hash,status,response_json,created_at FROM idempotency_requests WHERE user_id=? AND operation=? AND idempotency_key=? LIMIT 1').bind(userId,operation,key).first();
  if(old){
    if(old.request_hash!==hash)throw Object.assign(new Error('Idempotency-Key sudah dipakai untuk permintaan berbeda.'),{status:409,code:'IDEMPOTENCY_KEY_REUSED'});
    if(old.status==='COMPLETED'&&old.response_json)return {key,operation,response:JSON.parse(old.response_json)};
    const committed=await findCommitted(env,userId,operation,key);
    if(committed)return {key,operation,recover:committed};
    const age=Date.now()-Date.parse(old.created_at||'');
    if(Number.isFinite(age)&&age>120000){
      await env.DB.prepare("DELETE FROM idempotency_requests WHERE user_id=? AND operation=? AND idempotency_key=? AND status='PROCESSING'").bind(userId,operation,key).run();
      old=null;
    }else throw Object.assign(new Error('Permintaan dengan kunci yang sama masih diproses.'),{status:409,code:'IDEMPOTENCY_IN_PROGRESS'});
  }
  try{
    await env.DB.prepare("INSERT INTO idempotency_requests(user_id,operation,idempotency_key,request_hash,status) VALUES(?,?,?,?,'PROCESSING')").bind(userId,operation,key,hash).run();
  }catch{throw Object.assign(new Error('Permintaan duplikat sedang diproses.'),{status:409,code:'IDEMPOTENCY_IN_PROGRESS'});}
  return {key,operation};
}
async function completeIdempotency(env,userId,ticket,result){
  await env.DB.prepare("UPDATE idempotency_requests SET status='COMPLETED',response_json=?,completed_at=? WHERE user_id=? AND operation=? AND idempotency_key=? AND status='PROCESSING'").bind(JSON.stringify(result),nowIso(),userId,ticket.operation,ticket.key).run();
}
async function releaseIdempotency(env,userId,ticket){
  if(ticket?.key&&ticket?.operation)await env.DB.prepare("DELETE FROM idempotency_requests WHERE user_id=? AND operation=? AND idempotency_key=? AND status='PROCESSING'").bind(userId,ticket.operation,ticket.key).run();
}
async function ensureAccount(env,userId){
  await env.DB.prepare('INSERT OR IGNORE INTO koin_accounts(user_id,available_cents,reserved_cents) VALUES(?,0,0)').bind(userId).run();
}
async function accountSnapshot(env,userId){
  const row=await env.DB.prepare('SELECT available_cents,reserved_cents,version,updated_at FROM koin_accounts WHERE user_id=? LIMIT 1').bind(userId).first();
  if(!row)throw Object.assign(new Error('Akun Koin belum tersedia.'),{status:404,code:'KOIN_ACCOUNT_NOT_FOUND'});
  const a=Number(row.available_cents||0),r=Number(row.reserved_cents||0);
  return {total:centsValue(a+r),available:centsValue(a),inUse:centsValue(r),version:Number(row.version||0),updatedAt:row.updated_at};
}
async function ledgerReconciliation(env,userId){
  const row=await env.DB.prepare('SELECT a.available_cents,a.reserved_cents,COALESCE(SUM(l.available_delta_cents),0) AS ledger_available_cents,COALESCE(SUM(l.reserved_delta_cents),0) AS ledger_reserved_cents,COUNT(l.id) AS entries FROM koin_accounts a LEFT JOIN koin_ledger l ON l.user_id=a.user_id WHERE a.user_id=? GROUP BY a.user_id').bind(userId).first();
  if(!row)return {matches:false,entries:0,available:0,inUse:0,ledgerAvailable:0,ledgerInUse:0};
  const available=Number(row.available_cents||0),inUse=Number(row.reserved_cents||0),ledgerAvailable=Number(row.ledger_available_cents||0),ledgerInUse=Number(row.ledger_reserved_cents||0);
  return {matches:available===ledgerAvailable&&inUse===ledgerInUse,entries:Number(row.entries||0),available:centsValue(available),inUse:centsValue(inUse),ledgerAvailable:centsValue(ledgerAvailable),ledgerInUse:centsValue(ledgerInUse)};
}
async function latestPolicy(env,scope,userId=null,at=nowIso()){
  const row=scope==='GLOBAL'
    ? await env.DB.prepare("SELECT * FROM koin_policies WHERE scope='GLOBAL' AND target_user_id IS NULL AND starts_at<=? ORDER BY version DESC LIMIT 1").bind(at).first()
    : await env.DB.prepare("SELECT p.* FROM koin_policies p JOIN users target ON target.id=p.target_user_id AND target.is_verified=1 AND target.status='ACTIVE' WHERE p.scope='PER_USER' AND p.target_user_id=? AND p.starts_at<=? ORDER BY p.version DESC LIMIT 1").bind(userId,at).first();
  if(!row||Number(row.enabled)!==1||(row.ends_at&&row.ends_at<=at))return null;
  return row;
}
async function resolvePolicy(env,userId,at=nowIso()){
  const global=await latestPolicy(env,'GLOBAL',null,at);
  if(!global)return null;
  const personal=await latestPolicy(env,'PER_USER',userId,at);
  return {
    scope:personal?'PER_USER':'GLOBAL',targetUserId:personal?userId:null,
    targetWinrate:Number(personal?personal.target_winrate:global.target_winrate),
    distributionMode:global.distribution_mode,batchSize:global.distribution_mode==='BATCH_QUOTA'?Number(global.batch_size):null,
    policyVersion:Number(personal?personal.version:global.version),globalPolicyVersion:Number(global.version),
    userPolicyVersion:personal?Number(personal.version):null,globalPolicyId:global.id,userPolicyId:personal?personal.id:null,effectiveAt:at
  };
}
function policyGuard(alias,scope,policyId,at,targetUserId=null){
  const newerCondition=scope==='GLOBAL'?"newer.scope='GLOBAL' AND newer.target_user_id IS NULL":"newer.scope='PER_USER' AND newer.target_user_id=?";
  const params=scope==='GLOBAL'?[policyId,at,at,at]:[policyId,at,at,targetUserId,at];
  const targetJoin=scope==='PER_USER'?" JOIN users target ON target.id="+alias+".target_user_id AND target.is_verified=1 AND target.status='ACTIVE'":"";
  return {
    sql:"EXISTS(SELECT 1 FROM koin_policies "+alias+targetJoin+" WHERE "+alias+".id=? AND "+alias+".enabled=1 AND "+alias+".starts_at<=? AND ("+alias+".ends_at IS NULL OR "+alias+".ends_at>?) AND NOT EXISTS(SELECT 1 FROM koin_policies newer WHERE "+newerCondition+" AND newer.version>"+alias+".version AND newer.starts_at<=?))",
    params
  };
}
async function getOrCreateBatch(env,policy,userId){
  const scopeKey=policy.scope==='PER_USER'?'USER:'+userId:'GLOBAL';
  let row=await env.DB.prepare("SELECT * FROM koin_batches WHERE scope_key=? AND policy_version=? AND global_policy_version=? AND status='OPEN' LIMIT 1").bind(scopeKey,policy.policyVersion,policy.globalPolicyVersion).first();
  if(row)return row;
  const id=uuid(),scaled=policy.targetWinrate*policy.batchSize,quota=Math.round(scaled/100),remainder=scaled%100;
  await env.DB.prepare("INSERT OR IGNORE INTO koin_batches(id,scope_key,policy_version,global_policy_version,target_winrate,batch_size,win_quota,rounding_remainder,assigned_count,wins_assigned,status) VALUES(?,?,?,?,?,?,?,?,0,0,'OPEN')").bind(id,scopeKey,policy.policyVersion,policy.globalPolicyVersion,policy.targetWinrate,policy.batchSize,quota,remainder).run();
  row=await env.DB.prepare("SELECT * FROM koin_batches WHERE scope_key=? AND policy_version=? AND global_policy_version=? AND status='OPEN' LIMIT 1").bind(scopeKey,policy.policyVersion,policy.globalPolicyVersion).first();
  if(!row)throw Object.assign(new Error('Batch outcome belum tersedia.'),{status:503,code:'BATCH_UNAVAILABLE'});
  return row;
}
function durationFromEnvironment(env){
  const n=Number(env.KOIN_ROUND_DURATION_SECONDS);
  return Number.isInteger(n)&&n>=1&&n<=86400?n:null;
}
function publicRound(row){
  return {
    id:row.id,symbol:row.symbol,direction:row.direction,stake:centsValue(row.stake_cents),
    durationSeconds:Number(row.duration_seconds),status:row.status,
    outcome:row.status==='SETTLED'?row.outcome:null,
    payoutFactor:row.status==='SETTLED'&&row.outcome==='MENANG'?Number(row.payout_factor_percent)/100:null,
    payout:row.status==='SETTLED'?centsValue(row.payout_cents):null,
    totalReturn:row.status==='SETTLED'?centsValue(row.total_return_cents):null,
    policy:{scope:row.policy_scope,effectiveWinrate:Number(row.effective_winrate),version:Number(row.policy_version),
      globalVersion:Number(row.global_policy_version),userVersion:row.user_policy_version===null?null:Number(row.user_policy_version),
      distributionMode:row.distribution_mode,batchId:row.batch_id,effectiveAt:row.effective_at},
    startedAt:row.started_at,endsAt:row.ends_at,settledAt:row.settled_at
  };
}
async function settleRound(env,userId,roundId,actorUserId=userId){
  const row=await env.DB.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=? LIMIT 1').bind(roundId,userId).first();
  if(!row)return null;
  if(row.status==='SETTLED')return row;
  const now=nowIso();
  if(row.ends_at>now)throw Object.assign(new Error('Ronde masih berjalan.'),{status:409,code:'ROUND_NOT_DUE'});
  const win=row.assigned_outcome==='MENANG';
  const payout=win?roundUpCents(Number(row.stake_cents)*Number(row.payout_factor_percent),100):0;
  const returned=win?Number(row.stake_cents)+payout:0;
  let batch;
  try{batch=await env.DB.batch([
    env.DB.prepare("UPDATE koin_rounds SET status='SETTLED',outcome=?,payout_cents=?,total_return_cents=?,settled_at=?,settlement_idempotency_key=? WHERE id=? AND user_id=? AND status='ACTIVE' AND ends_at<=? AND EXISTS(SELECT 1 FROM koin_accounts WHERE user_id=? AND reserved_cents>=?)")
      .bind(row.assigned_outcome,payout,returned,now,'round-settlement:'+roundId,roundId,userId,now,userId,row.stake_cents),
    env.DB.prepare('UPDATE koin_accounts SET reserved_cents=reserved_cents-?,available_cents=available_cents+?,version=version+1,updated_at=? WHERE user_id=? AND reserved_cents>=? AND changes()=1')
      .bind(row.stake_cents,returned,now,userId,row.stake_cents),
    env.DB.prepare("INSERT INTO koin_ledger(id,user_id,event_type,available_delta_cents,reserved_delta_cents,available_after_cents,reserved_after_cents,reference_type,reference_id,idempotency_key,note) SELECT ?,?,?,?, ?,available_cents,reserved_cents,'ROUND',?,?,? FROM koin_accounts WHERE user_id=? AND EXISTS(SELECT 1 FROM koin_rounds WHERE id=? AND status='SETTLED')")
      .bind(uuid(),userId,win?'ROUND_WIN_SETTLEMENT':'ROUND_LOSS_SETTLEMENT',returned,-Number(row.stake_cents),roundId,'round-settlement:'+roundId,win?'Ronde MENANG: modal kembali dan nilai kemenangan dikreditkan.':'Ronde KALAH: seluruh modal dikonsumsi.',userId,roundId),
    env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'KOIN_ROUND_SETTLED','KOIN_ROUND',?,? WHERE EXISTS(SELECT 1 FROM koin_rounds WHERE id=? AND status='SETTLED')")
      .bind(uuid(),actorUserId,roundId,JSON.stringify({outcome:row.assigned_outcome,stakeCents:row.stake_cents,payoutCents:payout,totalReturnCents:returned,policyScope:row.policy_scope,policyVersion:row.policy_version}),roundId)
  ]);}catch(error){const fresh=await env.DB.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=? LIMIT 1').bind(roundId,userId).first();if(fresh?.status==='SETTLED')return fresh;throw error;}
  if(!(batch[0]?.meta?.changes>0)){
    const fresh=await env.DB.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=? LIMIT 1').bind(roundId,userId).first();
    if(fresh?.status==='SETTLED')return fresh;
    throw Object.assign(new Error('Settlement belum dapat direkonsiliasi. Saldo tetap tidak berubah.'),{status:503,code:'SETTLEMENT_RECONCILIATION_REQUIRED'});
  }
  if(!(batch[1]?.meta?.changes>0)||!(batch[2]?.meta?.changes>0))throw Object.assign(new Error('Settlement tidak lengkap dan memerlukan rekonsiliasi.'),{status:503,code:'SETTLEMENT_RECONCILIATION_REQUIRED'});
  return await env.DB.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=? LIMIT 1').bind(roundId,userId).first();
}
async function reconcileDueRounds(env,userId){
  const due=await env.DB.prepare("SELECT id FROM koin_rounds WHERE user_id=? AND status='ACTIVE' AND ends_at<=? ORDER BY ends_at LIMIT 50").bind(userId,nowIso()).all();
  for(const item of due.results||[]){try{await settleRound(env,userId,item.id);}catch(error){console.error('Koin recovery deferred',item.id,error?.code||error?.message||error);}}
}
async function createRound(request,env,user,body){
  const symbol=String(body.symbol||'').trim().toUpperCase(),direction=String(body.direction||'').trim().toUpperCase();
  if(!SYMBOLS.has(symbol)||!DIRECTIONS.has(direction))throw Object.assign(new Error('Grafik atau arah ronde tidak valid.'),{status:400,code:'INVALID_ROUND_INPUT'});
  const stake=toCents(body.amount),duration=durationFromEnvironment(env);
  if(!duration)throw Object.assign(new Error('Durasi ronde belum disahkan dan dikonfigurasi pada Worker.'),{status:503,code:'ROUND_DURATION_NOT_CONFIGURED'});
  if(body.durationSeconds!==undefined&&Number(body.durationSeconds)!==duration)throw Object.assign(new Error('Durasi tidak sesuai konfigurasi server.'),{status:400,code:'INVALID_ROUND_DURATION'});
  const now=nowIso(),policy=await resolvePolicy(env,user.id,now);
  if(!policy)throw Object.assign(new Error('Winrate Global belum aktif. Ronde baru belum dapat dibuka.'),{status:503,code:'GLOBAL_POLICY_UNAVAILABLE'});
  const payload={symbol,direction,amountCents:stake,durationSeconds:duration};
  const ticket=await beginIdempotency(env,user.id,'koin-round-create',request,payload);
  if(ticket.response){
    const cachedId=ticket.response.round?.id;
    if(cachedId){const current=await env.DB.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=? LIMIT 1').bind(cachedId,user.id).first();if(current)return json({...ticket.response,round:publicRound(current),account:await accountSnapshot(env,user.id),replayed:true});}
    return json(ticket.response);
  }
  if(ticket.recover?.roundId){
    const existing=await env.DB.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=?').bind(ticket.recover.roundId,user.id).first();
    if(existing){const result={ok:true,round:publicRound(existing),account:await accountSnapshot(env,user.id),replayed:true};await completeIdempotency(env,user.id,ticket,result);return json(result);}
  }
  await ensureAccount(env,user.id);
  const id=uuid(),startedAt=now,endsAt=new Date(Date.parse(now)+duration*1000).toISOString();
  try{
    for(let attempt=0;attempt<6;attempt++){
      let batchRow=null,assigned=policy.targetWinrate===100?'MENANG':policy.targetWinrate===0?'KALAH':(randomInt(100)<policy.targetWinrate?'MENANG':'KALAH');
      let factor=assigned==='MENANG'?89+randomInt(7):null;
      if(policy.distributionMode==='BATCH_QUOTA'){
        batchRow=await getOrCreateBatch(env,policy,user.id);
        const slots=Number(batchRow.batch_size)-Number(batchRow.assigned_count),wins=Number(batchRow.win_quota)-Number(batchRow.wins_assigned);
        if(slots<=0)continue;
        assigned=wins<=0?'KALAH':wins>=slots?'MENANG':(randomInt(slots)<wins?'MENANG':'KALAH');
        factor=assigned==='MENANG'?89+randomInt(7):null;
      }
      const globalGuard=policyGuard('gp','GLOBAL',policy.globalPolicyId,now);
      const guardParts=[globalGuard.sql],guardParams=[...globalGuard.params];
      if(policy.userPolicyId){const personalGuard=policyGuard('up','PER_USER',policy.userPolicyId,now,user.id);guardParts.push(personalGuard.sql);guardParams.push(...personalGuard.params);}
      const guardSql=guardParts.join(' AND ');
      const roundParams=[id,user.id,symbol,direction,stake,duration,assigned,factor,policy.scope,policy.targetWinrate,policy.policyVersion,policy.globalPolicyVersion,policy.userPolicyVersion,policy.distributionMode,batchRow?.id||null,now,ticket.key,startedAt,endsAt];
      const statements=[];
      if(batchRow){
        statements.push(env.DB.prepare("UPDATE koin_batches SET assigned_count=assigned_count+1,wins_assigned=wins_assigned+?,status=CASE WHEN assigned_count+1>=batch_size THEN 'COMPLETE' ELSE 'OPEN' END,completed_at=CASE WHEN assigned_count+1>=batch_size THEN ? ELSE NULL END WHERE id=? AND status='OPEN' AND assigned_count=? AND wins_assigned=? AND EXISTS(SELECT 1 FROM koin_accounts WHERE user_id=? AND available_cents>=?) AND "+guardSql)
          .bind(assigned==='MENANG'?1:0,now,batchRow.id,batchRow.assigned_count,batchRow.wins_assigned,user.id,stake,...guardParams));
        statements.push(env.DB.prepare('UPDATE koin_accounts SET available_cents=available_cents-?,reserved_cents=reserved_cents+?,version=version+1,updated_at=? WHERE user_id=? AND available_cents>=? AND changes()=1').bind(stake,stake,now,user.id,stake));
      }else{
        statements.push(env.DB.prepare('UPDATE koin_accounts SET available_cents=available_cents-?,reserved_cents=reserved_cents+?,version=version+1,updated_at=? WHERE user_id=? AND available_cents>=? AND '+guardSql).bind(stake,stake,now,user.id,stake,...guardParams));
      }
      statements.push(env.DB.prepare("INSERT INTO koin_rounds(id,user_id,symbol,direction,stake_cents,duration_seconds,status,assigned_outcome,payout_factor_percent,policy_scope,effective_winrate,policy_version,global_policy_version,user_policy_version,distribution_mode,batch_id,effective_at,create_idempotency_key,started_at,ends_at) SELECT ?,?,?,?,?,?,'ACTIVE',?,?,?,?,?,?,?,?,?,?,?,?,? WHERE changes()=1").bind(...roundParams));
      statements.push(env.DB.prepare("INSERT INTO koin_ledger(id,user_id,event_type,available_delta_cents,reserved_delta_cents,available_after_cents,reserved_after_cents,reference_type,reference_id,idempotency_key,note) SELECT ?,?,'ROUND_RESERVATION',?,?,available_cents,reserved_cents,'ROUND',?,?,? FROM koin_accounts WHERE user_id=? AND EXISTS(SELECT 1 FROM koin_rounds WHERE id=?)")
        .bind(uuid(),user.id,-stake,stake,id,'round-reservation:'+id,'Koin berpindah dari tersedia ke dipakai.',user.id,id));
      statements.push(env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'KOIN_ROUND_CREATED','KOIN_ROUND',?,? WHERE EXISTS(SELECT 1 FROM koin_rounds WHERE id=?)")
        .bind(uuid(),user.id,id,JSON.stringify({symbol,direction,stakeCents:stake,durationSeconds:duration,policyScope:policy.scope,effectiveWinrate:policy.targetWinrate,policyVersion:policy.policyVersion,globalPolicyVersion:policy.globalPolicyVersion,userPolicyVersion:policy.userPolicyVersion,distributionMode:policy.distributionMode,batchId:batchRow?.id||null}),id));
      const result=await env.DB.batch(statements),roundIndex=batchRow?2:1;
      if(result[roundIndex]?.meta?.changes>0){
        const round=await env.DB.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=?').bind(id,user.id).first();
        const response={ok:true,round:publicRound(round),account:await accountSnapshot(env,user.id)};
        await completeIdempotency(env,user.id,ticket,response);
        return json(response,201);
      }
      const account=await accountSnapshot(env,user.id);
      if(account.available<centsValue(stake)){await releaseIdempotency(env,user.id,ticket);return fail('Koin tersedia tidak mencukupi.',409,'INSUFFICIENT_KOIN');}
      const current=await resolvePolicy(env,user.id,nowIso());
      if(!current||current.globalPolicyVersion!==policy.globalPolicyVersion||current.policyVersion!==policy.policyVersion){await releaseIdempotency(env,user.id,ticket);return fail('Policy berubah saat ronde diproses. Muat ulang winrate efektif.',409,'POLICY_CHANGED');}
    }
    await releaseIdempotency(env,user.id,ticket);
    return fail('Ronde belum dapat dibuat karena transaksi bersamaan.',409,'ROUND_CREATE_CONFLICT');
  }catch(error){await releaseIdempotency(env,user.id,ticket);throw error;}
}
function serializePolicy(row){
  if(!row)return null;
  return {id:row.id,scope:row.scope,targetUserId:row.target_user_id,targetWinrate:Number(row.target_winrate),distributionMode:row.distribution_mode,batchSize:row.batch_size===null?null:Number(row.batch_size),startsAt:row.starts_at,endsAt:row.ends_at,enabled:Number(row.enabled)===1,version:Number(row.version),reason:row.reason,actorUserId:row.actor_user_id,createdAt:row.created_at};
}
async function policyUpdate(env,user,request,scope,targetUserId,body){
  const target=Number(body.targetWinrate),reason=String(body.reason||'').trim().slice(0,240);
  if(!Number.isInteger(target)||target<0||target>100)return fail('Target winrate harus bilangan bulat 0 sampai 100.',400,'INVALID_WINRATE');
  if(reason.length<10)return fail('Alasan perubahan wajib minimal 10 karakter.',400,'POLICY_REASON_REQUIRED');
  const enabled=scope==='GLOBAL'?!(body.paused===true||body.enabled===false):(body.enabled!==false&&body.active!==false);
  const now=nowIso();let startsAt=now,endsAt=null;
  try{startsAt=body.startsAt?new Date(body.startsAt).toISOString():now;endsAt=body.endsAt?new Date(body.endsAt).toISOString():null;}catch{return fail('Jadwal policy tidak valid.',400,'INVALID_POLICY_SCHEDULE');}
  if(scope==='PER_USER'){startsAt=now;endsAt=null;}
  if((endsAt&&endsAt<=startsAt))return fail('Jadwal policy tidak valid.',400,'INVALID_POLICY_SCHEDULE');
  let mode=null,batchSize=null;
  if(scope==='GLOBAL'){
    mode=String(body.distributionMode||'').toUpperCase();
    if(!MODES.has(mode))return fail('Mode distribusi harus PROBABILITY atau BATCH_QUOTA.',400,'INVALID_DISTRIBUTION_MODE');
    if(mode==='BATCH_QUOTA'){batchSize=Number(body.batchSize);if(!Number.isInteger(batchSize)||batchSize<1||batchSize>10000)return fail('Ukuran batch harus 1 sampai 10.000.',400,'INVALID_BATCH_SIZE');}
  }
  const operation=scope==='GLOBAL'?'koin-policy-global':'koin-policy-user';
  const payload={scope,targetUserId,target,mode,batchSize,enabled,startsAt,endsAt,reason};
  const ticket=await beginIdempotency(env,user.id,operation,request,payload);
  if(ticket.response)return json(ticket.response);
  if(ticket.recover?.policyId){
    const row=await env.DB.prepare('SELECT * FROM koin_policies WHERE id=?').bind(ticket.recover.policyId).first();
    if(row){const result={ok:true,policy:serializePolicy(row),replayed:true};await completeIdempotency(env,user.id,ticket,result);return json(result);}
  }
  try{
    const previous=scope==='GLOBAL'
      ? await env.DB.prepare("SELECT * FROM koin_policies WHERE scope='GLOBAL' AND target_user_id IS NULL ORDER BY version DESC LIMIT 1").first()
      : await env.DB.prepare("SELECT * FROM koin_policies WHERE scope='PER_USER' AND target_user_id=? ORDER BY version DESC LIMIT 1").bind(targetUserId).first();
    const versionRow=scope==='GLOBAL'
      ? await env.DB.prepare("SELECT COALESCE(MAX(version),0)+1 AS v FROM koin_policies WHERE scope='GLOBAL' AND target_user_id IS NULL").first()
      : await env.DB.prepare("SELECT COALESCE(MAX(version),0)+1 AS v FROM koin_policies WHERE scope='PER_USER' AND target_user_id=?").bind(targetUserId).first();
    const version=Number(versionRow?.v||1),id=uuid(),after={scope,targetUserId,targetWinrate:target,distributionMode:mode,batchSize,enabled,startsAt,endsAt,version};
    const result={ok:true,policy:{id,...after,reason,actorUserId:user.id,createdAt:now}};
    await env.DB.batch([
      env.DB.prepare('INSERT INTO koin_policies(id,scope,target_user_id,version,target_winrate,distribution_mode,batch_size,starts_at,ends_at,enabled,actor_user_id,reason) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,scope,targetUserId,version,target,mode,batchSize,startsAt,endsAt,enabled?1:0,user.id,reason),
      env.DB.prepare('INSERT INTO koin_policy_audit(id,actor_user_id,actor_role,scope,target_user_id,policy_id,policy_version,reason,before_json,after_json,request_id) VALUES(?,?,?,?,?,?,?,?,?,?,?)').bind(uuid(),user.id,user.role,scope,targetUserId,id,version,reason,JSON.stringify(serializePolicy(previous)),JSON.stringify(after),ticket.key),
      env.DB.prepare('INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) VALUES(?,?,?,?,?,?)').bind(uuid(),user.id,scope==='GLOBAL'?'KOIN_WINRATE_GLOBAL_UPDATED':'KOIN_WINRATE_USER_UPDATED','KOIN_POLICY',id,JSON.stringify({...after,reason,requestId:ticket.key})),
      env.DB.prepare("UPDATE idempotency_requests SET status='COMPLETED',response_json=?,completed_at=? WHERE user_id=? AND operation=? AND idempotency_key=? AND status='PROCESSING'").bind(JSON.stringify(result),now,user.id,operation,ticket.key)
    ]);
    return json(result,201);
  }catch(error){await releaseIdempotency(env,user.id,ticket);throw error;}
}
async function adminWinrate(request,env,user,path,method){
  if(user.role!=='admin')return fail('Akses Admin diperlukan.',403,'FORBIDDEN');
  if(path==='/api/admin/winrate'&&method==='GET'){
    const global=await env.DB.prepare("SELECT * FROM koin_policies WHERE scope='GLOBAL' AND target_user_id IS NULL ORDER BY version DESC LIMIT 1").first();
    const effective=await latestPolicy(env,'GLOBAL',null,nowIso());
    const stats=await env.DB.prepare("SELECT COUNT(*) AS settled,SUM(CASE WHEN outcome='MENANG' THEN 1 ELSE 0 END) AS wins,SUM(CASE WHEN outcome='KALAH' THEN 1 ELSE 0 END) AS losses,SUM(CASE WHEN status='ACTIVE' THEN 1 ELSE 0 END) AS active FROM koin_rounds").first();
    const batches=await env.DB.prepare("SELECT COUNT(*) AS total,SUM(CASE WHEN status='OPEN' THEN 1 ELSE 0 END) AS open,SUM(CASE WHEN status='COMPLETE' THEN 1 ELSE 0 END) AS complete,COALESCE(SUM(assigned_count),0) AS assigned,COALESCE(SUM(wins_assigned),0) AS wins_assigned,COALESCE(SUM(rounding_remainder),0) AS rounding_remainder FROM koin_batches").first();
    const ledger=await env.DB.prepare("SELECT COUNT(*) AS accounts,SUM(CASE WHEN a.available_cents<>COALESCE(l.available_cents,0) OR a.reserved_cents<>COALESCE(l.reserved_cents,0) THEN 1 ELSE 0 END) AS mismatches FROM koin_accounts a LEFT JOIN (SELECT user_id,SUM(available_delta_cents) AS available_cents,SUM(reserved_delta_cents) AS reserved_cents FROM koin_ledger GROUP BY user_id) l ON l.user_id=a.user_id").first();
    const settled=Number(stats?.settled||0),wins=Number(stats?.wins||0);
    return json({ok:true,globalPolicy:serializePolicy(global),effectivePolicy:serializePolicy(effective),metrics:{settledRounds:settled,wins,losses:Number(stats?.losses||0),activeRounds:Number(stats?.active||0),actualWinrate:settled?Number((wins/settled*100).toFixed(1)):null,batches:{total:Number(batches?.total||0),open:Number(batches?.open||0),complete:Number(batches?.complete||0),assigned:Number(batches?.assigned||0),winsAssigned:Number(batches?.wins_assigned||0),roundingRemainder:Number(batches?.rounding_remainder||0)},ledger:{accounts:Number(ledger?.accounts||0),mismatches:Number(ledger?.mismatches||0)}}});
  }
  if(path==='/api/admin/winrate/global'&&method==='PUT')return await policyUpdate(env,user,request,'GLOBAL',null,await readJson(request));
  if(path==='/api/admin/winrate/users'&&method==='GET'){
    const q=String(new URL(request.url).searchParams.get('q')||'').trim().slice(0,80),like='%'+q+'%';
    const rows=await env.DB.prepare("SELECT u.id,u.display_name,u.phone,u.email,u.status,u.created_at,COALESCE(a.available_cents,0) AS koin_available_cents,COALESCE(a.reserved_cents,0) AS koin_reserved_cents,COALESCE(r.settled,0) AS settled_rounds,COALESCE(r.wins,0) AS actual_wins,COALESCE(r.losses,0) AS actual_losses,CASE WHEN COALESCE(r.settled,0)>0 THEN ROUND(r.wins*100.0/r.settled,1) ELSE NULL END AS actual_winrate,(SELECT p.target_winrate FROM koin_policies p WHERE p.scope='PER_USER' AND p.target_user_id=u.id ORDER BY p.version DESC LIMIT 1) AS override_winrate,(SELECT p.enabled FROM koin_policies p WHERE p.scope='PER_USER' AND p.target_user_id=u.id ORDER BY p.version DESC LIMIT 1) AS override_enabled,(SELECT p.version FROM koin_policies p WHERE p.scope='PER_USER' AND p.target_user_id=u.id ORDER BY p.version DESC LIMIT 1) AS override_version,(SELECT p.starts_at FROM koin_policies p WHERE p.scope='PER_USER' AND p.target_user_id=u.id ORDER BY p.version DESC LIMIT 1) AS override_starts_at,(SELECT p.ends_at FROM koin_policies p WHERE p.scope='PER_USER' AND p.target_user_id=u.id ORDER BY p.version DESC LIMIT 1) AS override_ends_at FROM users u LEFT JOIN koin_accounts a ON a.user_id=u.id LEFT JOIN (SELECT user_id,COUNT(*) AS settled,SUM(CASE WHEN outcome='MENANG' THEN 1 ELSE 0 END) AS wins,SUM(CASE WHEN outcome='KALAH' THEN 1 ELSE 0 END) AS losses FROM koin_rounds WHERE status='SETTLED' GROUP BY user_id) r ON r.user_id=u.id WHERE u.role='user' AND u.status='ACTIVE' AND u.is_verified=1 AND (?='' OR u.id LIKE ? OR u.phone LIKE ? OR u.display_name LIKE ?) ORDER BY u.created_at DESC LIMIT 100").bind(q,like,like,like).all();
    return json({ok:true,users:rows.results||[]});
  }
  const userMatch=path.match(/^\/api\/admin\/winrate\/users\/([0-9a-f-]{36})$/i);
  if(userMatch&&method==='PUT'){
    const id=userMatch[1],target=await env.DB.prepare("SELECT id FROM users WHERE id=? AND role='user' AND status='ACTIVE' AND is_verified=1 LIMIT 1").bind(id).first();
    if(!target)return fail('Akun pemain tidak ditemukan atau tidak aktif.',404,'TARGET_USER_NOT_FOUND');
    return await policyUpdate(env,user,request,'PER_USER',id,await readJson(request));
  }
  if(path==='/api/admin/winrate/audit'&&method==='GET'){
    const rows=await env.DB.prepare('SELECT a.*,u.display_name AS actor_name,t.display_name AS target_name FROM koin_policy_audit a LEFT JOIN users u ON u.id=a.actor_user_id LEFT JOIN users t ON t.id=a.target_user_id ORDER BY a.created_at DESC LIMIT 300').all();
    return json({ok:true,logs:rows.results||[]});
  }
  if(path==='/api/admin/winrate/analytics'&&method==='GET'){
    const url=new URL(request.url),days=Math.max(1,Math.min(90,Number(url.searchParams.get('days')||7))),userId=String(url.searchParams.get('userId')||'').trim(),since=new Date(Date.now()-days*86400000).toISOString();
    const row=userId
      ? await env.DB.prepare("SELECT COUNT(*) AS settled,SUM(CASE WHEN outcome='MENANG' THEN 1 ELSE 0 END) AS wins,SUM(CASE WHEN outcome='KALAH' THEN 1 ELSE 0 END) AS losses FROM koin_rounds WHERE status='SETTLED' AND settled_at>=? AND user_id=?").bind(since,userId).first()
      : await env.DB.prepare("SELECT COUNT(*) AS settled,SUM(CASE WHEN outcome='MENANG' THEN 1 ELSE 0 END) AS wins,SUM(CASE WHEN outcome='KALAH' THEN 1 ELSE 0 END) AS losses FROM koin_rounds WHERE status='SETTLED' AND settled_at>=?").bind(since).first();
    const settled=Number(row?.settled||0),wins=Number(row?.wins||0);
    return json({ok:true,days,userId:userId||null,settled,wins,losses:Number(row?.losses||0),actualWinrate:settled?Number((wins/settled*100).toFixed(1)):null});
  }
  return fail('Endpoint Admin Winrate tidak ditemukan.',404,'NOT_FOUND');
}
async function memberKoin(request,env,user,path,method){
  if(user.role!=='user')return fail('Akun pemain diperlukan.',403,'FORBIDDEN');
  await ensureAccount(env,user.id);
  if(path==='/api/koin/account'&&method==='GET'){await reconcileDueRounds(env,user.id);return json({ok:true,account:await accountSnapshot(env,user.id),reconciliation:await ledgerReconciliation(env,user.id)});}
  if(path==='/api/koin/policy'&&method==='GET'){
    const policy=await resolvePolicy(env,user.id);
    if(!policy)return fail('Winrate Global belum tersedia.',503,'GLOBAL_POLICY_UNAVAILABLE');
    return json({ok:true,policy:{effectiveWinrate:policy.targetWinrate,source:policy.scope,policyVersion:policy.policyVersion,globalPolicyVersion:policy.globalPolicyVersion,userPolicyVersion:policy.userPolicyVersion,distributionMode:policy.distributionMode,batchSize:policy.batchSize,roundDurationSeconds:durationFromEnvironment(env),effectiveAt:policy.effectiveAt}});
  }
  if(path==='/api/koin/rounds'&&method==='POST')return await createRound(request,env,user,await readJson(request));
  if(path==='/api/koin/rounds/active'&&method==='GET'){
    await reconcileDueRounds(env,user.id);
    const rows=await env.DB.prepare("SELECT * FROM koin_rounds WHERE user_id=? AND status='ACTIVE' ORDER BY ends_at LIMIT 50").bind(user.id).all();
    return json({ok:true,rounds:(rows.results||[]).map(publicRound)});
  }
  if(path==='/api/koin/rounds'&&method==='GET'){
    await reconcileDueRounds(env,user.id);
    const url=new URL(request.url),status=String(url.searchParams.get('status')||'').toUpperCase(),limit=Math.max(1,Math.min(100,Number(url.searchParams.get('limit')||50)));
    const rows=status==='MENANG'||status==='KALAH'
      ? await env.DB.prepare("SELECT * FROM koin_rounds WHERE user_id=? AND status='SETTLED' AND outcome=? ORDER BY created_at DESC LIMIT ?").bind(user.id,status,limit).all()
      : await env.DB.prepare('SELECT * FROM koin_rounds WHERE user_id=? ORDER BY created_at DESC LIMIT ?').bind(user.id,limit).all();
    return json({ok:true,rounds:(rows.results||[]).map(publicRound)});
  }
  if(path==='/api/koin/ledger'&&method==='GET'){
    await reconcileDueRounds(env,user.id);
    const limit=Math.max(1,Math.min(100,Number(new URL(request.url).searchParams.get('limit')||50)));
    const rows=await env.DB.prepare('SELECT id,event_type,available_delta_cents,reserved_delta_cents,available_after_cents,reserved_after_cents,reference_type,reference_id,note,created_at FROM koin_ledger WHERE user_id=? ORDER BY created_at DESC LIMIT ?').bind(user.id,limit).all();
    return json({ok:true,entries:(rows.results||[]).map(r=>({...r,availableDelta:centsValue(r.available_delta_cents),inUseDelta:centsValue(r.reserved_delta_cents),availableAfter:centsValue(r.available_after_cents),inUseAfter:centsValue(r.reserved_after_cents)})),reconciliation:await ledgerReconciliation(env,user.id)});
  }
  if(path==='/api/koin/stats'&&method==='GET'){
    await reconcileDueRounds(env,user.id);
    const days=Math.max(1,Math.min(90,Number(new URL(request.url).searchParams.get('days')||7))),since=new Date(Date.now()-days*86400000).toISOString();
    const row=await env.DB.prepare("SELECT COUNT(*) AS settled,SUM(CASE WHEN outcome='MENANG' THEN 1 ELSE 0 END) AS wins,SUM(CASE WHEN outcome='KALAH' THEN 1 ELSE 0 END) AS losses,COALESCE(SUM(CASE WHEN outcome='MENANG' THEN payout_cents ELSE -stake_cents END),0) AS net_cents FROM koin_rounds WHERE user_id=? AND status='SETTLED' AND settled_at>=?").bind(user.id,since).first();
    const settled=Number(row?.settled||0),wins=Number(row?.wins||0);
    const netCents=Number(row?.net_cents||0),averageNetCents=settled?(netCents<0?-roundUpCents(-netCents,settled):roundUpCents(netCents,settled)):0;
    return json({ok:true,days,settled,wins,losses:Number(row?.losses||0),accuracy:settled?Number((wins/settled*100).toFixed(1)):null,averageNet:settled?centsValue(averageNetCents):null});
  }
  const detail=path.match(/^\/api\/koin\/rounds\/([0-9a-f-]{36})$/i);
  if(detail&&method==='GET'){
    await reconcileDueRounds(env,user.id);
    const row=await env.DB.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=? LIMIT 1').bind(detail[1],user.id).first();
    return row?json({ok:true,round:publicRound(row)}):fail('Ronde tidak ditemukan.',404,'ROUND_NOT_FOUND');
  }
  const settle=path.match(/^\/api\/koin\/rounds\/([0-9a-f-]{36})\/settle$/i);
  if(settle&&method==='POST'){
    const row=await settleRound(env,user.id,settle[1]);
    return row?json({ok:true,round:publicRound(row),account:await accountSnapshot(env,user.id)}):fail('Ronde tidak ditemukan.',404,'ROUND_NOT_FOUND');
  }
  return fail('Endpoint Koin tidak ditemukan.',404,'NOT_FOUND');
}
async function ownerKoin(request,env,user,path,method){
  if(user.role!=='owner')return fail('Akses Owner diperlukan.',403,'FORBIDDEN');
  if(path==='/api/owner/koin/accounts'&&method==='GET'){
    const rows=await env.DB.prepare("SELECT u.id,u.display_name,u.phone,COALESCE(a.available_cents,0) AS available_cents,COALESCE(a.reserved_cents,0) AS reserved_cents,COALESCE(a.version,0) AS version FROM users u LEFT JOIN koin_accounts a ON a.user_id=u.id WHERE u.role='user' AND u.status='ACTIVE' AND u.is_verified=1 ORDER BY u.created_at DESC LIMIT 300").all();
    return json({ok:true,accounts:(rows.results||[]).map(r=>({userId:r.id,displayName:r.display_name,phone:r.phone,total:centsValue(r.available_cents+r.reserved_cents),available:centsValue(r.available_cents),inUse:centsValue(r.reserved_cents),version:r.version}))});
  }
  if(path==='/api/owner/koin/allocate'&&method==='POST'){
    const body=await readJson(request),targetUserId=String(body.userId||'').trim(),reason=String(body.reason||'').trim().slice(0,240);
    if(!targetUserId||reason.length<10)return fail('User ID dan alasan alokasi minimal 10 karakter wajib diisi.',400,'INVALID_ALLOCATION');
    const target=await env.DB.prepare("SELECT id FROM users WHERE id=? AND role='user' AND status='ACTIVE' AND is_verified=1 LIMIT 1").bind(targetUserId).first();
    if(!target)return fail('Akun pemain tidak ditemukan atau tidak aktif.',404,'TARGET_USER_NOT_FOUND');
    const amount=toCents(body.amount);await ensureAccount(env,targetUserId);
    const ticket=await beginIdempotency(env,user.id,'koin-owner-allocation',request,{targetUserId,amount,reason});
    if(ticket.response)return json({...ticket.response,account:await accountSnapshot(env,targetUserId),replayed:true});
    if(ticket.recover?.targetUserId){
      const ledger=await env.DB.prepare("SELECT * FROM koin_ledger WHERE user_id=? AND idempotency_key=? AND event_type='ADMIN_ALLOCATION' LIMIT 1").bind(ticket.recover.targetUserId,'owner-allocation:'+ticket.key).first();
      if(ledger){const result={ok:true,userId:targetUserId,amount:centsValue(amount),account:await accountSnapshot(env,targetUserId),replayed:true};await completeIdempotency(env,user.id,ticket,result);return json(result);}
    }
    try{
      const now=nowIso();
      await env.DB.batch([
        env.DB.prepare('UPDATE koin_accounts SET available_cents=available_cents+?,version=version+1,updated_at=? WHERE user_id=?').bind(amount,now,targetUserId),
        env.DB.prepare("INSERT INTO koin_ledger(id,user_id,actor_user_id,event_type,available_delta_cents,reserved_delta_cents,available_after_cents,reserved_after_cents,reference_type,reference_id,idempotency_key,note) SELECT ?,?,?,'ADMIN_ALLOCATION',?,0,available_cents,reserved_cents,'OWNER_ALLOCATION',?,?,? FROM koin_accounts WHERE user_id=? AND changes()=1")
          .bind(uuid(),targetUserId,user.id,amount,ticket.key,'owner-allocation:'+ticket.key,reason,targetUserId),
        env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'KOIN_INITIAL_ALLOCATION','KOIN_ACCOUNT',?,? WHERE EXISTS(SELECT 1 FROM koin_ledger WHERE user_id=? AND idempotency_key=?)")
          .bind(uuid(),user.id,targetUserId,JSON.stringify({amountCents:amount,reason,requestId:ticket.key}),targetUserId,'owner-allocation:'+ticket.key)
      ]);
      const result={ok:true,userId:targetUserId,amount:centsValue(amount),account:await accountSnapshot(env,targetUserId)};
      await completeIdempotency(env,user.id,ticket,result);return json(result,201);
    }catch(error){await releaseIdempotency(env,user.id,ticket);throw error;}
  }
  return fail('Endpoint provisioning Koin tidak ditemukan.',404,'NOT_FOUND');
}
export async function handleKoinApi(request,env,user){
  const path=new URL(request.url).pathname,method=request.method.toUpperCase();
  if(path==='/api/admin/winrate'||path.startsWith('/api/admin/winrate/'))return await adminWinrate(request,env,user,path,method);
  if(path.startsWith('/api/owner/koin/'))return await ownerKoin(request,env,user,path,method);
  if(path.startsWith('/api/koin/'))return await memberKoin(request,env,user,path,method);
  return fail('Endpoint Koin tidak ditemukan.',404,'NOT_FOUND');
}

export async function handleKoinScheduled(env){
  const due=await env.DB.prepare("SELECT id,user_id FROM koin_rounds WHERE status='ACTIVE' AND ends_at<=? ORDER BY ends_at LIMIT 50").bind(nowIso()).all();
  let settled=0,failed=0;
  for(const row of due.results||[]){try{const result=await settleRound(env,row.user_id,row.id,null);if(result?.status==='SETTLED')settled++;}catch(error){failed++;console.error('Koin scheduled recovery deferred',row.id,error?.code||error?.message||error);}}
  return {scanned:(due.results||[]).length,settled,failed};
}
export {toCents,roundUpCents,centsValue,resolvePolicy,publicRound};
