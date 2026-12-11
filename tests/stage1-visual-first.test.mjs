import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { renderLegalPage } from '../src/legal-pages.js';

const ui=await readFile(new URL('../src/ui.js',import.meta.url),'utf8');
const worker=await readFile(new URL('../src/index.js',import.meta.url),'utf8');
const engine=await readFile(new URL('../src/koin-engine.js',import.meta.url),'utf8');
const migration=await readFile(new URL('../migrations/0023_koin_closed_loop_engine.sql',import.meta.url),'utf8');
const config=JSON.parse(await readFile(new URL('../wrangler.jsonc',import.meta.url),'utf8'));
const workflow=await readFile(new URL('../.github/workflows/deploy.yml',import.meta.url),'utf8');

function blockBetween(source,start,end){
  const first=source.indexOf(start),last=source.indexOf(end,first+start.length);
  assert.ok(first>=0&&last>first,'missing source block '+start);
  return source.slice(first,last);
}

test('Public landing remains on the approved deep-navy design and responsive layout',()=>{
  assert.match(ui,/body\.landing-screen\{background:#071629!important/);
  assert.match(ui,/\.nx-public-landing\{width:100%!important;max-width:1180px!important/);
  assert.match(ui,/\.nx-public-hero\{[\s\S]*?linear-gradient\(112deg,#071629 0%,#0d223a 58%,#173a5c 100%\)/);
  assert.match(ui,/\.nx-public-feature\{[\s\S]*?linear-gradient\(145deg,#102b48,#0a1d33\)/);
  assert.match(ui,/@media\(min-width:761px\)/);
  assert.match(ui,/@media\(max-width:760px\)/);
});

test('Privacy Policy and Terms retain the public navy design tokens',()=>{
  for(const kind of ['privacy','terms']){
    const html=renderLegalPage(kind);
    assert.match(html,/body class="nx-public-document"/);
    for(const token of ['#071629','#0d223a','#173a5c','#00d5e8','#ff6b2c'])assert.ok(html.includes(token));
  }
});

test('Member main navigation and screen registry use Koin-only workspaces',()=>{
  assert.match(ui,/const primary=\['home','results','arena','profile'\]/);
  for(const fn of ['memberKoinHomeView','memberKoinArenaView','memberKoinRoundsView','memberKoinLogView','memberKoinStatsView','memberKoinBagView','memberKoinProfileView','memberKoinNotificationsView','memberKoinHelpView']){
    assert.ok(ui.includes('function '+fn+'()'),'missing Koin Member screen '+fn);
  }
  assert.ok(ui.includes('home:memberKoinHomeView'));
  assert.ok(ui.includes("results:memberKoinLogView"));
  assert.ok(ui.includes("profile:memberKoinProfileView"));
  assert.match(ui,/KOIN INTERNAL · CLOSED-LOOP NON-TUNAI/);
  assert.match(ui,/Winrate efektif/);
});

test('Legacy Member URLs are redirected away from cash and trading pages',()=>{
  assert.match(ui,/legacyMap=\{trade:'arena','legacy-trade':'arena',transactions:'results',deposit:'profile',withdraw:'profile',exchange:'profile'\}/);
  assert.match(ui,/legacyMap\[state\.page\]/);
  assert.match(worker,/LEGACY_MEMBER_API_RETIRED/);
  assert.match(worker,/LEGACY_PAYMENT_API_RETIRED/);
});

test('Admin Global and Per User Winrate are persisted as versioned, audited policy changes',()=>{
  assert.ok(ui.includes('id="admin-koin-global-form"'));
  assert.ok(ui.includes('id="admin-koin-user-form"'));
  assert.ok(ui.includes('id="winrate-analytics"')||ui.includes('data-admin-panel="winrate-analytics"'));
  assert.ok(engine.includes('INSERT INTO koin_winrate_policies'));
  assert.ok(engine.includes('INSERT INTO koin_policy_audit'));
  assert.ok(engine.includes('previous_json'));
  assert.ok(engine.includes('next_json'));
  assert.ok(engine.includes('policy_version'));
  assert.match(engine,/GLOBAL_PAUSED/);
  assert.match(engine,/scope==='PER_USER'/);
});

test('Global policy snapshots and batch quota are version-isolated',()=>{
  for(const column of ['effective_winrate_bps','policy_version','global_policy_version','user_policy_version','distribution_mode','batch_id','policy_effective_at']){
    assert.ok(migration.includes(column),'missing round policy snapshot '+column);
  }
  assert.match(engine,/BATCH_QUOTA/);
  assert.match(engine,/globalVersion/);
  assert.match(engine,/PER_USER:'\+policy\.targetUserId\+':GLOBAL:'\+policy\.globalVersion/);
});

test('Owner Koin settings, provisioning, member view and recovery are operational UI/API paths',()=>{
  assert.ok(ui.includes('id="owner-koin-settings-form"'));
  assert.ok(ui.includes('id="owner-koin-provision-form"'));
  assert.ok(ui.includes('id="owner-koin-recovery-form"'));
  for(const path of ['/api/owner/koin/settings','/api/owner/koin/provision','/api/owner/koin/members','/api/owner/koin/recovery']){
    assert.ok(engine.includes(path),'missing Owner Koin endpoint '+path);
  }
  assert.match(engine,/KOIN_RECOVERY_BALANCE_MISMATCH/);
  assert.match(engine,/KOIN_RECOVERY_RESERVATION_UNPROVEN/);
  assert.match(engine,/source:'RESERVATION_AND_LEDGER_VERIFIED'/);
});

test('Koin ledger, policy history and settlement guards remain append-only and reconciliation-safe',()=>{
  for(const trigger of ['koin_ledger_no_update','koin_ledger_no_delete','koin_policy_audit_no_update','koin_policy_audit_no_delete','koin_settings_audit_no_update','koin_settings_audit_no_delete','koin_ledger_round_reservation_guard','koin_ledger_round_settlement_guard','koin_round_plan_immutable','koin_rounds_no_delete']){
    assert.ok(migration.includes(trigger),'missing integrity trigger '+trigger);
  }
  assert.match(engine,/KOIN_ROUND_RECONCILIATION_REQUIRED/);
  assert.match(engine,/RECONCILIATION_REQUIRED/);
  assert.match(engine,/KOIN_RECOVERY_RESERVATION_UNPROVEN/);
});

test('Production deploy applies the remote D1 migration before the existing Worker release',()=>{
  assert.equal(config.name,'biner');
  assert.equal(config.d1_databases[0].database_name,'biner-db');
  assert.deepEqual(config.triggers.crons,['* * * * *']);
  assert.match(workflow,/npm run db:remote[\s\S]*?npm run deploy/);
  assert.match(workflow,/github\.ref == 'refs\/heads\/main'/);
});

test('Worker and D1 production identities stay bound to the existing infrastructure',()=>{
  assert.equal(config.account_id,'67d2069a9ae076d3ce63a9aca629ea8b');
  assert.equal(config.d1_databases[0].database_id,'25ca82bc-ff0a-48ef-8a53-71cfa9832485');
  assert.equal(config.d1_databases[0].binding,'DB');
  assert.match(worker,/scheduled\(/);
  assert.match(worker,/settleDueRounds\(env,\s*100\)/);
});
