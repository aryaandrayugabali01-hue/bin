import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const member = { id:'member-a', email:'member@example.test', phone:'000000000001', display_name:'Member A', role:'user', status:'ACTIVE', created_at:'2026-12-01T00:00:00.000Z', bank:null, account_number:null, account_name:null, is_verified:0 };
const admin = { id:'admin-a', email:'admin@example.test', phone:null, display_name:'Admin A', role:'admin', status:'ACTIVE', created_at:'2026-12-01T00:00:00.000Z', bank:null, account_number:null, account_name:null, is_verified:1 };
const owner = { id:'owner-a', email:'owner@example.test', phone:null, display_name:'Owner A', role:'owner', status:'ACTIVE', created_at:'2026-12-01T00:00:00.000Z', bank:null, account_number:null, account_name:null, is_verified:1 };
const tokens = {
  user:'role-matrix-member-session-token',
  admin:'role-matrix-admin-session-token',
  owner:'role-matrix-owner-session-token'
};
const hash = token => createHash('sha256').update(token).digest('base64');

class RoleMatrixD1 {
  constructor({ ownerGuardId = owner.id } = {}) {
    this.users = [member, admin, owner].map(row => structuredClone(row));
    this.sessions = new Map(Object.entries(tokens).map(([role, token]) => [hash(token), role === 'user' ? member.id : role === 'admin' ? admin.id : owner.id]));
    this.writes = [];
    this.ownerGuardId = ownerGuardId;
  }

  prepare(sql) {
    const db = this;
    return {
      sql,
      args:[],
      bind(...args) { this.args=args; return this; },
      first() { return db.first(this.sql,this.args); },
      all() { return db.all(this.sql,this.args); },
      run() { return db.run(this.sql,this.args); }
    };
  }

  async first(sql,args) {
    if (sql.includes('SELECT is_paused FROM system_control')) return { is_paused:0 };
    if (sql.includes('FROM sessions s JOIN users u')) {
      const userId=this.sessions.get(args[0]);
      const user=this.users.find(row => row.id===userId && row.status==='ACTIVE') || null;
      if (sql.includes('owner_guard') && user?.role==='owner' && this.ownerGuardId!==user.id) return null;
      return user;
    }
    if (sql.includes('SELECT is_paused,reason,updated_by,updated_at FROM system_control')) {
      return { is_paused:0, reason:'', updated_by:null, updated_at:null };
    }
    throw new Error('Unexpected RoleMatrixD1 first query: '+sql);
  }

  async all(sql,args) {
    if (sql.includes('FROM users ORDER BY created_at DESC LIMIT 200')) return { results:[] };
    if (sql.includes('FROM invite_codes ORDER BY created_at DESC LIMIT 100')) return { results:[] };
    if (sql.includes('FROM audit_logs')) return { results:[] };
    if (sql.includes("FROM users WHERE role='admin' ORDER BY created_at DESC")) return { results:[] };
    throw new Error('Unexpected RoleMatrixD1 all query: '+sql);
  }

  async run(sql,args) {
    this.writes.push({sql,args});
    throw new Error('Role-matrix rejection test must not reach a write.');
  }

  async batch(statements) {
    this.writes.push({statements});
    throw new Error('Role-matrix rejection test must not reach a batch write.');
  }
}

function request(path, method, role, body) {
  const cookieName = path.startsWith('/api/admin/') ? 'biner_admin_session' : path.startsWith('/api/owner/') ? 'biner_owner_session' : 'biner_session';
  return new Request('https://biner.my.id'+path, {
    method,
    headers:{
      Cookie:cookieName+'='+tokens[role],
      ...(body === undefined ? {} : {'Content-Type':'application/json'})
    },
    body:body === undefined ? undefined : JSON.stringify(body)
  });
}

const adminRoutes = [
  ['GET','/api/admin/users'],
  ['POST','/api/admin/users/00000000-0000-4000-8000-000000000099/status',{status:'FROZEN'}],
  ['GET','/api/admin/invites'],
  ['POST','/api/admin/invites',{}],
  ['GET','/api/admin/audit']
];
const ownerRoutes = [
  ['GET','/api/owner/admins'],
  ['POST','/api/owner/admins',{username:'qa-admin',password:'QA-only-password-123'}],
  ['DELETE','/api/owner/admins/00000000-0000-4000-8000-000000000099'],
  ['GET','/api/owner/system'],
  ['POST','/api/owner/system',{paused:true,reason:'QA role matrix'}],
  ['GET','/api/owner/audit']
];

test('Member and Owner sessions cannot enter any Admin API route, including resource-ID mutations', async () => {
  for (const [method,path,body] of adminRoutes) {
    for (const role of ['user','owner']) {
      const DB = new RoleMatrixD1();
      const response = await app.fetch(request(path,method,role,body),{DB},{});
      assert.equal(response.status,403,role+' must be denied '+method+' '+path);
      assert.equal((await response.json()).error.code,'FORBIDDEN');
      assert.equal(DB.writes.length,0);
    }
  }
});

test('Member and Admin sessions cannot enter any Owner API route, including resource-ID mutations', async () => {
  for (const [method,path,body] of ownerRoutes) {
    for (const role of ['user','admin']) {
      const DB = new RoleMatrixD1();
      const response = await app.fetch(request(path,method,role,body),{DB},{});
      assert.equal(response.status,403,role+' must be denied '+method+' '+path);
      assert.equal((await response.json()).error.code,'FORBIDDEN');
      assert.equal(DB.writes.length,0);
    }
  }
});

test('Admin and Owner session cookies remain distinct and do not substitute for each other', async () => {
  for (const [path,role,wrongCookie] of [
    ['/api/admin/users','admin','biner_session'],
    ['/api/owner/admins','owner','biner_admin_session']
  ]) {
    const DB = new RoleMatrixD1();
    const response = await app.fetch(new Request('https://biner.my.id'+path,{
      method:'GET',
      headers:{Cookie:wrongCookie+'='+tokens[role]}
    }),{DB},{});
    assert.equal(response.status,401);
    assert.equal((await response.json()).error.code,'UNAUTHENTICATED');
    assert.equal(DB.writes.length,0);
  }
});

test('Owner sessions fail closed when owner_guard is missing or belongs to another account', async () => {
  for (const ownerGuardId of [null, 'different-owner']) {
    for (const [method,path,body] of [
      ['GET','/api/owner/login'],
      ...ownerRoutes
    ]) {
      const DB = new RoleMatrixD1({ ownerGuardId });
      const response = await app.fetch(request(path,method,'owner',body),{DB},{});
      assert.equal(response.status,401,'unguarded Owner must be denied '+method+' '+path);
      assert.equal((await response.json()).error.code,'UNAUTHENTICATED');
      assert.equal(DB.writes.length,0,'guard rejection must happen before any write');
    }
  }
});

test('Correct Admin and Owner sessions can read their respective control APIs', async () => {
  for (const [path,role] of [
    ['/api/admin/users','admin'],
    ['/api/admin/invites','admin'],
    ['/api/admin/audit','admin'],
    ['/api/owner/admins','owner'],
    ['/api/owner/system','owner'],
    ['/api/owner/audit','owner']
  ]) {
    const DB = new RoleMatrixD1();
    const response = await app.fetch(request(path,'GET',role),{DB},{});
    assert.equal(response.status,200,role+' should be allowed '+path);
    assert.equal(DB.writes.length,0);
  }
});
