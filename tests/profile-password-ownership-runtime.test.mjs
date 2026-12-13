import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const memberA = { id:'11111111-1111-4111-8111-111111111111', email:'a@example.test', phone:'000000000001', display_name:'Member A', role:'user', status:'ACTIVE', created_at:'2026-12-01T00:00:00.000Z', bank:null, account_number:null, account_name:null, is_verified:0 };
const memberB = { id:'22222222-2222-4222-8222-222222222222', email:'b@example.test', phone:'000000000002', display_name:'Member B', role:'user', status:'ACTIVE', created_at:'2026-12-01T00:00:00.000Z', bank:null, account_number:null, account_name:null, is_verified:0 };
const tokenA = 'password-member-a-session-token';
const tokenA2 = 'password-member-a-second-session-token';
const tokenB = 'password-member-b-session-token';
const hash = value => createHash('sha256').update(value).digest('base64');

async function storedPassword(password) {
  const salt = new Uint8Array(16).fill(7);
  const key = await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
  const bits = await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:100000,hash:'SHA-256'},key,256);
  return 'pbkdf2$100000$'+Buffer.from(salt).toString('base64')+'$'+Buffer.from(bits).toString('base64');
}

class PasswordOwnershipD1 {
  constructor(passwordHashA,passwordHashB) {
    this.users = [structuredClone(memberA),structuredClone(memberB)];
    this.users[0].password_hash = passwordHashA;
    this.users[1].password_hash = passwordHashB;
    const expiresAt = '2099-01-01T00:00:00.000Z';
    this.sessions = [
      {token_hash:hash(tokenA),user_id:memberA.id,expires_at:expiresAt},
      {token_hash:hash(tokenA2),user_id:memberA.id,expires_at:expiresAt},
      {token_hash:hash(tokenB),user_id:memberB.id,expires_at:expiresAt}
    ];
    this.audits = [];
    this.passwordUpdates = [];
  }

  prepare(sql) {
    const db = this;
    return {
      sql,args:[],
      bind(...args) { this.args=args; return this; },
      first() { return db.first(this.sql,this.args); },
      all() { return db.all(this.sql,this.args); },
      run() { return db.run(this.sql,this.args); }
    };
  }

  async first(sql,args) {
    if (sql.includes('SELECT is_paused FROM system_control')) return {is_paused:0};
    if (sql.includes('FROM sessions s JOIN users u')) {
      const session=this.sessions.find(row=>row.token_hash===args[0]&&row.expires_at>args[1]);
      return session?this.users.find(user=>user.id===session.user_id&&user.status==='ACTIVE')||null:null;
    }
    if (sql.includes('SELECT password_hash FROM users WHERE id=?')) {
      const user=this.users.find(row=>row.id===args[0]);
      return user?{password_hash:user.password_hash}:null;
    }
    throw new Error('Unexpected PasswordOwnershipD1 first query: '+sql);
  }

  async all(sql,args) {
    throw new Error('Unexpected PasswordOwnershipD1 all query: '+sql);
  }

  async run(sql,args) {
    if (sql.includes('UPDATE users SET password_hash=?')) {
      const [passwordHash,updatedAt,userId]=args;
      const user=this.users.find(row=>row.id===userId);
      if(!user)return {meta:{changes:0}};
      user.password_hash=passwordHash;
      user.updated_at=updatedAt;
      this.passwordUpdates.push({user_id:userId});
      return {meta:{changes:1}};
    }
    if (sql.includes('DELETE FROM sessions WHERE user_id=?')) {
      const [userId]=args;
      const before=this.sessions.length;
      this.sessions=this.sessions.filter(row=>row.user_id!==userId);
      return {meta:{changes:before-this.sessions.length}};
    }
    if (sql.includes('INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,?)')) {
      const [tokenHash,userId,expiresAt]=args;
      this.sessions.push({token_hash:tokenHash,user_id:userId,expires_at:expiresAt});
      return {meta:{changes:1}};
    }
    if (sql.includes('INSERT INTO audit_logs')) {
      this.audits.push({actor_user_id:args[1],action:args[2],entity_type:args[3],entity_id:args[4]});
      return {meta:{changes:1}};
    }
    throw new Error('Unexpected PasswordOwnershipD1 run query: '+sql);
  }
}

function passwordRequest(body) {
  return new Request('https://biner.my.id/api/profile/password',{
    method:'POST',
    headers:{Cookie:'biner_session='+tokenA,'Content-Type':'application/json'},
    body:JSON.stringify(body)
  });
}

test('Member A password change ignores foreign user IDs and revokes only Member A sessions',async()=>{
  const originalA=await storedPassword('current-password-a');
  const originalB=await storedPassword('current-password-b');
  const DB=new PasswordOwnershipD1(originalA,originalB);
  const response=await app.fetch(passwordRequest({
    currentPassword:'current-password-a',
    newPassword:'new-password-for-member-a',
    user_id:memberB.id,
    id:memberB.id
  }),{DB},{});

  assert.equal(response.status,200,await response.clone().text());
  assert.notEqual(DB.users.find(row=>row.id===memberA.id).password_hash,originalA);
  assert.equal(DB.users.find(row=>row.id===memberB.id).password_hash,originalB);
  assert.deepEqual(DB.passwordUpdates,[{user_id:memberA.id}]);
  assert.deepEqual(DB.sessions.map(row=>row.user_id),[memberB.id,memberA.id]);
  assert.equal(DB.audits.length,1);
  assert.equal(DB.audits[0].actor_user_id,memberA.id);
  assert.equal(DB.audits[0].entity_id,memberA.id);
  assert.match(response.headers.get('Set-Cookie')||'',/^biner_session=/);
});

test('Member A cannot revoke sessions or change passwords with a wrong current password',async()=>{
  const originalA=await storedPassword('current-password-a');
  const originalB=await storedPassword('current-password-b');
  const DB=new PasswordOwnershipD1(originalA,originalB);
  const response=await app.fetch(passwordRequest({
    currentPassword:'wrong-password',
    newPassword:'new-password-for-member-a',
    user_id:memberB.id
  }),{DB},{});

  assert.equal(response.status,401);
  assert.equal((await response.json()).error.code,'BAD_REQUEST');
  assert.equal(DB.users.find(row=>row.id===memberA.id).password_hash,originalA);
  assert.equal(DB.users.find(row=>row.id===memberB.id).password_hash,originalB);
  assert.equal(DB.sessions.length,3);
  assert.equal(DB.passwordUpdates.length,0);
  assert.equal(DB.audits.length,0);
});
