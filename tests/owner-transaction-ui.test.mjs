import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
const ui=readFileSync(new URL('../src/ui.js',import.meta.url),'utf8');
const worker=readFileSync(new URL('../src/index.js',import.meta.url),'utf8');

test('legacy finance notification pollers are physically removed',()=>{
 for(const name of ['pollAdminTransactionNotifications','pollOwnerTransactionNotifications','pollDipayInvoice'])assert.equal(ui.includes(name),false);
 assert.match(ui,/pollUserNotifications\(\)/);
});
test('Owner exposes the four Revision 6 menus, Admin access, system controls and audit',()=>{
 const view=ui.slice(ui.indexOf('async function ownerView(){'),ui.indexOf('function maskPrivateValue('));
 for(const marker of ['HOME','TRANSAKSI','KELOLA ADMIN','KONTROL SISTEM','owner-admin-create-form','owner-system-form','Catatan Operasional',"api('/api/owner/audit')"])assert.ok(view.includes(marker),'missing Owner element: '+marker);
 assert.match(view,/\['home','⌂','HOME'\],\['transactions','▤','TRANSAKSI'\],\['admins','♙','KELOLA ADMIN'\],\['system','⚙','KONTROL SISTEM'\]/);
 assert.match(view,/owner-transaction-filter-form/);
 assert.match(view,/api\('\/api\/owner\/transactions\?/);
 assert.match(view,/api\('\/api\/owner\/wallet-reconciliation'\)/);
 for(const route of ['/api/owner/activity','/api/owner/wallets','/api/owner/deposits','/api/owner/withdrawals'])assert.equal(view.includes(route),false);
});
test('Owner transaction tab shows approved records and available historical proof/IP/location',()=>{
 const view=ui.slice(ui.indexOf('async function ownerView(){'),ui.indexOf('function maskPrivateValue('));
 for(const marker of ['TRANSAKSI DISETUJUI','APPROVED','WAKTU DISETUJUI','ADMIN PENYETUJU','IP USER SAAT PENGAJUAN','IP ADMIN SAAT APPROVAL','LOKASI USER (PERKIRAAN)','LOKASI ADMIN (PERKIRAAN)','TIDAK TERSEDIA','Lihat Bukti'])assert.ok(view.includes(marker),'missing transaction field: '+marker);
 assert.match(view,/data-owner-transaction-proof/);
 const start=worker.indexOf("if(path==='/api/owner/transactions'&&method==='GET')"),end=worker.indexOf('const ownerTransactionProof=',start);
 assert.ok(start>=0&&end>start);
 const route=worker.slice(start,end);
 assert.match(route,/d\.status='APPROVED'/);
 assert.match(route,/w\.status='APPROVED'/);
 assert.match(route,/requireRole\(user,\['owner'\]\)/);
 assert.doesNotMatch(route,/INSERT INTO deposit_requests|UPDATE deposit_requests|INSERT INTO withdrawal_requests|UPDATE withdrawal_requests/);
});
test('Owner transaction proof is private, approved-only and access is audit logged',()=>{
 const start=worker.indexOf('const ownerTransactionProof=path.match'),end=worker.indexOf("if(path==='/api/owner/wallet-reconciliation'",start);
 const route=worker.slice(start,end);
 assert.match(route,/requireRole\(user,\['owner'\]\)/);
 assert.match(route,/status='APPROVED'/);
 assert.match(route,/OWNER_TRANSACTION_PROOF_VIEWED/);
 assert.match(route,/proof\.length>8_000_000/);
 assert.match(route,/TRANSACTION_PROOF_NOT_FOUND/);
});
test('Owner wallet reconciliation is read-only and compares wallet balances to ledger deltas',()=>{
 const start=worker.indexOf("if(path==='/api/owner/wallet-reconciliation'&&method==='GET')"),end=worker.indexOf("if (path === '/api/owner/audit'",start);
 const route=worker.slice(start,end);
 assert.ok(start>=0&&end>start);
 assert.match(route,/FROM wallets w/);
 assert.match(route,/FROM ledger GROUP BY asset/);
 assert.match(route,/available_units/);
 assert.match(route,/locked_units/);
 assert.match(route,/MISMATCH/);
 assert.doesNotMatch(route,/UPDATE |INSERT INTO|DELETE FROM/);
});

test('Trade chart refresh remains incremental',()=>{
 assert.match(ui,/const backgroundUpdate=Boolean\(force&&sameMarket\)/);
 assert.match(ui,/if\(!backgroundUpdate\)render\(\)/);
 assert.match(ui,/if\(backgroundUpdate\)updateTradeMarketElements\(\);else render\(\)/);
});
