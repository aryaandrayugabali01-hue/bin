import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash, webcrypto } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const tokenA = 'gate0-member-a-session-token';
const tokenB = 'gate0-member-b-session-token';
const hash = token => createHash('sha256').update(token).digest('base64');

const memberA = {
  id: 'gate0-member-a',
  email: 'member-a@biner.test',
  phone: '080000000001',
  display_name: 'Member A',
  role: 'user',
  status: 'ACTIVE',
  created_at: '2026-12-17T00:00:00.000Z',
  bank: null,
  account_number: null,
  account_name: null,
  is_verified: 1
};
const memberB = {
  id: 'gate0-member-b',
  email: 'member-b@biner.test',
  phone: '080000000002',
  display_name: 'Member B',
  role: 'user',
  status: 'ACTIVE',
  created_at: '2026-12-17T00:00:00.000Z',
  bank: null,
  account_number: null,
  account_name: null,
  is_verified: 1
};

class AccountIsolationD1 {
  constructor() {
    this.users = new Map([
      [memberA.id, { ...memberA }],
      [memberB.id, { ...memberB }]
    ]);
    this.sessions = new Map([
      [hash(tokenA), memberA.id],
      [hash(tokenB), memberB.id]
    ]);
    this.notifications = [
      { id: 'a-unread-1', user_id: memberA.id, title: 'A unread 1', body: 'A only', type: 'info', reference_type: 'POSITION', reference_id: 'a-position-1', is_read: 0, created_at: '2026-12-17T03:00:00.000Z', read_at: null },
      { id: 'a-unread-2', user_id: memberA.id, title: 'A unread 2', body: 'A only', type: 'info', reference_type: 'POSITION', reference_id: 'a-position-2', is_read: 0, created_at: '2026-12-17T02:00:00.000Z', read_at: null },
      { id: 'a-read-1', user_id: memberA.id, title: 'A read', body: 'A only', type: 'success', reference_type: 'POSITION', reference_id: 'a-position-3', is_read: 1, created_at: '2026-12-17T01:00:00.000Z', read_at: '2026-12-17T01:01:00.000Z' },
      { id: 'b-unread-1', user_id: memberB.id, title: 'B unread', body: 'B only', type: 'info', reference_type: 'POSITION', reference_id: 'b-position-1', is_read: 0, created_at: '2026-12-17T04:00:00.000Z', read_at: null },
      { id: 'b-read-1', user_id: memberB.id, title: 'B read', body: 'B only', type: 'success', reference_type: 'POSITION', reference_id: 'b-position-2', is_read: 1, created_at: '2026-12-17T00:30:00.000Z', read_at: '2026-12-17T00:31:00.000Z' }
    ];
    this.auditRows = [];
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
      const userId = this.sessions.get(args[0]);
      const user = this.users.get(userId);
      return user ? { ...user } : null;
    }
    if (sql.includes('SELECT COUNT(*) AS unread_count FROM user_notifications')) {
      return {
        unread_count: this.notifications.filter(row =>
          row.user_id === args[0] && row.is_read === 0 && row.reference_type !== 'MOU'
        ).length
      };
    }
    if (sql.includes('SELECT id,is_read FROM user_notifications')) {
      return this.notifications.find(row =>
        row.id === args[0] && row.user_id === args[1] && row.reference_type !== 'MOU'
      ) || null;
    }
    throw new Error('Unexpected first query: ' + sql);
  }

  async all(sql, args) {
    if (sql.includes('FROM user_notifications')) {
      const userId = args[0];
      const unreadOnly = Number(args[1]) === 1;
      const limit = Number(args[2]);
      const rows = this.notifications
        .filter(row => row.user_id === userId && row.reference_type !== 'MOU' && (!unreadOnly || row.is_read === 0))
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
        .slice(0, limit);
      return { results: rows.map(row => ({ ...row })) };
    }
    throw new Error('Unexpected all query: ' + sql);
  }

  async run(sql, args) {
    if (sql.includes('UPDATE users SET display_name=?,updated_at=? WHERE id=?')) {
      const [name, updatedAt, userId] = args;
      const user = this.users.get(userId);
      if (!user) return { meta: { changes: 0 } };
      user.display_name = name;
      user.updated_at = updatedAt;
      return { meta: { changes: 1 } };
    }
    if (sql.includes('INSERT INTO audit_logs')) {
      this.auditRows.push({
        actor_user_id: args[1],
        action: args[2],
        entity_id: args[4]
      });
      return { meta: { changes: 1 } };
    }
    if (sql.includes('UPDATE user_notifications SET is_read=1') && sql.includes('WHERE user_id=? AND is_read=0')) {
      const [readAt, userId] = args;
      let changes = 0;
      for (const row of this.notifications) {
        if (row.user_id === userId && row.is_read === 0 && row.reference_type !== 'MOU') {
          row.is_read = 1;
          row.read_at = readAt;
          changes++;
        }
      }
      return { meta: { changes } };
    }
    if (sql.includes('UPDATE user_notifications SET is_read=1') && sql.includes('WHERE id=? AND user_id=? AND is_read=0')) {
      const [readAt, notificationId, userId] = args;
      const row = this.notifications.find(item =>
        item.id === notificationId && item.user_id === userId && item.is_read === 0
      );
      if (!row) return { meta: { changes: 0 } };
      row.is_read = 1;
      row.read_at = readAt;
      return { meta: { changes: 1 } };
    }
    throw new Error('Unexpected run query: ' + sql);
  }
}

function memberRequest(token, path, method = 'GET', body) {
  const headers = new Headers({ Cookie: 'biner_session=' + token });
  if (body !== undefined) headers.set('Content-Type', 'application/json');
  return new Request('https://biner.my.id' + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
}

test('profile writes and audit ownership follow the authenticated Member session, not body userId', async () => {
  const db = new AccountIsolationD1();
  const updateA = await app.fetch(memberRequest(tokenA, '/api/profile', 'PATCH', {
    name: 'Member A Updated',
    userId: memberB.id
  }), { DB: db }, {});
  assert.equal(updateA.status, 200);
  assert.equal((await updateA.json()).display_name, 'Member A Updated');
  assert.equal(db.users.get(memberA.id).display_name, 'Member A Updated');
  assert.equal(db.users.get(memberB.id).display_name, 'Member B');
  assert.equal(db.auditRows[0].actor_user_id, memberA.id);
  assert.equal(db.auditRows[0].entity_id, memberA.id);

  const updateB = await app.fetch(memberRequest(tokenB, '/api/profile', 'PATCH', {
    name: 'Member B Updated',
    userId: memberA.id
  }), { DB: db }, {});
  assert.equal(updateB.status, 200);
  assert.equal(db.users.get(memberA.id).display_name, 'Member A Updated');
  assert.equal(db.users.get(memberB.id).display_name, 'Member B Updated');

  const whoA = await app.fetch(memberRequest(tokenA, '/api/auth/me'), { DB: db }, {});
  const whoB = await app.fetch(memberRequest(tokenB, '/api/auth/me'), { DB: db }, {});
  assert.equal((await whoA.json()).user.id, memberA.id);
  assert.equal((await whoB.json()).user.id, memberB.id);
  assert.deepEqual(db.auditRows.map(row => row.actor_user_id), [memberA.id, memberB.id]);
});

test('notification list, unread count, single-read and mark-all stay isolated across Member A/B sessions', async () => {
  const db = new AccountIsolationD1();

  const listA = await app.fetch(memberRequest(tokenA, '/api/notifications?unread=true'), { DB: db }, {});
  const bodyA = await listA.json();
  assert.equal(listA.status, 200);
  assert.equal(bodyA.unreadCount, 2);
  assert.deepEqual(bodyA.items.map(row => row.id).sort(), ['a-unread-1', 'a-unread-2']);

  const listB = await app.fetch(memberRequest(tokenB, '/api/notifications?unread=true'), { DB: db }, {});
  const bodyB = await listB.json();
  assert.equal(listB.status, 200);
  assert.equal(bodyB.unreadCount, 1);
  assert.deepEqual(bodyB.items.map(row => row.id), ['b-unread-1']);

  const crossRead = await app.fetch(memberRequest(tokenA, '/api/notifications', 'POST', {
    notificationId: 'b-unread-1'
  }), { DB: db }, {});
  assert.equal(crossRead.status, 404);
  assert.equal(db.notifications.find(row => row.id === 'b-unread-1').is_read, 0);

  const markAllA = await app.fetch(memberRequest(tokenA, '/api/notifications', 'POST', {
    markAllRead: true
  }), { DB: db }, {});
  assert.equal(markAllA.status, 200);
  assert.equal((await markAllA.json()).count, 2);
  assert.equal(db.notifications.filter(row => row.user_id === memberA.id && row.is_read === 0).length, 0);
  assert.equal(db.notifications.find(row => row.id === 'b-unread-1').is_read, 0);

  const unreadB = await app.fetch(memberRequest(tokenB, '/api/notifications?unread=true'), { DB: db }, {});
  const unreadBBody = await unreadB.json();
  assert.equal(unreadBBody.unreadCount, 1);
  assert.deepEqual(unreadBBody.items.map(row => row.id), ['b-unread-1']);

  const unreadA = await app.fetch(memberRequest(tokenA, '/api/notifications?unread=true'), { DB: db }, {});
  assert.equal((await unreadA.json()).unreadCount, 0);
});

test('Member statistics are derived from the session-scoped round list and owner-scoped account aggregate', async () => {
  const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
  const engine = await readFile(new URL('../src/koin-engine.js', import.meta.url), 'utf8');
  const statsStart = ui.indexOf('function memberKoinStatsView(){');
  const statsEnd = ui.indexOf('\n\nfunction memberKoinBagView()', statsStart);
  assert.ok(statsStart >= 0 && statsEnd > statsStart, 'Member statistics view must remain present');
  const statsView = ui.slice(statsStart, statsEnd);
  assert.match(statsView, /state\.koinRounds/);
  assert.match(ui, /api\('\/api\/koin\/rounds\?status=all'\)/);
  assert.match(engine, /FROM koin_rounds WHERE user_id=\?/);
  assert.match(engine, /bind\(user\.id,/);
});
