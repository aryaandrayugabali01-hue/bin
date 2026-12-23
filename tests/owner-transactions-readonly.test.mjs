import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const worker=readFileSync(new URL('../src/index.js',import.meta.url),'utf8');
const ui=readFileSync(new URL('../src/ui.js',import.meta.url),'utf8');

test('Owner exposes exactly four Revision 6 primary menu items',()=>{
  assert.match(ui,/\['home','⌂','HOME'\],\['transactions','▤','TRANSAKSI'\],\['admins','♙','KELOLA ADMIN'\],\['system','⚙','KONTROL SISTEM'\]/);
  assert.match(ui,/panel\('transactions',transactionPanel\)/);
});

test('Owner transaction listing only selects approved legacy deposit and withdrawal records',()=>{
  const start=worker.indexOf("if(path==='/api/owner/transactions'&&method==='GET')");
  const end=worker.indexOf("const ownerTransactionProof=",start);
  assert.ok(start>=0&&end>start);
  const route=worker.slice(start,end);
  assert.match(route,/requireRole\(user,\['owner'\]\)/);
  assert.match(route,/d\.status='APPROVED'/);
  assert.match(route,/w\.status='APPROVED'/);
  assert.match(route,/reviewed_by/);
  assert.match(route,/reviewed_at/);
  assert.doesNotMatch(route,/INSERT INTO deposit_requests|UPDATE deposit_requests|INSERT INTO withdrawal_requests|UPDATE withdrawal_requests/);
  assert.match(route,/json_extract\(al\.metadata_json,'\$\.request\.ip'\)/);
});

test('Owner private transaction proof access is approved-only and audit logged',()=>{
  const start=worker.indexOf('const ownerTransactionProof=path.match');
  const end=worker.indexOf("if(path==='/api/owner/wallet-reconciliation'",start);
  const route=worker.slice(start,end);
  assert.match(route,/requireRole\(user,\['owner'\]\)/);
  assert.match(route,/status='APPROVED'/);
  assert.match(route,/OWNER_TRANSACTION_PROOF_VIEWED/);
  assert.match(route,/proof\.length>8_000_000/);
  assert.match(route,/TRANSACTION_PROOF_NOT_FOUND/);
});

test('Owner wallet reconciliation is read-only and compares wallet totals to ledger deltas',()=>{
  const start=worker.indexOf("if(path==='/api/owner/wallet-reconciliation'&&method==='GET')");
  const end=worker.indexOf("if (path === '/api/owner/audit'",start);
  const route=worker.slice(start,end);
  assert.ok(start>=0&&end>start);
  assert.match(route,/FROM wallets w/);
  assert.match(route,/FROM ledger GROUP BY asset/);
  assert.match(route,/available_units/);
  assert.match(route,/locked_units/);
  assert.match(route,/MISMATCH/);
  assert.doesNotMatch(route,/UPDATE |INSERT INTO|DELETE FROM/);
});
