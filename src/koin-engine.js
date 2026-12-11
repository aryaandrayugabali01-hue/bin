const COIN_SCALE = 100;
const MAX_BATCH_SIZE = 10000;
const SYMBOLS = Object.freeze([]);
function json(data,status){return new Response(JSON.stringify(data),{status:status||200,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});}
function fail(message,status,code){return json({ok:false,error:{code:code||'KOIN_REQUEST_FAILED',message:message}},status||400);}
function problem(message,status,code){const e=new Error(message);e.status=status||400;e.code=code||'KOIN_REQUEST_FAILED';return e;}
function uuid(){return crypto.randomUUID();}
async function digest(value){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(value)));return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');}
function validDate(value){const d=new Date(value);return Number.isFinite(d.getTime())?d.toISOString():null;}
function randomInt(max){if(!Number.isInteger(max)||max<1||max>0x100000000)throw new Error('Invalid random range');const range=0x100000000,limit=Math.floor(range/max)*max,word=new Uint32Array(1);let n;do{crypto.getRandomValues(word);n=word[0]}while(n>=limit);return n%max;}
function shuffle(values){const result=values.slice();for(let i=result.length-1;i>0;i--){const j=randomInt(i+1),v=result[i];result[i]=result[j];result[j]=v;}return result;}
export function parseCoinUnits(value){
 const text=String(value??'').trim().replace(',','.');
 if(!/^(?:0|[1-9]\d{0,12})(?:\.\d{1,8})?$/.test(text))throw problem('Nominal Koin tidak valid.',400,'INVALID_KOIN_AMOUNT');
 const parts=text.split('.'),whole=Number(parts[0]),fraction=parts[1]||'';
 const cents=Number((fraction+'00').slice(0,2))+(/[^0]/.test(fraction.slice(2))?1:0);
 const units=whole*COIN_SCALE+cents;
 if(units<=0)throw problem('Nominal Koin harus lebih besar dari nol.',400,'INVALID_KOIN_AMOUNT');
 if(!Number.isSafeInteger(units)||units>Math.floor(Number.MAX_SAFE_INTEGER/95))throw problem('Nominal Koin di luar batas perhitungan aman.',400,'KOIN_AMOUNT_OUT_OF_RANGE');
 return units;
}
export function formatCoinUnits(units){
 const n=Number(units||0);if(!Number.isSafeInteger(n))return '0.00';
 return (n<0?'-':'')+String(Math.floor(Math.abs(n)/100))+'.'+String(Math.abs(n)%100).padStart(2,'0');
}
export function ceilDivide(numerator,denominator){
 if(!Number.isSafeInteger(numerator)||numerator<0||!Number.isSafeInteger(denominator)||denominator<1)throw new Error('Invalid integer division');
 return Number((BigInt(numerator)+BigInt(denominator)-1n)/BigInt(denominator));
}
export function computeWinProfitUnits(stakeUnits,factorHundredths){
 if(!Number.isSafeInteger(stakeUnits)||stakeUnits<=0||!Number.isInteger(factorHundredths)||factorHundredths<89||factorHundredths>95)throw problem('Parameter hadiah kemenangan tidak valid.',400,'INVALID_KOIN_PAYOUT');
 if (!Number.isSafeInteger(stakeUnits * factorHundredths)) throw problem('Nominal hadiah terlalu besar untuk presisi aman.',400,'KOIN_PAYOUT_OUT_OF_RANGE');
 return ceilDivide(stakeUnits*factorHundredths,100);
}
function bpsFromPercent(value){
 const text=String(value??'').trim().replace(',','.');
 if(!/^(?:0|[1-9]\d?)(?:\.\d{1,2})?$|^100(?:\.0{1,2})?$/.test(text))throw problem('Target winrate 0–100%, maksimal dua angka desimal.',400,'INVALID_WINRATE');
 const p=text.split('.');return Number(p[0])*100+Number(((p[1]||'')+'00').slice(0,2));
}
function percentFromBps(value){return (Number(value||0)/100).toFixed(2).replace(/\.00$/,'');}
function scheduleActive(policy,now){
 const time=new Date(now).getTime();if(!Number.isFinite(time))return false;
 if(policy.effective_at&&new Date(policy.effective_at).getTime()>time)return false;
 if(policy.expires_at&&new Date(policy.expires_at).getTime()<=time)return false;
 const type=String(policy.schedule_type||'ALWAYS').toUpperCase();
 if(type==='ALWAYS'||type==='INHERIT'||type==='DAILY')return true;
 const day=new Date(time+7*60*60*1000).getUTCDay();
 if(type==='WEEKDAYS')return day>=1&&day<=5;
 if(type==='WEEKENDS')return day===0||day===6;
 return false;
}
export function resolvePolicyShape(globalPolicy,userPolicy,now){
 if(!globalPolicy||globalPolicy.status!=='ACTIVE'||!scheduleActive(globalPolicy,now)){
  return {available:false,reason:globalPolicy&&globalPolicy.status==='PAUSED'?'GLOBAL_PAUSED':'GLOBAL_POLICY_UNAVAILABLE'};
 }
 if(userPolicy&&userPolicy.status==='ACTIVE'&&scheduleActive(Object.assign({},userPolicy,{schedule_type:globalPolicy.schedule_type}),now)){
  return {available:true,scope:'PER_USER',targetBps:Number(userPolicy.target_bps),version:Number(userPolicy.version),effectiveAt:userPolicy.effective_at,
   globalVersion:Number(globalPolicy.version),userVersion:Number(userPolicy.version),mode:String(globalPolicy.distribution_mode),
   batchSize:Number(globalPolicy.batch_size||0),policyId:userPolicy.id,globalPolicyId:globalPolicy.id};
 }
 return {available:true,scope:'GLOBAL',targetBps:Number(globalPolicy.target_bps),version:Number(globalPolicy.version),effectiveAt:globalPolicy.effective_at,
  globalVersion:Number(globalPolicy.version),userVersion:null,mode:String(globalPolicy.distribution_mode),
  batchSize:Number(globalPolicy.batch_size||0),policyId:globalPolicy.id,globalPolicyId:globalPolicy.id};
}
async function latestPolicy(env,scope,key,now){
 return env.DB.prepare('SELECT * FROM koin_winrate_policies WHERE scope=? AND scope_key=? AND effective_at<=? ORDER BY version DESC LIMIT 1').bind(scope,key,now).first();
}
async function resolvePolicy(env,userId,now){
 const global=await latestPolicy(env,'GLOBAL','GLOBAL',now),perUser=await latestPolicy(env,'PER_USER',userId,now);
 return resolvePolicyShape(global,perUser,now);
}
async function ensureWallet(env,userId){
 await env.DB.prepare('INSERT OR IGNORE INTO koin_wallets(user_id,available_units,reserved_units) VALUES(?,0,0)').bind(userId).run();
}
function serialWallet(row){
 const available=Number(row&&row.available_units||0),reserved=Number(row&&row.reserved_units||0);
 return {availableUnits:available,reservedUnits:reserved,totalUnits:available+reserved,
  available:formatCoinUnits(available),reserved:formatCoinUnits(reserved),total:formatCoinUnits(available+reserved)};
}
function serialRound(row){
 if(!row)return null;
 return {id:row.id,symbol:row.symbol,direction:row.direction,stake:formatCoinUnits(row.stake_units),
  durationSeconds:Number(row.duration_seconds),status:row.status,outcome:row.outcome||null,
  profit:formatCoinUnits(row.profit_units||0),award:formatCoinUnits(row.award_units||0),
  payoutFactor:row.payout_factor_hundredths==null?null:'0.'+String(row.payout_factor_hundredths).padStart(2,'0'),
  policyScope:row.policy_scope,effectiveWinrate:percentFromBps(row.effective_winrate_bps),
  policyVersion:Number(row.policy_version),globalPolicyVersion:Number(row.global_policy_version),
  distributionMode:row.distribution_mode,batchId:row.batch_id||null,startedAt:row.started_at,dueAt:row.due_at,settledAt:row.settled_at};
}
async function settings(env){return env.DB.prepare('SELECT allowed_durations_json,allowed_symbols_json,updated_at FROM koin_game_settings WHERE singleton_id=1').first();}
async function getSummary(env,user){
 await ensureWallet(env,user.id);await settleDueRounds(env,50,user.id);
 const values=await Promise.all([
  env.DB.prepare('SELECT available_units,reserved_units FROM koin_wallets WHERE user_id=?').bind(user.id).first(),
  env.DB.prepare("SELECT COUNT(*) AS total,SUM(CASE WHEN outcome='MENANG' THEN 1 ELSE 0 END) AS wins,SUM(CASE WHEN outcome='KALAH' THEN 1 ELSE 0 END) AS losses,SUM(CASE WHEN status='ACTIVE' THEN 1 ELSE 0 END) AS active FROM koin_rounds WHERE user_id=?").bind(user.id).first(),
  env.DB.prepare('SELECT * FROM koin_rounds WHERE user_id=? ORDER BY created_at DESC LIMIT 20').bind(user.id).all(),
  settings(env),resolvePolicy(env,user.id,new Date().toISOString()),env.DB.prepare('SELECT event_type,available_delta,reserved_delta,note,created_at FROM koin_ledger WHERE user_id=? ORDER BY created_at DESC LIMIT 50').bind(user.id).all()
 ]);
 const wallet=serialWallet(values[0]),agg=values[1]||{},cfg=values[3]||{};
 let durations=[],symbols=SYMBOLS.slice();
 try{durations=JSON.parse(cfg.allowed_durations_json||'[]')}catch{}
 try{symbols=JSON.parse(cfg.allowed_symbols_json||JSON.stringify(SYMBOLS))}catch{}
 const played=Number(agg.wins||0)+Number(agg.losses||0);
 return {ok:true,wallet,stats:{totalRounds:Number(agg.total||0),wins:Number(agg.wins||0),losses:Number(agg.losses||0),activeRounds:Number(agg.active||0),
  winrateActual:played?Number(agg.wins||0)/played*100:null},
  policy:values[4].available?{configured:true,scope:values[4].scope,targetBps:values[4].targetBps,target:percentFromBps(values[4].targetBps),version:values[4].version,mode:values[4].mode,globalVersion:values[4].globalVersion}:{configured:false,reason:values[4].reason},
  settings:{allowedDurations:Array.isArray(durations)?durations:[],allowedSymbols:Array.isArray(symbols)?symbols:[],durationsConfigured:Array.isArray(durations)&&durations.length>0},
  rounds:(values[2].results||[]).map(serialRound)};
}
function requestKey(request){
 const key=String(request.headers.get('Idempotency-Key')||'').trim();
 if(!/^[A-Za-z0-9._:-]{16,128}$/.test(key))throw problem('Idempotency-Key wajib 16–128 karakter.',400,'MISSING_OR_INVALID_IDEMPOTENCY_KEY');
 return key;
}
async function makeBatch(env,policy){
 const scopeKey=policy.scope==='PER_USER'?'PER_USER:'+policy.targetUserId+':GLOBAL:'+policy.globalVersion:'GLOBAL';
 await env.DB.prepare('INSERT OR IGNORE INTO koin_batch_counters(scope,scope_key,policy_version,next_batch_no,carried_remainder_bps) VALUES(?,?,?,0,0)')
  .bind(policy.scope,scopeKey,policy.version).run();
 for(let attempt=0;attempt<5;attempt++){
  const counter=await env.DB.prepare('SELECT next_batch_no,carried_remainder_bps FROM koin_batch_counters WHERE scope=? AND scope_key=? AND policy_version=?')
   .bind(policy.scope,scopeKey,policy.version).first();
  const previousNo=Number(counter&&counter.next_batch_no||0);
  const carried=Number(counter&&counter.carried_remainder_bps||0);
  const batchNo=previousNo+1,batchId=uuid(),size=Number(policy.batchSize);
  const rawTotal=size*Number(policy.targetBps)+carried;
  const quota=Math.floor(rawTotal/10000),remainder=rawTotal%10000;
  const outcomes=shuffle(new Array(quota).fill('MENANG').concat(new Array(size-quota).fill('KALAH')));
  const result=await env.DB.batch([
   env.DB.prepare('UPDATE koin_batch_counters SET next_batch_no=?,carried_remainder_bps=? WHERE scope=? AND scope_key=? AND policy_version=? AND next_batch_no=? AND carried_remainder_bps=?')
    .bind(batchNo,remainder,policy.scope,scopeKey,policy.version,previousNo,carried),
   env.DB.prepare("INSERT INTO koin_policy_batches(id,scope,scope_key,policy_version,batch_no,batch_size,win_quota,rounding_remainder_bps,used_count,status) SELECT ?,?,?,?,?,?,?,?,0,'OPEN' WHERE changes()=1")
    .bind(batchId,policy.scope,scopeKey,policy.version,batchNo,size,quota,remainder),
   env.DB.prepare("INSERT INTO koin_batch_slots(id,batch_id,slot_index,outcome) SELECT lower(hex(randomblob(16))),?,CAST(key AS INTEGER),value FROM json_each(?) WHERE EXISTS(SELECT 1 FROM koin_policy_batches WHERE id=?)")
    .bind(batchId,JSON.stringify(outcomes),batchId)
  ]);
  if(result[0]?.meta?.changes>0&&result[1]?.meta?.changes>0&&result[2]?.meta?.changes===size)return batchId;
 }
 throw problem('Batch sedang dibuat oleh proses lain. Permintaan ronde belum diproses; coba lagi dengan Idempotency-Key baru.',409,'KOIN_BATCH_CONCURRENCY');
}
async function findBatch(env,policy){
 const key=policy.scope==='PER_USER'?'PER_USER:'+policy.targetUserId+':GLOBAL:'+policy.globalVersion:'GLOBAL';
 const query=()=>env.DB.prepare("SELECT id FROM koin_policy_batches WHERE scope=? AND scope_key=? AND policy_version=? AND status='OPEN' AND used_count<batch_size ORDER BY batch_no DESC LIMIT 1").bind(policy.scope,key,policy.version).first();
 const row=await query();if(row)return row.id;
 try{return await makeBatch(env,policy);}catch(error){const concurrent=await query();if(concurrent)return concurrent.id;throw error;}
}
async function createRound(request,env,user){
 await ensureWallet(env,user.id);
 const body=await request.json().catch(()=>{throw problem('Format data ronde tidak valid.',400,'INVALID_JSON')});
 const key=requestKey(request),symbol=String(body.symbol||'').trim().toUpperCase(),direction=String(body.direction||'').trim().toUpperCase();
 const duration=Number(body.durationSeconds),stake=parseCoinUnits(body.amount);
 const requestHash=await digest(JSON.stringify({symbol:symbol,direction:direction,duration:duration,stake:stake}));
 const old=await env.DB.prepare('SELECT * FROM koin_rounds WHERE user_id=? AND request_key=? LIMIT 1').bind(user.id,key).first();
 if(old){if(old.request_hash!==requestHash)throw problem('Idempotency-Key dipakai untuk data berbeda.',409,'IDEMPOTENCY_KEY_REUSED');return json({ok:true,replayed:true,round:serialRound(old)});}
 const cfg=await settings(env);let durations=[],symbols=[];
 try{durations=JSON.parse(cfg&&cfg.allowed_durations_json||'[]')}catch{}
 try{symbols=JSON.parse(cfg&&cfg.allowed_symbols_json||'[]')}catch{}
 if(!Array.isArray(durations)||durations.length===0)throw problem('Durasi ronde belum ditetapkan Owner. Pembukaan ronde masih dinonaktifkan.',409,'KOIN_DURATION_NOT_CONFIGURED');
 if(!durations.includes(duration))throw problem('Durasi ronde tidak tersedia.',400,'INVALID_KOIN_DURATION');
 if(!Array.isArray(symbols)||symbols.length===0||!symbols.includes(symbol))throw problem('Grafik referensi belum dikonfigurasi Owner.',409,'KOIN_SYMBOL_NOT_CONFIGURED');
 if(direction!=='NAIK'&&direction!=='TURUN')throw problem('Arah harus NAIK atau TURUN.',400,'INVALID_KOIN_DIRECTION');
 const now=new Date().toISOString(),resolved=await resolvePolicy(env,user.id,now);
 if(!resolved.available)throw problem('Policy Winrate Global belum aktif atau sedang dijeda.',409,resolved.reason||'KOIN_POLICY_UNAVAILABLE');
 const policy=Object.assign({},resolved,{targetUserId:user.id});
 let batchId=null,planned=null,draw=null;
 if(policy.mode==='BATCH_QUOTA'){
  if(!Number.isInteger(policy.batchSize)||policy.batchSize<1||policy.batchSize>MAX_BATCH_SIZE)throw problem('Ukuran batch policy tidak valid.',409,'INVALID_BATCH_POLICY');
  batchId=await findBatch(env,policy);
 }else{draw=randomInt(10000);planned=draw<policy.targetBps?'MENANG':'KALAH';}
 const id=uuid(),due=new Date(Date.now()+duration*1000).toISOString();
 const walletSql='UPDATE koin_wallets SET available_units=available_units-?,reserved_units=reserved_units+?,updated_at=? WHERE user_id=? AND available_units>=?';
 const walletUpdate=env.DB.prepare(walletSql).bind(stake,stake,now,user.id,stake);
 const roundInsert=batchId
  ?env.DB.prepare(`INSERT INTO koin_rounds(id,user_id,symbol,direction,stake_units,duration_seconds,status,planned_outcome,outcome_random_value,policy_scope,effective_winrate_bps,policy_version,global_policy_version,user_policy_version,distribution_mode,batch_id,batch_slot_index,request_key,request_hash,started_at,due_at,policy_effective_at,policy_target_user_id)
    SELECT ?,?,?,?,?,?,'ACTIVE',slot.outcome,NULL,?,?,?,?,?,?,?,slot.slot_index,?,?,?,?,?,?
    FROM koin_batch_slots slot WHERE slot.batch_id=? AND slot.round_id=? AND changes()=1`)
    .bind(id,user.id,symbol,direction,stake,duration,policy.scope,policy.targetBps,policy.version,policy.globalVersion,policy.userVersion,policy.mode,batchId,key,requestHash,now,due,policy.effectiveAt,policy.scope==='PER_USER'?user.id:null,batchId,id)
  :env.DB.prepare(`INSERT INTO koin_rounds(id,user_id,symbol,direction,stake_units,duration_seconds,status,planned_outcome,outcome_random_value,policy_scope,effective_winrate_bps,policy_version,global_policy_version,user_policy_version,distribution_mode,batch_id,batch_slot_index,request_key,request_hash,started_at,due_at,policy_effective_at,policy_target_user_id)
    SELECT ?,?,?,?,?,?,'ACTIVE',?,?,?,?,?,?,?,?,?,NULL,?,?,?,?,?,? WHERE changes()=1`)
    .bind(id,user.id,symbol,direction,stake,duration,planned,draw,policy.scope,policy.targetBps,policy.version,policy.globalVersion,policy.userVersion,policy.mode,null,key,requestHash,now,due,policy.effectiveAt,policy.scope==='PER_USER'?user.id:null);
 const statements=[walletUpdate];
 if(batchId){
  statements.push(env.DB.prepare(`UPDATE koin_batch_slots SET round_id=?,claimed_at=?
    WHERE id=(SELECT id FROM koin_batch_slots WHERE batch_id=? AND round_id IS NULL ORDER BY slot_index LIMIT 1)
    AND changes()=1`).bind(id,now,batchId));
 }
 statements.push(roundInsert);
 if(batchId){
  statements.push(env.DB.prepare(`UPDATE koin_policy_batches SET used_count=(SELECT COUNT(*) FROM koin_batch_slots WHERE batch_id=? AND round_id IS NOT NULL),
    status=CASE WHEN (SELECT COUNT(*) FROM koin_batch_slots WHERE batch_id=? AND round_id IS NOT NULL)>=batch_size THEN 'COMPLETE' ELSE 'OPEN' END
    WHERE id=?`).bind(batchId,batchId,batchId));
 }
 statements.push(
  env.DB.prepare(`INSERT INTO koin_ledger(id,user_id,event_type,amount_units,available_delta,reserved_delta,reference_type,reference_id,idempotency_key,actor_user_id,note,metadata_json)
    VALUES(?,?,'ROUND_RESERVED',?, ?,?,'ROUND',?,?,?, ?,?)`)
   .bind(uuid(),user.id,stake,-stake,stake,id,'round-reserve:'+id,user.id,'Koin direservasi untuk ronde',JSON.stringify({scope:policy.scope,policyVersion:policy.version})),
  env.DB.prepare(`INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json)
    SELECT ?,?,'KOIN_ROUND_CREATED','KOIN_ROUND',?,? WHERE EXISTS(SELECT 1 FROM koin_ledger WHERE reference_type='ROUND' AND reference_id=? AND event_type='ROUND_RESERVED')`)
   .bind(uuid(),user.id,id,JSON.stringify({policyScope:policy.scope,policyVersion:policy.version,stake:formatCoinUnits(stake)}),id)
 );
 let result;
 try{
  result=await env.DB.batch(statements);
 }catch(batchError){
  const replay=await env.DB.prepare('SELECT * FROM koin_rounds WHERE user_id=? AND request_key=? LIMIT 1').bind(user.id,key).first();
  if(replay){
   if(replay.request_hash!==requestHash)throw problem('Idempotency-Key sudah digunakan untuk permintaan ronde berbeda.',409,'IDEMPOTENCY_KEY_REUSED');
   return json({ok:true,replayed:true,round:serialRound(replay)});
  }
  const currentWallet=await env.DB.prepare('SELECT available_units FROM koin_wallets WHERE user_id=?').bind(user.id).first();
  if(!currentWallet||Number(currentWallet.available_units)<stake)throw problem('Koin tersedia tidak mencukupi.',409,'INSUFFICIENT_KOIN');
  throw problem('Reservasi ronde gagal secara atomik. Tidak ada perubahan saldo yang dipertahankan; kirim ulang permintaan dengan kunci idempotensi yang sama.',409,'KOIN_ROUND_RECONCILIATION_REQUIRED');
 }
 const roundResultIndex=batchId?2:1,ledgerResultIndex=batchId?4:2;
 if(!(result[0]?.meta?.changes>0)||!(result[roundResultIndex]?.meta?.changes>0)||!(result[ledgerResultIndex]?.meta?.changes>0)){
  throw problem('Reservasi Koin tidak tercatat utuh. Tidak ada ronde yang dapat digunakan.',409,'KOIN_ROUND_RECONCILIATION_REQUIRED');
 }
 const saved=await env.DB.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=?').bind(id,user.id).first();
 return json({ok:true,round:serialRound(saved)},201);
}
async function listRounds(env,userId,url){
 await settleDueRounds(env,50,userId);
 const status=String(url.searchParams.get('status')||'').toUpperCase();
 const rows=(status==='MENANG'||status==='KALAH')
  ?await env.DB.prepare('SELECT * FROM koin_rounds WHERE user_id=? AND outcome=? ORDER BY created_at DESC LIMIT 100').bind(userId,status).all()
  :await env.DB.prepare('SELECT * FROM koin_rounds WHERE user_id=? ORDER BY created_at DESC LIMIT 100').bind(userId).all();
 return json({ok:true,rounds:(rows.results||[]).map(serialRound)});
}
async function roundDetail(env,userId,id){
 const row=await env.DB.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=?').bind(id,userId).first();
 if(!row)return fail('Ronde tidak ditemukan.',404,'KOIN_ROUND_NOT_FOUND');
 const ledger=await env.DB.prepare('SELECT event_type,available_delta,reserved_delta,note,created_at FROM koin_ledger WHERE user_id=? AND reference_type=? AND reference_id=? ORDER BY created_at').bind(userId,'ROUND',id).all();
 return json({ok:true,round:serialRound(row),ledger:(ledger.results||[]).map(x=>({type:x.event_type,availableDelta:formatCoinUnits(x.available_delta),reservedDelta:formatCoinUnits(x.reserved_delta),note:x.note,createdAt:x.created_at}))});
}
async function summary(env,user){
 await ensureWallet(env,user.id);await settleDueRounds(env,50,user.id);
 const data=await Promise.all([
  env.DB.prepare('SELECT available_units,reserved_units FROM koin_wallets WHERE user_id=?').bind(user.id).first(),
  env.DB.prepare("SELECT COUNT(*) AS total,SUM(CASE WHEN outcome='MENANG' THEN 1 ELSE 0 END) AS wins,SUM(CASE WHEN outcome='KALAH' THEN 1 ELSE 0 END) AS losses,SUM(CASE WHEN status='ACTIVE' THEN 1 ELSE 0 END) AS active FROM koin_rounds WHERE user_id=?").bind(user.id).first(),
  env.DB.prepare('SELECT * FROM koin_rounds WHERE user_id=? ORDER BY created_at DESC LIMIT 20').bind(user.id).all(),
  settings(env),resolvePolicy(env,user.id,new Date().toISOString()),
  env.DB.prepare('SELECT event_type,available_delta,reserved_delta,note,created_at FROM koin_ledger WHERE user_id=? ORDER BY created_at DESC LIMIT 50').bind(user.id).all()
 ]);
 const wallet=serialWallet(data[0]),agg=data[1]||{},cfg=data[3]||{};
 let durations=[],symbols=SYMBOLS.slice();try{durations=JSON.parse(cfg.allowed_durations_json||'[]')}catch{}try{symbols=JSON.parse(cfg.allowed_symbols_json||JSON.stringify(SYMBOLS))}catch{}
 const played=Number(agg.wins||0)+Number(agg.losses||0);
 return json({ok:true,wallet,stats:{totalRounds:Number(agg.total||0),wins:Number(agg.wins||0),losses:Number(agg.losses||0),activeRounds:Number(agg.active||0),winrateActual:played?Number(agg.wins||0)/played*100:null},
  policy:data[4].available?{configured:true,scope:data[4].scope,source:data[4].scope,targetBps:data[4].targetBps,targetWinrate:percentFromBps(data[4].targetBps),target:percentFromBps(data[4].targetBps),version:data[4].version,globalVersion:data[4].globalVersion,userVersion:data[4].userVersion,mode:data[4].mode,effectiveAt:data[4].effectiveAt}:{configured:false,reason:data[4].reason},
  settings:{allowedDurations:Array.isArray(durations)?durations:[],allowedSymbols:Array.isArray(symbols)?symbols:[]},rounds:(data[2].results||[]).map(serialRound),ledger:(data[5].results||[]).map(x=>({eventType:x.event_type,availableDelta:formatCoinUnits(x.available_delta),reservedDelta:formatCoinUnits(x.reserved_delta),note:x.note,createdAt:x.created_at}))});
}
function serializePolicy(row){return {id:row.id,scope:row.scope,userId:row.target_user_id||null,targetWinrate:percentFromBps(row.target_bps),targetBps:Number(row.target_bps),distributionMode:row.distribution_mode,batchSize:row.batch_size==null?null:Number(row.batch_size),scheduleType:row.schedule_type,effectiveAt:row.effective_at,expiresAt:row.expires_at,status:row.status,version:Number(row.version),reason:row.reason,createdAt:row.created_at};}
async function updatePolicy(request,env,admin){
 const body=await request.json().catch(()=>{throw problem('Format policy tidak valid.',400,'INVALID_JSON')});
 const key=String(request.headers.get('Idempotency-Key')||'').trim();
 if(!/^[A-Za-z0-9._:-]{16,128}$/.test(key))throw problem('Idempotency-Key wajib 16–128 karakter.',400,'MISSING_OR_INVALID_IDEMPOTENCY_KEY');
 const scope=String(body.scope||'').toUpperCase();if(scope!=='GLOBAL'&&scope!=='PER_USER')throw problem('Scope harus GLOBAL atau PER_USER.',400,'INVALID_POLICY_SCOPE');
 const userId=scope==='PER_USER'?String(body.userId||'').trim():'',scopeKey=scope==='GLOBAL'?'GLOBAL':userId;
 if(scope==='PER_USER'&&!await env.DB.prepare("SELECT id FROM users WHERE id=? AND role='user' AND status='ACTIVE' AND is_verified=1").bind(userId).first())throw problem('Per User hanya dapat diberikan kepada Member aktif yang sudah terverifikasi.',404,'KOIN_TARGET_USER_NOT_VERIFIED');
 const bps=bpsFromPercent(body.targetWinrate),reason=String(body.reason||'').trim();
 if(reason.length<5||reason.length>500)throw problem('Alasan perubahan wajib 5–500 karakter.',400,'POLICY_REASON_REQUIRED');
 const now=new Date().toISOString(),requestedEffective=body.effectiveAt?validDate(body.effectiveAt):null,effective=requestedEffective||now,expires=body.expiresAt?validDate(body.expiresAt):null;
 if((body.effectiveAt&&!requestedEffective)||(body.expiresAt&&!expires)||(expires&&expires<=effective))throw problem('Waktu efektif tidak valid.',400,'INVALID_POLICY_TIME');
 let mode='INHERIT',batchSize=null,schedule='INHERIT',status=String(body.status||'ACTIVE').toUpperCase();
 if(scope==='GLOBAL'){
  mode=String(body.distributionMode||'PROBABILITY').toUpperCase();batchSize=mode==='BATCH_QUOTA'?Number(body.batchSize):null;
  schedule=String(body.scheduleType||'ALWAYS').toUpperCase();
  if(!['PROBABILITY','BATCH_QUOTA'].includes(mode)||!['ALWAYS','DAILY','WEEKDAYS','WEEKENDS'].includes(schedule))throw problem('Mode atau jadwal policy tidak valid.',400,'INVALID_POLICY_CONFIGURATION');
  if(mode==='BATCH_QUOTA'&&(!Number.isInteger(batchSize)||batchSize<1||batchSize>MAX_BATCH_SIZE))throw problem('Ukuran batch harus 1–10.000.',400,'INVALID_BATCH_SIZE');
  if(!['ACTIVE','PAUSED','DISABLED'].includes(status))throw problem('Status Global tidak valid.',400,'INVALID_POLICY_STATUS');
 }else{
  if(!['ACTIVE','DISABLED'].includes(status))throw problem('Status Per User tidak valid.',400,'INVALID_POLICY_STATUS');
  const global=await latestPolicy(env,'GLOBAL','GLOBAL',now);
  if(!global)throw problem('Policy Global harus dibuat sebelum override Per User.',409,'GLOBAL_POLICY_REQUIRED');
  if(status==='ACTIVE'&&global.status!=='ACTIVE')throw problem('Policy Per User tidak dapat aktif ketika Global sedang dijeda atau dinonaktifkan.',409,'GLOBAL_POLICY_REQUIRED');
 }
 const hash=await digest(JSON.stringify({scope:scope,scopeKey:scopeKey,bps:bps,status:status,mode:mode,batchSize:batchSize,schedule:schedule,effective:requestedEffective,expires:expires,reason:reason}));
 const old=await env.DB.prepare('SELECT * FROM koin_winrate_policies WHERE scope=? AND scope_key=? AND idempotency_key=?').bind(scope,scopeKey,key).first();
 if(old){if(old.request_hash!==hash)throw problem('Idempotency-Key sudah dipakai untuk policy berbeda.',409,'IDEMPOTENCY_KEY_REUSED');return json({ok:true,replayed:true,policy:serializePolicy(old)});}
 if(scope==='PER_USER'){const g=await latestPolicy(env,'GLOBAL','GLOBAL',now);mode='INHERIT';batchSize=null;schedule='INHERIT';}
 const previous=await env.DB.prepare('SELECT * FROM koin_winrate_policies WHERE scope=? AND scope_key=? ORDER BY version DESC LIMIT 1').bind(scope,scopeKey).first();
 const version=Number(previous&&previous.version||0)+1,id=uuid();
 const previousJson=previous?JSON.stringify(serializePolicy(previous)):null;
 const nextJson=JSON.stringify({scope:scope,userId:userId||null,targetBps:bps,status:status,distributionMode:mode,batchSize:batchSize,scheduleType:schedule,effectiveAt:effective,expiresAt:expires,version:version});
 const rows=await env.DB.batch([
  env.DB.prepare('INSERT INTO koin_winrate_policies(id,scope,scope_key,target_user_id,target_bps,distribution_mode,batch_size,schedule_type,effective_at,expires_at,status,version,actor_user_id,reason,idempotency_key,request_hash) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
   .bind(id,scope,scopeKey,scope==='PER_USER'?userId:null,bps,mode,batchSize,schedule,effective,expires,status,version,admin.id,reason,key,hash),
  env.DB.prepare('INSERT INTO koin_policy_audit(id,policy_id,actor_user_id,scope,target_user_id,action,previous_json,next_json,reason,effective_at,policy_version,request_id) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)')
   .bind(uuid(),id,admin.id,scope,userId||null,status==='PAUSED'?'PAUSE_GLOBAL':status==='DISABLED'?'DISABLE_POLICY':'UPSERT_POLICY',previousJson,nextJson,reason,effective,version,key),
  env.DB.prepare('INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) VALUES(?,?,?,?,?,?)')
   .bind(uuid(),admin.id,'KOIN_WINRATE_POLICY_UPDATED','KOIN_WINRATE_POLICY',id,JSON.stringify({scope:scope,userId:userId||null,version:version,reason:reason,requestId:key}))
 ]);
 if(!(rows[0]?.meta?.changes>0)||!(rows[1]?.meta?.changes>0))throw problem('Policy tidak tersimpan lengkap.',500,'KOIN_POLICY_COMMIT_FAILED');
 const saved=await env.DB.prepare('SELECT * FROM koin_winrate_policies WHERE id=?').bind(id).first();
 return json({ok:true,policy:serializePolicy(saved)},201);
}
async function adminPolicies(env){
 const global=await latestPolicy(env,'GLOBAL','GLOBAL',new Date().toISOString());
 const per=await env.DB.prepare("SELECT p.*,u.display_name,u.phone,u.email FROM koin_winrate_policies p LEFT JOIN users u ON u.id=p.target_user_id WHERE p.scope='PER_USER' AND p.version=(SELECT MAX(x.version) FROM koin_winrate_policies x WHERE x.scope=p.scope AND x.scope_key=p.scope_key) ORDER BY p.created_at DESC LIMIT 200").all();
 return json({ok:true,global:global?serializePolicy(global):null,users:(per.results||[]).map(x=>Object.assign(serializePolicy(x),{displayName:x.display_name,contact:x.phone||x.email}))});
}
async function adminAnalytics(env){
 const x=await env.DB.prepare("SELECT COUNT(*) AS total,SUM(CASE WHEN outcome='MENANG' THEN 1 ELSE 0 END) AS wins,SUM(CASE WHEN outcome='KALAH' THEN 1 ELSE 0 END) AS losses,SUM(CASE WHEN status='ACTIVE' THEN 1 ELSE 0 END) AS active FROM koin_rounds").first();
 const y=await env.DB.prepare("SELECT COUNT(*) AS provisioned,COALESCE(SUM(available_units+reserved_units),0) AS balance FROM koin_wallets").first();
 const played=Number(x.wins||0)+Number(x.losses||0);
 return json({ok:true,rounds:{total:Number(x.total||0),wins:Number(x.wins||0),losses:Number(x.losses||0),active:Number(x.active||0),actualWinrate:played?Number(x.wins||0)/played*100:null},wallets:{provisioned:Number(y.provisioned||0),totalUnits:Number(y.balance||0)}});
}
async function ownerSettings(request,env,owner){
 if(request.method==='GET'){
  const row=await settings(env);let durations=[],symbols=[];try{durations=JSON.parse(row.allowed_durations_json||'[]')}catch{}try{symbols=JSON.parse(row.allowed_symbols_json||'[]')}catch{}
  return json({ok:true,settings:{allowedDurations:durations,allowedSymbols:symbols,updatedAt:row.updated_at}});
 }
 const body=await request.json().catch(()=>{throw problem('Format pengaturan tidak valid.',400,'INVALID_JSON')});
 const durations=Array.isArray(body.allowedDurations)?body.allowedDurations.map(Number):[];
 if(durations.length>8||durations.some(x=>!Number.isSafeInteger(x)||x<1||x>604800)||new Set(durations).size!==durations.length)throw problem('Durasi harus berupa bilangan detik unik. Maksimal delapan nilai.',400,'INVALID_KOIN_DURATIONS');
 const reason=String(body.reason||'').trim();if(reason.length<5)throw problem('Alasan perubahan durasi wajib diisi.',400,'KOIN_SETTINGS_REASON_REQUIRED');
 const symbols=Array.isArray(body.allowedSymbols)?body.allowedSymbols.map(x=>String(x).trim().toUpperCase()).filter(Boolean):[];
   if(symbols.length>12||symbols.some(x=>!/^[A-Z0-9][A-Z0-9/_-]{1,23}$/.test(x))||new Set(symbols).size!==symbols.length)throw problem('Daftar grafik harus berisi simbol unik yang valid, maksimal 12.',400,'INVALID_KOIN_SYMBOLS');
   const before=await settings(env),now=new Date().toISOString();
 const result=await env.DB.batch([
  env.DB.prepare('UPDATE koin_game_settings SET allowed_durations_json=?,allowed_symbols_json=?,updated_at=?,updated_by=? WHERE singleton_id=1').bind(JSON.stringify(durations),JSON.stringify(symbols),now,owner.id),
  env.DB.prepare("INSERT INTO koin_settings_audit(id,actor_user_id,setting_key,previous_json,next_json,reason) SELECT ?,?,'allowed_durations',?,?,? WHERE changes()=1").bind(uuid(),owner.id,before.allowed_durations_json,JSON.stringify(durations),reason),
  env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'KOIN_GAME_DURATIONS_UPDATED','KOIN_SETTINGS','singleton',? WHERE changes()=1").bind(uuid(),owner.id,JSON.stringify({durations:durations,symbols:symbols,reason:reason}))
 ]);
 if(!(result[0]?.meta?.changes>0)||!(result[1]?.meta?.changes>0))throw problem('Pengaturan durasi gagal disimpan.',500,'KOIN_SETTINGS_UPDATE_FAILED');
 return json({ok:true,settings:{allowedDurations:durations,allowedSymbols:symbols,updatedAt:now}});
}
async function ownerProvision(request,env,owner){
 const body=await request.json().catch(()=>{throw problem('Format alokasi tidak valid.',400,'INVALID_JSON')});
 const key=String(request.headers.get('Idempotency-Key')||'').trim();
 if(!/^[A-Za-z0-9._:-]{16,128}$/.test(key))throw problem('Idempotency-Key wajib 16–128 karakter.',400,'MISSING_OR_INVALID_IDEMPOTENCY_KEY');
 const userId=String(body.userId||'').trim(),amount=parseCoinUnits(body.amount),reason=String(body.reason||'').trim();
 if(!userId||reason.length<5||reason.length>500)throw problem('Member tujuan dan alasan alokasi wajib 5–500 karakter.',400,'KOIN_ALLOCATION_INVALID');
 const member=await env.DB.prepare("SELECT id FROM users WHERE id=? AND role='user' AND status='ACTIVE'").bind(userId).first();
 if(!member)throw problem('Member aktif tidak ditemukan.',404,'KOIN_TARGET_USER_NOT_FOUND');
 const idem='owner-allocation:'+key,old=await env.DB.prepare('SELECT id,amount_units,note FROM koin_ledger WHERE user_id=? AND idempotency_key=?').bind(userId,idem).first();
 if(old){if(Number(old.amount_units)!==amount||String(old.note||'')!==reason)throw problem('Idempotency-Key dipakai untuk alokasi berbeda.',409,'IDEMPOTENCY_KEY_REUSED');return json({ok:true,replayed:true,ledgerId:old.id});}
 await ensureWallet(env,userId);const id=uuid(),now=new Date().toISOString();
 const rows=await env.DB.batch([
  env.DB.prepare('UPDATE koin_wallets SET available_units=available_units+?,updated_at=? WHERE user_id=? AND available_units+reserved_units<=9007199254740991-?').bind(amount,now,userId,amount),
  env.DB.prepare("INSERT INTO koin_ledger(id,user_id,event_type,amount_units,available_delta,reserved_delta,reference_type,reference_id,idempotency_key,actor_user_id,note,metadata_json) SELECT ?,?,'ALLOCATION',?,?,0,'ALLOCATION',?,?,?,?,? WHERE changes()=1")
   .bind(id,userId,amount,amount,id,idem,owner.id,reason,JSON.stringify({source:'OWNER',requestId:key})),
  env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'KOIN_ALLOCATION_GRANTED','KOIN_WALLET',?,? WHERE EXISTS(SELECT 1 FROM koin_ledger WHERE id=?)")
   .bind(uuid(),owner.id,userId,JSON.stringify({amount:formatCoinUnits(amount),reason:reason}),id)
 ]);
 if(!(rows[0]?.meta?.changes>0)||!(rows[1]?.meta?.changes>0))throw problem('Alokasi Koin gagal dicatat. Saldo tidak boleh berubah tanpa ledger.',409,'KOIN_ALLOCATION_COMMIT_FAILED');
 return json({ok:true,ledgerId:id,amount:formatCoinUnits(amount)},201);
}
async function settleOne(env,id,now){
 const row=await env.DB.prepare("SELECT * FROM koin_rounds WHERE id=? AND status='ACTIVE' AND due_at<=?").bind(id,now).first();
 if(!row)return false;
 const win=row.planned_outcome==='MENANG',factor=win?89+randomInt(7):null,profit=win?computeWinProfitUnits(Number(row.stake_units),factor):0;
 const award=win?Number(row.stake_units)+profit:0,key='round-settlement:'+id,deltaAvailable=award;
 const result=await env.DB.batch([
  env.DB.prepare("UPDATE koin_rounds SET status='PROCESSING' WHERE id=? AND status='ACTIVE' AND due_at<=?").bind(id,now),
  env.DB.prepare("UPDATE koin_wallets SET available_units=available_units+?,reserved_units=reserved_units-?,updated_at=? WHERE user_id=? AND reserved_units>=? AND available_units<=9007199254740991-reserved_units-? AND EXISTS(SELECT 1 FROM koin_rounds WHERE id=? AND status='PROCESSING')")
   .bind(deltaAvailable,row.stake_units,now,row.user_id,row.stake_units,profit,id),
  env.DB.prepare("INSERT INTO koin_ledger(id,user_id,event_type,amount_units,available_delta,reserved_delta,reference_type,reference_id,idempotency_key,actor_user_id,note,metadata_json) SELECT ?,?,?,?,?,?,'ROUND',?,?,NULL,?,? WHERE changes()=1")
   .bind(uuid(),row.user_id,win?'ROUND_WIN_SETTLEMENT':'ROUND_LOSS_SETTLEMENT',win?award:row.stake_units,deltaAvailable,-Number(row.stake_units),id,key,
    win?'Modal kembali dan hadiah kemenangan':'Seluruh modal ronde kalah',JSON.stringify({outcome:win?'MENANG':'KALAH',factorHundredths:factor,profitUnits:profit})),
  env.DB.prepare("UPDATE koin_rounds SET status='COMPLETED',outcome=?,payout_factor_hundredths=?,profit_units=?,award_units=?,settled_at=?,updated_at=? WHERE id=? AND status='PROCESSING' AND EXISTS(SELECT 1 FROM koin_ledger WHERE user_id=? AND idempotency_key=?)")
   .bind(win?'MENANG':'KALAH',factor,profit,award,now,now,id,row.user_id,key),
  env.DB.prepare("UPDATE koin_rounds SET status='RECONCILIATION_REQUIRED',updated_at=? WHERE id=? AND status='PROCESSING' AND NOT EXISTS(SELECT 1 FROM koin_ledger WHERE user_id=? AND idempotency_key=?)")
   .bind(now,id,row.user_id,key),
  env.DB.prepare("INSERT OR IGNORE INTO user_notifications(id,user_id,title,body,type,reference_type,reference_id,dedupe_key) SELECT ?,?,'Hasil Ronde Tersedia',?,'info','KOIN_ROUND',?,? WHERE EXISTS(SELECT 1 FROM koin_rounds WHERE id=? AND status='COMPLETED')")
   .bind(uuid(),row.user_id,win?'Ronde selesai: MENANG. Hadiah tercatat pada Tas Koin.':'Ronde selesai: KALAH. Seluruh modal ronde telah digunakan.',id,'koin-round-settled:'+id,id)
 ]);
 if(!(result[0]?.meta?.changes>0))return false;
 return Boolean(result[3]?.meta?.changes>0);
}
export async function settleDueRounds(env,limit,userId){
 const now=new Date().toISOString(),max=Math.min(100,Math.max(1,Number(limit)||50));
 const rows=userId
  ?await env.DB.prepare("SELECT id FROM koin_rounds WHERE status='ACTIVE' AND due_at<=? AND user_id=? ORDER BY due_at LIMIT ?").bind(now,userId,max).all()
  :await env.DB.prepare("SELECT id FROM koin_rounds WHERE status='ACTIVE' AND due_at<=? ORDER BY due_at LIMIT ?").bind(now,max).all();
 let count=0;
 for(const row of rows.results||[]){
  try{
   if(await settleOne(env,row.id,now))count++;
  }catch(error){
   console.error('KOIN_ROUND_SETTLEMENT_RETRY',row.id,error&&error.message?error.message:'settlement_failed');
   try{
    await env.DB.prepare("UPDATE koin_rounds SET status='RECONCILIATION_REQUIRED',updated_at=? WHERE id=? AND status='ACTIVE' AND due_at<=?").bind(now,row.id,now).run();
   }catch(reconcileError){
    console.error('KOIN_ROUND_RECONCILIATION_MARK_FAILED',row.id,reconcileError&&reconcileError.message?reconcileError.message:'mark_failed');
   }
  }
 }
 return count;
}
async function memberRoutes(request,env,user,path,method,url){
 if(user.role!=='user')return fail('Endpoint Koin Member hanya untuk akun pemain.',403,'KOIN_MEMBER_ROLE_REQUIRED');
 if(path==='/api/koin/summary'&&method==='GET')return await summary(env,user);
 if(path==='/api/koin/rounds'&&method==='GET')return await listRounds(env,user.id,url);
 if(path==='/api/koin/rounds'&&method==='POST'){
  try{return await createRound(request,env,user)}catch(e){return fail(e.message||'Ronde belum dapat dibuat.',e.status||500,e.code||'KOIN_ROUND_FAILED')}
 }
 const detail=path.match(/^\/api\/koin\/rounds\/([0-9a-f-]{36})$/i);
 if(detail&&method==='GET'){
  await settleDueRounds(env,50,user.id);
  const row=await env.DB.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=?').bind(detail[1],user.id).first();
  if(!row)return fail('Ronde tidak ditemukan.',404,'KOIN_ROUND_NOT_FOUND');
  const ledger=await env.DB.prepare('SELECT event_type,available_delta,reserved_delta,note,created_at FROM koin_ledger WHERE user_id=? AND reference_type=? AND reference_id=? ORDER BY created_at').bind(user.id,'ROUND',detail[1]).all();
  return json({ok:true,round:serialRound(row),ledger:(ledger.results||[]).map(x=>({type:x.event_type,availableDelta:formatCoinUnits(x.available_delta),reservedDelta:formatCoinUnits(x.reserved_delta),note:x.note,createdAt:x.created_at}))});
 }
 if(path==='/api/koin/policy'&&method==='GET'){
  const p=await resolvePolicy(env,user.id,new Date().toISOString());
  return json({ok:true,policy:p.available?{scope:p.scope,source:p.scope,targetWinrate:percentFromBps(p.targetBps),targetBps:p.targetBps,version:p.version,globalVersion:p.globalVersion,userVersion:p.userVersion,mode:p.mode,effectiveAt:p.effectiveAt}:{configured:false,reason:p.reason}});
 }
 return fail('Endpoint Koin Member tidak ditemukan.',404,'NOT_FOUND');
}
async function adminRoutes(request,env,admin,path,method,url){
 if(admin.role!=='admin')return fail('Akses Admin diperlukan.',403,'FORBIDDEN');
 if(path==='/api/admin/koin/policies'&&method==='GET'){
  const global=await latestPolicy(env,'GLOBAL','GLOBAL',new Date().toISOString());
  const [rows,members]=await Promise.all([
   env.DB.prepare("SELECT p.*,u.display_name,u.phone,u.email FROM koin_winrate_policies p LEFT JOIN users u ON u.id=p.target_user_id WHERE p.scope='PER_USER' AND p.version=(SELECT MAX(x.version) FROM koin_winrate_policies x WHERE x.scope=p.scope AND x.scope_key=p.scope_key) ORDER BY p.created_at DESC LIMIT 200").all(),
   env.DB.prepare("SELECT id,display_name,phone,email FROM users WHERE role='user' AND status='ACTIVE' AND is_verified=1 ORDER BY display_name").all()
  ]);
  return json({ok:true,global:global?serializePolicy(global):null,users:(rows.results||[]).map(x=>Object.assign(serializePolicy(x),{displayName:x.display_name,contact:x.phone||x.email})),members:(members.results||[]).map(x=>({id:x.id,displayName:x.display_name,contact:x.phone||x.email}))});
 }
 if(path==='/api/admin/koin/policies'&&method==='POST'){
  try{return await updatePolicy(request,env,admin)}catch(e){return fail(e.message||'Policy belum dapat disimpan.',e.status||500,e.code||'KOIN_POLICY_FAILED')}
 }
 if(path==='/api/admin/koin/reconciliation'&&method==='GET'){
  const rows=await env.DB.prepare(`SELECT w.user_id,w.available_units,w.reserved_units,
    COALESCE(SUM(l.available_delta),0) AS ledger_available,
    COALESCE(SUM(l.reserved_delta),0) AS ledger_reserved
    FROM koin_wallets w LEFT JOIN koin_ledger l ON l.user_id=w.user_id
    GROUP BY w.user_id,w.available_units,w.reserved_units ORDER BY w.user_id`).all();
  const mismatches=(rows.results||[]).filter(x=>Number(x.available_units)!==Number(x.ledger_available)||Number(x.reserved_units)!==Number(x.ledger_reserved))
   .map(x=>({userId:x.user_id,walletAvailable:Number(x.available_units),ledgerAvailable:Number(x.ledger_available),walletReserved:Number(x.reserved_units),ledgerReserved:Number(x.ledger_reserved)}));
  const rounds=await env.DB.prepare("SELECT status,COUNT(*) AS count FROM koin_rounds GROUP BY status ORDER BY status").all();
  return json({ok:true,consistent:mismatches.length===0,mismatches,roundStatuses:rounds.results||[]});
 }
 if(path==='/api/admin/koin/analytics'&&method==='GET'){
  const x=await env.DB.prepare("SELECT COUNT(*) AS total,SUM(CASE WHEN outcome='MENANG' THEN 1 ELSE 0 END) AS wins,SUM(CASE WHEN outcome='KALAH' THEN 1 ELSE 0 END) AS losses,SUM(CASE WHEN status='ACTIVE' THEN 1 ELSE 0 END) AS active FROM koin_rounds").first();
  const played=Number(x.wins||0)+Number(x.losses||0);
  return json({ok:true,rounds:{total:Number(x.total||0),wins:Number(x.wins||0),losses:Number(x.losses||0),active:Number(x.active||0),actualWinrate:played?Number(x.wins||0)/played*100:null}});
 }
 if(path==='/api/admin/koin/audit'&&method==='GET'){
  const limit=Math.min(200,Math.max(1,Number(url.searchParams.get('limit'))||100));
  const rows=await env.DB.prepare('SELECT * FROM koin_policy_audit ORDER BY created_at DESC LIMIT ?').bind(limit).all();
  return json({ok:true,logs:rows.results||[]});
 }
 if(path==='/api/admin/koin/settle-due'&&method==='POST'){
  const settled=await settleDueRounds(env,100);
  await env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) VALUES(?,?,'KOIN_MANUAL_SETTLEMENT_SCAN','KOIN_ROUND',NULL,?)")
   .bind(uuid(),admin.id,JSON.stringify({settled:settled})).run();
  return json({ok:true,settled:settled});
 }
 return fail('Endpoint Admin Koin tidak ditemukan.',404,'NOT_FOUND');
}
async function ownerRecovery(request,env,owner,method){
 if(method==='GET'){
  const rows=await env.DB.prepare(`SELECT r.id,r.user_id,r.symbol,r.direction,r.stake_units,r.status,r.due_at,r.planned_outcome,
    COALESCE(w.reserved_units,0) AS wallet_reserved,
    EXISTS(SELECT 1 FROM koin_ledger l WHERE l.reference_type='ROUND' AND l.reference_id=r.id AND l.event_type='ROUND_RESERVED') AS has_reservation,
    EXISTS(SELECT 1 FROM koin_ledger l WHERE l.reference_type='ROUND' AND l.reference_id=r.id AND l.event_type IN ('ROUND_WIN_SETTLEMENT','ROUND_LOSS_SETTLEMENT')) AS has_settlement
    FROM koin_rounds r LEFT JOIN koin_wallets w ON w.user_id=r.user_id
    WHERE r.status IN ('PROCESSING','RECONCILIATION_REQUIRED') ORDER BY r.due_at LIMIT 200`).all();
  return json({ok:true,rounds:(rows.results||[]).map(x=>({id:x.id,userId:x.user_id,symbol:x.symbol,direction:x.direction,stake:formatCoinUnits(x.stake_units),status:x.status,dueAt:x.due_at,plannedOutcome:x.planned_outcome,walletReserved:formatCoinUnits(x.wallet_reserved),hasReservation:Boolean(x.has_reservation),hasSettlement:Boolean(x.has_settlement)}))});
 }
 if(method!=='POST')return fail('Metode pemulihan tidak didukung.',405,'METHOD_NOT_ALLOWED');
 const body=await request.json().catch(()=>{throw problem('Format pemulihan tidak valid.',400,'INVALID_JSON')});
 const roundId=String(body.roundId||'').trim(),reason=String(body.reason||'').trim();
 if(!/^[0-9a-f-]{36}$/i.test(roundId)||reason.length<5||reason.length>500)throw problem('ID ronde dan alasan pemulihan wajib valid.',400,'KOIN_RECOVERY_INPUT_INVALID');
 const round=await env.DB.prepare("SELECT * FROM koin_rounds WHERE id=? AND status IN ('PROCESSING','RECONCILIATION_REQUIRED')").bind(roundId).first();
 if(!round)throw problem('Ronde tidak berada pada status yang memerlukan pemulihan.',404,'KOIN_RECOVERY_ROUND_NOT_FOUND');
 const settlement=await env.DB.prepare("SELECT * FROM koin_ledger WHERE user_id=? AND reference_type='ROUND' AND reference_id=? AND event_type IN ('ROUND_WIN_SETTLEMENT','ROUND_LOSS_SETTLEMENT') LIMIT 1").bind(round.user_id,roundId).first();
 const now=new Date().toISOString();
 if(settlement){
  const balance=await env.DB.prepare(`SELECT w.available_units,w.reserved_units,
    COALESCE(SUM(l.available_delta),0) AS ledger_available,COALESCE(SUM(l.reserved_delta),0) AS ledger_reserved
    FROM koin_wallets w LEFT JOIN koin_ledger l ON l.user_id=w.user_id WHERE w.user_id=?
    GROUP BY w.user_id,w.available_units,w.reserved_units`).bind(round.user_id).first();
  if(!balance||Number(balance.available_units)!==Number(balance.ledger_available)||Number(balance.reserved_units)!==Number(balance.ledger_reserved)){
   throw problem('Wallet dan ledger belum konsisten. Finalisasi ronde ditahan untuk pemeriksaan manual.',409,'KOIN_RECOVERY_BALANCE_MISMATCH');
  }
  let metadata={};try{metadata=JSON.parse(settlement.metadata_json||'{}')}catch{}
  if(!['MENANG','KALAH'].includes(metadata.outcome))throw problem('Metadata settlement tidak cukup untuk memulihkan hasil secara aman.',409,'KOIN_RECOVERY_METADATA_INVALID');
  const outcome=metadata.outcome,profit=Number(metadata.profitUnits||0),factor=metadata.factorHundredths==null?null:Number(metadata.factorHundredths);
  const result=await env.DB.batch([
   env.DB.prepare("UPDATE koin_rounds SET status='COMPLETED',outcome=?,payout_factor_hundredths=?,profit_units=?,award_units=?,settled_at=?,updated_at=? WHERE id=? AND status IN ('PROCESSING','RECONCILIATION_REQUIRED') AND outcome IS NULL")
    .bind(outcome,factor,profit,Number(settlement.available_delta),settlement.created_at,now,roundId),
   env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'KOIN_ROUND_RECOVERY_FINALIZED','KOIN_ROUND',?,? WHERE EXISTS(SELECT 1 FROM koin_rounds WHERE id=? AND status='COMPLETED')")
    .bind(uuid(),owner.id,roundId,JSON.stringify({reason:reason,source:'EXISTING_SETTLEMENT_LEDGER',outcome:outcome}),roundId)
  ]);
  if(!(result[0]?.meta?.changes>0))throw problem('Ronde tidak dapat difinalisasi. Periksa status terbaru.',409,'KOIN_RECOVERY_FINALIZE_CONFLICT');
  return json({ok:true,action:'FINALIZED_FROM_LEDGER',roundId,outcome:outcome});
 }
 const reserve=await env.DB.prepare("SELECT id FROM koin_ledger WHERE user_id=? AND reference_type='ROUND' AND reference_id=? AND event_type='ROUND_RESERVED' LIMIT 1").bind(round.user_id,roundId).first();
 const balance=await env.DB.prepare(`SELECT w.available_units,w.reserved_units,
   COALESCE(SUM(l.available_delta),0) AS ledger_available,COALESCE(SUM(l.reserved_delta),0) AS ledger_reserved
   FROM koin_wallets w LEFT JOIN koin_ledger l ON l.user_id=w.user_id WHERE w.user_id=?
   GROUP BY w.user_id,w.available_units,w.reserved_units`).bind(round.user_id).first();
 if(!reserve||!balance||Number(balance.available_units)!==Number(balance.ledger_available)||Number(balance.reserved_units)!==Number(balance.ledger_reserved)||Number(balance.reserved_units)<Number(round.stake_units)){
  throw problem('Reservasi dan saldo ledger tidak dapat dibuktikan konsisten. Tidak ada perubahan yang dilakukan.',409,'KOIN_RECOVERY_RESERVATION_UNPROVEN');
 }
 if(round.due_at>now)throw problem('Waktu ronde belum berakhir. Ronde tetap menunggu durasi aslinya.',409,'KOIN_RECOVERY_NOT_DUE');
 const result=await env.DB.batch([
  env.DB.prepare("UPDATE koin_rounds SET status='ACTIVE',updated_at=? WHERE id=? AND status IN ('PROCESSING','RECONCILIATION_REQUIRED') AND planned_outcome IS NOT NULL")
   .bind(now,roundId),
  env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'KOIN_ROUND_RECOVERY_REQUEUED','KOIN_ROUND',?,? WHERE changes()=1")
   .bind(uuid(),owner.id,roundId,JSON.stringify({reason:reason,source:'RESERVATION_AND_LEDGER_VERIFIED'}))
 ]);
 if(!(result[0]?.meta?.changes>0)||!(result[1]?.meta?.changes>0))throw problem('Pemulihan ronde tidak berhasil disimpan.',409,'KOIN_RECOVERY_REQUEUE_CONFLICT');
 const settled=await settleDueRounds(env,1,round.user_id);
 return json({ok:true,action:'REQUEUED_AND_SCANNED',roundId,settled:settled});
}
async function ownerRoutes(request,env,owner,path,method){
 if(owner.role!=='owner')return fail('Akses Owner diperlukan.',403,'FORBIDDEN');
 if(path==='/api/owner/koin/settings'&&method==='GET'){
  const row=await settings(env);let durations=[],symbols=[];try{durations=JSON.parse(row.allowed_durations_json||'[]')}catch{}try{symbols=JSON.parse(row.allowed_symbols_json||'[]')}catch{}
  return json({ok:true,settings:{allowedDurations:durations,allowedSymbols:symbols,updatedAt:row.updated_at}});
 }
 if(path==='/api/owner/koin/settings'&&method==='POST'){
  try{
   const body=await request.json(),values=Array.isArray(body.allowedDurations)?body.allowedDurations.map(Number):[];
   const symbols=Array.isArray(body.allowedSymbols)?body.allowedSymbols.map(x=>String(x).trim().toUpperCase()).filter(Boolean):[];
   if(values.length>8||values.some(x=>!Number.isSafeInteger(x)||x<1||x>604800)||new Set(values).size!==values.length)throw problem('Durasi harus berupa bilangan detik unik; maksimal delapan nilai.',400,'INVALID_KOIN_DURATIONS');
   if(symbols.length>12||symbols.some(x=>!/^[A-Z0-9][A-Z0-9/_-]{1,23}$/.test(x))||new Set(symbols).size!==symbols.length)throw problem('Grafik harus berupa simbol unik yang valid; maksimal 12.',400,'INVALID_KOIN_SYMBOLS');
   const reason=String(body.reason||'').trim();if(reason.length<5||reason.length>500)throw problem('Alasan perubahan pengaturan wajib 5–500 karakter.',400,'KOIN_SETTINGS_REASON_REQUIRED');
   const before=await settings(env),now=new Date().toISOString();
   const result=await env.DB.batch([
    env.DB.prepare('UPDATE koin_game_settings SET allowed_durations_json=?,allowed_symbols_json=?,updated_at=?,updated_by=? WHERE singleton_id=1').bind(JSON.stringify(values),JSON.stringify(symbols),now,owner.id),
    env.DB.prepare("INSERT INTO koin_settings_audit(id,actor_user_id,setting_key,previous_json,next_json,reason) SELECT ?,?,'allowed_durations',?,?,? WHERE changes()=1").bind(uuid(),owner.id,before.allowed_durations_json,JSON.stringify(values),reason),
    env.DB.prepare("INSERT INTO koin_settings_audit(id,actor_user_id,setting_key,previous_json,next_json,reason) SELECT ?,?,'allowed_symbols',?,?,? WHERE EXISTS(SELECT 1 FROM koin_game_settings WHERE singleton_id=1 AND updated_by=? AND updated_at=?)").bind(uuid(),owner.id,before.allowed_symbols_json,JSON.stringify(symbols),reason,owner.id,now),
    env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'KOIN_GAME_SETTINGS_UPDATED','KOIN_SETTINGS','singleton',? WHERE EXISTS(SELECT 1 FROM koin_settings_audit WHERE actor_user_id=? AND created_at>=?)").bind(uuid(),owner.id,JSON.stringify({durations:values,symbols:symbols,reason:reason}),owner.id,now)
   ]);
   if(!(result[0]?.meta?.changes>0)||!(result[1]?.meta?.changes>0)||!(result[2]?.meta?.changes>0))throw problem('Pengaturan Koin gagal tersimpan lengkap.',500,'KOIN_SETTINGS_UPDATE_FAILED');
   return json({ok:true,settings:{allowedDurations:values,allowedSymbols:symbols,updatedAt:now}});
  }catch(e){return fail(e.message||'Pengaturan gagal.',e.status||500,e.code||'KOIN_SETTINGS_FAILED')}
 }
 if(path==='/api/owner/koin/recovery'&&(method==='GET'||method==='POST')){
  try{return await ownerRecovery(request,env,owner,method)}catch(error){return fail(error.message||'Pemulihan ronde gagal.',error.status||500,error.code||'KOIN_RECOVERY_FAILED')}
 }
 if(path==='/api/owner/koin/members'&&method==='GET'){
  const rows=await env.DB.prepare("SELECT u.id,u.display_name,u.phone,u.email,u.is_verified,COALESCE(w.available_units,0) AS available_units,COALESCE(w.reserved_units,0) AS reserved_units FROM users u LEFT JOIN koin_wallets w ON w.user_id=u.id WHERE u.role='user' AND u.status='ACTIVE' ORDER BY u.display_name").all();
  return json({ok:true,members:(rows.results||[]).map(x=>({id:x.id,displayName:x.display_name,contact:x.phone||x.email,verified:Number(x.is_verified)===1,wallet:formatCoinUnits(Number(x.available_units)+Number(x.reserved_units))}))});
 }
 if(path==='/api/owner/koin/provision'&&method==='POST'){
  try{
   const body=await request.json(),key=String(request.headers.get('Idempotency-Key')||'').trim();
   if(!/^[A-Za-z0-9._:-]{16,128}$/.test(key))throw problem('Idempotency-Key wajib 16–128 karakter.',400,'MISSING_OR_INVALID_IDEMPOTENCY_KEY');
   const userId=String(body.userId||'').trim(),amount=parseCoinUnits(body.amount),reason=String(body.reason||'').trim();
   if(!userId||reason.length<5||reason.length>500)throw problem('Member tujuan dan alasan alokasi wajib 5–500 karakter.',400,'KOIN_ALLOCATION_INVALID');
   if(!await env.DB.prepare("SELECT id FROM users WHERE id=? AND role='user' AND status='ACTIVE'").bind(userId).first())throw problem('Member aktif tidak ditemukan.',404,'KOIN_TARGET_USER_NOT_FOUND');
   const idem='owner-allocation:'+key,old=await env.DB.prepare('SELECT id,amount_units,note FROM koin_ledger WHERE user_id=? AND idempotency_key=?').bind(userId,idem).first();
   if(old){if(Number(old.amount_units)!==amount||String(old.note||'')!==reason)throw problem('Idempotency-Key dipakai untuk alokasi berbeda.',409,'IDEMPOTENCY_KEY_REUSED');return json({ok:true,replayed:true,ledgerId:old.id})}
   await ensureWallet(env,userId);const id=uuid(),now=new Date().toISOString();
   const rows=await env.DB.batch([
    env.DB.prepare('UPDATE koin_wallets SET available_units=available_units+?,updated_at=? WHERE user_id=? AND available_units+reserved_units<=9007199254740991-?').bind(amount,now,userId,amount),
    env.DB.prepare("INSERT INTO koin_ledger(id,user_id,event_type,amount_units,available_delta,reserved_delta,reference_type,reference_id,idempotency_key,actor_user_id,note,metadata_json) SELECT ?,?,'ALLOCATION',?,?,0,'ALLOCATION',?,?,?,?,? WHERE changes()=1")
     .bind(id,userId,amount,amount,id,idem,owner.id,reason,JSON.stringify({source:'OWNER',requestId:key})),
    env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'KOIN_ALLOCATION_GRANTED','KOIN_WALLET',?,? WHERE EXISTS(SELECT 1 FROM koin_ledger WHERE id=?)")
     .bind(uuid(),owner.id,userId,JSON.stringify({amount:formatCoinUnits(amount),reason:reason}),id)
   ]);
   if(!(rows[0]?.meta?.changes>0)||!(rows[1]?.meta?.changes>0))throw problem('Alokasi Koin gagal dicatat. Saldo tidak boleh berubah tanpa ledger.',409,'KOIN_ALLOCATION_COMMIT_FAILED');
   return json({ok:true,ledgerId:id,amount:formatCoinUnits(amount)},201);
  }catch(e){return fail(e.message||'Alokasi gagal.',e.status||500,e.code||'KOIN_ALLOCATION_FAILED')}
 }
 return fail('Endpoint Owner Koin tidak ditemukan.',404,'NOT_FOUND');
}

export async function handleKoinApi(request,env,user,path,method){
 const url=new URL(request.url);
 if(path.startsWith('/api/admin/koin/'))return await adminRoutes(request,env,user,path,method,url);
 if(path.startsWith('/api/owner/koin/'))return await ownerRoutes(request,env,user,path,method);
 if(!path.startsWith('/api/koin/'))return null;
 if(user.role!=='user')return fail('Endpoint Koin Member hanya untuk akun pemain.',403,'KOIN_MEMBER_ROLE_REQUIRED');
 if(path==='/api/koin/summary'&&method==='GET')return await summary(env,user);
 if(path==='/api/koin/rounds'&&method==='GET')return await listRounds(env,user.id,url);
 if(path==='/api/koin/rounds'&&method==='POST'){try{return await createRound(request,env,user)}catch(e){return fail(e.message||'Ronde belum dapat dibuat.',e.status||500,e.code||'KOIN_ROUND_FAILED')}}
 const detail=path.match(/^\/api\/koin\/rounds\/([0-9a-f-]{36})$/i);
 if(detail&&method==='GET'){
  await settleDueRounds(env,50,user.id);
  const row=await env.DB.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=?').bind(detail[1],user.id).first();
  if(!row)return fail('Ronde tidak ditemukan.',404,'KOIN_ROUND_NOT_FOUND');
  const ledger=await env.DB.prepare('SELECT event_type,available_delta,reserved_delta,note,created_at FROM koin_ledger WHERE user_id=? AND reference_type=? AND reference_id=? ORDER BY created_at').bind(user.id,'ROUND',detail[1]).all();
  return json({ok:true,round:serialRound(row),ledger:(ledger.results||[]).map(x=>({type:x.event_type,availableDelta:formatCoinUnits(x.available_delta),reservedDelta:formatCoinUnits(x.reserved_delta),note:x.note,createdAt:x.created_at}))});
 }
 if(path==='/api/koin/policy'&&method==='GET'){const p=await resolvePolicy(env,user.id,new Date().toISOString());return json({ok:true,policy:p.available?{scope:p.scope,targetWinrate:percentFromBps(p.targetBps),version:p.version,mode:p.mode}:{configured:false,reason:p.reason}})}
 return fail('Endpoint Koin Member tidak ditemukan.',404,'NOT_FOUND');
}
