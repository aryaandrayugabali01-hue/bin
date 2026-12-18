import assert from 'node:assert/strict';
import vm from 'node:vm';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';

test('generated browser application script parses before deployment',()=>{
 const start=APP_HTML.indexOf('<script'); assert.notEqual(start,-1);
 const contentStart=APP_HTML.indexOf('>',start)+1, contentEnd=APP_HTML.indexOf('</script>',contentStart);
 assert.ok(contentStart>start&&contentEnd>contentStart);
 assert.equal(APP_HTML.indexOf('<script',start+1),-1);
 try{new vm.Script(APP_HTML.slice(contentStart,contentEnd),{filename:'biner-browser.js'});}catch(error){assert.fail(error.stack||String(error));}
});
test('Owner console keeps Admin access and system controls without transaction monitoring',()=>{
 const owner=APP_HTML.slice(APP_HTML.indexOf('async function ownerView(){'),APP_HTML.indexOf('function maskPrivateValue('));
 assert.ok(owner.includes('owner-admin-create-form')); assert.ok(owner.includes('owner-system-form'));
 assert.ok(owner.includes('Catatan Operasional'));
 for(const route of ['/api/owner/activity','/api/owner/wallets','/api/owner/deposits','/api/owner/withdrawals'])assert.equal(owner.includes(route),false);
});
