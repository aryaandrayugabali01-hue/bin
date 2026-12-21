import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import app from '../src/index.js';
import { convertIdrToKoinCents, verifyDipaySignature, handleDipayCallback } from '../src/koin-topup.js';

const migration = await readFile(new URL('../migrations/0034_koin_topup_dipayuk.sql', import.meta.url), 'utf8');
const moduleSource = await readFile(new URL('../src/koin-topup.js', import.meta.url), 'utf8');
const workerSource = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');

function databaseBeforeTopup() {
  const db = new DatabaseSync(':memory:');
  db.exec(`
    PRAGMA foreign_keys=ON;
    CREATE TABLE users(id TEXT PRIMARY KEY, role TEXT NOT NULL, status TEXT NOT NULL);
    CREATE TABLE koin_accounts(
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE RESTRICT,
      available_cents INTEGER NOT NULL DEFAULT 0 CHECK(available_cents>=0),
      reserved_cents INTEGER NOT NULL DEFAULT 0 CHECK(reserved_cents>=0),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE koin_admin_operations(
      id TEXT PRIMARY KEY,
      target_user_id TEXT NOT NULL,
      amount_cents INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      reason TEXT NOT NULL,
      actor_user_id TEXT
    );
    CREATE TABLE koin_rounds(
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      stake_cents INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      status TEXT NOT NULL,
      settled_at TEXT,
      outcome TEXT,
      total_payout_cents INTEGER NOT NULL DEFAULT 0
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
    INSERT INTO users(id,role,status) VALUES('member-one','user','ACTIVE'),('member-two','user','ACTIVE'),('member-sandbox','user','ACTIVE');
    INSERT INTO koin_accounts(user_id,available_cents,reserved_cents,created_at,updated_at)
      VALUES('member-one',10000,0,'2026-12-21T00:00:00Z','2026-12-21T00:00:00Z');
    INSERT INTO koin_ledger(
      id,user_id,event_type,delta_available_cents,delta_reserved_cents,
      balance_available_after_cents,balance_reserved_after_cents,reference_type,reference_id,
      actor_user_id,idempotency_key,note,created_at
    ) VALUES('legacy-ledger','member-one','PROVISION',10000,0,10000,0,'ADMIN_OPERATION','provision-one',NULL,'provision-one','historical provisioning','2026-12-21T00:00:00Z');
  `);
  return db;
}

function insertInvoice(db, {id,userId,invoiceId,ref,amount,koinCents,sandbox=false}) {
  db.prepare(`INSERT INTO koin_topup_invoices(
    id,user_id,idempotency_key,provider_invoice_id,provider_ref,amount_idr,koin_cents,
    provider_total_idr,provider_unique_code,provider_fee_idr,provider_net_idr,provider_fee_by,
    provider_qris_type,provider_qris_payload,provider_qris_image,provider_pay_url,
    provider_status,provider_expires_at,provider_sandbox,status,created_at,updated_at
  ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    id,userId,'idem-'+id+'-key-123456',invoiceId,ref,amount,koinCents,amount+123,123,105,amount-105,
    'merchant','qris','000201','https://www.dipayuk.com/qr/'+invoiceId+'.png',
    'https://www.dipayuk.com/pay/'+invoiceId,'pending','2026-12-22T02:00:00+07:00',
    sandbox?1:0,'PENDING','2026-12-22T01:00:00Z','2026-12-22T01:00:00Z'
  );
}

test('Rupiah conversion follows 1 Koin = Rp100 and stores Koin hundredths exactly', () => {
  assert.equal(convertIdrToKoinCents(100),100);
  assert.equal(convertIdrToKoinCents(15000),15000);
  assert.equal(convertIdrToKoinCents('50000'),50000);
  for (const invalid of [0,-1,1.5,'not-a-number',Number.MAX_SAFE_INTEGER+1]) {
    assert.throws(()=>convertIdrToKoinCents(invalid), error=>error.code==='INVALID_TOPUP_AMOUNT');
  }
});

test('Dipayuk webhook HMAC-SHA256 is validated against the exact raw request body', async () => {
  const raw='{"event":"invoice.paid","id":"INV-1","sandbox":true}';
  const key='dps_unit_test_key_123';
  const signature=createHmac('sha256',key).update(raw).digest('hex');
  assert.equal(await verifyDipaySignature(raw,key,signature),true);
  assert.equal(await verifyDipaySignature(raw,key,'0'.repeat(64)),false);
  assert.equal(await verifyDipaySignature(raw+' ',key,signature),false);
});

test('D1 migration preserves old ledger rows and atomically credits one live Top Up', () => {
  const db=databaseBeforeTopup();
  try {
    db.exec(migration);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM koin_ledger WHERE id=?').get('legacy-ledger').n,1);
    assert.ok(db.prepare("SELECT name FROM sqlite_master WHERE type='index' AND name='idx_koin_ledger_user_created'").get());

    insertInvoice(db,{id:'topup-one',userId:'member-one',invoiceId:'INV-LIVE-1',ref:'BNR-LIVE-1',amount:15000,koinCents:15000});
    db.prepare(`UPDATE koin_topup_invoices SET status='PAID',provider_status='paid',
      paid_at=?,credited_at=?,credit_token=?,updated_at=? WHERE id=? AND status='PENDING'`)
      .run('2026-12-22T01:10:00Z','2026-12-22T01:10:00Z','credit-one','2026-12-22T01:10:00Z','topup-one');

    assert.equal(db.prepare('SELECT available_cents FROM koin_accounts WHERE user_id=?').get('member-one').available_cents,25000);
    const ledger=db.prepare("SELECT event_type,delta_available_cents,balance_available_after_cents FROM koin_ledger WHERE reference_type='TOPUP' AND reference_id=?").get('topup-one');
    assert.equal(ledger.event_type,'TOPUP_CREDIT');
    assert.equal(ledger.delta_available_cents,15000);
    assert.equal(ledger.balance_available_after_cents,25000);

    const duplicate=db.prepare(`UPDATE koin_topup_invoices SET status='PAID'
      WHERE id=? AND status='PENDING'`).run('topup-one');
    assert.equal(duplicate.changes,0);
    assert.equal(db.prepare('SELECT available_cents FROM koin_accounts WHERE user_id=?').get('member-one').available_cents,25000);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM koin_ledger WHERE reference_type='TOPUP' AND reference_id=?").get('topup-one').n,1);

    insertInvoice(db,{id:'topup-first',userId:'member-two',invoiceId:'INV-LIVE-2',ref:'BNR-LIVE-2',amount:10000,koinCents:10000});
    db.prepare(`UPDATE koin_topup_invoices SET status='PAID',provider_status='paid',
      paid_at=?,credited_at=?,credit_token=?,updated_at=? WHERE id=? AND status='PENDING'`)
      .run('2026-12-22T01:11:00Z','2026-12-22T01:11:00Z','credit-two','2026-12-22T01:11:00Z','topup-first');
    assert.equal(db.prepare('SELECT available_cents FROM koin_accounts WHERE user_id=?').get('member-two').available_cents,10000);
  } finally {
    db.close();
  }
});

test('Sandbox invoice can be marked paid but never changes the Koin account or ledger', () => {
  const db=databaseBeforeTopup();
  try {
    db.exec(migration);
    insertInvoice(db,{id:'topup-sandbox',userId:'member-sandbox',invoiceId:'INV-SBX-1',ref:'BNR-SBX-1',amount:15000,koinCents:15000,sandbox:true});
    db.prepare(`UPDATE koin_topup_invoices SET status='PAID',provider_status='paid',paid_at=?,updated_at=?
      WHERE id=? AND status='PENDING'`).run('2026-12-22T01:12:00Z','2026-12-22T01:12:00Z','topup-sandbox');
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM koin_accounts WHERE user_id=?').get('member-sandbox').n,0);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM koin_ledger WHERE reference_type='TOPUP' AND reference_id=?").get('topup-sandbox').n,0);
  } finally {
    db.close();
  }
});

test('Top Up invoice identity and Koin ledger remain immutable', () => {
  const db=databaseBeforeTopup();
  try {
    db.exec(migration);
    insertInvoice(db,{id:'topup-immutable',userId:'member-one',invoiceId:'INV-IMM-1',ref:'BNR-IMM-1',amount:5000,koinCents:5000});
    assert.throws(()=>db.prepare('UPDATE koin_topup_invoices SET amount_idr=6000 WHERE id=?').run('topup-immutable'),/KOIN_TOPUP_INVOICE_IDENTITY_IMMUTABLE/);
    assert.throws(()=>db.prepare('DELETE FROM koin_topup_invoices WHERE id=?').run('topup-immutable'),/KOIN_TOPUP_INVOICE_DELETE_FORBIDDEN/);
    assert.throws(()=>db.prepare('UPDATE koin_ledger SET note=? WHERE id=?').run('tampered','legacy-ledger'),/KOIN_LEDGER_IMMUTABLE/);
  } finally {
    db.close();
  }
});

test('Worker routes Koin Top Up through the dedicated Dipayuk handler and sends both documented apikey forms', () => {
  assert.match(workerSource,/handleKoinTopupRequest\(request, env, user\)/);
  assert.match(workerSource,/handleDipayCallback\(request, env\)/);
  assert.match(moduleSource,/headers: \{ Accept: 'application\/json', apikey: key \}/);
  assert.match(moduleSource,/url\.searchParams\.set\('apikey', key\)/);
  assert.match(moduleSource,/const CALLBACK_URL = 'https:\/\/biner\.my\.id\/api\/dipay\/callback'/);
  assert.match(moduleSource,/fee_by: 'merchant'/);
});

test('Public config keeps the legacy wallet retired and advertises Koin Top Up conversion', async () => {
  const DB={
    prepare(sql){
      return { first: async ()=>sql.includes('system_control')
        ? {is_paused:0,ok:1,koin_table_count:8,active_global_policy:1,koin_topup_table_count:1}
        : {n:1} };
    }
  };
  const response=await app.fetch(new Request('https://biner.my.id/api/config'),{DB,DIPAY_MODE:'sandbox'}, {});
  assert.equal(response.status,200);
  const body=await response.json();
  assert.equal(body.legacyFeatures,'DISABLED');
  assert.equal(body.koin.topUp,'ENABLED');
  assert.equal(body.koin.topUpProvider,'DIPAYUK_QRIS');
  assert.equal(body.koin.rupiahPerKoin,100);
  assert.equal(body.koin.topUpMigration,'READY');
  assert.equal(body.koin.topUpCredentials,'MISSING');
});


test('Paid webhook rejects invalid HMAC before touching D1', async () => {
  let databaseTouched = false;
  const response = await handleDipayCallback(new Request('https://biner.my.id/api/dipay/callback', {
    method:'POST',
    headers:{'Content-Type':'application/json','X-Dipay-Signature':'0'.repeat(64)},
    body:JSON.stringify({event:'invoice.paid',id:'INV-LIVE-1',ref:'BNR-LIVE-1',amount:15000,total:15123,status:'paid',sandbox:false})
  }), {
    DIPAY_API_KEY:'dp_liveTest123',
    DB:{prepare(){databaseTouched=true;throw new Error('D1 must not be read before signature verification.');}}
  });
  assert.equal(response.status,401);
  assert.equal((await response.json()).error.code,'DIPAY_SIGNATURE_INVALID');
  assert.equal(databaseTouched,false);
});

test('Dipay dashboard test webhook without sandbox flag is acknowledged only with a valid sandbox HMAC', async () => {
  const raw='{"event":"test"}';
  const key='dps_sandboxTest123';
  const signature=createHmac('sha256',key).update(raw).digest('hex');
  const response=await handleDipayCallback(new Request('https://biner.my.id/api/dipay/callback',{
    method:'POST',
    headers:{'Content-Type':'application/json','X-Dipay-Signature':signature},
    body:raw
  }),{DIPAY_SANDBOX_API_KEY:key,DB:{prepare(){throw new Error('Dashboard test event must not query D1.');}}});
  assert.equal(response.status,200);
  assert.deepEqual(await response.json(),{ok:true,received:true,event:'test'});
});
