import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import test from 'node:test';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const token='biner-auth-snapshot-session';
const tokenHash=createHash('sha256').update(token).digest('base64');
const user={
  id:'user-auth-snapshot-1',
  email:'081234567890',
  phone:'081234567890',
  display_name:'Verified Account',
  role:'user',
  status:'ACTIVE',
  created_at:'2026-11-17T00:00:00.000Z',
  bank:'BCA',
  account_number:'1234567890',
  account_name:'Verified Account',
  is_verified:1,
  session_auth_epoch:0,
  auth_epoch:0
};

class AuthSnapshotD1 {
  constructor(sessionUser=user){
    this.sessionUser=sessionUser;this.updates=[];this.audits=[];
    this.sessions=[
      {token_hash:tokenHash,user_id:sessionUser.id,created_at:'2026-12-26T01:00:00.000Z',expires_at:'2099-01-01T00:00:00.000Z'},
      {token_hash:'other-active-session-hash',user_id:sessionUser.id,created_at:'2026-12-25T01:00:00.000Z',expires_at:'2099-01-01T00:00:00.000Z'}
    ];
  }
  prepare(sql){
    const db=this;
    return{
      sql,args:[],
      bind(...args){this.args=args;return this;},
      first(){return db.first(this.sql,this.args);},
      run(){return db.run(this.sql,this.args);},
      all(){return db.all(this.sql,this.args);}
    };
  }
  async all(sql,args){
    if(sql.includes('FROM sessions WHERE user_id=?')){
      const [currentHash,userId,now]=args;
      return {results:this.sessions.filter(row=>row.user_id===userId&&row.expires_at>now).map(row=>({
        created_at:row.created_at,expires_at:row.expires_at,is_current:row.token_hash===currentHash?1:0
      }))};
    }
    throw new Error('Unexpected auth snapshot list query: '+sql);
  }
  async first(sql,args){
    if(sql.includes('SELECT is_paused FROM system_control'))return{is_paused:0};
    if(sql.includes('FROM sessions s JOIN users u')){
      assert.equal(args[0],tokenHash);
      return this.sessionUser;
    }
    if(sql.includes("SELECT 1 AS ok FROM users WHERE id=? AND role=? AND status='ACTIVE' AND auth_epoch=?")){
      return args[0]===this.sessionUser.id && args[1]===this.sessionUser.role && this.sessionUser.status==='ACTIVE' && Number(args[2])===Number(this.sessionUser.auth_epoch) ? {ok:1} : null;
    }
    throw new Error('Unexpected auth snapshot query: '+sql);
  }
  async run(sql,args){
    if(sql.includes('DELETE FROM sessions WHERE user_id=? AND token_hash<>?')){
      const [userId,currentHash]=args, before=this.sessions.length;
      this.sessions=this.sessions.filter(row=>row.user_id!==userId||row.token_hash===currentHash);
      return {meta:{changes:before-this.sessions.length}};
    }
    if(sql.includes('UPDATE users SET display_name=?')){this.updates.push({sql,args});return{meta:{changes:1}};}
    if(sql.includes('INSERT INTO audit_logs')){this.audits.push({sql,args});return{meta:{changes:1}};}
    throw new Error('Unexpected auth snapshot mutation: '+sql);
  }
}

test('authenticated Member snapshot keeps current server-side account verification state',async()=>{
  const response=await app.fetch(new Request('https://biner.my.id/api/auth/me',{
    headers:{Cookie:'biner_session='+token}
  }),{DB:new AuthSnapshotD1(),BINER_LEGACY_FEATURES:'enabled'},{});
  assert.equal(response.status,200);
  const body=await response.json();
  assert.equal(body.ok,true);
  assert.equal(body.user.id,user.id);
  assert.equal(body.user.is_verified,1);
  assert.equal(body.user.bank,'BCA');
  assert.equal(body.user.account_number,'1234567890');
  assert.equal(body.user.account_name,'Verified Account');
});

for (const [sessionUser, foreignId] of [
  [{...user,id:'member-A',display_name:'Member A'},'member-B'],
  [{...user,id:'member-B',display_name:'Member B'},'member-A']
]) {
  test(`profile update remains session-owned for ${sessionUser.id}`,async()=>{
    const db=new AuthSnapshotD1(sessionUser);
    const nextName='Updated '+sessionUser.id;
    const response=await app.fetch(new Request('https://biner.my.id/api/profile',{
      method:'PATCH',
      headers:{Cookie:'biner_session='+token,'Content-Type':'application/json',Origin:'https://biner.my.id','Sec-Fetch-Site':'same-origin'},
      body:JSON.stringify({name:nextName,user_id:foreignId})
    }),{DB:db,BINER_LEGACY_FEATURES:'enabled'},{});
    assert.equal(response.status,200);
    const body=await response.json();
    assert.equal(body.display_name,nextName);
    assert.equal(db.updates.length,1);
    assert.equal(db.updates[0].args[2],sessionUser.id);
    assert.ok(!db.updates[0].args.includes(foreignId));
    assert.equal(db.audits.length,1);
    assert.equal(db.audits[0].args[4],sessionUser.id);
  });
}


test('Member session inventory returns current and other active sessions from the signed-in account only',async()=>{
  const db=new AuthSnapshotD1({...user,id:'member-A'});
  db.sessions.push({token_hash:'foreign-member-session',user_id:'member-B',created_at:'2026-12-25T00:00:00.000Z',expires_at:'2099-01-01T00:00:00.000Z'});
  const response=await app.fetch(new Request('https://biner.my.id/api/profile/sessions',{
    headers:{Cookie:'biner_session='+token}
  }),{DB:db,BINER_LEGACY_FEATURES:'enabled'},{});
  assert.equal(response.status,200);
  const body=await response.json();
  assert.equal(body.ok,true);
  assert.equal(body.sessions.length,2);
  assert.equal(body.sessions.filter(item=>item.isCurrent).length,1);
  assert.ok(body.sessions.every(item=>item.createdAt&&item.expiresAt));
  assert.equal(JSON.stringify(body).includes('foreign-member-session'),false);
  assert.equal(JSON.stringify(body).includes(tokenHash),false);
});

test('Member can revoke other active sessions while retaining the current session',async()=>{
  const db=new AuthSnapshotD1();
  const response=await app.fetch(new Request('https://biner.my.id/api/profile/sessions/revoke-others',{
    method:'POST',
    headers:{
      Cookie:'biner_session='+token,
      'Content-Type':'application/json',
      Origin:'https://biner.my.id',
      'Sec-Fetch-Site':'same-origin'
    },
    body:'{}'
  }),{DB:db,BINER_LEGACY_FEATURES:'enabled'},{});
  assert.equal(response.status,200);
  const body=await response.json();
  assert.equal(body.ok,true);
  assert.equal(body.revoked,1);
  assert.equal(db.sessions.length,1);
  assert.equal(db.sessions[0].token_hash,tokenHash);
  assert.equal(db.audits.length,1);
});
