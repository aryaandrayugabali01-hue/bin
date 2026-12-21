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
  // Docs use the apikey query parameter; the merchant dashboard also asks for
  // the apikey header. Send both so the server follows either official surface.
  url.searchParams.set('apikey', key);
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
    (payment.fee === undefined || Number(payment.fee) === Number(row.provider_fee_idr)),
    (payment.net === undefined || Number(payment.net) === Number(row.provider_net_idr)),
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

  const update = await env.DB.prepare(`UPDATE koin_topup_invoices
    SET status='PAID',provider_status='paid',paid_at=COALESCE(?,?),credited_at=?,credit_token=?,updated_at=?
    WHERE id=? AND status='PENDING' AND provider_sandbox=0
      AND provider_invoice_id=? AND provider_ref=? AND amount_idr=? AND provider_total_idr=?`)
    .bind(payment.paid_at || null, now, now, uuid(), now, row.id, row.provider_invoice_id,
      row.provider_ref, row.amount_idr, row.provider_total_idr).run();
  const current = await env.DB.prepare('SELECT * FROM koin_topup_invoices WHERE id=?').bind(row.id).first();
  if (!(update.meta?.changes > 0)) {
    if (current && current.status === 'PAID') {
      return { status: 'PAID', sandbox: false, walletCredited: Boolean(current.credited_at), duplicate: true, topup: safeTopup(current) };
    }
    throw Object.assign(new Error('Invoice sudah tidak pending atau tidak cocok untuk settlement.'), { status: 409, code: 'TOPUP_ALREADY_PROCESSED' });
  }
  const ledger = await env.DB.prepare(`SELECT id FROM koin_ledger
    WHERE user_id=? AND reference_type='TOPUP' AND reference_id=? AND event_type='TOPUP_CREDIT' LIMIT 1`)
    .bind(row.user_id,row.id).first();
  if (!current?.credited_at || !ledger) {
    throw Object.assign(new Error('Pembayaran terkonfirmasi tetapi trigger kredit Top Up belum mencatat saldo dan ledger.'), { status: 503, code: 'TOPUP_LEDGER_RECONCILIATION_REQUIRED' });
  }
  return { status: 'PAID', sandbox: false, walletCredited: true, duplicate: false, topup: safeTopup(current) };
}
async function findUserTopup(env, userId, id) {
  return env.DB.prepare('SELECT * FROM koin_topup_invoices WHERE id=? AND user_id=? LIMIT 1').bind(id, userId).first();
}
async function createTopup(env, request, user, body) {
  const amountIdr = Number(body.amountIdr ?? body.amount);
  const koinCents = convertIdrToKoinCents(amountIdr);
  const idem = String(request.headers.get('Idempotency-Key') || '').trim();
  if (!/^[A-Za-z0-9._:-]{16,128}$/.test(idem)) return fail('Idempotency-Key wajib 16–128 karakter.', 400, 'MISSING_IDEMPOTENCY_KEY');
  const requestHash = await digestHex(JSON.stringify({ amountIdr }));
  const findPrevious = () => env.DB.prepare('SELECT * FROM koin_topup_invoices WHERE user_id=? AND idempotency_key=? LIMIT 1').bind(user.id, idem).first();

  // Reserve the idempotency key before contacting Dipay. Two tabs or rapid
  // submissions can therefore never create two provider invoices for one key.
  try {
    await env.DB.prepare(`INSERT INTO idempotency_requests(user_id,operation,idempotency_key,request_hash,status)
      VALUES(?,'koin-topup',?,?,'PROCESSING')`).bind(user.id, idem, requestHash).run();
  } catch (error) {
    const ticket = await env.DB.prepare(`SELECT request_hash,status,response_json FROM idempotency_requests
      WHERE user_id=? AND operation='koin-topup' AND idempotency_key=? LIMIT 1`).bind(user.id, idem).first();
    if (!ticket) throw error;
    if (ticket.request_hash !== requestHash) return fail('Idempotency-Key sudah digunakan untuk nominal berbeda.', 409, 'IDEMPOTENCY_KEY_REUSED');
    const previous = await findPrevious();
    if (previous) return response({ ok:true, topup:safeTopup(previous), replayed:true }, 200);
    if (ticket.status === 'COMPLETED' && ticket.response_json) {
      return response({ ...JSON.parse(ticket.response_json), replayed:true }, 200);
    }
    return fail('Permintaan Top Up dengan kunci ini masih diproses atau perlu rekonsiliasi.', 409, 'IDEMPOTENCY_IN_PROGRESS');
  }

  const mode = String(env.DIPAY_MODE || 'sandbox').trim().toLowerCase();
  if (!['sandbox','live'].includes(mode)) {
    await env.DB.prepare("DELETE FROM idempotency_requests WHERE user_id=? AND operation='koin-topup' AND idempotency_key=? AND status='PROCESSING'").bind(user.id,idem).run();
    return fail('DIPAY_MODE harus sandbox atau live.', 503, 'DIPAY_MODE_INVALID');
  }
  const sandbox = mode === 'sandbox';
  try {
    providerKey(env, sandbox);
  } catch (error) {
    await env.DB.prepare("DELETE FROM idempotency_requests WHERE user_id=? AND operation='koin-topup' AND idempotency_key=? AND status='PROCESSING'").bind(user.id,idem).run();
    return fail(error.message, Number(error.status)||503, error.code||'DIPAY_CREDENTIALS_MISSING');
  }

  const hash = await digestHex(user.id + ':' + idem);
  const ref = 'BNR-K-' + hash.slice(0, 28).toUpperCase();
  let invoice;
  try {
    invoice = await dipayRequest(env, '/create', {
      amount: amountIdr,
      ref,
      note: 'BINER Top Up ' + formatKoin(koinCents) + ' Koin',
      callback_url: CALLBACK_URL,
      fee_by: 'merchant'
      // qris_type is omitted so Dipay applies the merchant account's QRIS setting.
    }, sandbox);
  } catch (error) {
    // A provider rejection is definitive; network failures are ambiguous and
    // keep the reservation so a retry cannot accidentally create a second bill.
    if (error?.code === 'DIPAY_PROVIDER_ERROR') {
      await env.DB.prepare("DELETE FROM idempotency_requests WHERE user_id=? AND operation='koin-topup' AND idempotency_key=? AND status='PROCESSING'").bind(user.id,idem).run();
    }
    throw error;
  }

  const invoiceId = String(invoice.id || '');
  const responseRef = String(invoice.ref || '');
  const total = Number(invoice.total);
  const fee = Number(invoice.fee);
  const net = Number(invoice.net);
  const uniqueCode = Number(invoice.unique_code);
  const qrisImage = trustedProviderUrl(invoice.qris_image);
  const payUrl = trustedProviderUrl(invoice.pay_url);
  const expiresAt = String(invoice.expires_at || '');
  const qrisType = String(invoice.qris_type || 'qris');
  if (!/^[A-Za-z0-9_-]{6,100}$/.test(invoiceId) || responseRef !== ref ||
      Number(invoice.amount) !== amountIdr || !Number.isSafeInteger(total) || total < amountIdr ||
      !Number.isSafeInteger(fee) || fee < 0 || !Number.isSafeInteger(net) || net < 0 ||
      !Number.isSafeInteger(uniqueCode) || uniqueCode < 0 || total !== amountIdr + uniqueCode ||
      String(invoice.fee_by || '').toLowerCase() !== 'merchant' ||
      !['qris','qris_custom'].includes(qrisType) || !qrisImage || !payUrl ||
      !Number.isFinite(Date.parse(expiresAt)) || invoice.status !== 'pending' ||
      typeof invoice.sandbox !== 'boolean' || invoice.sandbox !== sandbox) {
    // An invoice may already exist at the provider. Keep the processing key
    // reserved and require reconciliation rather than silently creating a new one.
    throw Object.assign(new Error('Respons pembuatan tagihan Dipayuk.com tidak sesuai kontrak invoice. Periksa referensi ' + ref + '.'), { status: 502, code: 'DIPAY_INVALID_INVOICE_RESPONSE' });
  }

  const id = uuid(), now = nowIso();
  await env.DB.prepare(`INSERT INTO koin_topup_invoices(
    id,user_id,idempotency_key,provider_invoice_id,provider_ref,amount_idr,koin_cents,
    provider_total_idr,provider_unique_code,provider_fee_idr,provider_net_idr,provider_fee_by,
    provider_qris_type,provider_qris_payload,provider_qris_image,provider_pay_url,provider_status,
    provider_expires_at,provider_sandbox,status,created_at,updated_at
  ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .bind(id,user.id,idem,invoiceId,ref,amountIdr,koinCents,total,uniqueCode,fee,net,
      String(invoice.fee_by || 'merchant'),qrisType,String(invoice.qris || '').slice(0,4000),
      qrisImage,payUrl,'pending',expiresAt,sandbox?1:0,'PENDING',now,now).run();
  const row = await findUserTopup(env,user.id,id);
  const payload = { ok:true, topup:safeTopup(row) };
  await env.DB.prepare(`UPDATE idempotency_requests SET status='COMPLETED',response_json=?,completed_at=?
    WHERE user_id=? AND operation='koin-topup' AND idempotency_key=? AND status='PROCESSING'`)
    .bind(JSON.stringify(payload),now,user.id,idem).run();
  return response(payload, 201);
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
  if (!path.startsWith('/api/koin/topups')) return null;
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

  const signature = request.headers.get('X-Dipay-Signature') || '';
  // Dashboard webhook tests may omit the sandbox flag. For that test-only
  // event, accept a valid HMAC under either configured merchant key.
  if (payment?.event === 'test' && typeof payment.sandbox !== 'boolean') {
    for (const sandbox of [true,false]) {
      try {
        const key = providerKey(env,sandbox);
        if (constantTimeEqual(await signatureHex(rawBody,key),signature)) {
          return response({ok:true,received:true,event:'test'});
        }
      } catch {}
    }
    return fail('Signature webhook uji coba tidak valid.',401,'DIPAY_SIGNATURE_INVALID');
  }
  if (!payment || typeof payment.sandbox !== 'boolean') return fail('Field sandbox callback wajib boolean.',400,'DIPAY_SANDBOX_FLAG_MISSING');
  let key;
  try { key = providerKey(env,payment.sandbox); }
  catch (error) { return fail(error.message,503,error.code || 'DIPAY_CREDENTIALS_MISSING'); }
  if (!constantTimeEqual(await signatureHex(rawBody,key),signature)) return fail('Signature callback Dipayuk.com tidak valid.',401,'DIPAY_SIGNATURE_INVALID');
  if (payment.event === 'test') return response({ok:true,received:true,event:'test'});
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
