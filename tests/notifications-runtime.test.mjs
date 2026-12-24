import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const token = 'biner-notification-test-session';
const tokenHash = createHash('sha256').update(token).digest('base64');
const user = {
  id: 'notification-user-1',
  email: '081234567890',
  phone: '081234567890',
  display_name: 'Notification User',
  role: 'user',
  status: 'ACTIVE',
  created_at: '2026-11-17T00:00:00.000Z',
  bank: null,
  account_number: null,
  account_name: null,
  is_verified: 0
};

class NotificationD1 {
  constructor(sessionUser = user, expectedTokenHash = tokenHash, rows = null) {
    this.sessionUser = sessionUser;
    this.expectedTokenHash = expectedTokenHash;
    this.rows = rows || [
      { id: 'notif-unread-1', user_id: user.id, title: 'Trade Dibuka', body: 'Posisi LONG PAXG dibuka.', type: 'info', reference_type: 'POSITION', reference_id: 'position-1', is_read: 0, created_at: '2026-11-17T01:00:00.000Z', read_at: null },
      { id: 'notif-read-1', user_id: user.id, title: 'Trade Profit', body: 'Trade selesai.', type: 'success', reference_type: 'POSITION', reference_id: 'position-2', is_read: 1, created_at: '2026-11-17T00:00:00.000Z', read_at: '2026-11-17T00:01:00.000Z' },
      { id: 'notif-other-user', user_id: 'another-user', title: 'Private', body: 'Other account.', type: 'info', reference_type: null, reference_id: null, is_read: 0, created_at: '2026-11-17T02:00:00.000Z', read_at: null }
    ];
  }

  prepare(sql) {
    const db = this;
    return {
      sql,
      args: [],
      bind(...args) { this.args = args; return this; },
      first() { return db.first(this.sql, this.args); },
      all() { return db.all(this.sql, this.args); },
      run() { return db.run(this.sql, this.args); }
    };
  }

  async first(sql, args) {
    if (sql.includes('SELECT is_paused FROM system_control')) return { is_paused: 0 };
    if (sql.includes('FROM sessions s JOIN users u')) {
      assert.equal(args[0], this.expectedTokenHash);
      return this.sessionUser;
    }
    if (sql.includes('SELECT COUNT(*) AS unread_count FROM user_notifications')) {
      return { unread_count: this.rows.filter(row => row.user_id === args[0] && row.is_read === 0).length };
    }
    if (sql.includes('SELECT id,is_read FROM user_notifications')) {
      return this.rows.find(row => row.id === args[0] && row.user_id === args[1]) || null;
    }
    throw new Error('Unexpected first query: ' + sql);
  }

  async all(sql, args) {
    if (sql.includes('FROM user_notifications')) {
      const userId = args[0];
      const unreadOnly = Number(args[1]) === 1;
      const limit = Number(args[2]);
      const rows = this.rows
        .filter(row => row.user_id === userId && (!unreadOnly || row.is_read === 0))
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
        .slice(0, limit);
      return { results: rows };
    }
    throw new Error('Unexpected all query: ' + sql);
  }

  async run(sql, args) {
    if (sql.includes('UPDATE user_notifications SET is_read=1') && sql.includes('WHERE user_id=? AND is_read=0')) {
      let changes = 0;
      for (const row of this.rows) {
        if (row.user_id === args[1] && row.is_read === 0) {
          row.is_read = 1;
          row.read_at = args[0];
          changes++;
        }
      }
      return { meta: { changes } };
    }
    if (sql.includes('UPDATE user_notifications SET is_read=1') && sql.includes('WHERE id=? AND user_id=? AND is_read=0')) {
      const row = this.rows.find(item => item.id === args[1] && item.user_id === args[2] && item.is_read === 0);
      if (row) {
        row.is_read = 1;
        row.read_at = args[0];
        return { meta: { changes: 1 } };
      }
      return { meta: { changes: 0 } };
    }
    throw new Error('Unexpected run query: ' + sql);
  }
}

function request(path, method = 'GET', body, sessionToken = token) {
  return new Request('https://biner.web.id' + path, {
    method,
    headers: {
      Cookie: 'biner_session=' + sessionToken,
      ...(method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE'
        ? { Origin: 'https://biner.web.id', 'Sec-Fetch-Site': 'same-origin' }
        : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
}

test('User notification endpoint returns only that user and reports unread count', async () => {
  const db = new NotificationD1();
  const response = await app.fetch(request('/api/notifications?unread=true'), { DB: db }, {});
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(body.unreadCount, 1);
  assert.equal(body.items.length, 1);
  assert.equal(body.items[0].id, 'notif-unread-1');
  assert.equal(body.items[0].is_read, false);
});

test('User can mark one notification read without affecting another account', async () => {
  const db = new NotificationD1();
  const response = await app.fetch(request('/api/notifications', 'POST', { notificationId: 'notif-unread-1' }), { DB: db }, {});
  assert.equal(response.status, 200);
  assert.equal(db.rows.find(row => row.id === 'notif-unread-1').is_read, 1);
  assert.equal(db.rows.find(row => row.id === 'notif-other-user').is_read, 0);

  const forbidden = await app.fetch(request('/api/notifications', 'POST', { notificationId: 'notif-other-user' }), { DB: db }, {});
  assert.equal(forbidden.status, 404);
});

test('User can mark all own notifications read', async () => {
  const db = new NotificationD1();
  const response = await app.fetch(request('/api/notifications', 'POST', { markAllRead: true }), { DB: db }, {});
  assert.equal(response.status, 200);
  assert.equal((await response.json()).count, 1);
  assert.equal(db.rows.find(row => row.id === 'notif-unread-1').is_read, 1);
  assert.equal(db.rows.find(row => row.id === 'notif-other-user').is_read, 0);
});


test('marking an already-read User notification is idempotent and does not issue another update', async () => {
  const db = new NotificationD1();
  const response = await app.fetch(request('/api/notifications', 'POST', { notificationId: 'notif-read-1' }), { DB: db }, {});
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.marked, true);
  assert.equal(body.notificationId, 'notif-read-1');
  assert.equal(db.rows.find(row => row.id === 'notif-read-1').is_read, 1);
});

test('notification read request rejects an empty notification identifier without changing rows', async () => {
  const db = new NotificationD1();
  const before = db.rows.map(row => ({ id: row.id, is_read: row.is_read }));
  const response = await app.fetch(request('/api/notifications', 'POST', { notificationId: ' ' }), { DB: db }, {});
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error.code, 'INVALID_NOTIFICATION_ID');
  assert.deepEqual(db.rows.map(row => ({ id: row.id, is_read: row.is_read })), before);
});

test('all-notifications view includes read and unread records belonging only to the signed-in User', async () => {
  const db = new NotificationD1();
  const response = await app.fetch(request('/api/notifications'), { DB: db }, {});
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.items.length, 2);
  assert.deepEqual(body.items.map(row => row.id).sort(), ['notif-read-1', 'notif-unread-1']);
  assert.equal(body.unreadCount, 1);
});

 
test('A/B notification reads and writes stay session-owned when user_id is tampered', async () => {
  const tokenA = 'biner-notification-member-A-session';
  const tokenB = 'biner-notification-member-B-session';
  const hashA = createHash('sha256').update(tokenA).digest('base64');
  const hashB = createHash('sha256').update(tokenB).digest('base64');
  const userA = { ...user, id: 'member-A', display_name: 'Member A' };
  const userB = { ...user, id: 'member-B', display_name: 'Member B' };
  const rows = [
    { id: 'notif-A-unread', user_id: userA.id, title: 'A private', body: 'A only', type: 'info', reference_type: 'KOIN', reference_id: 'round-A', is_read: 0, created_at: '2026-12-25T00:00:00.000Z', read_at: null },
    { id: 'notif-B-unread', user_id: userB.id, title: 'B private', body: 'B only', type: 'info', reference_type: 'KOIN', reference_id: 'round-B', is_read: 0, created_at: '2026-12-25T00:01:00.000Z', read_at: null }
  ];
  const dbA = new NotificationD1(userA, hashA, rows);
  const dbB = new NotificationD1(userB, hashB, rows);

  const readA = await app.fetch(request('/api/notifications?user_id=' + userB.id, 'GET', undefined, tokenA), { DB: dbA }, {});
  const readB = await app.fetch(request('/api/notifications?user_id=' + userA.id, 'GET', undefined, tokenB), { DB: dbB }, {});
  assert.equal(readA.status, 200);
  assert.equal(readB.status, 200);
  assert.deepEqual((await readA.json()).items.map(item => item.id), ['notif-A-unread']);
  assert.deepEqual((await readB.json()).items.map(item => item.id), ['notif-B-unread']);

  const foreignRead = await app.fetch(request('/api/notifications', 'POST', {
    notificationId: 'notif-B-unread',
    user_id: userB.id
  }, tokenA), { DB: dbA }, {});
  assert.equal(foreignRead.status, 404);
  assert.equal(rows.find(row => row.id === 'notif-B-unread').is_read, 0);

  const markA = await app.fetch(request('/api/notifications', 'POST', {
    markAllRead: true,
    user_id: userB.id
  }, tokenA), { DB: dbA }, {});
  assert.equal(markA.status, 200);
  assert.equal((await markA.json()).count, 1);
  assert.equal(rows.find(row => row.id === 'notif-A-unread').is_read, 1);
  assert.equal(rows.find(row => row.id === 'notif-B-unread').is_read, 0);

  const readBAfter = await app.fetch(request('/api/notifications?unread=true&user_id=' + userA.id, 'GET', undefined, tokenB), { DB: dbB }, {});
  assert.equal(readBAfter.status, 200);
  const bodyBAfter = await readBAfter.json();
  assert.equal(bodyBAfter.unreadCount, 1);
  assert.deepEqual(bodyBAfter.items.map(item => item.id), ['notif-B-unread']);
});
