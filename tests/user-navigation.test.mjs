
import assert from 'node:assert/strict';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';

function blockBetween(source,start,end){
 const first=source.indexOf(start),last=source.indexOf(end,first+start.length);
 assert.ok(first>=0&&last>first,'missing source block '+start);
 return source.slice(first,last);
}

test('Member bottom navigation has four primary destinations in game mode order',()=>{
 const nav=APP_HTML.match(/<nav id="bottom" class="bottom" aria-label="Navigasi utama">[\s\S]*?<\/nav>/)?.[0]||'';
 const entries=Array.from(nav.matchAll(/data-nav="([^"]+)"[\s\S]*?<span>([^<]+)<\/span>/g),m=>[m[1],m[2]]);
 assert.deepEqual(entries,[['home','Home'],['arena','Arena'],['results','Log'],['profile','Profil']]);
 assert.equal((nav.match(/class="navbtn/g)||[]).length,4);
});

test('Secondary Member screens map to the four primary navigation destinations',()=>{
 const helper=blockBetween(APP_HTML,'function memberNavTarget(page){','function memberKoinHeader(');
 assert.ok(helper.includes("if(['home','arena','results','profile'].includes(route))return route;"));
 assert.ok(helper.includes("if(route==='account-settings')return 'profile';"));
 assert.ok(helper.includes("if(route==='all-symbols')return 'arena';"));
 assert.ok(helper.includes("if(route==='koin-round-detail')return 'results';"));
 assert.ok(helper.includes("return '';"));
 assert.doesNotMatch(helper,/route==='trade'/);
 const nav=APP_HTML.match(/<nav id="bottom" class="bottom" aria-label="Navigasi utama">[\s\S]*?<\/nav>/)?.[0]||'';
 assert.doesNotMatch(nav,/data-nav="sim-wallet"/);
});

test('Member drawer contains only the ten v1.1 destinations',()=>{
 const menu=blockBetween(APP_HTML,'function globalMenu(){',"if(state.portal==='admin'){");
 for(const entry of [
  "['home','⌂','Home']","['arena','▥','Arena']","['results','⌁','Log']","['profile','◉','Profil']",
  "['account-settings','♙','Data Akun']","['koin-password','♢','Ubah Kata Sandi']",
  "['koin-verification','✓','Verifikasi Akun']","['messages','✉','Notifikasi']",
  "['koin-settings','⚙','Pengaturan']","['help','?','Pusat Bantuan']"
 ])assert.ok(menu.includes(entry),'missing Member destination '+entry);
 assert.doesNotMatch(menu,/legacy-trade|transactions|deposit|withdraw|exchange/);
});

test('Member renderer maps Koin bag, help and notification pages without legacy aliases',()=>{
 const render=blockBetween(APP_HTML,'function render(){','async function boot(){');
 assert.ok(render.includes("'sim-wallet':memberKoinBagView"));
 assert.ok(render.includes('help:memberKoinHelpView'));
 assert.ok(render.includes('messages:memberKoinNotificationsView'));
 assert.doesNotMatch(render,/simWalletView|helpView|messagesView/);
});

test('Notifications open the Member inbox and keep read actions',()=>{
 assert.ok(APP_HTML.includes('function notificationListHtml(inbox=false)'));
 assert.ok(APP_HTML.includes('function memberKoinNotificationsView()'));
 assert.ok(APP_HTML.includes('data-koin-notification-open'));
 assert.ok(APP_HTML.includes('if(b.dataset.koinNotificationOpen)'));
 assert.ok(APP_HTML.includes('if(b.dataset.notificationRead)'));
 assert.ok(APP_HTML.includes('data-notifications-read-all'));
});

test('Member secondary pages keep back-stack navigation',()=>{
 assert.ok(APP_HTML.includes('function memberNavigate(page)'));
 assert.ok(APP_HTML.includes('function memberBack()'));
 assert.ok(APP_HTML.includes('function memberBackControl()'));
 assert.ok(APP_HTML.includes('state.memberBackStack=stack.slice(-12)'));
 assert.ok(APP_HTML.includes("if(b.hasAttribute('data-member-back')){memberBack();render();return}"));
});

test('Member inbox excludes retired MOU notification actions',()=>{
 assert.doesNotMatch(APP_HTML,/data-notification-mou=/);
 assert.ok(APP_HTML.includes("reference_type||''") && APP_HTML.includes("!=='MOU'"));
 assert.doesNotMatch(APP_HTML,/nx-mou-notification-action/);
});
