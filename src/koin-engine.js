import { getKoinMarketReference } from './market-data.js';
const KOIN_UNITS_PER_COIN=100;
const MAX_STAKE_UNITS=90071992547409;
const SYMBOLS=new Set(['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD']);
const DIRECTIONS=new Set(['NAIK','TURUN']);
const MODES=new Set(['PROBABILITY','BATCH_QUOTA']);

function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});}
function fail(message,status=400,code='BAD_REQUEST'){return json({ok:false,error:{code,message}},status);}
function nowIso(){return new Date().toISOString();}
function safeInt(v,fallback=0){const n=Number(v);return Number.isSafeInteger(n)?n:fallback;}
function centsBig(value){
 const text=String(value??'').trim().replace(',','.');
 if(!/^(?:0|[1-9]\d{0,12})(?:\.\d{1,12})?$/.test(text))throw Object.assign(new Error('Nominal Koin tidak valid.'),{status:400,code:'INVALID_KOIN_AMOUNT'});
 const [whole,fraction='']=text.split('.');
 const base=BigInt(whole)*100n+BigInt((fraction+'00').slice(0,2));
 return base+(fraction.slice(2)&&/[1-9]/.test(fraction.slice(2))?1n:0n);
}
export function parseKoinUnits(value){
 const n=centsBig(value);
 if(n<=0n||n>BigInt(MAX_STAKE_UNITS))throw Object.assign(new Error('Modal ronde berada di luar batas yang didukung.'),{status:400,code:'INVALID_KOIN_AMOUNT'});
 return Number(n);
}
export function formatKoinUnits(value){
 const n=safeInt(value,0),a=Math.abs(n),whole=Math.floor(a/KOIN_UNITS_PER_COIN).toLocaleString('id-ID');
 return (n<0?'-':'')+whole+'.'+String(a%KOIN_UNITS_PER_COIN).padStart(2,'0');
}
export function calculateKoinPayout(stakeUnits,factorBps){
 if(!Number.isSafeInteger(stakeUnits)||stakeUnits<=0||stakeUnits>MAX_STAKE_UNITS)throw new Error('Modal ronde tidak valid.');
 if(!Number.isInteger(factorBps)||factorBps<8900||factorBps>9500||factorBps%100!==0)throw new Error('Faktor kemenangan tidak valid.');
 const profit=(BigInt(stakeUnits)*BigInt(factorBps)+9999n)/10000n,reward=BigInt(stakeUnits)+profit;
 if(reward>BigInt(Number.MAX_SAFE_INTEGER))throw new Error('Hasil ronde melewati batas angka aman.');
 return {profitUnits:Number(profit),rewardUnits:Number(reward)};
}
export function parseWinrateBps(value){
 const text=String(value??'').trim().replace(',','.');
 if(!/^(?:0|[1-9]\d?)(?:\.\d{1,2})?$|^100(?:\.0{1,2})?$/.test(text))throw Object.assign(new Error('Target winrate harus 0 sampai 100 persen dengan maksimal dua angka desimal.'),{status:400,code:'INVALID_WINRATE'});
 const [w,d='']=text.split('.'),bps=Number(w)*100+Number((d+'00').slice(0,2));
 if(!Number.isInteger(bps)||bps<0||bps>10000)throw Object.assign(new Error('Target winrate berada di luar batas.'),{status:400,code:'INVALID_WINRATE'});
 return bps;
}
export function formatWinrate(bps){const n=Math.max(0,Math.min(10000,Number(bps)||0))/100;return Number.isInteger(n)?String(n):n.toFixed(2).replace(/0+$/,'').replace(/\.$/,'');}
function randomInt(max){
 if(!Number.isSafeInteger(max)||max<=0)throw new Error('Batas acak tidak valid.');
 const range=0x100000000,limit=Math.floor(range/max)*max,buf=new Uint32Array(1);let n;
 do{crypto.getRandomValues(buf);n=buf[0];}while(n>=limit);
 return n%max;
}
async function hashText(text){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');}
function validIso(value,label){if(value===undefined||value===null||value==='')return null;const d=new Date(value);if(!Number.isFinite(d.getTime()))throw Object.assign(new Error(label+' tidak valid.'),{status:400,code:'INVALID_SCHEDULE'});return d.toISOString();}
function idemKey(request,body){
 const key=String(request.headers.get('Idempotency-Key')||body.idempotencyKey||body.requestId||'').trim();
 if(key.length<8||key.length>128||!/^[A-Za-z0-9._:-]+$/.test(key))throw Object.assign(new Error('Idempotency-Key wajib 8 sampai 128 karakter.'),{status:400,code:'IDEMPOTENCY_KEY_REQUIRED'});
 return key;
}
function roundDto(r){return {id:r.id,marketSymbol:r.market_symbol,direction:r.direction,stake:formatKoinUnits(r.stake_units),stakeUnits:Number(r.stake_units),durationSeconds:Number(r.duration_seconds),status:r.status,outcome:r.status==='SETTLED'?r.outcome:null,effectiveWinrate:formatWinrate(r.effective_winrate_bps),effectiveWinrateBps:Number(r.effective_winrate_bps),policySource:r.policy_scope,policyVersion:Number(r.policy_version),globalPolicyVersion:Number(r.global_policy_version),userPolicyVersion:r.user_policy_version===null?null:Number(r.user_policy_version),distributionMode:r.distribution_mode,startedAt:r.started_at,completesAt:r.completes_at,settledAt:r.settled_at,payoutFactor:r.status==='SETTLED'&&r.payout_factor_bps?Number(r.payout_factor_bps)/10000:null,profit:r.status==='SETTLED'?formatKoinUnits(r.profit_units):null,reward:r.status==='SETTLED'?formatKoinUnits(r.reward_units):null};}
async function latestPolicy(db,scope,userId,at){
 const sql=scope==='GLOBAL'?"SELECT * FROM koin_policies WHERE scope='GLOBAL' AND target_user_id IS NULL AND effective_at<=? ORDER BY effective_at DESC,version DESC LIMIT 1":"SELECT * FROM koin_policies WHERE scope='PER_USER' AND target_user_id=? AND effective_at<=? ORDER BY effective_at DESC,version DESC LIMIT 1";
 return (scope==='GLOBAL'?await db.prepare(sql).bind(at).first():await db.prepare(sql).bind(userId,at).first())||null;
}
async function resolvePolicy(db,userId,at=nowIso()){
 const global=await latestPolicy(db,'GLOBAL',null,at);
 if(!global)return {ready:false,reason:'GLOBAL_POLICY_NOT_CONFIGURED',global:null,effective:null};
 if(global.expires_at&&global.expires_at<=at)return {ready:false,reason:'GLOBAL_POLICY_EXPIRED',global,effective:null};
 if(Number(global.is_enabled)!==1)return {ready:false,reason:'GLOBAL_POLICY_DISABLED',global,effective:null};
 if(Number(global.is_paused)===1)return {ready:false,reason:'GLOBAL_PAUSED',global,effective:null};
 const userPolicy=await latestPolicy(db,'PER_USER',userId,at);
 const override=Boolean(userPolicy&&Number(userPolicy.is_enabled)===1&&(!userPolicy.expires_at||userPolicy.expires_at>at));
 const effective=override?userPolicy:global;
 return {ready:true,reason:null,global,userPolicy, effective,source:override?'PER_USER':'GLOBAL',
  targetWinrateBps:Number(effective.target_winrate_bps),distributionMode:global.distribution_mode,
  batchSize:global.batch_size===null?null:Number(global.batch_size)};
}
async function walletSnapshot(db,userId){
 const w=await db.prepare('SELECT available_units,locked_units,updated_at FROM koin_wallets WHERE user_id=? LIMIT 1').bind(userId).first();
 const available=Number(w?.available_units||0),locked=Number(w?.locked_units||0);
 return {availableUnits:available,lockedUnits:locked,totalUnits:available+locked,available:formatKoinUnits(available),locked:formatKoinUnits(locked),total:formatKoinUnits(available+locked),updatedAt:w?.updated_at||null};
}
export async function settleDueKoinRounds(db,limit=50,userId=null){
 const at=nowIso(),sql=userId?"SELECT id FROM koin_rounds WHERE status='RUNNING' AND completes_at<=? AND user_id=? ORDER BY completes_at LIMIT ?":"SELECT id FROM koin_rounds WHERE status='RUNNING' AND completes_at<=? ORDER BY completes_at LIMIT ?";
 const rows=userId?await db.prepare(sql).bind(at,userId,limit).all():await db.prepare(sql).bind(at,limit).all();
 let settled=0;
 for(const r of rows.results||[]){const stamp=nowIso();try{const out=await db.prepare("UPDATE koin_rounds SET status='SETTLED',settled_at=? WHERE id=? AND status='RUNNING' AND completes_at<=?").bind(stamp,r.id,stamp).run();if(Number(out.meta?.changes||0)>0)settled++;}catch(e){console.error('Koin settlement deferred',r.id,e?.message||e);}}
 return {checked:(rows.results||[]).length,settled};
}
async function memberPolicy(db,userId,at){
 const x=await resolvePolicy(db,userId,at),g=x.global,p=x.effective;
 return {policyReady:x.ready,reason:x.reason,globalPaused:Boolean(g&&Number(g.is_paused)===1),
  global:g?{version:Number(g.version),targetWinrate:formatWinrate(g.target_winrate_bps),targetWinrateBps:Number(g.target_winrate_bps),distributionMode:g.distribution_mode,batchSize:g.batch_size===null?null:Number(g.batch_size),effectiveAt:g.effective_at,isPaused:Number(g.is_paused)===1}:null,
  effective:p?{source:x.source,targetWinrate:formatWinrate(p.target_winrate_bps),targetWinrateBps:Number(p.target_winrate_bps),policyVersion:Number(p.version),globalPolicyVersion:Number(g.version),userPolicyVersion:x.source==='PER_USER'?Number(p.version):null,distributionMode:x.distributionMode,batchSize:x.batchSize,effectiveAt:p.effective_at}:null};
}
function periodStart(period,now=new Date()){
 const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now),v=t=>Number(p.find(x=>x.type===t)?.value||0);
 const midnight=Date.UTC(v('year'),v('month')-1,v('day'))-7*3600000;
 return new Date(midnight-(period==='today'?0:(period==='30d'?30:7)*86400000)).toISOString();
}
async function memberStats(db,userId,period){
 const row=await db.prepare("SELECT COUNT(*) AS total,SUM(CASE WHEN outcome='MENANG' THEN 1 ELSE 0 END) AS wins,SUM(CASE WHEN outcome='KALAH' THEN 1 ELSE 0 END) AS losses,COALESCE(SUM(CASE WHEN outcome='MENANG' THEN profit_units ELSE -stake_units END),0) AS net_units,COALESCE(SUM(profit_units),0) AS profit_units FROM koin_rounds WHERE user_id=? AND status='SETTLED' AND settled_at>=?")
 .bind(userId,periodStart(period)).first();
 const total=Number(row?.total||0),wins=Number(row?.wins||0);
 return {period,total,wins,losses:Number(row?.losses||0),actualWinrate:total?Number((wins/total*100).toFixed(2)):null,netKoin:formatKoinUnits(Number(row?.net_units||0)),averageNet:formatKoinUnits(total?Math.trunc(Number(row?.net_units||0)/total):0),grossWinProfit:formatKoinUnits(Number(row?.profit_units||0))};
}
async function memberOverview(db,userId){
 await settleDueKoinRounds(db,50,userId);
 const [wallet,active,recent,all,today]=await Promise.all([
  walletSnapshot(db,userId),
  db.prepare("SELECT COUNT(*) AS count FROM koin_rounds WHERE user_id=? AND status='RUNNING'").bind(userId).first(),
  db.prepare('SELECT * FROM koin_rounds WHERE user_id=? ORDER BY started_at DESC LIMIT 6').bind(userId).all(),
  db.prepare("SELECT COUNT(*) AS total,SUM(CASE WHEN outcome='MENANG' THEN 1 ELSE 0 END) AS wins,SUM(CASE WHEN outcome='KALAH' THEN 1 ELSE 0 END) AS losses FROM koin_rounds WHERE user_id=? AND status='SETTLED'").bind(userId).first(),
  db.prepare("SELECT COUNT(*) AS total,SUM(CASE WHEN outcome='MENANG' THEN 1 ELSE 0 END) AS wins,COALESCE(SUM(CASE WHEN outcome='MENANG' THEN profit_units ELSE -stake_units END),0) AS net_units FROM koin_rounds WHERE user_id=? AND status='SETTLED' AND settled_at>=?").bind(userId,periodStart('today')).first()
 ]);
 const count=Number(all?.total||0),wins=Number(all?.wins||0);
 return {ok:true,wallet,activity:{activeRounds:Number(active?.count||0),completedRounds:count,wins,losses:Number(all?.losses||0),actualWinrate:count?Number((wins/count*100).toFixed(2)):null,todayRounds:Number(today?.total||0),todayWins:Number(today?.wins||0),todayNet:formatKoinUnits(Number(today?.net_units||0))},recentRounds:(recent.results||[]).map(roundDto)};
}
async function memberRounds(db,userId,url){
 await settleDueKoinRounds(db,50,userId);
 const status=String(url.searchParams.get('status')||'all').toUpperCase(),limit=Math.min(100,Math.max(1,Number(url.searchParams.get('limit')||50)));
 if(!['ALL','RUNNING','SETTLED'].includes(status))throw Object.assign(new Error('Filter ronde tidak valid.'),{status:400,code:'INVALID_ROUND_FILTER'});
 const r=status==='ALL'?await db.prepare('SELECT * FROM koin_rounds WHERE user_id=? ORDER BY started_at DESC LIMIT ?').bind(userId,limit).all():await db.prepare('SELECT * FROM koin_rounds WHERE user_id=? AND status=? ORDER BY started_at DESC LIMIT ?').bind(userId,status,limit).all();
 return (r.results||[]).map(roundDto);
}
async function createBatch(db,x,userId,at){
 const p=x.effective,g=x.global,scope=x.source,key=scope==='GLOBAL'?'GLOBAL':userId,size=Number(g.batch_size),target=Number(p.target_winrate_bps);
 if(!Number.isInteger(size)||size<2||size>10000)throw new Error('Ukuran batch Global belum valid.');
 let open=await db.prepare("SELECT * FROM koin_batches WHERE scope=? AND scope_key=? AND status='OPEN' LIMIT 1").bind(scope,key).first();
 if(open&&open.policy_id===p.id)return open;
 const prev=await db.prepare("SELECT carry_out_bps FROM koin_batches WHERE scope=? AND scope_key=? AND policy_id=? ORDER BY created_at DESC LIMIT 1").bind(scope,key,p.id).first();
 const carry=Number(prev?.carry_out_bps||0),numerator=size*target+carry,wins=Math.floor(numerator/10000),carryOut=numerator%10000,id=crypto.randomUUID(),statements=[];
 if(open)statements.push(db.prepare("UPDATE koin_batches SET status='SUPERSEDED',superseded_at=? WHERE id=? AND status='OPEN'").bind(at,open.id));
 statements.push(db.prepare("INSERT OR IGNORE INTO koin_batches(id,scope,scope_key,policy_id,global_policy_id,user_policy_id,target_winrate_bps,batch_size,rounds_remaining,wins_remaining,losses_remaining,carry_in_bps,carry_out_bps,status,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,'OPEN',?)").bind(id,scope,key,p.id,g.id,scope==='PER_USER'?p.id:null,target,size,size,wins,size-wins,carry,carryOut,at));
 await db.batch(statements);
 open=await db.prepare("SELECT * FROM koin_batches WHERE scope=? AND scope_key=? AND status='OPEN' LIMIT 1").bind(scope,key).first();
 if(!open||open.policy_id!==p.id)throw Object.assign(new Error('Kuota batch sedang berubah. Ulangi dengan kunci permintaan yang sama.'),{status:409,code:'KOIN_BATCH_RACE'});
 return open;
}
async function createRound(db,user,body,request){
 const symbol=String(body.marketSymbol||body.market_symbol||'').toUpperCase(),direction=String(body.direction||'').toUpperCase(),stake=parseKoinUnits(body.stake??body.amount),duration=Number(body.durationSeconds??body.duration_seconds);
 if(!SYMBOLS.has(symbol))throw Object.assign(new Error('Grafik referensi tidak tersedia.'),{status:400,code:'INVALID_MARKET_SYMBOL'});
 if(!DIRECTIONS.has(direction))throw Object.assign(new Error('Arah ronde harus NAIK atau TURUN.'),{status:400,code:'INVALID_ROUND_DIRECTION'});
 if(!Number.isInteger(duration)||duration<1||duration>86400)throw Object.assign(new Error('Durasi ronde wajib diisi dalam rentang 1 sampai 86400 detik.'),{status:400,code:'INVALID_ROUND_DURATION'});
 const key=idemKey(request,body),requestHash=await hashText(JSON.stringify({symbol,direction,stake,duration}));
 const old=await db.prepare('SELECT * FROM koin_rounds WHERE user_id=? AND idempotency_key=? LIMIT 1').bind(user.id,key).first();
 if(old){if(old.request_hash!==requestHash)throw Object.assign(new Error('Kunci idempotensi sudah digunakan untuk permintaan berbeda.'),{status:409,code:'IDEMPOTENCY_CONFLICT'});return {round:roundDto(old),replayed:true};}
 const at=nowIso(),x=await resolvePolicy(db,user.id,at);
 if(!x.ready)throw Object.assign(new Error(x.reason==='GLOBAL_PAUSED'?'Pembukaan ronde dijeda Admin.':'Policy Winrate Global belum aktif.'),{status:409,code:x.reason||'KOIN_POLICY_UNAVAILABLE'});
 const wallet=await walletSnapshot(db,user.id);
 if(wallet.availableUnits<stake)throw Object.assign(new Error('Koin tersedia tidak mencukupi untuk modal ronde.'),{status:409,code:'KOIN_INSUFFICIENT_BALANCE'});
 let outcome,batch=null,slots=null,winsBefore=null,lossesBefore=null;
 if(x.distributionMode==='PROBABILITY')outcome=randomInt(10000)<x.targetWinrateBps?'MENANG':'KALAH';
 else{
  for(let i=0;i<4;i++){batch=await createBatch(db,x,user.id,nowIso());slots=Number(batch.rounds_remaining);winsBefore=Number(batch.wins_remaining);lossesBefore=Number(batch.losses_remaining);if(slots){outcome=randomInt(slots)<winsBefore?'MENANG':'KALAH';break;}batch=null;}
  if(!batch||!slots)throw Object.assign(new Error('Batch kuota belum siap. Ulangi permintaan.'),{status:409,code:'KOIN_BATCH_UNAVAILABLE'});
 }
 const factor=outcome==='MENANG'?8900+randomInt(7)*100:null,payout=outcome==='MENANG'?calculateKoinPayout(stake,factor):{profitUnits:0,rewardUnits:0};
 const id=crypto.randomUUID(),completes=new Date(Date.now()+duration*1000).toISOString();
 const sql='INSERT INTO koin_rounds(id,user_id,market_symbol,direction,stake_units,duration_seconds,policy_scope,effective_winrate_bps,policy_id,policy_version,global_policy_id,global_policy_version,user_policy_id,user_policy_version,distribution_mode,batch_id,batch_slots_before,batch_wins_before,batch_losses_before,outcome,status,payout_factor_bps,profit_units,reward_units,idempotency_key,request_hash,started_at,completes_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)';
 const stmt=db.prepare(sql).bind(id,user.id,symbol,direction,stake,duration,x.source,x.targetWinrateBps,x.effective.id,Number(x.effective.version),x.global.id,Number(x.global.version),x.source==='PER_USER'?x.effective.id:null,x.source==='PER_USER'?Number(x.effective.version):null,x.distributionMode,batch?.id||null,slots,winsBefore,lossesBefore,outcome,'RUNNING',factor,payout.profitUnits,payout.rewardUnits,key,requestHash,at,completes);
 try{await stmt.run();}catch(e){
  const raced=await db.prepare('SELECT * FROM koin_rounds WHERE user_id=? AND idempotency_key=? LIMIT 1').bind(user.id,key).first();
  if(raced){if(raced.request_hash!==requestHash)throw Object.assign(new Error('Kunci idempotensi sudah digunakan untuk permintaan berbeda.'),{status:409,code:'IDEMPOTENCY_CONFLICT'});return {round:roundDto(raced),replayed:true};}
  const msg=String(e?.message||'');
  if(msg.includes('KOIN_BATCH_QUOTA_CHANGED'))throw Object.assign(new Error('Kuota batch berubah bersamaan. Ulangi permintaan dengan kunci yang sama.'),{status:409,code:'KOIN_BATCH_RACE'});
  if(msg.includes('KOIN_INSUFFICIENT_BALANCE'))throw Object.assign(new Error('Koin tersedia tidak mencukupi untuk modal ronde.'),{status:409,code:'KOIN_INSUFFICIENT_BALANCE'});
  throw e;
 }
 const row=await db.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=?').bind(id,user.id).first();
 return {round:roundDto(row),replayed:false};
}
async function actualStats(db,period='30d'){
 const start=periodStart(period),r=await db.prepare("SELECT policy_scope,COUNT(*) AS total,SUM(CASE WHEN outcome='MENANG' THEN 1 ELSE 0 END) AS wins,SUM(CASE WHEN outcome='KALAH' THEN 1 ELSE 0 END) AS losses FROM koin_rounds WHERE status='SETTLED' AND settled_at>=? GROUP BY policy_scope").bind(start).all();
 const out={GLOBAL:{total:0,wins:0,losses:0},PER_USER:{total:0,wins:0,losses:0}};
 for(const v of r.results||[])out[v.policy_scope]={total:Number(v.total||0),wins:Number(v.wins||0),losses:Number(v.losses||0)};
 for(const v of Object.values(out))v.actualWinrate=v.total?Number((v.wins/v.total*100).toFixed(2)):null;
 const total=Object.values(out).reduce((a,v)=>({total:a.total+v.total,wins:a.wins+v.wins,losses:a.losses+v.losses}),{total:0,wins:0,losses:0});
 total.actualWinrate=total.total?Number((total.wins/total.total*100).toFixed(2)):null;
 return {period,global:out.GLOBAL,perUser:out.PER_USER,overall:total};
}
function policyDto(p){return p?{id:p.id,scope:p.scope,targetUserId:p.target_user_id,version:Number(p.version),targetWinrate:formatWinrate(p.target_winrate_bps),targetWinrateBps:Number(p.target_winrate_bps),distributionMode:p.distribution_mode,batchSize:p.batch_size===null?null:Number(p.batch_size),enabled:Number(p.is_enabled)===1,paused:Number(p.is_paused)===1,effectiveAt:p.effective_at,expiresAt:p.expires_at,actorUserId:p.actor_user_id,reason:p.reason,createdAt:p.created_at}:null;}
async function adminGlobal(db,at=nowIso()){
 const latest=await db.prepare("SELECT * FROM koin_policies WHERE scope='GLOBAL' ORDER BY version DESC LIMIT 1").first(),effective=await latestPolicy(db,'GLOBAL',null,at),stats=await actualStats(db,'30d'),batches=await db.prepare("SELECT * FROM koin_batches WHERE scope='GLOBAL' ORDER BY created_at DESC LIMIT 10").all();
 return {ok:true,latest:policyDto(latest),effective:policyDto(effective),actual:stats,openBatches:batches.results||[]};
}
async function createPolicy(db,user,body,scope,targetId,request){
 const requestId=String(request.headers.get('Idempotency-Key')||body.requestId||'').trim();
 if(requestId.length<8||requestId.length>128||!/^[A-Za-z0-9._:-]+$/.test(requestId))throw Object.assign(new Error('Idempotency-Key perubahan policy wajib 8 sampai 128 karakter.'),{status:400,code:'IDEMPOTENCY_KEY_REQUIRED'});
 const duplicate=await db.prepare('SELECT policy_id FROM koin_policy_audit WHERE request_id=? LIMIT 1').bind(requestId).first();
 if(duplicate){const p=await db.prepare('SELECT * FROM koin_policies WHERE id=?').bind(duplicate.policy_id).first();return {ok:true,policy:policyDto(p),replayed:true};}
 const at=nowIso(),effectiveAt=validIso(body.effectiveAt,'Waktu efektif')||at,expiresAt=validIso(body.expiresAt,'Waktu berakhir');
 if(expiresAt&&expiresAt<=effectiveAt)throw Object.assign(new Error('Waktu berakhir harus setelah waktu efektif.'),{status:400,code:'INVALID_SCHEDULE'});
 const reason=String(body.reason||'').trim();
 if(reason.length<5||reason.length>1000)throw Object.assign(new Error('Alasan perubahan wajib 5 sampai 1000 karakter.'),{status:400,code:'POLICY_REASON_REQUIRED'});
 const previous=scope==='GLOBAL'?await db.prepare("SELECT * FROM koin_policies WHERE scope='GLOBAL' ORDER BY version DESC LIMIT 1").first():await db.prepare("SELECT * FROM koin_policies WHERE scope='PER_USER' AND target_user_id=? ORDER BY version DESC LIMIT 1").bind(targetId).first();
 let target,mode=null,size=null,enabled=1,paused=0;
 if(scope==='GLOBAL'){
  target=parseWinrateBps(body.targetWinrate??body.target_winrate??(body.targetWinrateBps===undefined?undefined:Number(body.targetWinrateBps)/100));
  mode=String(body.distributionMode||body.distribution_mode||'').toUpperCase();
  if(!MODES.has(mode))throw Object.assign(new Error('Mode harus PROBABILITY atau BATCH_QUOTA.'),{status:400,code:'INVALID_DISTRIBUTION_MODE'});
  if(mode==='BATCH_QUOTA'){size=Number(body.batchSize??body.batch_size);if(!Number.isInteger(size)||size<2||size>10000)throw Object.assign(new Error('Ukuran batch harus bilangan bulat 2 sampai 10000.'),{status:400,code:'INVALID_BATCH_SIZE'});}
  paused=body.paused===true||String(body.paused||'').toLowerCase()==='true'?1:0;
 }else{
  const v=body.enabled??body.isEnabled??body.is_enabled;
  if(typeof v!=='boolean')throw Object.assign(new Error('Status override Per User wajib dipilih.'),{status:400,code:'INVALID_OVERRIDE_STATUS'});
  enabled=v?1:0;
  target=enabled?parseWinrateBps(body.targetWinrate??body.target_winrate??(body.targetWinrateBps===undefined?undefined:Number(body.targetWinrateBps)/100)):Number(previous?.target_winrate_bps||0);
 }
 const id=crypto.randomUUID(),version=Number(previous?.version||0)+1;
 const p={id,scope,target_user_id:targetId,version,target_winrate_bps:target,distribution_mode:mode,batch_size:size,is_enabled:enabled,is_paused:paused,effective_at:effectiveAt,expires_at:expiresAt,actor_user_id:user.id,reason,created_at:at};
 const action=scope==='GLOBAL'?(paused?'PAUSED':effectiveAt>at?'SCHEDULED':previous?'ACTIVATED':'CREATED'):(!enabled?'DISABLED':effectiveAt>at?'SCHEDULED':previous?'ACTIVATED':'CREATED');
 const before=previous?JSON.stringify(policyDto(previous)):null,after=JSON.stringify(policyDto(p));
 const statements=[
  db.prepare('INSERT INTO koin_policies(id,scope,target_user_id,version,target_winrate_bps,distribution_mode,batch_size,is_enabled,is_paused,effective_at,expires_at,actor_user_id,reason,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,scope,targetId,version,target,mode,size,enabled,paused,effectiveAt,expiresAt,user.id,reason,at),
  db.prepare('INSERT INTO koin_policy_audit(id,policy_id,scope,target_user_id,policy_version,actor_user_id,action,before_json,after_json,reason,request_id,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').bind(crypto.randomUUID(),id,scope,targetId,version,user.id,action,before,after,reason,requestId,at)
 ];
 try{await db.batch(statements);}catch(e){const dup=await db.prepare('SELECT policy_id FROM koin_policy_audit WHERE request_id=? LIMIT 1').bind(requestId).first();if(dup){const saved=await db.prepare('SELECT * FROM koin_policies WHERE id=?').bind(dup.policy_id).first();return {ok:true,policy:policyDto(saved),replayed:true};}throw e;}
 return {ok:true,policy:policyDto(await db.prepare('SELECT * FROM koin_policies WHERE id=?').bind(id).first()),replayed:false};
}
async function adminUsers(db,q=''){
 const term='%'+q.replace(/[%_]/g,'')+'%';
 const sql="SELECT u.id,u.display_name,u.phone,u.email,u.status,u.created_at,p.id AS policy_id,p.version AS policy_version,p.target_winrate_bps,p.is_enabled,p.effective_at,p.expires_at,p.reason FROM users u LEFT JOIN koin_policies p ON p.id=(SELECT p2.id FROM koin_policies p2 WHERE p2.scope='PER_USER' AND p2.target_user_id=u.id ORDER BY p2.version DESC LIMIT 1) WHERE u.role='user' AND (u.display_name LIKE ? OR COALESCE(u.phone,'') LIKE ? OR u.email LIKE ?) ORDER BY u.display_name LIMIT 200";
 const rows=await db.prepare(sql).bind(term,term,term).all();
 return (rows.results||[]).map(r=>({...r,override:r.policy_id?{id:r.policy_id,version:Number(r.policy_version),targetWinrate:formatWinrate(r.target_winrate_bps),targetWinrateBps:Number(r.target_winrate_bps),enabled:Number(r.is_enabled)===1,effectiveAt:r.effective_at,expiresAt:r.expires_at,reason:r.reason}:null}));
}
async function adminAudit(db){
 const sql="SELECT a.*,actor.display_name AS actor_name,target.display_name AS target_name FROM koin_policy_audit a LEFT JOIN users actor ON actor.id=a.actor_user_id LEFT JOIN users target ON target.id=a.target_user_id ORDER BY a.created_at DESC LIMIT 200";
 const r=await db.prepare(sql).all();return r.results||[];
}
async function ownerKoinAccounts(db){
 const rows=await db.prepare(`
  SELECT u.id,u.display_name,u.phone,u.email,u.status,
    COALESCE(w.available_units,0) AS available_units,
    COALESCE(w.locked_units,0) AS locked_units,
    a.delta_available_units AS initial_allocation_units,
    a.created_at AS provisioned_at,
    a.reason AS provision_reason,
    actor.display_name AS provisioned_by
  FROM users u
  LEFT JOIN koin_wallets w ON w.user_id=u.id
  LEFT JOIN koin_ledger a ON a.user_id=u.id AND a.event_type='INITIAL_ALLOCATION'
  LEFT JOIN users actor ON actor.id=a.actor_user_id
  WHERE u.role='user'
  ORDER BY u.created_at DESC,u.id
  LIMIT 200
 `).all();
 return (rows.results||[]).map(row=>({
  userId:row.id,displayName:row.display_name,phone:row.phone||'',email:row.email,
  status:row.status,provisioned:row.initial_allocation_units!==null&&row.initial_allocation_units!==undefined,
  initialAllocationUnits:row.initial_allocation_units===null||row.initial_allocation_units===undefined?null:Number(row.initial_allocation_units),
  initialAllocation:row.initial_allocation_units===null||row.initial_allocation_units===undefined?null:formatKoinUnits(row.initial_allocation_units),
  provisionedAt:row.provisioned_at||null,provisionedBy:row.provisioned_by||null,
  provisionReason:row.provision_reason||null,
  wallet:{available:formatKoinUnits(Number(row.available_units||0)),locked:formatKoinUnits(Number(row.locked_units||0))}
 }));
}
async function ownerKoinProvision(db,owner,body,request){
 const userId=String(body.userId||body.user_id||'').trim();
 if(!userId)throw Object.assign(new Error('Pilih satu akun Member untuk alokasi awal.'),{status:400,code:'KOIN_TARGET_REQUIRED'});
 const amountUnits=parseKoinUnits(body.amount??body.initialAllocation??body.initial_allocation);
 const reason=String(body.reason||'').trim();
 if(reason.length<5||reason.length>1000)throw Object.assign(new Error('Alasan alokasi wajib 5 sampai 1000 karakter.'),{status:400,code:'KOIN_PROVISION_REASON_REQUIRED'});
 const requestId=String(request.headers.get('Idempotency-Key')||body.requestId||body.idempotencyKey||'').trim();
 if(requestId.length<8||requestId.length>128||!/^[A-Za-z0-9._:-]+$/.test(requestId))throw Object.assign(new Error('Idempotency-Key alokasi wajib 8 sampai 128 karakter.'),{status:400,code:'KOIN_PROVISION_IDEMPOTENCY_REQUIRED'});
 const requestHash=await hashText(JSON.stringify({userId,amountUnits,reason}));
 const existingRequest=await db.prepare("SELECT * FROM koin_ledger WHERE request_id=? AND event_type='INITIAL_ALLOCATION' LIMIT 1").bind(requestId).first();
 if(existingRequest){
  let metadata={};try{metadata=JSON.parse(existingRequest.metadata_json||'{}')}catch{}
  if(metadata.requestHash!==requestHash)throw Object.assign(new Error('Idempotency-Key sudah digunakan untuk alokasi berbeda.'),{status:409,code:'KOIN_PROVISION_IDEMPOTENCY_CONFLICT'});
  return {ok:true,replayed:true,allocation:{id:existingRequest.id,userId:existingRequest.user_id,amount:formatKoinUnits(existingRequest.delta_available_units),createdAt:existingRequest.created_at,reason:existingRequest.reason},wallet:await walletSnapshot(db,existingRequest.user_id)};
 }
 const target=await db.prepare("SELECT id FROM users WHERE id=? AND role='user' AND status='ACTIVE' LIMIT 1").bind(userId).first();
 if(!target)throw Object.assign(new Error('Akun Member aktif tidak ditemukan.'),{status:404,code:'KOIN_TARGET_USER_NOT_FOUND'});
 const previous=await db.prepare("SELECT id FROM koin_ledger WHERE user_id=? AND event_type='INITIAL_ALLOCATION' LIMIT 1").bind(userId).first();
 if(previous)throw Object.assign(new Error('Alokasi awal untuk akun ini sudah tercatat dan tidak dapat diulang.'),{status:409,code:'KOIN_ALREADY_PROVISIONED'});
 const id=crypto.randomUUID(),at=nowIso();
 try{
  await db.prepare(`INSERT INTO koin_ledger(
    id,user_id,round_id,event_type,delta_available_units,delta_locked_units,
    event_key,metadata_json,created_at,actor_user_id,reason,request_id
  ) VALUES(?,?,NULL,'INITIAL_ALLOCATION',?,0,?,?,?,?,?,?)`).bind(
   id,userId,amountUnits,'initial-allocation:'+userId,
   JSON.stringify({source:'OWNER_INITIAL_ALLOCATION',requestHash}),at,owner.id,reason,requestId
  ).run();
 }catch(error){
  const raced=await db.prepare("SELECT * FROM koin_ledger WHERE user_id=? AND event_type='INITIAL_ALLOCATION' LIMIT 1").bind(userId).first();
  if(raced)throw Object.assign(new Error('Alokasi awal akun ini sudah diproses.'),{status:409,code:'KOIN_ALREADY_PROVISIONED'});
  throw error;
 }
 return {ok:true,replayed:false,allocation:{id,userId,amount:formatKoinUnits(amountUnits),createdAt:at,reason},wallet:await walletSnapshot(db,userId)};
}
export async function handleOwnerKoinApi(request,env,user,path){
 const method=request.method.toUpperCase(),db=env.DB;
 if(user.role!=='owner')return fail('Provisioning Koin hanya dapat dilakukan Owner.',403,'ROLE_FORBIDDEN');
 try{
  if(method==='GET'&&path==='/api/owner/koin/accounts')return json({ok:true,accounts:await ownerKoinAccounts(db)});
  if(method==='POST'&&path==='/api/owner/koin/provision'){
   const body=await request.json(),result=await ownerKoinProvision(db,user,body,request);
   return json(result,result.replayed?200:201);
  }
  return fail('Endpoint provisioning Koin tidak ditemukan.',404,'NOT_FOUND');
 }catch(error){
  return fail(error.message||'Provisioning Koin tidak dapat diproses.',Number(error.status)||500,error.code||'KOIN_PROVISION_FAILED');
 }
}

export async function handleMemberKoinApi(request,env,user,path){
 const method=request.method.toUpperCase(),db=env.DB,url=new URL(request.url);
 if(user.role!=='user')return fail('Endpoint Koin Member hanya untuk akun pemain.',403,'ROLE_FORBIDDEN');
 if(method==='GET'&&path==='/api/koin/summary')return json(await memberOverview(db,user.id));
 if(method==='GET'&&path==='/api/koin/policy')return json({ok:true,...await memberPolicy(db,user.id,nowIso())});
 if(method==='GET'&&path==='/api/koin/market-reference'){
  const symbol=String(url.searchParams.get('symbol')||'').trim().toUpperCase();
  if(!SYMBOLS.has(symbol))return fail('Simbol Market Reference tidak didukung.',400,'INVALID_MARKET_SYMBOL');
  try{return json({ok:true,reference:await getKoinMarketReference(symbol)});}
  catch(error){return fail(error.message||'Market Reference belum tersedia.',503,'KOIN_MARKET_REFERENCE_UNAVAILABLE');}
 }
 if(method==='GET'&&path==='/api/koin/rounds'){try{return json({ok:true,rounds:await memberRounds(db,user.id,url)});}catch(e){return fail(e.message,400,e.code||'INVALID_ROUND_FILTER');}}
 const detail=path.match(/^\/api\/koin\/rounds\/([0-9a-f-]{36})$/i);
 if(method==='GET'&&detail){await settleDueKoinRounds(db,50,user.id);const r=await db.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=? LIMIT 1').bind(detail[1],user.id).first();return r?json({ok:true,round:roundDto(r)}):fail('Ronde tidak ditemukan.',404,'KOIN_ROUND_NOT_FOUND');}
 if(method==='GET'&&path==='/api/koin/ledger'){const r=await db.prepare('SELECT id,round_id,event_type,delta_available_units,delta_locked_units,metadata_json,created_at FROM koin_ledger WHERE user_id=? ORDER BY created_at DESC LIMIT 100').bind(user.id).all();return json({ok:true,entries:(r.results||[]).map(v=>({...v,availableDelta:formatKoinUnits(v.delta_available_units),lockedDelta:formatKoinUnits(v.delta_locked_units)}))});}
 if(method==='GET'&&path==='/api/koin/stats'){const period=String(url.searchParams.get('period')||'7d');if(!['today','7d','30d'].includes(period))return fail('Periode statistik tidak tersedia.',400,'INVALID_PERIOD');await settleDueKoinRounds(db,50,user.id);return json({ok:true,stats:await memberStats(db,user.id,period),wallet:await walletSnapshot(db,user.id)});}
 if(method==='POST'&&path==='/api/koin/rounds'){try{const body=await request.json(),result=await createRound(db,user,body,request);return json({ok:true,...result},result.replayed?200:201);}catch(e){return fail(e.message||'Ronde tidak dapat diterima.',Number(e.status)||500,e.code||'KOIN_ROUND_FAILED');}}
 return fail('Endpoint Koin Member tidak ditemukan.',404,'NOT_FOUND');
}
export async function handleAdminKoinApi(request,env,user,path){
 const method=request.method.toUpperCase(),db=env.DB,url=new URL(request.url);
 if(user.role!=='admin')return fail('Akses Admin Winrate ditolak.',403,'ROLE_FORBIDDEN');
 try{
  if(method==='GET'&&path==='/api/admin/koin/global')return json(await adminGlobal(db));
  if(method==='POST'&&path==='/api/admin/koin/global'){const b=await request.json(),r=await createPolicy(db,user,b,'GLOBAL',null,request);return json(r,r.replayed?200:201);}
  if(method==='GET'&&path==='/api/admin/koin/users')return json({ok:true,users:await adminUsers(db,String(url.searchParams.get('q')||'').slice(0,80))});
  const target=path.match(/^\/api\/admin\/koin\/users\/([0-9a-f-]{36})\/policy$/i);
  if(method==='POST'&&target){const found=await db.prepare("SELECT id FROM users WHERE id=? AND role='user' LIMIT 1").bind(target[1]).first();if(!found)return fail('Akun pemain tidak ditemukan.',404,'KOIN_TARGET_USER_NOT_FOUND');const b=await request.json(),r=await createPolicy(db,user,b,'PER_USER',found.id,request);return json(r,r.replayed?200:201);}
  if(method==='GET'&&path==='/api/admin/koin/audit')return json({ok:true,logs:await adminAudit(db)});
  if(method==='GET'&&path==='/api/admin/koin/stats'){const p=String(url.searchParams.get('period')||'30d');if(!['today','7d','30d'].includes(p))return fail('Periode statistik tidak tersedia.',400,'INVALID_PERIOD');return json({ok:true,stats:await actualStats(db,p)});}
  if(method==='GET'&&path==='/api/admin/koin/batches'){const r=await db.prepare('SELECT * FROM koin_batches ORDER BY created_at DESC LIMIT 200').all();return json({ok:true,batches:r.results||[]});}
  return fail('Endpoint Admin Koin tidak ditemukan.',404,'NOT_FOUND');
 }catch(e){return fail(e.message||'Pengaturan Winrate tidak dapat diproses.',Number(e.status)||500,e.code||'KOIN_POLICY_FAILED');}
}