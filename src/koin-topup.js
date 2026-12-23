import { parseKoinCents, formatKoin } from './koin-engine.js';

const DIPAY_BASE_URL = 'https://www.dipayuk.com/api';
const IDR_PER_KOIN = 100;
export function configuredMinimumTopupKoinCents(env) {
  const raw = String(env?.DIPAY_MIN_TOPUP_KOIN ?? '').trim();
  if (!raw) return null;
  try {
    const cents = parseKoinCents(raw);
    return Number.isSafeInteger(cents) && cents > 0 ? cents : null;
  } catch {
    return null;
  }
}

export function dipayCallbackUrl(request) {
  return new URL('/api/dipay/callback', request.url).toString();
}

function fail(message, status = 400, code = 'BAD_REQUEST') {
  return new Response(JSON.stringify({ ok:false, error:{code,message} }), {
    status, headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}
  });
}
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status, headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}
  });
}
function uuid() { return crypto.randomUUID(); }
function isoNow() { return new Date().toISOString(); }
function mode(env) {
  const value=String(env.DIPAY_MODE||'sandbox').trim().toLowerCase();
  if(!['sandbox','live'].includes(value)) throw Object.assign(new Error('DIPAY_MODE harus sandbox atau live.'),{status:503,code:'DIPAY_MODE_INVALID'});
  return value;
}
function apiKey(env,sandbox) {
  const value=String(sandbox?env.DIPAY_SANDBOX_API_KEY||'':env.DIPAY_API_KEY||'').trim();
  if(!value) throw Object.assign(new Error(sandbox?'API key sandbox Dipay belum dipasang pada Worker Secret.':'API key produksi Dipay belum dipasang pada Worker Secret.'),{status:503,code:'DIPAY_CREDENTIALS_MISSING'});
  if(value.length>512||/[\u0000-\u001F\u007F]/.test(value)) throw Object.assign(new Error('Format API key Dipay tidak valid.'),{status:503,code:'DIPAY_CREDENTIALS_INVALID'});
  return value;
}
async function dipayGet(env,endpoint,params,sandbox){
  const url=new URL(DIPAY_BASE_URL+endpoint);
  url.searchParams.set('apikey',apiKey(env,sandbox));
  for(const [key,value] of Object.entries(params||{})) if(value!==undefined&&value!==null&&String(value)!=='')url.searchParams.set(key,String(value));
  let response;
  try{response=await fetch(url.toString(),{method:'GET',headers:{Accept:'application/json'},cache:'no-store',signal:AbortSignal.timeout(12000)});}
  catch{throw Object.assign(new Error('Dipay tidak dapat dihubungi. Coba lagi beberapa saat.'),{status:502,code:'DIPAY_UNAVAILABLE'});}
  let data;try{data=await response.json();}catch{throw Object.assign(new Error('Respons Dipay bukan JSON valid.'),{status:502,code:'DIPAY_INVALID_RESPONSE'});}
  if(!response.ok||(data&&data.error))throw Object.assign(new Error(String(data?.error||'Dipay menolak permintaan.').slice(0,240)),{status:response.status>=400&&response.status<500?400:502,code:'DIPAY_API_ERROR'});
  return data;
}
function trustedUrl(value){
  try{
    const url=new URL(String(value||''));
    const hostname=url.hostname.toLowerCase();
    const trustedHost=hostname==='dipayuk.com'||hostname.endsWith('.dipayuk.com');
    const trustedPort=!url.port||url.port==='443';
    return url.protocol==='https:'&&trustedHost&&trustedPort&&!url.username&&!url.password?url.toString():'';
  }catch{return '';}
}
function hex(bytes){return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');}
async function signature(raw,key){
  const imported=await crypto.subtle.importKey('raw',new TextEncoder().encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return hex(await crypto.subtle.sign('HMAC',imported,new TextEncoder().encode(raw)));
}
function equalHex(a,b){
  const left=String(a||'').trim().toLowerCase(),right=String(b||'').trim().toLowerCase();
  if(!/^[a-f0-9]{64}$/.test(left)||!/^[a-f0-9]{64}$/.test(right))return false;
  let mismatch=0;for(let i=0;i<64;i++)mismatch|=left.charCodeAt(i)^right.charCodeAt(i);
  return mismatch===0;
}
function publicTopup(row){
  if(!row)return null;
  return {
    id:row.id,amountKoin:formatKoin(row.koin_amount_cents),
    amountIdr:Number(row.amount_idr_units||0),totalIdr:Number(row.provider_total_units||row.amount_idr_units||0),
    feeIdr:Number(row.provider_fee_units||0),uniqueCode:Number(row.provider_unique_code||0),
    netIdr:Number(row.provider_net_units||0),feeBy:row.provider_fee_by||'customer',
    qrisType:row.provider_qris_type||'qris',qris:row.provider_qris_payload||'',
    qrisImage:row.provider_qris_image||'',payUrl:row.provider_pay_url||'',
    invoiceId:row.provider_invoice_id||'',reference:row.provider_ref,
    status:row.provider_status,sandbox:Number(row.provider_sandbox)===1,
    koinCredited:Boolean(row.provider_credited_at),
    expiresAt:row.provider_expires_at||null,paidAt:row.provider_paid_at||null,createdAt:row.created_at
  };
}
function validatePayment(row,payment){
  if(!row||!payment||typeof payment!=='object')throw Object.assign(new Error('Invoice Top Up tidak ditemukan.'),{status:404,code:'TOPUP_NOT_FOUND'});
  if(typeof payment.sandbox!=='boolean')throw Object.assign(new Error('Flag sandbox Dipay tidak valid.'),{status:409,code:'DIPAY_SANDBOX_FLAG_MISSING'});
  if(String(payment.id||'')!==String(row.provider_invoice_id||'')||
     String(payment.ref||'')!==String(row.provider_ref||'')||
     Number(payment.amount)!==Number(row.amount_idr_units)||
     Number(payment.total)!==Number(row.provider_total_units)||
     payment.sandbox!==(Number(row.provider_sandbox)===1))
    throw Object.assign(new Error('Data pembayaran Dipay tidak cocok dengan invoice Top Up BINER.'),{status:409,code:'DIPAY_PAYMENT_MISMATCH'});
  if(String(payment.status||'').toLowerCase()!=='paid')throw Object.assign(new Error('Pembayaran Dipay belum berstatus paid.'),{status:409,code:'DIPAY_NOT_PAID'});
}
async function settleTopup(env,row,payment,source){
  validatePayment(row,payment);
  const now=isoNow();
  const sandbox=Number(row.provider_sandbox)===1;
  if(sandbox){
    const result=await env.DB.prepare(`UPDATE koin_topup_orders
      SET provider_status='paid',provider_paid_at=?,provider_checked_at=?
      WHERE id=? AND provider_status='pending' AND provider_sandbox=1`).bind(now,now,row.id).run();
    return {status:'paid',sandbox:true,koinCredited:false,duplicate:!(result.meta?.changes>0),source};
  }
  const token=uuid();
  const ledgerKey='topup:'+String(row.provider_invoice_id);
  const batch=await env.DB.batch([
    env.DB.prepare(`UPDATE koin_topup_orders
      SET provider_status='paid',provider_paid_at=?,provider_checked_at=?,provider_credit_token=?
      WHERE id=? AND provider_status='pending' AND provider_sandbox=0
        AND provider_invoice_id=? AND provider_ref=? AND amount_idr_units=? AND provider_total_units=?`)
      .bind(now,now,token,row.id,row.provider_invoice_id,row.provider_ref,row.amount_idr_units,row.provider_total_units),
    env.DB.prepare(`INSERT INTO koin_accounts(user_id,available_cents,reserved_cents,created_at,updated_at)
      SELECT user_id,?,0,?,? FROM koin_topup_orders
      WHERE id=? AND provider_status='paid' AND provider_credit_token=?
      ON CONFLICT(user_id) DO UPDATE SET available_cents=koin_accounts.available_cents+excluded.available_cents,updated_at=excluded.updated_at`)
      .bind(row.koin_amount_cents,now,now,row.id,token),
    env.DB.prepare(`INSERT INTO koin_ledger(
      id,user_id,event_type,delta_available_cents,delta_reserved_cents,
      balance_available_after_cents,balance_reserved_after_cents,
      reference_type,reference_id,actor_user_id,idempotency_key,note,created_at
    )
    SELECT ?,a.user_id,'TOPUP_CREDIT',?,0,a.available_cents,a.reserved_cents,
      'TOPUP',?,NULL,?,'Top Up Koin melalui QRIS Dipay terverifikasi',?
    FROM koin_accounts a JOIN koin_topup_orders o ON o.user_id=a.user_id
    WHERE o.id=? AND o.provider_status='paid' AND o.provider_credit_token=? AND a.user_id=?`)
      .bind(uuid(),row.koin_amount_cents,row.id,ledgerKey,now,row.id,token,row.user_id),
    env.DB.prepare(`UPDATE koin_topup_orders SET provider_credited_at=?
      WHERE id=? AND provider_status='paid' AND provider_credit_token=?
        AND EXISTS(SELECT 1 FROM koin_ledger WHERE user_id=? AND reference_type='TOPUP' AND reference_id=? AND idempotency_key=?)`)
      .bind(now,row.id,token,row.user_id,row.id,ledgerKey),
    env.DB.prepare(`INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json)
      SELECT ?,NULL,'KOIN_TOPUP_CREDITED','KOIN_TOPUP',?,?
      WHERE EXISTS(SELECT 1 FROM koin_ledger WHERE user_id=? AND reference_type='TOPUP' AND reference_id=? AND idempotency_key=?)`)
      .bind(uuid(),row.id,JSON.stringify({provider:'DIPAY',invoiceId:row.provider_invoice_id,amountKoin:formatKoin(row.koin_amount_cents),amountIdr:row.amount_idr_units,totalIdr:row.provider_total_units,source}),row.user_id,row.id,ledgerKey)
  ]);
  if(!(batch[0]?.meta?.changes>0)){
    const current=await env.DB.prepare('SELECT provider_status,provider_credited_at FROM koin_topup_orders WHERE id=?').bind(row.id).first();
    if(current?.provider_status==='paid')return {status:'paid',sandbox:false,koinCredited:Boolean(current.provider_credited_at),duplicate:true,source};
    throw Object.assign(new Error('Invoice sudah berubah status atau telah diproses.'),{status:409,code:'TOPUP_ALREADY_PROCESSED'});
  }
  if(batch.slice(1,5).some(item=>!(item?.meta?.changes>0)))throw Object.assign(new Error('Pembayaran terkonfirmasi tetapi ledger Koin belum lengkap. Invoice ditahan untuk rekonsiliasi.'),{status:503,code:'TOPUP_LEDGER_RECONCILIATION_REQUIRED'});
  return {status:'paid',sandbox:false,koinCredited:true,duplicate:false,source};
}
async function createTopup(env,user,request,body){
  const selectedMode=mode(env),sandbox=selectedMode==='sandbox';
  const minimumKoinCents=configuredMinimumTopupKoinCents(env);
  if(minimumKoinCents===null)throw Object.assign(new Error('Minimum nominal Top Up belum ditetapkan pada konfigurasi produk.'),{status:503,code:'TOPUP_MINIMUM_NOT_CONFIGURED'});
  apiKey(env,sandbox);
  const amountKoinCents=parseKoinCents(body.amountKoin??body.koin);
  if(amountKoinCents<minimumKoinCents)throw Object.assign(new Error('Nominal Top Up di bawah batas minimum yang dikonfigurasi ('+formatKoin(minimumKoinCents)+' Koin).'),{status:400,code:'TOPUP_MINIMUM'});
  const amountIdr=amountKoinCents*IDR_PER_KOIN/100;
  if(!Number.isSafeInteger(amountIdr)||amountIdr<minimumKoinCents)throw Object.assign(new Error('Nominal Top Up berada di luar batas sistem.'),{status:400,code:'TOPUP_AMOUNT_INVALID'});
  const idem=String(request.headers.get('Idempotency-Key')||'').trim();
  if(!/^[A-Za-z0-9._:-]{16,128}$/.test(idem))throw Object.assign(new Error('Idempotency-Key wajib 16–128 karakter.'),{status:400,code:'INVALID_IDEMPOTENCY_KEY'});
  const existing=await env.DB.prepare('SELECT * FROM koin_topup_orders WHERE user_id=? AND idempotency_key=? LIMIT 1').bind(user.id,idem).first();
  if(existing){
    if(Number(existing.koin_amount_cents)!==amountKoinCents)throw Object.assign(new Error('Idempotency-Key sudah dipakai untuk nominal berbeda.'),{status:409,code:'IDEMPOTENCY_KEY_REUSED'});
    if(existing.provider_status==='creating')throw Object.assign(new Error('Invoice sedang dibuat. Gunakan referensi yang sama untuk memeriksa kembali.'),{status:409,code:'TOPUP_CREATING'});
    return {ok:true,replayed:true,topup:publicTopup(existing)};
  }
  const localId=uuid(),ref='BNR-KOIN-'+localId.replace(/-/g,'').toUpperCase();
  const now=isoNow();
  await env.DB.prepare(`INSERT INTO koin_topup_orders(
    id,user_id,koin_amount_cents,amount_idr_units,provider_name,provider_ref,
    provider_status,provider_sandbox,idempotency_key,created_at
  ) VALUES(?,?,?,?,'DIPAY',?,'creating',?,?,?)`).bind(localId,user.id,amountKoinCents,amountIdr,ref,sandbox?1:0,idem,now).run();
  try{
    const feeBy=String(env.DIPAY_FEE_BY||'customer').trim().toLowerCase();
    const qrisType=String(env.DIPAY_QRIS_TYPE||'qris').trim().toLowerCase();
    if(!['customer','merchant'].includes(feeBy)||!['qris','qris_custom'].includes(qrisType))throw Object.assign(new Error('Konfigurasi QRIS Dipay tidak valid.'),{status:503,code:'DIPAY_CONFIGURATION_INVALID'});
    const invoice=await dipayGet(env,'/create',{amount:amountIdr,ref,note:'Top Up '+formatKoin(amountKoinCents)+' Koin BINER',callback_url:dipayCallbackUrl(request),fee_by:feeBy,qris_type:qrisType},sandbox);
    const invoiceId=String(invoice?.id||''),responseRef=String(invoice?.ref||'');
    const total=Number(invoice?.total),fee=Number(invoice?.fee||0),net=Number(invoice?.net||0),uniqueCode=Number(invoice?.unique_code||0);
    const qrisImage=trustedUrl(invoice?.qris_image),payUrl=trustedUrl(invoice?.pay_url),expiresAt=String(invoice?.expires_at||'');
    if(!/^[A-Za-z0-9_-]{6,100}$/.test(invoiceId)||responseRef!==ref||Number(invoice?.amount)!==amountIdr||
       !Number.isSafeInteger(total)||total<amountIdr||!Number.isSafeInteger(fee)||fee<0||
       !Number.isSafeInteger(net)||net<0||!Number.isSafeInteger(uniqueCode)||uniqueCode<0||
       !qrisImage||!payUrl||!Number.isFinite(Date.parse(expiresAt))||String(invoice?.status||'')!=='pending'||Boolean(invoice?.sandbox)!==sandbox)
      throw Object.assign(new Error('Respons invoice Dipay tidak sesuai kontrak.'),{status:502,code:'DIPAY_INVALID_INVOICE_RESPONSE'});
    const checked=isoNow();
    const updated=await env.DB.prepare(`UPDATE koin_topup_orders SET provider_invoice_id=?,provider_status='pending',
      provider_total_units=?,provider_unique_code=?,provider_fee_units=?,provider_net_units=?,provider_fee_by=?,
      provider_qris_type=?,provider_qris_payload=?,provider_qris_image=?,provider_pay_url=?,provider_expires_at=?,provider_checked_at=?
      WHERE id=? AND user_id=? AND provider_status='creating'`)
      .bind(invoiceId,total,uniqueCode,fee,net,feeBy,String(invoice.qris_type||qrisType),String(invoice.qris||'').slice(0,4000),qrisImage,payUrl,expiresAt,checked,localId,user.id).run();
    if(!(updated.meta?.changes>0))throw Object.assign(new Error('Invoice dibuat tetapi record belum dapat dikunci.'),{status:503,code:'TOPUP_INVOICE_RECONCILIATION_REQUIRED'});
    await env.DB.prepare(`INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json)
      VALUES(?,?,'KOIN_TOPUP_INVOICE_CREATED','KOIN_TOPUP',?,?)`)
      .bind(uuid(),user.id,localId,JSON.stringify({provider:'DIPAY',invoiceId,ref,amountKoin:formatKoin(amountKoinCents),amountIdr,total,sandbox})).run();
    const row=await env.DB.prepare('SELECT * FROM koin_topup_orders WHERE id=? AND user_id=?').bind(localId,user.id).first();
    return {ok:true,replayed:false,topup:publicTopup(row)};
  }catch(error){
    await env.DB.prepare("UPDATE koin_topup_orders SET provider_status='failed' WHERE id=? AND provider_status='creating'").bind(localId).run();
    throw error;
  }
}
async function checkTopupStatus(env,row){
  if(row.provider_status==='pending'&&(!row.provider_checked_at||Date.now()-Date.parse(row.provider_checked_at)>15000)){
    await env.DB.prepare("UPDATE koin_topup_orders SET provider_checked_at=? WHERE id=? AND provider_status='pending'").bind(isoNow(),row.id).run();
    const sandbox=Number(row.provider_sandbox)===1;
    const status=await dipayGet(env,'/status',{id:row.provider_invoice_id},sandbox);
    if(String(status.id||'')!==String(row.provider_invoice_id)||String(status.ref||'')!==String(row.provider_ref)||
       Number(status.amount)!==Number(row.amount_idr_units)||Number(status.total)!==Number(row.provider_total_units)||Boolean(status.sandbox)!==sandbox)
      throw Object.assign(new Error('Respons status Dipay tidak cocok dengan invoice Top Up.'),{status:502,code:'DIPAY_STATUS_MISMATCH'});
    const value=String(status.status||'').toLowerCase();
    if(value==='paid')await settleTopup(env,row,status,'STATUS_API');
    else if(value==='expired')await env.DB.prepare("UPDATE koin_topup_orders SET provider_status='expired',provider_checked_at=? WHERE id=? AND provider_status='pending'").bind(isoNow(),row.id).run();
    else if(value!=='pending')throw Object.assign(new Error('Status invoice Dipay tidak dikenal.'),{status:502,code:'DIPAY_STATUS_INVALID'});
  }
  return env.DB.prepare('SELECT * FROM koin_topup_orders WHERE id=? AND user_id=? LIMIT 1').bind(row.id,row.user_id).first();
}
export async function handleKoinTopupRequest(request,env,user){
  const url=new URL(request.url),path=url.pathname,method=request.method.toUpperCase();
  if(!path.startsWith('/api/koin/topups'))return null;
  if(user?.role!=='user')return fail('Top Up hanya tersedia untuk akun Member.',403,'FORBIDDEN');
  try{
    if(path==='/api/koin/topups'&&method==='POST'){
      const result=await createTopup(env,user,request,await request.json());
      return json(result,201);
    }
    if(path==='/api/koin/topups'&&method==='GET'){
      const limit=Math.min(50,Math.max(1,Number(url.searchParams.get('limit')||20)));
      const rows=await env.DB.prepare('SELECT * FROM koin_topup_orders WHERE user_id=? ORDER BY created_at DESC LIMIT ?').bind(user.id,limit).all();
      return json({ok:true,topups:(rows.results||[]).map(publicTopup)});
    }
    const match=path.match(/^\/api\/koin\/topups\/([0-9a-f-]{36})\/status$/i);
    if(match&&method==='GET'){
      const row=await env.DB.prepare('SELECT * FROM koin_topup_orders WHERE id=? AND user_id=? LIMIT 1').bind(match[1],user.id).first();
      if(!row)return fail('Invoice Top Up tidak ditemukan.',404,'TOPUP_NOT_FOUND');
      const fresh=await checkTopupStatus(env,row);
      return json({ok:true,topup:publicTopup(fresh)});
    }
    return fail('Endpoint Top Up tidak ditemukan.',404,'NOT_FOUND');
  }catch(error){
    const status=Number(error?.status)||500;
    if(status>=500)console.error('BINER Koin Top Up failure',error?.stack||error);
    return fail(status>=500?'Layanan Top Up belum tersedia.':error.message||'Top Up gagal.',status,error.code||'TOPUP_FAILED');
  }
}
export async function handleDipayTopupCallback(request,env){
  if(request.method!=='POST')return fail('Callback Dipay hanya menerima POST.',405,'METHOD_NOT_ALLOWED');
  const raw=await request.text();
  if(!raw||raw.length>65536)return fail('Payload callback Dipay kosong atau terlalu besar.',400,'DIPAY_INVALID_CALLBACK');
  let payment;try{payment=JSON.parse(raw);}catch{return fail('Payload callback Dipay bukan JSON valid.',400,'DIPAY_INVALID_CALLBACK');}
  if(payment?.event==='test')return json({ok:true,received:true,event:'test'});
  if(typeof payment?.sandbox!=='boolean')return fail('Flag sandbox Dipay wajib boolean.',400,'DIPAY_SANDBOX_FLAG_MISSING');
  let key;try{key=apiKey(env,payment.sandbox);}catch(error){return fail(error.message,503,error.code||'DIPAY_CREDENTIALS_MISSING');}
  const signed=await signature(raw,key);
  if(!equalHex(signed,request.headers.get('X-Dipay-Signature')))return fail('Signature callback Dipay tidak valid.',401,'DIPAY_SIGNATURE_INVALID');
  if(payment.event!=='invoice.paid')return json({ok:true,received:true,ignored:true});
  const row=await env.DB.prepare("SELECT * FROM koin_topup_orders WHERE provider_name='DIPAY' AND provider_invoice_id=? AND provider_ref=? LIMIT 1")
    .bind(String(payment.id||''),String(payment.ref||'')).first();
  if(!row)return fail('Invoice Top Up tidak ditemukan.',404,'TOPUP_NOT_FOUND');
  try{return json({ok:true,received:true,event:'invoice.paid',invoiceId:row.provider_invoice_id,...await settleTopup(env,row,payment,'WEBHOOK')});}
  catch(error){return fail(error.message||'Callback Top Up gagal.',Number(error.status)||409,error.code||'TOPUP_CALLBACK_FAILED');}
}
