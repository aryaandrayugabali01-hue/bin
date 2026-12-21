const BASE_URL = 'https://www.dipayuk.com/api';
const CALLBACK_URL = 'https://biner.my.id/api/dipay/callback';
const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };

function reply(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}
function fail(message, status = 400, code = 'DIPAY_KOIN_REQUEST_FAILED') {
  return reply({ ok: false, error: { code, message } }, status);
}
function uuid() { return crypto.randomUUID(); }
function nowIso() { return new Date().toISOString(); }
function koinFormat(cents) {
  const value = Number(cents || 0);
  return Math.floor(value / 100) + '.' + String(value % 100).padStart(2, '0');
}
function topupAmount(value) {
  const amount = Number(value);
  if (!Number.isSafeInteger(amount) || amount <= 0 || amount % 100 !== 0) {
    throw Object.assign(new Error('Nominal Top Up harus berupa Rupiah bulat dengan kelipatan Rp100.'), { status: 400, code: 'INVALID_TOPUP_AMOUNT' });
  }
  // Rp100 = 1 Koin; 1 Rupiah is therefore 0.01 Koin (ledger cents).
  return { amountIdr: amount, koinCents: amount };
}
function modeOf(env) {
  const mode = String(env.DIPAY_MODE || 'sandbox').trim().toLowerCase();
  if (!['sandbox','live'].includes(mode)) throw Object.assign(new Error('DIPAY_MODE harus sandbox atau live.'), { status: 503, code: 'DIPAY_MODE_INVALID' });
  return mode;
}
function apiKeyOf(env, sandbox) {
  const key = String(sandbox ? env.DIPAY_SANDBOX_API_KEY || '' : env.DIPAY_API_KEY || '').trim();
  if (!key) throw Object.assign(new Error(sandbox ? 'API key Sandbox Dipay belum dipasang pada Worker Secret.' : 'API key produksi Dipay belum dipasang pada Worker Secret.'), { status: 503, code: 'DIPAY_CREDENTIALS_MISSING' });
  if (sandbox ? !/^dps_[A-Za-z0-9]+$/.test(key) : !/^dp_[A-Za-z0-9]+$/.test(key)) {
    throw Object.assign(new Error('Format API key Dipay tidak sesuai dengan mode yang dipilih.'), { status: 503, code: 'DIPAY_CREDENTIALS_INVALID' });
  }
  return key;
}
async function apiGet(env, endpoint, params, sandbox) {
  const key = apiKeyOf(env, sandbox);
  const url = new URL(BASE_URL + endpoint);
  // Official Dipay docs use the apikey query parameter. The dashboard also
  // instructs merchants to send the same key in the apikey header.
  url.searchParams.set('apikey', key);
  for (const [name,value] of Object.entries(params || {})) {
    if (value !== undefined && value !== null && String(value) !== '') url.searchParams.set(name, String(value));
  }
  let response;
  try {
    response = await fetch(url.toString(), {
      method: 'GET',
      headers: { 'Accept': 'application/json', 'apikey': key },
      cache: 'no-store',
      signal: AbortSignal.timeout(12000)
    });
  } catch {
    throw Object.assign(new Error('Dipay tidak dapat dihubungi. Periksa kembali beberapa saat lagi.'), { status: 502, code: 'DIPAY_UNAVAILABLE' });
  }
  let data;
  try { data = await response.json(); }
  catch { throw Object.assign(new Error('Respons Dipay bukan JSON valid.'), { status: 502, code: 'DIPAY_INVALID_RESPONSE' }); }
  if (!response.ok || (data && typeof data === 'object' && data.error)) {
    const message = String(data && data.error || 'Dipay menolak permintaan.').slice(0,240);
    throw Object.assign(new Error(message), { status: response.status >= 400 && response.status < 500 ? 400 : 502, code: 'DIPAY_API_ERROR' });
  }
  return data;
}
function hex(bytes) {
  return Array.from(new Uint8Array(bytes), value => value.toString(16).padStart(2,'0')).join('');
}
async function hmac(rawBody, key) {
  const imported = await crypto.subtle.importKey('raw',new TextEncoder().encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return hex(await crypto.subtle.sign('HMAC',imported,new TextEncoder().encode(rawBody)));
}
function secureHexEqual(expected, received) {
  const a = String(expected || '').trim().toLowerCase();
  const b = String(received || '').trim().toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(a) || !/^[a-f0-9]{64}$/.test(b)) return false;
  let diff = 0;
  for (let i=0;i<64;i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
function trustedDipayUrl(value) {
  try {
    const parsed = new URL(String(value || ''));
    return parsed.protocol === 'https:' && parsed.hostname === 'www.dipayuk.com' ? parsed.toString() : '';
  } catch { return ''; }
}
function publicInvoice(row) {
  if (!row) return null;
  return {
    id: row.id,
    invoiceId: row.provider_invoice_id,
    ref: row.provider_ref,
    status: row.provider_status,
    amountIdr: Number(row.amount_idr || 0),
    totalIdr: Number(row.provider_total_idr || 0),
    uniqueCode: Number(row.provider_unique_code || 0),
    feeIdr: Number(row.provider_fee_idr || 0),
    netIdr: Number(row.provider_net_idr || 0),
    feeBy: row.provider_fee_by,
    koinAmount: koinFormat(row.koin_amount_cents),
    koinCents: Number(row.koin_amount_cents || 0),
    qrisType: row.provider_qris_type,
    qris: row.provider_qris_payload,
    qrisImage: row.provider_qris_image,
    payUrl: row.provider_pay_url,
    expiresAt: row.provider_expires_at,
    sandbox: Number(row.provider_sandbox) === 1,
    walletCredited: Boolean(row.credited_at),
    paidAt: row.provider_paid_at,
    createdAt: row.created_at
  };
}
function validateProviderInvoice(row, payment) {
  if (!row || !payment || typeof payment !== 'object') throw Object.assign(new Error('Tagihan Dipay tidak ditemukan.'), { status:404, code:'DIPAY_INVOICE_NOT_FOUND' });
  if (typeof payment.sandbox !== 'boolean') throw Object.assign(new Error('Field sandbox Dipay wajib boolean.'), { status:409, code:'DIPAY_SANDBOX_FLAG_MISSING' });
  if (String(payment.id || '') !== String(row.provider_invoice_id || '') ||
      String(payment.ref || '') !== String(row.provider_ref || '') ||
      Number(payment.amount) !== Number(row.amount_idr) ||
      Number(payment.total) !== Number(row.provider_total_idr) ||
      payment.sandbox !== (Number(row.provider_sandbox) === 1) ||
      String(payment.status || '').toLowerCase() !== 'paid') {
    throw Object.assign(new Error('Identitas, nominal, atau status pembayaran Dipay tidak cocok dengan invoice BINER.'), { status:409, code:'DIPAY_PAYMENT_MISMATCH' });
  }
  if (payment.fee !== undefined && Number(payment.fee) !== Number(row.provider_fee_idr)) {
    throw Object.assign(new Error('Biaya transaksi pada notifikasi Dipay tidak cocok.'), { status:409, code:'DIPAY_FEE_MISMATCH' });
  }
  if (payment.net !== undefined && Number(payment.net) !== Number(row.provider_net_idr)) {
    throw Object.assign(new Error('Nilai bersih pada notifikasi Dipay tidak cocok.'), { status:409, code:'DIPAY_NET_MISMATCH' });
  }
}
async function settleInvoice(env, row, payment, source) {
  validateProviderInvoice(row,payment);
  const now = nowIso();
  if (Number(row.provider_sandbox) === 1) {
    const update = await env.DB.prepare(`UPDATE koin_topup_invoices
      SET provider_status='paid',provider_paid_at=?,provider_checked_at=?,updated_at=?
      WHERE id=? AND provider_status='pending' AND provider_sandbox=1`)
      .bind(String(payment.paid_at || now),now,now,row.id).run();
    return { status:'paid', sandbox:true, walletCredited:false, duplicate:!(update.meta?.changes > 0) };
  }
  const token = uuid();
  const creditKey = 'dipay-koin-topup:' + String(row.provider_invoice_id).replace(/[^A-Za-z0-9._:-]/g,'').slice(0,100);
  const note = 'Top Up Dipay terverifikasi (' + String(source || 'WEBHOOK') + '), 1 Koin = Rp100.';
  const batch = await env.DB.batch([
    env.DB.prepare(`UPDATE koin_topup_invoices
      SET provider_status='paid',provider_paid_at=?,provider_checked_at=?,credit_token=?,updated_at=?
      WHERE id=? AND provider_status='pending' AND provider_sandbox=0
        AND provider_invoice_id=? AND provider_ref=? AND amount_idr=? AND provider_total_idr=? AND credited_at IS NULL`)
      .bind(String(payment.paid_at || now),now,token,now,row.id,row.provider_invoice_id,row.provider_ref,row.amount_idr,row.provider_total_idr),
    env.DB.prepare(`INSERT INTO koin_accounts(user_id,available_cents,reserved_cents,created_at,updated_at)
      SELECT user_id,koin_amount_cents,0,?,? FROM koin_topup_invoices
      WHERE id=? AND provider_status='paid' AND credit_token=? AND credited_at IS NULL AND changes()=1
      ON CONFLICT(user_id) DO UPDATE SET
        available_cents=koin_accounts.available_cents+excluded.available_cents,
        updated_at=excluded.updated_at`)
      .bind(now,now,row.id,token),
    env.DB.prepare(`INSERT INTO koin_ledger(
      id,user_id,event_type,delta_available_cents,delta_reserved_cents,
      balance_available_after_cents,balance_reserved_after_cents,
      reference_type,reference_id,actor_user_id,idempotency_key,note,created_at
    )
      SELECT lower(hex(randomblob(16))),a.user_id,'PROVISION',i.koin_amount_cents,0,
        a.available_cents,a.reserved_cents,'DIPAY_TOPUP',i.id,NULL,?, ?,?
      FROM koin_accounts a JOIN koin_topup_invoices i ON i.user_id=a.user_id
      WHERE i.id=? AND i.provider_status='paid' AND i.credit_token=? AND i.credited_at IS NULL AND changes()=1
      ON CONFLICT(user_id,idempotency_key) DO NOTHING`)
      .bind(creditKey,note,now,row.id,token),
    env.DB.prepare(`UPDATE koin_topup_invoices SET credited_at=?,updated_at=?
      WHERE id=? AND provider_status='paid' AND credit_token=? AND credited_at IS NULL
        AND EXISTS(SELECT 1 FROM koin_ledger WHERE user_id=? AND reference_type='DIPAY_TOPUP' AND reference_id=? AND idempotency_key=?)`)
      .bind(now,now,row.id,token,row.user_id,row.id,creditKey)
  ]);
  if (!(batch[0]?.meta?.changes > 0)) {
    const latest = await env.DB.prepare('SELECT provider_status,credited_at,provider_sandbox FROM koin_topup_invoices WHERE id=?').bind(row.id).first();
    if (latest?.provider_status === 'paid') {
      return { status:'paid', sandbox:false, walletCredited:Boolean(latest.credited_at), duplicate:true };
    }
    throw Object.assign(new Error('Invoice tidak lagi pending atau sudah diproses.'), { status:409, code:'DIPAY_ALREADY_PROCESSED' });
  }
  if (!(batch[1]?.meta?.changes > 0) || !(batch[2]?.meta?.changes > 0) || !(batch[3]?.meta?.changes > 0)) {
    throw Object.assign(new Error('Pembayaran terkonfirmasi, tetapi ledger Koin belum lengkap. Perlu rekonsiliasi.'), { status:503, code:'DIPAY_KOIN_RECONCILIATION_REQUIRED' });
  }
  return { status:'paid', sandbox:false, walletCredited:true, duplicate:false };
}
async function callback(request, env) {
  if (request.method !== 'POST') return fail('Callback Dipay hanya menerima POST.',405,'METHOD_NOT_ALLOWED');
  const rawBody = await request.text();
  if (!rawBody || rawBody.length > 65536) return fail('Payload callback kosong atau terlalu besar.',400,'DIPAY_INVALID_CALLBACK');
  let payment;
  try { payment = JSON.parse(rawBody); }
  catch { return fail('Payload callback bukan JSON valid.',400,'DIPAY_INVALID_CALLBACK'); }
  if (payment?.event === 'test') return reply({ok:true,received:true,event:'test'});
  if (!payment || typeof payment.sandbox !== 'boolean') return fail('Field sandbox callback wajib boolean.',400,'DIPAY_SANDBOX_FLAG_MISSING');
  let key;
  try { key = apiKeyOf(env,payment.sandbox); }
  catch (error) { return fail(error.message,503,error.code || 'DIPAY_CREDENTIALS_MISSING'); }
  const expected = await hmac(rawBody,key);
  if (!secureHexEqual(expected,request.headers.get('X-Dipay-Signature') || '')) return fail('Signature callback Dipay tidak valid.',401,'DIPAY_SIGNATURE_INVALID');
  if (payment.event !== 'invoice.paid') return reply({ok:true,received:true,ignored:true});
  const row = await env.DB.prepare(`SELECT * FROM koin_topup_invoices
    WHERE provider_invoice_id=? AND provider_ref=? LIMIT 1`)
    .bind(String(payment.id || ''),String(payment.ref || '')).first();
  if (!row) return fail('Invoice Top Up BINER tidak ditemukan.',404,'DIPAY_INVOICE_NOT_FOUND');
  try {
    const result = await settleInvoice(env,row,payment,'WEBHOOK');
    return reply({ok:true,received:true,event:'invoice.paid',invoiceId:row.provider_invoice_id,...result});
  } catch (error) {
    return fail(error.message || 'Callback gagal diproses.',Number(error.status)||409,error.code||'DIPAY_CALLBACK_FAILED');
  }
}
async function createInvoice(env, request, user, body) {
  const mode = modeOf(env), sandbox = mode === 'sandbox';
  const amount = topupAmount(body.amountIdr ?? body.amount);
  const key = String(request.headers.get('Idempotency-Key') || '').trim();
  if (!/^[A-Za-z0-9._:-]{16,128}$/.test(key)) return fail('Idempotency-Key wajib 16–128 karakter.',400,'INVALID_IDEMPOTENCY_KEY');
  const existing = await env.DB.prepare('SELECT * FROM koin_topup_invoices WHERE user_id=? AND idempotency_key=? LIMIT 1').bind(user.id,key).first();
  if (existing) {
    if (Number(existing.amount_idr) !== amount.amountIdr) return fail('Idempotency-Key sudah digunakan untuk nominal berbeda.',409,'IDEMPOTENCY_KEY_REUSED');
    if (['pending','paid','expired'].includes(existing.provider_status)) return reply({ok:true,invoice:publicInvoice(existing),replayed:true});
    if (existing.provider_status === 'CREATING') return fail('Invoice dengan permintaan yang sama masih diproses.',409,'IDEMPOTENCY_IN_PROGRESS');
    return fail('Pembuatan invoice sebelumnya gagal. Gunakan permintaan baru.',409,'DIPAY_PREVIOUS_ATTEMPT_FAILED');
  }
  let apiKey;
  try { apiKey = apiKeyOf(env,sandbox); }
  catch (error) { return fail(error.message,503,error.code); }
  const id = uuid();
  const ref = 'BNR-KOIN-' + id.replace(/-/g,'').toUpperCase();
  const now = nowIso();
  try {
    await env.DB.prepare(`INSERT INTO koin_topup_invoices(
      id,user_id,provider_ref,idempotency_key,amount_idr,koin_amount_cents,provider_fee_by,
      provider_status,provider_sandbox,created_at,updated_at
    ) VALUES(?,?,?,?,?,?,'merchant','CREATING',?,?,?)`)
      .bind(id,user.id,ref,key,amount.amountIdr,amount.koinCents,sandbox?1:0,now,now).run();
  } catch (error) {
    if (String(error).toUpperCase().includes('UNIQUE')) return fail('Permintaan Top Up ini sudah pernah dibuat.',409,'IDEMPOTENCY_REPLAY');
    throw error;
  }
  try {
    const invoice = await apiGet(env,'/create',{
      amount:amount.amountIdr,ref,note:'BINER Top Up Koin',
      callback_url:CALLBACK_URL,fee_by:'merchant'
      // qris_type intentionally omitted so Dipay follows the merchant account QRIS setting.
    },sandbox);
    const invoiceId = String(invoice?.id || '');
    const responseRef = String(invoice?.ref || '');
    const total = Number(invoice?.total), fee = Number(invoice?.fee || 0), net = Number(invoice?.net || 0);
    const uniqueCode = Number(invoice?.unique_code || 0);
    const qrisImage = trustedDipayUrl(invoice?.qris_image), payUrl = trustedDipayUrl(invoice?.pay_url);
    const expiresAt = String(invoice?.expires_at || '');
    if (!/^[A-Za-z0-9_-]{6,100}$/.test(invoiceId) || responseRef !== ref ||
        Number(invoice?.amount) !== amount.amountIdr ||
        !Number.isSafeInteger(total) || total < amount.amountIdr ||
        !Number.isSafeInteger(fee) || fee < 0 || !Number.isSafeInteger(net) || net < 0 ||
        !Number.isSafeInteger(uniqueCode) || uniqueCode < 0 ||
        !qrisImage || !payUrl || !Number.isFinite(Date.parse(expiresAt)) ||
        String(invoice?.status || '').toLowerCase() !== 'pending' ||
        typeof invoice?.sandbox !== 'boolean' || invoice.sandbox !== sandbox ||
        String(invoice?.fee_by || 'merchant') !== 'merchant') {
      throw Object.assign(new Error('Respons invoice Dipay tidak cocok dengan kontrak tagihan BINER.'),{status:502,code:'DIPAY_INVALID_INVOICE_RESPONSE'});
    }
    const qrisType = String(invoice?.qris_type || ''); 
    const updated = await env.DB.prepare(`UPDATE koin_topup_invoices SET
      provider_invoice_id=?,provider_total_idr=?,provider_unique_code=?,provider_fee_idr=?,provider_net_idr=?,
      provider_fee_by='merchant',provider_status='pending',provider_qris_type=?,provider_qris_payload=?,
      provider_qris_image=?,provider_pay_url=?,provider_expires_at=?,updated_at=?
      WHERE id=? AND user_id=? AND provider_status='CREATING'`)
      .bind(invoiceId,total,uniqueCode,fee,net,qrisType,String(invoice.qris || '').slice(0,4000),
        qrisImage,payUrl,expiresAt,nowIso(),id,user.id).run();
    if (!(updated.meta?.changes > 0)) throw Object.assign(new Error('Invoice Dipay sudah dibuat tetapi tidak berhasil disimpan ke BINER.'),{status:503,code:'DIPAY_INVOICE_RECONCILIATION_REQUIRED'});
    const row = await env.DB.prepare('SELECT * FROM koin_topup_invoices WHERE id=? AND user_id=?').bind(id,user.id).first();
    return reply({ok:true,invoice:publicInvoice(row)},201);
  } catch (error) {
    await env.DB.prepare(`UPDATE koin_topup_invoices SET provider_status='FAILED',updated_at=? WHERE id=? AND provider_status='CREATING'`).bind(nowIso(),id).run();
    return fail(error.message || 'Gagal membuat invoice Dipay.',Number(error.status)||502,error.code||'DIPAY_CREATE_FAILED');
  }
}
async function invoiceStatus(env,user,row) {
  const now = nowIso();
  if (row.provider_status === 'pending' && (!row.provider_checked_at || Date.now()-Date.parse(row.provider_checked_at)>15000)) {
    await env.DB.prepare(`UPDATE koin_topup_invoices SET provider_checked_at=?,updated_at=?
      WHERE id=? AND provider_status='pending'`).bind(now,now,row.id).run();
    const sandbox = Number(row.provider_sandbox)===1;
    const status = await apiGet(env,'/status',{id:row.provider_invoice_id},sandbox);
    if (String(status?.id||'')!==String(row.provider_invoice_id) ||
        String(status?.ref||'')!==String(row.provider_ref) ||
        Number(status?.amount)!==Number(row.amount_idr) ||
        Number(status?.total)!==Number(row.provider_total_idr) ||
        typeof status?.sandbox!=='boolean' || status.sandbox!==sandbox) {
      throw Object.assign(new Error('Respons status Dipay tidak cocok dengan invoice BINER.'),{status:502,code:'DIPAY_STATUS_MISMATCH'});
    }
    const providerStatus = String(status.status||'').toLowerCase();
    if (providerStatus==='paid') await settleInvoice(env,row,status,'STATUS_API');
    else if (providerStatus==='expired') {
      await env.DB.prepare(`UPDATE koin_topup_invoices SET provider_status='expired',updated_at=?
        WHERE id=? AND provider_status='pending'`).bind(nowIso(),row.id).run();
    } else if (providerStatus!=='pending') {
      throw Object.assign(new Error('Status invoice Dipay tidak dikenal.'),{status:502,code:'DIPAY_STATUS_INVALID'});
    }
  }
  const fresh = await env.DB.prepare('SELECT * FROM koin_topup_invoices WHERE id=? AND user_id=? LIMIT 1').bind(row.id,user.id).first();
  return publicInvoice(fresh || row);
}
export async function handleDipayKoinCallback(request,env) {
  return callback(request,env);
}
export async function handleDipayKoinRequest(request,env,user) {
  const path = new URL(request.url).pathname, method = request.method.toUpperCase();
  if (!path.startsWith('/api/koin/topups')) return null;
  if (user.role!=='user') return fail('Top Up hanya tersedia untuk akun Member.',403,'FORBIDDEN');
  try {
    if (path==='/api/koin/topups' && method==='POST') return await createInvoice(env,request,user,await request.json());
    if (path==='/api/koin/topups' && method==='GET') {
      const limit = Math.max(1,Math.min(30,Number(new URL(request.url).searchParams.get('limit')||10)));
      const rows = await env.DB.prepare('SELECT * FROM koin_topup_invoices WHERE user_id=? ORDER BY created_at DESC LIMIT ?').bind(user.id,limit).all();
      return reply({ok:true,invoices:(rows.results||[]).map(publicInvoice)});
    }
    const match = path.match(/^\/api\/koin\/topups\/([0-9a-f-]{36})\/status$/i);
    if (match && method==='GET') {
      const row = await env.DB.prepare('SELECT * FROM koin_topup_invoices WHERE id=? AND user_id=? LIMIT 1').bind(match[1],user.id).first();
      if (!row) return fail('Invoice Top Up tidak ditemukan.',404,'DIPAY_INVOICE_NOT_FOUND');
      return reply({ok:true,invoice:await invoiceStatus(env,user,row)});
    }
    return fail('Endpoint Top Up tidak ditemukan.',404,'NOT_FOUND');
  } catch (error) {
    const status = Number(error?.status)||500;
    return fail(status>=500?'Layanan Top Up sedang mengalami gangguan.':error.message||'Permintaan Top Up gagal.',status,error.code||'DIPAY_KOIN_REQUEST_FAILED');
  }
}
