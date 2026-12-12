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
  is_verified:1
};

class AuthSnapshotD1 {
  prepare(sql){
    const db=this;
    return{
      sql,args:[],
      bind(...args){this.args=args;return this;},
      first(){return db.first(this.sql,this.args);}
    };
  }
  async first(sql,args){
    if(sql.includes('SELECT is_paused FROM system_control'))return{is_paused:0};
    if(sql.includes('FROM sessions s JOIN users u')){
      assert.equal(args[0],tokenHash);
      return user;
    }
    throw new Error('Unexpected auth snapshot query: '+sql);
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
