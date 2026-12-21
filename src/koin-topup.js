const BASE_URL = 'https://www.dipayuk.com/api';
const CALLBACK_URL = 'https://biner.my.id/api/dipay/callback';
const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };

function response(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}
function fail(message, status = 400, code = 'TOPUP_FAILED') {
  return response({ ok: false, error: { message, code } }, status);
}
function uuid() { return crypto.randomUUID(); }
function nowIso() { return new Date().toISOString(); }
function providerKey(env, sandbox) {
  const key = String(sandbox ? env.DIPAY_SANDBOX_API_KEY || '' : env.DIPAY_API_KEY || '').trim();
  if (!key) throw Object.assign(new Error(sandbox ? 'API key Sandbox Dipayuk.com belum terpasang.' : 'API key produksi Dipayuk.com belum terpasang.'), { status: 503, code: 'DIPAY_CREDENTIALS_MISSING' });
  if (sandbox ? !/^dps_[A-Za-z0-9]+$/.test(key) : !/^dp_[A-Za-z0-9]+$/.test(key)) {
    throw Object.assign(new Error('Format API key Dipayuk.com tidak sesuai dengan mode.'), { status: 503, code: 'DIPAY_CREDENTIALS_INVALID' });
  }
  return key;
}
export function convertIdrToKoinCents(amountIdr) {
  const amount = Number(amountIdr);
  if (!Number.isSafeInteger(amount) || amount < 1) {
    throw Object.assign(new Error('Nominal Top Up harus berupa Rupiah bulat lebih dari nol.'), { status: 400, code: 'INVALID_TOPUP_AMOUNT' });
  }
  // Koin is stored in hundredths: Rp100 = 1.00 Koin, so Rp1 = 0.01 Koin.
  return amount;
}
function formatKoin(cents) {
  const value = Number(cents || 0);
  return (Math.floor(value / 100)).toString() + '.' + String(value % 100).padStart(2, '0');
}
async function digestHex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}
async function signatureHex(rawBody, key) {
  const imported = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signed = await crypto.subtle.sign('HMAC', imported, new TextEncoder().encode(rawBody));
  return Array.from(new Uint8Array(signed), byte => byte.toString(16).padStart(2, '0')).join('');
}
function constantTimeEqual(a, b) {
  const left = String(a || '').trim().toLowerCase(), right = String(b || '').trim().toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(left) || !/^[a-f0-9]{64}$/.test(right)) return false;
  let mismatch = 0;
  for (let i = 0; i < 64; i++) mismatch |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return mismatch === 0;
}
export async function verifyDipaySignature(rawBody, key, received) {
  return constantTimeEqual(await signatureHex(rawBody, key), received);
}
function trustedProviderUrl(value) {
  try {
    const url = new URL(String(value || ''));
    return url.protocol === 'https:' && ['www.dipayuk.com', 'dipayuk.com'].includes(url.hostname) ? url.toString() : '';
  } catch { return ''; }
}
async function dipayRequest(env, path, params, sandbox) {
  const key = providerKey(env, sandbox);
  const url = new URL(BASE_URL + path);
  for (const [name, value] of Object.entries(params || {})) {
    if (value !== undefined && value !== null && String(value) !== '') url.searchParams.set(name, String(value));
  }
  let result;
  try {
    // Dashboard instruction: send the key in the "apikey" header. Do not expose it in the URL.
    const upstream = await fetch(url.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json', apikey: key },
      cache: 'no-store',
      signal: AbortSignal.timeout(12000)
    });
    result = await upstream.json().catch(() => null);
    if (!upstream.ok || !result || typeof result !== 'object' || Array.isArray(result) || result.error) {
      const message = String(result && result.error || 'Dipayuk.com menolak permintaan.').slice(0, 220);
      throw Object.assign(new Error(message), { status: upstream.status >= 400 && upstream.status < 500 ? 400 : 502, code: 'DIPAY_PROVIDER_ERROR' });
    }
  } catch (error) {
    if (error && error.code === 'DIPAY_PROVIDER_ERROR') throw error;
    throw Object.assign(new Error('Layanan Dipayuk.com tidak dapat dihubungi.'), { status: 502, code: 'DIPAY_UNAVAILABLE' });
  }
  return result;
}
function safeTopup(row) {
  if (!row) return null;
  return {
    id: row.id,
    invoiceId: row.provider_invoice_id,
    ref: row.provider_ref,
    status: row.status,
    providerStatus: row.provider_status,
    amountIdr: Number(row.amount_idr),
    koin: formatKoin(row.koin_cents),
    koinCents: Number(row.koin_cents),
    totalIdr: Number(row.provider_total_idr),
    uniqueCode: Number(row.provider_unique_code),
    feeIdr: Number(row.provider_fee_idr),
    netIdr: Number(row.provider_net_idr),
    feeBy: row.provider_fee_by,
    qrisType: row.provider_qris_type,
    qris: row.provider_qris_payload,
    qrisImage: row.provider_qris_image,
    payUrl: row.provider_pay_url,
    expiresAt: row.provider_expires_at,
    paidAt: row.paid_at,
    sandbox: Number(row.provider_sandbox) === 1,
    walletCredited: Boolean(row.credited_at)
  };
}
function validatePayment(row, payment) {
  if (!row || !payment || typeof payment !== 'object') throw Object.assign(new Error('Tagihan Top Up tidak ditemukan.'), { status: 404, code: 'TOPUP_NOT_FOUND' });
  const checks = [
    String(payment.id || '') === String(row.provider_invoice_id || ''),
    String(payment.ref || '') === String(row.provider_ref || ''),
    Number(payment.amount) === Number(row.amount_idr),
    Number(payment.total) === Number(row.provider_total_idr),
    typeof payment.sandbox === 'boolean' && payment.sandbox === (Number(row.provider_sandbox) === 1),
    String(payment.status || '').toLowerCase() === 'paid'
  ];
  if (checks.some(ok => !ok)) throw Object.assign(new Error('Data pembayaran Dipayuk.com tidak cocok dengan invoice BINER.'), { status: 409, code: 'DIPAY_PAYMENT_MISMATCH' });
}
async function settleTopup(env, row, payment, source) {
  validatePayment(row, payment);
  const now = nowIso();
  if (Number(row.provider_sandbox) === 1) {
    const update = await env.DB.prepare(`UPDATE koin_topup_invoices
      SET status='PAID',provider_status='paid',paid_at=COALESCE(?,?),updated_at=?
      WHERE id=? AND status='PENDING' AND provider_sandbox=1 AND provider_invoice_id=? AND provider_ref=?`)
      .bind(payment.paid_at || null, now, now, row.id, row.provider_invoice_id, row.provider_ref).run();
    const fresh = await env.DB.prepare('SELECT * FROM koin_topup_invoices WHERE id=?').bind(row.id).first();
    return { status: 'PAID', sandbox: true, walletCredited: false, duplicate: !(update.meta?.changes > 0), topup: safeTopup(fresh || row) };
  }

  const token = uuid();
  const ledgerKey = 'dipay-topup-' + String(row.provider_invoice_id).replace(/[^A-Za-z0-9._:-]/g, '').slice(0, 80);
  const batch = await env.DB.batch([
    env.DB.prepare(`UPDATE koin_topup_invoices
      SET status='PAID',provider_status='paid',paid_at=COALESCE(?,?),credited_at=?,credit_token=?,updated_at=?
      WHERE id=? AND status='PENDING' AND provider_sandbox=0
        AND provider_invoice_id=? AND provider_ref=? AND amount_idr=? AND provider_total_idr=?`)
      .bind(payment.paid_at || null, now, now, token, now, row.id, row.provider_invoice_id, row.provider_ref, row.amount_idr, row.provider_total_idr),
    env.DB.prepare(`INSERT INTO koin_accounts(user_id,available_cents,reserved_cents,created_at,updated_at)
      SELECT user_id,koin_cents,0,?,? FROM koin_topup_invoices
      WHERE id=? AND credit_token=? AND status='PAID' AND provider_sandbox=0
      ON CONFLICT(user_id) DO UPDATE SET
        available_cents=koin_accounts.available_cents+excluded.available_cents,
        updated_at=excluded.updated_at`)
      .bind(now, now, row.id, token),
    env.DB.prepare(`INSERT INTO koin_ledger(
      id,user_id,event_type,delta_available_cents,delta_reserved_cents,
      balance_available_after_cents,balance_reserved_after_cents,reference_type,reference_id,
      actor_user_id,idempotency_key,note,created_at
    )
    SELECT ?,t.user_id,'TOPUP_CREDIT',t.koin_cents,0,a.available_cents,a.reserved_cents,
      'TOPUP',t.id,NULL,?,'Top Up QRIS Dipayuk.com terverifikasi (' || ? || ')',?
    FROM koin_topup_invoices t JOIN koin_accounts a ON a.user_id=t.user_id
    WHERE t.id=? AND t.credit_token=? AND t.status='PAID' AND t.provider_sandbox=0 AND changes()=1
    ON CONFLICT(user_id,idempotency_key) DO NOTHING`)
      .bind(uuid(), ledgerKey, source, now, row.id, token)
  ]);
  if (!(batch[0]?.meta?.changes > 0)) {
    const current = await env.DB.prepare('SELECT * FROM koin_topup_invoices WHERE id=?').bind(row.id).first();
    if (current && current.status === 'PAID') {
      return { status: 'PAID', sandbox: false, walletCredited: Boolean(current.credited_at), duplicate: true, topup: safeTopup(current) };
    }
    throw Object.assign(new Error('Invoice sudah tidak pending atau tidak cocok untuk settlement.'), { status: 409, code: 'TOPUP_ALREADY_PROCESSED' });
  }
  if (!(batch[1]?.meta?.changes > 0) || !(batch[2]?.meta?.changes > 0)) {
    throw Object.assign(new Error('Pembayaran terkonfirmasi tetapi ledger Koin belum lengkap. Perlu rekonsiliasi.'), { status: 503, code: 'TOPUP_LEDGER_RECONCILIATION_REQUIRED' });
  }
  const fresh = await env.DB.prepare('SELECT * FROM koin_topup_invoices WHERE id=?').bind(row.id).first();
  return { status: 'PAID', sandbox: false, walletCredited: true, duplicate: false, topup: safeTopup(fresh || row) };
}
async function findUserTopup(env, userId, id) {
  return env.DB.prepare('SELECT * FROM koin_topup_invoices WHERE id=? AND user_id=? LIMIT 1').bind(id, userId).first();
}
async function createTopup(env, request, user, body) {
  const amountIdr = Number(body.amountIdr ?? body.amount);
  const koinCents = convertIdrToKoinCents(amountIdr);
  const idem = String(request.headers.get('Idempotency-Key') || '').trim();
  if (!/^[A-Za-z0-9._:-]{16,128}$/.test(idem)) return fail('Idempotency-Key wajib 16–128 karakter.', 400, 'MISSING_IDEMPOTENCY_KEY');
  const previous = await env.DB.prepare('SELECT * FROM koin_topup_invoices WHERE user_id=? AND idempotency_key=? LIMIT 1').bind(user.id, idem).first();
  if (previous) {
    if (Number(previous.amount_idr) !== amountIdr) return fail('Idempotency-Key sudah digunakan untuk nominal berbeda.', 409, 'IDEMPOTENCY_KEY_REUSED');
    return response({ ok: true, topup: safeTopup(previous), replayed: true }, 200);
  }
  const sandbox = String(env.DIPAY_MODE || 'sandbox').trim().toLowerCase() !== 'live';
  const mode = String(env.DIPAY_MODE || 'sandbox').trim().toLowerCase();
  if (!['sandbox','live'].includes(mode)) return fail('DIPAY_MODE harus sandbox atau live.', 503, 'DIPAY_MODE_INVALID');
  const hash = await digestHex(user.id + ':' + idem);
  const ref = 'BNR-K-' + hash.slice(0, 28).toUpperCase();
  const invoice = await dipayRequest(env, '/create', {
    amount: amountIdr,
    ref,
    note: 'BINER Top Up ' + formatKoin(koinCents) + ' Koin',
    callback_url: CALLBACK_URL,
    fee_by: 'merchant',
    qris_type: 'qris'
  }, sandbox);
  const invoiceId = String(invoice.id || '');
  const responseRef = String(invoice.ref || '');
  const total = Number(invoice.total);
  const fee = Number(invoice.fee);
  const net = Number(invoice.net);
  const uniqueCode = Number(invoice.unique_code);
  const qrisImage = trustedProviderUrl(invoice.qris_image);
  const payUrl = trustedProviderUrl(invoice.pay_url);
  const expiresAt = String(invoice.expires_at || '');
  if (!/^[A-Za-z0-9_-]{6,100}$/.test(invoiceId) || responseRef !== ref ||
      Number(invoice.amount) !== amountIdr || !Number.isSafeInteger(total) || total < amountIdr ||
      !Number.isSafeInteger(fee) || fee < 0 || !Number.isSafeInteger(net) || net < 0 ||
      !Number.isSafeInteger(uniqueCode) || uniqueCode < 0 || !qrisImage || !payUrl ||
      !Number.isFinite(Date.parse(expiresAt)) || invoice.status !== 'pending' ||
      typeof invoice.sandbox !== 'boolean' || invoice.sandbox !== sandbox) {
    throw Object.assign(new Error('Respons pembuatan tagihan Dipayuk.com tidak sesuai kontrak invoice.'), { status: 502, code: 'DIPAY_INVALID_INVOICE_RESPONSE' });
  }
  const id = uuid(), now = nowIso();
  await env.DB.prepare(`INSERT INTO koin_topup_invoices(
    id,user_id,idempotency_key,provider_invoice_id,provider_ref,amount_idr,koin_cents,
    provider_total_idr,provider_unique_code,provider_fee_idr,provider_net_idr,provider_fee_by,
    provider_qris_type,provider_qris_payload,provider_qris_image,provider_pay_url,provider_status,
    provider_expires_at,provider_sandbox,status,created_at,updated_at
  ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .bind(id,user.id,idem,invoiceId,ref,amountIdr,koinCents,total,uniqueCode,fee,net,
      String(invoice.fee_by || 'merchant'),String(invoice.qris_type || 'qris'),
      String(invoice.qris || '').slice(0,4000),qrisImage,payUrl,'pending',expiresAt,sandbox?1:0,'PENDING',now,now).run();
  const row = await findUserTopup(env,user.id,id);
  return response({ ok: true, topup: safeTopup(row) }, 201);
}
async function refreshTopupStatus(env, row) {
  if (row.status !== 'PENDING') return safeTopup(row);
  const sandbox = Number(row.provider_sandbox) === 1;
  const status = await dipayRequest(env, '/status', { id: row.provider_invoice_id }, sandbox);
  if (String(status.id || '') !== String(row.provider_invoice_id) ||
      String(status.ref || '') !== String(row.provider_ref) ||
      Number(status.amount) !== Number(row.amount_idr) ||
      Number(status.total) !== Number(row.provider_total_idr) ||
      typeof status.sandbox !== 'boolean' || status.sandbox !== sandbox) {
    throw Object.assign(new Error('Status Dipayuk.com tidak cocok dengan invoice BINER.'), { status: 502, code: 'DIPAY_STATUS_MISMATCH' });
  }
  const state = String(status.status || '').toLowerCase();
  if (state === 'paid') {
    const settled = await settleTopup(env,row,status,'STATUS_API');
    return settled.topup;
  }
  if (state === 'expired') {
    await env.DB.prepare(`UPDATE koin_topup_invoices SET status='EXPIRED',provider_status='expired',updated_at=?
      WHERE id=? AND user_id=? AND status='PENDING'`).bind(nowIso(),row.id,row.user_id).run();
  } else if (state !== 'pending') {
    throw Object.assign(new Error('Status invoice Dipayuk.com tidak dikenal.'), { status: 502, code: 'DIPAY_STATUS_INVALID' });
  }
  const fresh = await env.DB.prepare('SELECT * FROM koin_topup_invoices WHERE id=? AND user_id=?').bind(row.id,row.user_id).first();
  return safeTopup(fresh || row);
}
export async function handleKoinTopupRequest(request, env, user) {
  const path = new URL(request.url).pathname;
  const method = request.method.toUpperCase();
  try {
    if (user.role !== 'user') return fail('Top Up Koin hanya tersedia untuk akun Member.',403,'FORBIDDEN');
    if (path === '/api/koin/topups' && method === 'POST') return await createTopup(env,request,user,await request.json());
    if (path === '/api/koin/topups' && method === 'GET') {
      const limit = Math.min(50,Math.max(1,Number(new URL(request.url).searchParams.get('limit') || 20) || 20));
      const rows = await env.DB.prepare('SELECT * FROM koin_topup_invoices WHERE user_id=? ORDER BY created_at DESC LIMIT ?').bind(user.id,limit).all();
      return response({ok:true,topups:(rows.results||[]).map(safeTopup)});
    }
    const match = path.match(/^\/api\/koin\/topups\/([0-9a-f-]{36})\/status$/i);
    if (match && method === 'GET') {
      const row = await findUserTopup(env,user.id,match[1]);
      if (!row) return fail('Invoice Top Up tidak ditemukan.',404,'TOPUP_NOT_FOUND');
      return response({ok:true,topup:await refreshTopupStatus(env,row)});
    }
    return null;
  } catch (error) {
    const status = Number(error?.status) || 500;
    if (status >= 500) console.error('BINER Dipayuk topup failure',error?.stack||error);
    return fail(status >= 500 ? error.message || 'Layanan Top Up gagal diproses.' : error.message || 'Permintaan Top Up gagal.',status,error.code || 'TOPUP_FAILED');
  }
}
export async function handleDipayCallback(request, env) {
  if (request.method !== 'POST') return fail('Callback Dipayuk.com hanya menerima POST.',405,'METHOD_NOT_ALLOWED');
  const rawBody = await request.text();
  if (!rawBody || rawBody.length > 65536) return fail('Payload callback kosong atau terlalu besar.',400,'INVALID_CALLBACK');
  let payment;
  try { payment = JSON.parse(rawBody); } catch { return fail('Payload callback bukan JSON valid.',400,'INVALID_CALLBACK'); }
  if (payment && payment.event === 'test') return response({ok:true,received:true,event:'test'});
  if (!payment || typeof payment.sandbox !== 'boolean') return fail('Field sandbox callback wajib boolean.',400,'DIPAY_SANDBOX_FLAG_MISSING');
  let key;
  try { key = providerKey(env,payment.sandbox); }
  catch (error) { return fail(error.message,503,error.code || 'DIPAY_CREDENTIALS_MISSING'); }
  const signature = request.headers.get('X-Dipay-Signature') || '';
  if (!constantTimeEqual(await signatureHex(rawBody,key),signature)) return fail('Signature callback Dipayuk.com tidak valid.',401,'DIPAY_SIGNATURE_INVALID');
  if (payment.event !== 'invoice.paid') return response({ok:true,received:true,ignored:true});
  const row = await env.DB.prepare('SELECT * FROM koin_topup_invoices WHERE provider_invoice_id=? AND provider_ref=? LIMIT 1')
    .bind(String(payment.id || ''),String(payment.ref || '')).first();
  if (!row) return fail('Invoice Top Up tidak ditemukan di BINER.',404,'TOPUP_NOT_FOUND');
  try {
    const result = await settleTopup(env,row,payment,'WEBHOOK');
    return response({ok:true,received:true,event:'invoice.paid',...result});
  } catch (error) {
    return fail(error.message || 'Callback gagal diproses.',Number(error.status)||409,error.code||'DIPAY_CALLBACK_FAILED');
  }
}
