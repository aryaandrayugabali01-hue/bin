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
  constructor() {
    this.rows = [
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
      assert.equal(args[0], tokenHash);
      return user;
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

function request(path, method = 'GET', body) {
  return new Request('https://biner.web.id' + path, {
    method,
    headers: {
      Cookie: 'biner_session=' + token,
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

test('Member profile identity ignores a client-supplied user_id and returns the session owner', async () => {
  const response = await app.fetch(
    new Request('https://biner.web.id/api/auth/me?user_id=another-user', {
      headers: { Cookie: 'biner_session=' + token }
    }),
    { DB: new NotificationD1() },
    {}
  );
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.user.id, user.id);
  assert.notEqual(body.user.id, 'another-user');
});

test('notification list ignores a client-supplied user_id and returns only session-owner records', async () => {
  const response = await app.fetch(
    new Request('https://biner.web.id/api/notifications?user_id=another-user', {
      headers: { Cookie: 'biner_session=' + token }
    }),
    { DB: new NotificationD1() },
    {}
  );
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.deepEqual(body.items.map(item => item.id), ['notif-unread-1', 'notif-read-1']);
  assert.equal(body.unreadCount, 1);
});


test('Member profile PATCH binds the update and audit actor to session owner, ignoring foreign user_id fields', async () => {
  class ProfileD1 extends NotificationD1 {
    constructor() {
      super();
      this.users = [
        { ...user },
        { id: 'another-user', display_name: 'Other Account', updated_at: '2026-11-17T00:00:00.000Z' }
      ];
      this.profileAudits = [];
    }

    async first(sql, args) {
      if (sql.includes('FROM sessions s JOIN users u')) {
        assert.equal(args[0], tokenHash);
        return this.users.find(row => row.id === user.id) || null;
      }
      return super.first(sql, args);
    }

    async run(sql, args) {
      if (sql.includes('UPDATE users SET display_name=?')) {
        const target = this.users.find(row => row.id === args[2]);
        if (!target) return { meta: { changes: 0 } };
        target.display_name = args[0];
        target.updated_at = args[1];
        return { meta: { changes: 1 } };
      }
      if (sql.includes('INSERT INTO audit_logs')) {
        this.profileAudits.push({
          actorUserId: args[1],
          action: args[2],
          entityId: args[4]
        });
        return { meta: { changes: 1 } };
      }
      return super.run(sql, args);
    }
  }

  const db = new ProfileD1();
  const response = await app.fetch(
    request('/api/profile?user_id=another-user', 'PATCH', {
      name: 'Updated Member A',
      user_id: 'another-user',
      userId: 'another-user'
    }),
    { DB: db },
    {}
  );

  assert.equal(response.status, 200);
  assert.equal((await response.json()).display_name, 'Updated Member A');
  assert.equal(db.users.find(row => row.id === user.id).display_name, 'Updated Member A');
  assert.equal(db.users.find(row => row.id === 'another-user').display_name, 'Other Account');
  assert.deepEqual(db.profileAudits, [{
    actorUserId: user.id,
    action: 'PROFILE_UPDATED',
    entityId: user.id
  }]);
});
