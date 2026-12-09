import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const backend=readFileSync(new URL('../src/index.js',import.meta.url),'utf8');
const ui=readFileSync(new URL('../src/ui.js',import.meta.url),'utf8');

function registrationHandler(){
 const start=backend.indexOf("if (path === '/api/auth/register' && method === 'POST')");
 const end=backend.indexOf("if (path === '/api/auth/login' && method === 'POST')",start);
 assert.ok(start>=0&&end>start);
 return backend.slice(start,end);
}

test('registration accepts email, WhatsApp and password without an invitation code',()=>{
 const h=registrationHandler();
 for(const t of ['normalizePhone(body.phone)',"String(body.email || '').trim().toLowerCase()","String(body.displayName || '').trim()","String(body.password || '')",'password.length < 6','hashPassword(password)','EMAIL_EXISTS'])assert.ok(h.includes(t));
 assert.doesNotMatch(h,/inviteCode|invite_codes|INVALID_INVITE_CODE/i);
});

test('registration creates a user, wallet rows and audit record while retaining legacy phone signup',()=>{
 const h=registrationHandler();
 for(const t of ['INSERT INTO users(id,email,phone,invite_code_used,display_name,password_hash) VALUES(?,?,?,?,?,?)','INSERT INTO wallets(user_id,asset,available_units,locked_units)','USER_REGISTERED',".bind(userId, accountEmail, phone, '', displayName, passwordHash)","registrationMethod: 'password'"])assert.ok(h.includes(t));
});

test('login accepts email and retains WhatsApp compatibility',()=>{
 const start=backend.indexOf("if (path === '/api/auth/login' && method === 'POST')"),end=backend.indexOf("if (path === '/api/auth/logout'",start);
 const h=backend.slice(start,end);
 for(const t of ['body.identifier || body.email || body.phone','lower(email)=?','normalizePhone(body.phone','verifyPassword(password, user.password_hash)'])assert.ok(h.includes(t));
});

test('signup UI uses the white reference layout with separate Google action labels',()=>{
 const start=ui.indexOf('function authView(){'),end=ui.indexOf('function coinLogo',start),v=ui.slice(start,end);
 for(const t of ['name="email"','name="displayName"','name="phone"','name="password"'])assert.ok(v.includes(t));
 assert.ok(v.includes("isLogin?'Masuk':'Daftar'"));
 assert.ok(v.includes('dengan Google</span>'));
 assert.ok(v.includes('href="/api/auth/google/start"'));
 assert.doesNotMatch(v,/Kode Undangan|inviteCode|ibiner atau binerlive/i);
});

test('registration sends normalized phone, email, full name and password',()=>{
 assert.ok(ui.includes("body:{email,phone:normalizedPhone,displayName,password:data.password}"));
 assert.doesNotMatch(ui,/inviteCode:/);
});
