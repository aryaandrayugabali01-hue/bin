import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import {
  convertIdrToKoinCents,
  verifyDipaySignature,
  handleDipayCallback
} from '../src/koin-topup.js';

const migration = await readFile(new URL('../migrations/0034_koin_topup_dipayuk.sql', import.meta.url), 'utf8');
const topupSource = await readFile(new URL('../src/koin-topup.js', import.meta.url), 'utf8');
const memberUi = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');

async function sign(raw, key) {
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(key),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(raw)));
  return Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('');
}

function topupMigrationDatabase() {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys=ON');
  db.exec(`
    CREATE TABLE users(id TEXT PRIMARY KEY, role TEXT NOT NULL);
    CREATE TABLE koin_accounts(
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE RESTRICT,
      available_cents INTEGER NOT NULL DEFAULT 0 CHECK(available_cents>=0),
      reserved_cents INTEGER NOT NULL DEFAULT 0 CHECK(reserved_cents>=0),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE koin_ledger(
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      event_type TEXT NOT NULL CHECK(event_type IN ('PROVISION','ROUND_RESERVED','ROUND_SETTLED_WIN','ROUND_SETTLED_LOSS')),
      delta_available_cents INTEGER NOT NULL,
      delta_reserved_cents INTEGER NOT NULL,
      balance_available_after_cents INTEGER NOT NULL CHECK(balance_available_after_cents>=0),
      balance_reserved_after_cents INTEGER NOT NULL CHECK(balance_reserved_after_cents>=0),
      reference_type TEXT NOT NULL,
      reference_id TEXT NOT NULL,
      actor_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
      idempotency_key TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      UNIQUE(user_id,idempotency_key)
    );
    CREATE INDEX idx_koin_ledger_user_created ON koin_ledger(user_id,created_at DESC);
    CREATE INDEX idx_koin_ledger_reference ON koin_ledger(reference_type,reference_id);
    CREATE TRIGGER koin_ledger_no_update BEFORE UPDATE ON koin_ledger
    BEGIN SELECT RAISE(ABORT,'KOIN_LEDGER_IMMUTABLE'); END;
    CREATE TRIGGER koin_ledger_no_delete BEFORE DELETE ON koin_ledger
    BEGIN SELECT RAISE(ABORT,'KOIN_LEDGER_IMMUTABLE'); END;
    INSERT INTO users(id,role) VALUES('member-a','user');
    INSERT INTO koin_ledger(id,user_id,event_type,delta_available_cents,delta_reserved_cents,
      balance_available_after_cents,balance_reserved_after_cents,reference_type,reference_id,
      actor_user_id,idempotency_key,note,created_at)
    VALUES('old-ledger','member-a','PROVISION',10000,0,10000,0,'ADMIN_OPERATION',
      'old-provision','admin-a','old-key','Legacy provisioning entry','2026-12-01T00:00:00.000Z');
  `);
  db.exec(migration);
  return db;
}

function insertInvoice(db, { id, sandbox = 0 }) {
  db.prepare(`INSERT INTO koin_topup_invoices(
    id,user_id,idempotency_key,provider_invoice_id,provider_ref,amount_idr,koin_cents,
    provider_total_idr,provider_unique_code,provider_fee_idr,provider_net_idr,provider_fee_by,
    provider_qris_type,provider_qris_payload,provider_qris_image,provider_pay_url,provider_status,
    provider_expires_at,provider_sandbox,status,created_at,updated_at
  ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .run(id,'member-a','idem-' + id,'INV-' + id,'REF-' + id,15000,15000,15123,123,105,14895,
      'merchant','qris','000201','https://www.dipayuk.com/qr/' + id + '.png',
      'https://www.dipayuk.com/pay/INV-' + id,'pending','2026-12-22T10:10:00+07:00',
      sandbox,'PENDING','2026-12-22T10:00:00.000Z','2026-12-22T10:00:00.000Z');
}

test('Rupiah-to-Koin conversion follows 1 Koin = Rp100 with two decimal precision', () => {
  assert.equal(convertIdrToKoinCents(15000), 15000);
  assert.equal(convertIdrToKoinCents(100), 100);
  assert.equal(convertIdrToKoinCents(1), 1);
  assert.throws(() => convertIdrToKoinCents(0), /Rupiah bulat lebih dari nol/);
  assert.throws(() => convertIdrToKoinCents(-100), /Rupiah bulat lebih dari nol/);
  assert.throws(() => convertIdrToKoinCents(100.5), /Rupiah bulat lebih dari nol/);
});

test('Dipay signature verification accepts HMAC-SHA256 and rejects a modified signature', async () => {
  const body = JSON.stringify({ event:'invoice.paid', id:'INV-1', sandbox:true });
  const key = 'dps_sandbox_test_123';
  const signature = await sign(body,key);
  assert.equal(await verifyDipaySignature(body,key,signature),true);
  assert.equal(await verifyDipaySignature(body,key,'0'.repeat(64)),false);
  assert.equal(await verifyDipaySignature(body,key,signature.slice(0,-1)+'0'),false);
});

test('Callback rejects an invalid HMAC before touching the D1 invoice table', async () => {
  let databaseTouched = false;
  const env = {
    DIPAY_API_KEY:'dp_live_test_123',
    DB:{prepare(){databaseTouched=true;throw new Error('Database must not be accessed before HMAC validation.');}}
  };
  const response = await handleDipayCallback(new Request('https://biner.my.id/api/dipay/callback',{
    method:'POST',
    headers:{'Content-Type':'application/json','X-Dipay-Signature':'0'.repeat(64)},
    body:JSON.stringify({event:'invoice.paid',id:'INV-1',ref:'REF-1',amount:15000,total:15123,status:'paid',sandbox:false})
  }),env);
  const body = await response.json();
  assert.equal(response.status,401);
  assert.equal(body.error.code,'DIPAY_SIGNATURE_INVALID');
  assert.equal(databaseTouched,false);
});

test('Dipay webhook connectivity test without sandbox flag is acknowledged only with a valid configured key', async () => {
  const raw = JSON.stringify({event:'test'});
  const key = 'dps_sandbox_test_123';
  const signature = await sign(raw,key);
  const response = await handleDipayCallback(new Request('https://biner.my.id/api/dipay/callback',{
    method:'POST',
    headers:{'Content-Type':'application/json','X-Dipay-Signature':signature},
    body:raw
  }),{DIPAY_SANDBOX_API_KEY:key,DB:{prepare(){throw new Error('Test event must not touch D1.');}}});
  const body = await response.json();
  assert.equal(response.status,200);
  assert.equal(body.event,'test');
  assert.equal(body.received,true);
});

test('Top Up migration preserves historical Koin ledger and adds an atomic one-time credit trigger', () => {
  const db = topupMigrationDatabase();
  try {
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM koin_ledger WHERE id=?').get('old-ledger').n,1);
    insertInvoice(db,{id:'live-1',sandbox:0});
    db.prepare(`UPDATE koin_topup_invoices SET status='PAID',paid_at=?,credited_at=?,credit_token=?,updated_at=?
      WHERE id=? AND status='PENDING'`)
      .run('2026-12-22T10:03:00.000Z','2026-12-22T10:03:00.000Z','credit-1',
        '2026-12-22T10:03:00.000Z','live-1');
    const account = db.prepare('SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=?').get('member-a');
    assert.equal(account.available_cents,15000);
    assert.equal(account.reserved_cents,0);
    const credit = db.prepare(`SELECT event_type,delta_available_cents,reference_type,reference_id
      FROM koin_ledger WHERE reference_type='TOPUP' AND reference_id=?`).get('live-1');
    assert.equal(credit.event_type,'TOPUP_CREDIT');
    assert.equal(credit.delta_available_cents,15000);
    assert.equal(credit.reference_type,'TOPUP');

    db.prepare(`UPDATE koin_topup_invoices SET status='PAID',updated_at=? WHERE id=?`)
      .run('2026-12-22T10:04:00.000Z','live-1');
    assert.equal(db.prepare('SELECT available_cents FROM koin_accounts WHERE user_id=?').get('member-a').available_cents,15000);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM koin_ledger WHERE reference_type='TOPUP' AND reference_id=?").get('live-1').n,1);
  } finally {
    db.close();
  }
});

test('Sandbox settlement marks the invoice paid without crediting Koin', () => {
  const db = topupMigrationDatabase();
  try {
    insertInvoice(db,{id:'sandbox-1',sandbox:1});
    db.prepare(`UPDATE koin_topup_invoices SET status='PAID',paid_at=?,updated_at=?
      WHERE id=? AND status='PENDING'`)
      .run('2026-12-22T10:03:00.000Z','2026-12-22T10:03:00.000Z','sandbox-1');
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM koin_accounts').get().n,0);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM koin_ledger WHERE reference_type='TOPUP'").get().n,0);
    assert.equal(db.prepare('SELECT status FROM koin_topup_invoices WHERE id=?').get('sandbox-1').status,'PAID');
  } finally {
    db.close();
  }
});

test('Member Log exposes Top Up form, payment summary, status check and conversion text', () => {
  const logStart = memberUi.indexOf('function memberKoinTopupView(){');
  const logEnd = memberUi.indexOf('function memberKoinLogView(){',logStart);
  assert.ok(logStart>=0 && logEnd>logStart);
  const topupUi = memberUi.slice(logStart,logEnd);
  assert.match(topupUi,/1 Koin = Rp100/);
  assert.match(topupUi,/id="koin-topup-form"/);
  assert.match(topupUi,/data-koin-topup-check=/);
  assert.match(topupUi,/qrisImage/);
  assert.match(topupUi,/totalIdr/);
  assert.match(topupUi,/Berlaku sampai/);
  assert.match(topupUi,/Pembayaran Sandbox tidak menambah saldo produksi/);
});

test('Top Up backend sends both official apikey surfaces and uses the fixed callback', () => {
  assert.match(topupSource,/url\.searchParams\.set\('apikey', key\)/);
  assert.match(topupSource,/headers: \{ Accept: 'application\/json', apikey: key \}/);
  assert.match(topupSource,/const CALLBACK_URL = 'https:\/\/biner\.my\.id\/api\/dipay\/callback'/);
  assert.match(topupSource,/X-Dipay-Signature/);
  assert.match(topupSource,/fee_by: 'merchant'/);
  assert.doesNotMatch(topupSource,/qris_type: 'qris'/);
  assert.match(topupSource,/operation='koin-topup'/);
  assert.match(topupSource,/VALUES\(\?,'koin-topup',\?,\?,'PROCESSING'\)/);
});
