import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import test from 'node:test';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const MOU_ID = 'a8d6e6b4-0e5f-4f2e-9d3c-1f7e0d4c2a10';
const PNG_SIGNATURE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/2ioAAAAASUVORK5CYII=';

class PublicMouD1 {
  constructor() {
    this.document = {
      id: MOU_ID,
      title: 'MOU QA Synthetic',
      body: '<p>{{INVESTOR_NAME}}|{{INVESTOR_PHONE}}|{{INVESTOR_ADDRESS}}|{{INVESTMENT_AMOUNT}}|{{TENOR}}</p>',
      body_sha256: 'previous-body-hash',
      status: 'PENDING_SIGNATURE',
      investor_full_name: '',
      investor_phone: '',
      investor_address: '',
      investment_amount: '',
      tenor: '',
      signature_name: null,
      signature_data_url: null,
      signature_sha256: null,
      signed_at: null,
      signed_ip: null,
      signed_user_agent: null,
      signature_hash: null,
      updated_at: null
    };
    this.auditRows = [];
    this.updateAttempts = 0;
  }

  prepare(sql) {
    const db = this;
    return {
      sql,
      args: [],
      bind(...args) { this.args = args; return this; },
      async first() {
        if (this.sql.includes('FROM mou_documents WHERE id=? LIMIT 1')) {
          return this.args[0] === db.document.id ? { ...db.document } : null;
        }
        throw new Error('Unexpected PublicMouD1 first query: ' + this.sql);
      },
      async run() {
        if (this.sql.startsWith('UPDATE mou_documents SET status=\'SIGNED\'')) {
          db.updateAttempts += 1;
          const [body, bodyHash, name, phone, address, amount, tenor, signatureName,
            signatureDataUrl, signatureSha, signedAt, signedIp, userAgent,
            signatureHash, updatedAt, id] = this.args;
          if (id !== db.document.id || db.document.status !== 'PENDING_SIGNATURE') {
            return { meta: { changes: 0 } };
          }
          Object.assign(db.document, {
            status: 'SIGNED', body, body_sha256: bodyHash,
            investor_full_name: name, investor_phone: phone,
            investor_address: address, investment_amount: amount, tenor,
            signature_name: signatureName, signature_data_url: signatureDataUrl,
            signature_sha256: signatureSha, signed_at: signedAt,
            signed_ip: signedIp, signed_user_agent: userAgent,
            signature_hash: signatureHash, updated_at: updatedAt
          });
          return { meta: { changes: 1 } };
        }
        if (this.sql.startsWith('INSERT INTO audit_logs')) {
          this.args[0] && db.auditRows.push([...this.args]);
          return { meta: { changes: 1 } };
        }
        throw new Error('Unexpected PublicMouD1 run query: ' + this.sql);
      }
    };
  }
}

function signRequest(id = MOU_ID, overrides = {}) {
  return new Request('https://biner.my.id/api/public/mous/' + id + '/sign', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'CF-Connecting-IP': '203.0.113.42',
      'User-Agent': 'BINER Gate0 synthetic MOU test'
    },
    body: JSON.stringify({
      signatureDataUrl: PNG_SIGNATURE,
      investorName: 'QA Synthetic',
      investorPhone: '081234567890',
      investorAddress: 'Jl. QA Synthetic No. 1, Jakarta',
      investmentAmount: '1000000',
      tenor: '30',
      ...overrides
    })
  });
}

test('public MOU capability link completes one valid signature and writes its audit record', async () => {
  const DB = new PublicMouD1();
  const response = await app.fetch(signRequest(), { DB }, {});
  const payload = await response.json();

  assert.equal(response.status, 200);
  assert.equal(payload.ok, true);
  assert.equal(payload.id, MOU_ID);
  assert.equal(payload.status, 'SIGNED');
  assert.equal(DB.document.status, 'SIGNED');
  assert.match(DB.document.body, /QA Synthetic/);
  assert.match(DB.document.body, /081234567890/);
  assert.match(DB.document.body, /Rp 1\.000\.000/);
  assert.match(DB.document.body, /30 hari kalender/);
  assert.ok(DB.document.signature_sha256);
  assert.ok(DB.document.signature_hash);
  assert.equal(DB.auditRows.length, 1);
  assert.equal(DB.auditRows[0][2], 'MOU_SIGNED_PUBLIC');
});

test('public MOU capability link is single-use after the first successful signature', async () => {
  const DB = new PublicMouD1();
  const first = await app.fetch(signRequest(), { DB }, {});
  assert.equal(first.status, 200);

  const second = await app.fetch(signRequest(), { DB }, {});
  const payload = await second.json();
  assert.equal(second.status, 409);
  assert.equal(payload.error.code, 'MOU_NOT_PENDING');
  assert.equal(DB.updateAttempts, 1);
  assert.equal(DB.auditRows.length, 1);
});

test('invalid public MOU signature input does not mutate the document', async () => {
  const DB = new PublicMouD1();
  const response = await app.fetch(signRequest(MOU_ID, { signatureDataUrl: 'data:image/png;base64,broken' }), { DB }, {});
  const payload = await response.json();

  assert.equal(response.status, 400);
  assert.equal(payload.error.code, 'INVALID_MOU_SIGNATURE');
  assert.equal(DB.document.status, 'PENDING_SIGNATURE');
  assert.equal(DB.updateAttempts, 0);
  assert.equal(DB.auditRows.length, 0);
});
