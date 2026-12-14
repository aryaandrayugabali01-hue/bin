import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const memberA = { id:'member-a', email:'a@example.test', phone:'000000000001', display_name:'Member A', role:'user', status:'ACTIVE', created_at:'2026-12-01T00:00:00.000Z', bank:null, account_number:null, account_name:null, is_verified:0 };
const memberB = { id:'member-b', email:'b@example.test', phone:'000000000002', display_name:'Member B', role:'user', status:'ACTIVE', created_at:'2026-12-01T00:00:00.000Z', bank:null, account_number:null, account_name:null, is_verified:0 };
const tokenA = 'notifications-member-a-session-token';
const tokenB = 'notifications-member-b-session-token';
const hash = token => createHash('sha256').update(token).digest('base64');

class NotificationD1 {
  constructor() {
    this.users = [structuredClone(memberA), structuredClone(memberB)];
    this.sessions = new Map([[hash(tokenA), memberA.id], [hash(tokenB), memberB.id]]);
    this.notifications = [
      { id:'notification-a', user_id:memberA.id, title:'A notice', body:'For A only', type:'info', reference_type:null, reference_id:null, is_read:0, created_at:'2026-12-13T00:00:00.000Z', read_at:null },
      { id:'notification-b', user_id:memberB.id, title:'B notice', body:'For B only', type:'info', reference_type:null, reference_id:null, is_read:0, created_at:'2026-12-13T00:00:01.000Z', read_at:null }
    ];
  }

  prepare(sql) {
    const db = this;
    return {
      sql, args:[],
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
      return this.users.find(user=>user.id===userId&&user.status==='ACTIVE')||null;
    }
    if (sql.includes('SELECT COUNT(*) AS unread_count FROM user_notifications')) {
      const userId=args[0];
      return { unread_count:this.notifications.filter(row=>row.user_id===userId&&row.is_read===0&&row.reference_type!=='MOU').length };
    }
    if (sql.includes('SELECT id,is_read FROM user_notifications WHERE id=? AND user_id=?')) {
      const [id,userId]=args;
      const row=this.notifications.find(item=>item.id===id&&item.user_id===userId&&item.reference_type!=='MOU');
      return row?{id:row.id,is_read:row.is_read}:null;
    }
    throw new Error('Unexpected NotificationD1 first query: '+sql);
  }

  async all(sql,args) {
    if (sql.includes('FROM user_notifications WHERE user_id=?')) {
      const [userId,unreadOnly,limit]=args;
      const rows=this.notifications
        .filter(row=>row.user_id===userId&&row.reference_type!=='MOU'&&(!unreadOnly||row.is_read===0))
        .sort((a,b)=>b.created_at.localeCompare(a.created_at))
        .slice(0,limit);
      return {results:rows.map(row=>({...row}))};
    }
    throw new Error('Unexpected NotificationD1 all query: '+sql);
  }

  async run(sql,args) {
    if (sql.includes('UPDATE user_notifications SET is_read=1,read_at=? WHERE user_id=?')) {
      const [readAt,userId]=args;
      let changes=0;
      for(const row of this.notifications){
        if(row.user_id===userId&&row.is_read===0&&row.reference_type!=='MOU'){
          row.is_read=1;row.read_at=readAt;changes++;
        }
      }
      return {meta:{changes}};
    }
    if (sql.includes('UPDATE user_notifications SET is_read=1,read_at=? WHERE id=? AND user_id=?')) {
      const [readAt,id,userId]=args;
      const row=this.notifications.find(item=>item.id===id&&item.user_id===userId&&item.is_read===0);
      if(row){row.is_read=1;row.read_at=readAt;return {meta:{changes:1}};}
      return {meta:{changes:0}};
    }
    throw new Error('Unexpected NotificationD1 run query: '+sql);
  }
}

function notificationRequest(token,body) {
  return new Request('https://biner.my.id/api/notifications',{
    method:body===undefined?'GET':'POST',
    headers:{Cookie:'biner_session='+token,...(body===undefined?{}:{'Content-Type':'application/json'})},
    body:body===undefined?undefined:JSON.stringify(body)
  });
}

test('Member A notification list is scoped to Member A server session',async()=>{
  const DB=new NotificationD1();
  const response=await app.fetch(notificationRequest(tokenA),{DB},{});
  assert.equal(response.status,200);
  const payload=await response.json();
  assert.deepEqual(payload.items.map(row=>row.id),['notification-a']);
  assert.equal(payload.unreadCount,1);
});

test('Member A cannot mark Member B notification as read by supplying its ID',async()=>{
  const DB=new NotificationD1();
  const response=await app.fetch(notificationRequest(tokenA,{notificationId:'notification-b'}),{DB},{});
  assert.equal(response.status,404);
  assert.equal((await response.json()).error.code,'NOTIFICATION_NOT_FOUND');
  assert.equal(DB.notifications.find(row=>row.id==='notification-b').is_read,0);
  assert.equal(DB.notifications.find(row=>row.id==='notification-a').is_read,0);
});

test('mark-all-read changes only the authenticated Member notification rows',async()=>{
  const DB=new NotificationD1();
  const response=await app.fetch(notificationRequest(tokenA,{markAllRead:true}),{DB},{});
  assert.equal(response.status,200);
  assert.equal((await response.json()).count,1);
  assert.equal(DB.notifications.find(row=>row.id==='notification-a').is_read,1);
  assert.equal(DB.notifications.find(row=>row.id==='notification-b').is_read,0);
});
