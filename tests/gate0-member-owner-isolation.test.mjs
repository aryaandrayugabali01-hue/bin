import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import test from 'node:test';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const tokens = {
  a: 'gate0-member-owner-a',
  b: 'gate0-member-owner-b'
};
const tokenHash = token => createHash('sha256').update(token).digest('base64');
const users = {
  a: { id:'gate0-member-a', email:'member-a@gate0.test', phone:null, display_name:'Member A', role:'user', status:'ACTIVE', created_at:'2026-12-11T00:00:00.000Z', bank:null, account_number:null, account_name:null, is_verified:0 },
  b: { id:'gate0-member-b', email:'member-b@gate0.test', phone:null, display_name:'Member B', role:'user', status:'ACTIVE', created_at:'2026-12-11T00:00:00.000Z', bank:null, account_number:null, account_name:null, is_verified:0 }
};
const stamp = '2026-12-11T00:00:00.000Z';
const mouIds = {
  a: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  b: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
};

class MemberOwnershipD1 {
  constructor() {
    this.sessions = new Map(Object.entries(tokens).map(([key, token]) => [tokenHash(token), users[key]]));
    this.wallets = [
      { user_id:users.a.id, asset:'IDR', available_units:100000, locked_units:0, updated_at:stamp },
      { user_id:users.b.id, asset:'IDR', available_units:200000, locked_units:0, updated_at:stamp }
    ];
    this.notifications = [
      { id:'notification-a', user_id:users.a.id, title:'A only', body:'A notification', type:'info', reference_type:null, reference_id:null, is_read:0, created_at:stamp, read_at:null },
      { id:'notification-b', user_id:users.b.id, title:'B only', body:'B notification', type:'info', reference_type:null, reference_id:null, is_read:0, created_at:stamp, read_at:null }
    ];
    this.mous = [
      { id:mouIds.a, user_id:users.a.id, title:'A document', document_number:'QA-A', effective_date:null, status:'PENDING_SIGNATURE', signature_name:null, signed_at:null, created_at:stamp, sent_at:stamp, investor_full_name:'Member A', investor_phone:'', investor_address:'', investment_amount:'', tenor:'', body:'QA only', body_sha256:'a'.repeat(64), signature_data_url:null },
      { id:mouIds.b, user_id:users.b.id, title:'B document', document_number:'QA-B', effective_date:null, status:'PENDING_SIGNATURE', signature_name:null, signed_at:null, created_at:stamp, sent_at:stamp, investor_full_name:'Member B', investor_phone:'', investor_address:'', investment_amount:'', tenor:'', body:'QA only', body_sha256:'b'.repeat(64), signature_data_url:null }
    ];
    this.positions = [
      { id:'position-a', user_id:users.a.id, symbol:'BTCUSDT', side:'LONG', margin_units:100, quantity_units:100, multiplier_x:1, leverage:1, entry_price:1, exit_price:1, pnl_units:0, status:'CLOSED', opened_at:stamp, closed_at:stamp, settlement_note:'A only' },
      { id:'position-b', user_id:users.b.id, symbol:'ETHUSDT', side:'SHORT', margin_units:200, quantity_units:200, multiplier_x:1, leverage:1, entry_price:1, exit_price:1, pnl_units:0, status:'CLOSED', opened_at:stamp, closed_at:stamp, settlement_note:'B only' }
    ];
    this.writes = [];
  }

  prepare(sql) {
    const db = this;
    return {
      sql, args:[],
      bind(...args) { this.args = args; return this; },
      first() { return db.first(this.sql, this.args); },
      all() { return db.all(this.sql, this.args); },
      run() { return db.run(this.sql, this.args); }
    };
  }

  async first(sql, args) {
    if (sql.includes('SELECT is_paused FROM system_control')) return { is_paused:0 };
    if (sql.includes('FROM sessions s JOIN users u')) return this.sessions.get(args[0]) || null;
    if (sql.includes('SELECT COUNT(*) AS unread_count FROM user_notifications')) {
      return { unread_count:this.notifications.filter(row => row.user_id === args[0] && Number(row.is_read) === 0 && row.reference_type !== 'MOU').length };
    }
    if (sql.includes('FROM user_notifications WHERE id=? AND user_id=?')) {
      return this.notifications.find(row => row.id === args[0] && row.user_id === args[1]) || null;
    }
    if (sql.includes('FROM mou_documents WHERE id=? AND user_id=?')) {
      return this.mous.find(row => row.id === args[0] && row.user_id === args[1]) || null;
    }
    throw new Error('Unexpected first query: ' + sql);
  }

  async all(sql, args) {
    const userId = args[0];
    if (sql.includes('FROM wallets WHERE user_id=?')) {
      return { results:this.wallets.filter(row => row.user_id === userId).map(({ user_id, ...row }) => row) };
    }
    if (sql.includes('FROM user_notifications WHERE user_id=?')) {
      return { results:this.notifications.filter(row => row.user_id === userId && row.reference_type !== 'MOU') };
    }
    if (sql.includes('FROM mou_documents WHERE user_id=?')) {
      return { results:this.mous.filter(row => row.user_id === userId) };
    }
    if (sql.includes('FROM positions WHERE user_id=?')) {
      return { results:this.positions.filter(row => row.user_id === userId) };
    }
    throw new Error('Unexpected all query: ' + sql);
  }

  async run(sql, args) {
    this.writes.push({ sql, args });
    if (sql.includes('UPDATE users SET display_name')) return { meta:{ changes:1 } };
    if (sql.includes('INSERT INTO audit_logs')) return { meta:{ changes:1 } };
    if (sql.includes('UPDATE user_notifications SET is_read=1')) return { meta:{ changes:1 } };
    if (sql.includes("UPDATE mou_documents SET status='SIGNED'")) return { meta:{ changes:1 } };
    throw new Error('Unexpected run query: ' + sql);
  }
}

function request(path, token, method='GET', body) {
  return new Request('https://biner.my.id' + path, {
    method,
    headers:{
      Cookie:'biner_session=' + token,
      ...(body === undefined ? {} : { 'Content-Type':'application/json' })
    },
    ...(body === undefined ? {} : { body:JSON.stringify(body) })
  });
}

test('Member A and B receive only their own wallet, notification, MOU, position and auth profile records', async () => {
  const DB = new MemberOwnershipD1();
  const responses = {};
  for (const key of ['a','b']) {
    const token = tokens[key];
    responses[key] = {
      wallet:await app.fetch(request('/api/wallet', token), { DB }, {}),
      notifications:await app.fetch(request('/api/notifications', token), { DB }, {}),
      mous:await app.fetch(request('/api/mous', token), { DB }, {}),
      positions:await app.fetch(request('/api/trading/positions', token), { DB }, {}),
      profile:await app.fetch(request('/api/auth/me', token), { DB }, {})
    };
  }
  for (const key of ['a','b']) {
    for (const response of Object.values(responses[key])) assert.equal(response.status, 200);
  }
  const aWallet = await responses.a.wallet.json();
  const bWallet = await responses.b.wallet.json();
  assert.deepEqual(aWallet.wallets.map(row => row.available_units), [100000]);
  assert.deepEqual(bWallet.wallets.map(row => row.available_units), [200000]);
  assert.deepEqual((await responses.a.notifications.json()).items.map(row => row.id), ['notification-a']);
  assert.deepEqual((await responses.b.notifications.json()).items.map(row => row.id), ['notification-b']);
  assert.deepEqual((await responses.a.mous.json()).documents.map(row => row.id), [mouIds.a]);
  assert.deepEqual((await responses.b.mous.json()).documents.map(row => row.id), [mouIds.b]);
  assert.deepEqual((await responses.a.positions.json()).positions.map(row => row.id), ['position-a']);
  assert.deepEqual((await responses.b.positions.json()).positions.map(row => row.id), ['position-b']);
  assert.equal((await responses.a.profile.json()).user.id, users.a.id);
  assert.equal((await responses.b.profile.json()).user.id, users.b.id);
});

test('Member A cannot mark Member B notification or sign Member B MOU by changing resource IDs', async () => {
  const DB = new MemberOwnershipD1();
  const notification = await app.fetch(
    request('/api/notifications', tokens.a, 'POST', { notificationId:'notification-b' }),
    { DB }, {}
  );
  assert.equal(notification.status, 404);
  assert.equal((await notification.json()).error.code, 'NOTIFICATION_NOT_FOUND');

  const mou = await app.fetch(
    request('/api/mous/' + mouIds.b + '/sign', tokens.a, 'POST', {
      signatureDataUrl:'data:image/png;base64,' + 'A'.repeat(160)
    }),
    { DB }, {}
  );
  assert.equal(mou.status, 404);
  assert.equal((await mou.json()).error.code, 'MOU_NOT_FOUND');
  assert.equal(DB.writes.length, 0, 'wrong-owner resource IDs must not reach any write');
});

test('Member profile updates bind the owner from the server session, not a client-supplied userId', async () => {
  const DB = new MemberOwnershipD1();
  const response = await app.fetch(
    request('/api/profile', tokens.a, 'PATCH', { name:'Member A Updated', userId:users.b.id }),
    { DB }, {}
  );
  assert.equal(response.status, 200);
  const profileUpdate = DB.writes.find(write => write.sql.includes('UPDATE users SET display_name'));
  assert.ok(profileUpdate);
  assert.equal(profileUpdate.args[2], users.a.id);
  assert.notEqual(profileUpdate.args[2], users.b.id);
  const auditWrite = DB.writes.find(write => write.sql.includes('INSERT INTO audit_logs'));
  assert.ok(auditWrite);
  assert.equal(auditWrite.args[1], users.a.id);
});

test('Member A cannot read Member B records by supplying a foreign user_id query parameter', async () => {
  const DB = new MemberOwnershipD1();
  const foreign = encodeURIComponent(users.b.id);
  const [wallet, notifications, mous, positions] = await Promise.all([
    app.fetch(request('/api/wallet?user_id=' + foreign, tokens.a), { DB }, {}),
    app.fetch(request('/api/notifications?user_id=' + foreign, tokens.a), { DB }, {}),
    app.fetch(request('/api/mous?user_id=' + foreign, tokens.a), { DB }, {}),
    app.fetch(request('/api/trading/positions?user_id=' + foreign, tokens.a), { DB }, {})
  ]);
  assert.equal(wallet.status, 200);
  assert.deepEqual((await wallet.json()).wallets.map(row => row.available_units), [100000]);
  assert.equal(notifications.status, 200);
  assert.deepEqual((await notifications.json()).items.map(row => row.id), ['notification-a']);
  assert.equal(mous.status, 200);
  assert.deepEqual((await mous.json()).documents.map(row => row.id), [mouIds.a]);
  assert.equal(positions.status, 200);
  assert.deepEqual((await positions.json()).positions.map(row => row.id), ['position-a']);
});
