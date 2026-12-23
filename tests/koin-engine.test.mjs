import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import {
  formatKoin, parseKoinCents, secureRandomInt, toBasisPoints, validateRoundInput, SUPPORTED_KOIN_SYMBOLS,
  MIN_ROUND_STAKE_CENTS, MAX_ROUND_STAKE_CENTS,
  MIN_WIN_PROFIT_PERCENT, MAX_WIN_PROFIT_PERCENT,
  MIN_TOTAL_MULTIPLIER_BP, MAX_TOTAL_MULTIPLIER_BP, jakartaDayRange,
  randomWinProfitPercent, resolvePolicy, settleDueRounds, handleKoinRequest
} from '../src/koin-engine.js';

const migration = await readFile(new URL('../migrations/0023_koin_engine.sql', import.meta.url), 'utf8');
const engine = await readFile(new URL('../src/koin-engine.js', import.meta.url), 'utf8');
const legacyRetirement = await readFile(new URL('../migrations/0024_remove_legacy_trading_contracts.sql', import.meta.url), 'utf8');
const stakeLimitsMigration = await readFile(new URL('../migrations/0032_koin_max_stake_50000.sql', import.meta.url), 'utf8');
const payoutRangeMigration = await readFile(new URL('../migrations/0027_koin_payout_factor_range.sql', import.meta.url), 'utf8');
const contractMigration = await readFile(new URL('../migrations/0028_winrate_multiplier_contract.sql', import.meta.url), 'utf8');
const canonicalSymbolsMigration = await readFile(new URL('../migrations/0030_koin_canonical_market_reference_symbols.sql', import.meta.url), 'utf8');
const marketMasterSymbolsMigration = await readFile(new URL('../migrations/0038_koin_market_master_v3_symbols.sql', import.meta.url), 'utf8');
const marketSymbolMasterMigration = await readFile(new URL('../migrations/0043_expand_koin_market_symbol_master_to_12.sql', import.meta.url), 'utf8');
const productContract = await readFile(new URL('../docs/KOIN_WINRATE_MULTIPLIER_CONTRACT.md', import.meta.url), 'utf8');
const productAmendment = await readFile(new URL('../docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md', import.meta.url), 'utf8');

test('Koin decimal parsing uses cents and ROUND_UP on positive values', () => {
  const cases = [['0.001',1],['1.231',124],['1.230',123],['9.999',1000],['250.00',25000],['0.01',1]];
  for (const [input,expected] of cases) assert.equal(parseKoinCents(input),expected,input);
  for (const input of ['0','-1','-0.01','1e3','abc','1,23']) assert.throws(() => parseKoinCents(input),undefined,input);
  assert.equal(formatKoin(-1),'-0.01');
  assert.equal(formatKoin(-10),'-0.10');
  assert.equal(formatKoin(1001),'10.01');
});

test('Round stake bounds remain 100–50,000 Koin and accept UP/DOWN aliases', () => {
  assert.equal(MIN_ROUND_STAKE_CENTS, 10000);
  assert.equal(MAX_ROUND_STAKE_CENTS, 5000000);
  const base = { symbol: 'XAUUSD', durationSeconds: 15 };
  assert.equal(validateRoundInput({ ...base, direction:'UP', stake: '100' }).direction,'NAIK');
  assert.equal(validateRoundInput({ ...base, direction:'DOWN', stake: '50000' }).direction,'TURUN');
  assert.equal(validateRoundInput({ ...base, direction:'NAIK', stake: '99.999' }).stakeCents, 10000);
  assert.throws(() => validateRoundInput({ ...base, direction:'UP', stake: '99.99' }), error => error.code === 'KOIN_STAKE_OUT_OF_RANGE');
  assert.throws(() => validateRoundInput({ ...base, direction:'DOWN', stake: '50000.01' }), error => error.code === 'KOIN_STAKE_OUT_OF_RANGE');
  assert.match(stakeLimitsMigration, /koin_round_validate_stake_bounds/);
  assert.match(stakeLimitsMigration, /NEW[.]stake_cents < 10000/);
  assert.match(stakeLimitsMigration, /NEW[.]stake_cents > 5000000/);
});

test('New rounds accept the twelve canonical Market Symbol Master symbols and reject legacy aliases', () => {
  const expected=["XAGUSD","XAUUSD","AUDUSD","EURUSD","GBPUSD","NZDUSD","BCHUSD","BTCEUR","BTCUSD","DOGEUSD","ETHUSD","LTCUSD"];
  assert.deepEqual(SUPPORTED_KOIN_SYMBOLS,expected);
  for(const symbol of expected){
    assert.equal(validateRoundInput({symbol,direction:'UP',stake:'100',duration:15}).symbol,symbol);
    assert.equal(validateRoundInput({symbol:'  '+symbol.toLowerCase()+'  ',direction:'UP',stake:'100',duration:15}).symbol,symbol,'symbol input must normalize case and whitespace');
    assert.ok(marketSymbolMasterMigration.includes("'"+symbol+"'"),'migration must include '+symbol);
  }
  for(const legacy of ["BTC/USDT","ETH/USDT","XAU/USD","EUR/USD","XAUUSD.vxc","BTCUSD.vxc","CADJPY.vxc","EURUSD.vxc","EURCAD.vxc","XAGUSD.vxc"]){
    assert.throws(()=>validateRoundInput({symbol:legacy,direction:'UP',stake:'100',duration:15}),error=>error.code==='INVALID_SYMBOL');
  }
  assert.match(marketSymbolMasterMigration,/CREATE TABLE koin_market_instruments/);
  assert.match(marketSymbolMasterMigration,/CREATE TRIGGER koin_market_instruments_no_update/);
  assert.match(marketSymbolMasterMigration,/CREATE TRIGGER koin_round_canonical_symbols_only_insert/);
  assert.match(marketSymbolMasterMigration,/CREATE TRIGGER koin_rounds_probability_only_insert/);
  assert.match(marketSymbolMasterMigration,/NEW[.]stake_cents > 5000000/);
});
test('Winrate accepts only a percentage from 0–100 with two decimals', () => {
  assert.equal(toBasisPoints('0'),0);
  assert.equal(toBasisPoints('63.2'),6320);
  assert.equal(toBasisPoints('100'),10000);
  assert.throws(() => toBasisPoints('100.01'));
  assert.throws(() => toBasisPoints('-1'));
  assert.throws(() => toBasisPoints('60.123'));
});

test('Automatic win multiplier is uniform in 1.85x–1.95x including stake', () => {
  assert.equal(MIN_WIN_PROFIT_PERCENT,85);
  assert.equal(MAX_WIN_PROFIT_PERCENT,95);
  assert.equal(MIN_TOTAL_MULTIPLIER_BP,18500);
  assert.equal(MAX_TOTAL_MULTIPLIER_BP,19500);
  for(let i=0;i<10000;i++){
    const profit=randomWinProfitPercent();
    const totalMultiplierBp=10000+profit*100;
    assert.ok(profit>=85&&profit<=95);
    assert.ok(totalMultiplierBp>=18500&&totalMultiplierBp<=19500);
    assert.equal(totalMultiplierBp%100,0);
  }
});

test('CSPRNG helper returns only integers inside each exclusive bound', () => {
  for (const max of [1,2,7,10000]) {
    for (let i=0;i<100;i++) {
      const value=secureRandomInt(max);
      assert.ok(Number.isInteger(value));
      assert.ok(value>=0 && value<max);
    }
  }
});

test('Due-round settlement persists separate profit percentage and total multiplier through one D1 batch', async () => {
  async function runFor(outcome) {
    const updates = [];
    const batches = [];
    const DB = {
      prepare(sql) {
        if (sql.startsWith('SELECT id,user_id,stake_cents,planned_outcome')) {
          return { bind() { return { async all() {
            return { results: [{ id: 'round-' + outcome, user_id: 'user-1', stake_cents: 10000, planned_outcome: outcome }] };
          } }; } };
        }
        if (sql.startsWith("UPDATE koin_rounds SET status='SETTLED'")) {
          return { bind(...values) { return { sql, values }; } };
        }
        throw new Error('Unexpected settlement SQL: ' + sql);
      },
      async batch(statements) {
        batches.push(statements);
        updates.push(...statements.map((statement) => statement.values));
        return statements.map(() => ({ meta: { changes: 1 } }));
      }
    };
    assert.equal(await settleDueRounds({ DB }), 1);
    assert.equal(batches.length, 1);
    assert.equal(batches[0].length, 1);
    assert.equal(updates.length, 1);
    return updates[0];
  }

  const win = await runFor('MENANG');
  assert.equal(win[0], 'MENANG');
  assert.ok(Number.isInteger(win[1]) && win[1] >= 85 && win[1] <= 95);
  assert.equal(win[2], 10000 + win[1] * 100);
  assert.ok(win[2] >= 18500 && win[2] <= 19500);
  assert.equal(win[3], Math.ceil(10000 * win[1] / 100));
  assert.equal(win[4], 10000 + win[3]);
  assert.equal(win[6], 'round-MENANG');

  const loss = await runFor('KALAH');
  assert.deepEqual(loss.slice(0, 5), ['KALAH', null, null, 0, 0]);
  assert.equal(loss[6], 'round-KALAH');
});

test('Due-round settlement batches all due rounds and counts only successful conditional updates', async () => {
  const rows = [
    { id: 'round-1', user_id: 'member-1', stake_cents: 10000, planned_outcome: 'MENANG' },
    { id: 'round-2', user_id: 'member-2', stake_cents: 20000, planned_outcome: 'KALAH' },
    { id: 'round-3', user_id: 'member-3', stake_cents: 30000, planned_outcome: 'MENANG' }
  ];
  const batches = [];
  const DB = {
    prepare(sql) {
      if (sql.startsWith('SELECT id,user_id,stake_cents,planned_outcome')) {
        return { bind() { return { async all() { return { results: rows }; } }; } };
      }
      if (sql.startsWith("UPDATE koin_rounds SET status='SETTLED'")) {
        return { bind(...values) { return { sql, values }; } };
      }
      throw new Error('Unexpected settlement SQL: ' + sql);
    },
    async batch(statements) {
      batches.push(statements);
      return [{ meta: { changes: 1 } }, { meta: { changes: 0 } }, { meta: { changes: 1 } }];
    }
  };

  assert.equal(await settleDueRounds({ DB }), 2);
  assert.equal(batches.length, 1);
  assert.equal(batches[0].length, 3);
  assert.deepEqual(batches[0].map((statement) => statement.values[6]), ['round-1', 'round-2', 'round-3']);
  assert.ok(batches[0].every((statement) => statement.sql.startsWith("UPDATE koin_rounds SET status='SETTLED'")));
});

test('Concurrent batched settlement calls can transition one due round only once', async () => {
  let status='RUNNING', ledgerRows=0, updates=0;
  const DB = {
    prepare(sql) {
      if (sql.startsWith('SELECT id,user_id,stake_cents,planned_outcome')) {
        return { bind() { return { async all() {
          return { results: status==='RUNNING'?[{id:'round-concurrent',user_id:'member-1',stake_cents:10000,planned_outcome:'MENANG'}]:[] };
        } }; } };
      }
      if (sql.startsWith("UPDATE koin_rounds SET status='SETTLED'")) {
        return { bind(...values) { return { sql, values }; } };
      }
      throw new Error('Unexpected SQL '+sql);
    },
    async batch(statements) {
      const results=[];
      for (const statement of statements) {
        await Promise.resolve();
        if (status!=='RUNNING') { results.push({meta:{changes:0}}); continue; }
        status='SETTLED';updates++;ledgerRows++;
        results.push({meta:{changes:1}});
      }
      return results;
    }
  };
  const results=await Promise.all([settleDueRounds({DB}),settleDueRounds({DB})]);
  assert.equal(results[0]+results[1],1);
  assert.equal(status,'SETTLED');
  assert.equal(updates,1);
  assert.equal(ledgerRows,1);
});

test('A failed due-round batch remains eligible for cron recovery', async () => {
  let status='RUNNING', calls=0, ledgerRows=0;
  const DB={
    prepare(sql){
      if(sql.startsWith('SELECT id,user_id,stake_cents,planned_outcome')) {
        return {bind(){return {async all(){return {results:status==='RUNNING'?[{id:'round-recovery',user_id:'member-1',stake_cents:10000,planned_outcome:'KALAH'}]:[]};}};}};
      }
      if(sql.startsWith("UPDATE koin_rounds SET status='SETTLED'")) {
        return {bind(...values){return {sql,values};}};
      }
      throw new Error('Unexpected SQL '+sql);
    },
    async batch(statements){
      const results=[];
      for(const statement of statements){
        calls++;
        if(calls===1)throw new Error('temporary D1 failure');
        if(status!=='RUNNING'){results.push({meta:{changes:0}});continue;}
        status='SETTLED';ledgerRows++;results.push({meta:{changes:1}});
      }
      return results;
    }
  };
  await assert.rejects(()=>settleDueRounds({DB}),/temporary D1 failure/);
  assert.equal(status,'RUNNING');
  assert.equal(await settleDueRounds({DB}),1);
  assert.equal(status,'SETTLED');
  assert.equal(ledgerRows,1);
});

test('Global Winrate is the fallback and a verified Per User policy overrides it', async () => {
  const now=new Date().toISOString();
  const global={scope:'GLOBAL',is_enabled:1,expires_at:null,target_winrate_bp:6100,version:3,
    distribution_mode:'PROBABILITY',batch_size:null,effective_at:now};
  const user={scope:'PER_USER',is_enabled:1,expires_at:null,target_winrate_bp:7350,version:2,effective_at:now};
  const dbFor=(userPolicy)=>({prepare(sql){const statement={values:[],bind(...values){this.values=values;return this;},
    async first(){if(sql.includes('koin_policy_control'))return {is_paused:0};
      if(sql.includes('system_control'))return {is_paused:0};
      if(sql.includes("scope='GLOBAL'"))return global;
      if(sql.includes("scope='PER_USER'"))return userPolicy;
      throw new Error('Unexpected policy SQL '+sql);}};return statement;}});
  const inherited=await resolvePolicy({DB:dbFor(null)},'member-1',now);
  assert.equal(inherited.policy.effectiveWinrateBp,6100);
  assert.equal(inherited.policy.scope,'GLOBAL');
  assert.equal(inherited.policy.distributionMode,'PROBABILITY');
  assert.equal(inherited.policy.batchSize,null);
  const overridden=await resolvePolicy({DB:dbFor(user)},'member-1',now);
  assert.equal(overridden.policy.effectiveWinrateBp,7350);
  assert.equal(overridden.policy.scope,'PER_USER');
  assert.equal(overridden.policy.distributionMode,'PROBABILITY');
});

test('Legacy batch Global policy is ignored instead of being reinterpreted as PROBABILITY', async () => {
  const now=new Date().toISOString();
  const legacyGlobal={scope:'GLOBAL',is_enabled:1,expires_at:null,target_winrate_bp:6100,version:3,
    distribution_mode:'BATCH_QUOTA',batch_size:500,effective_at:now};
  const DB={prepare(sql){
    const statement={values:[],bind(...values){this.values=values;return this;},async first(){
      if(sql.includes('koin_policy_control'))return {is_paused:0};
      if(sql.includes('system_control'))return {is_paused:0};
      if(sql.includes("scope='GLOBAL'"))return legacyGlobal;
      if(sql.includes("scope='PER_USER'"))return null;
      throw new Error('Unexpected policy SQL '+sql);
    }};
    return statement;
  }};
  const result=await resolvePolicy({DB},'member-1',now);
  assert.equal(result.configured,false);
  assert.equal(result.paused,false);
  assert.equal(result.reason,'GLOBAL_POLICY_MODE_RETIRED');
  assert.equal(result.policy,null);
});

test('Duplicate round requests are idempotent per Member and reject changed payloads',()=>{
  assert.ok(engine.includes('SELECT * FROM koin_rounds WHERE user_id=? AND idempotency_key=?'));
  assert.ok(engine.includes('const findExisting = () =>'));
  assert.ok(engine.includes('const existingReply = async (row) =>'));
  assert.ok(engine.includes('IDEMPOTENCY_KEY_REUSED'));
  assert.ok(engine.includes("String(error).toUpperCase().includes('UNIQUE')"));
  assert.ok(migration.includes('UNIQUE(user_id, idempotency_key)'));
});

test('Admin provisioning replay returns the original operation and never credits twice',()=>{
  assert.ok(engine.includes('SELECT * FROM koin_admin_operations WHERE actor_user_id=? AND idempotency_key=?'));
  assert.ok(engine.includes('const replayProvision = async operation =>'));
  assert.ok(engine.includes('IDEMPOTENCY_KEY_REUSED'));
  assert.ok(migration.includes('koin_admin_operation_apply'));
  assert.ok(migration.includes('UNIQUE(actor_user_id, idempotency_key)'));
});

test('Member round detail lookup is isolated by authenticated user ownership', async () => {
  let sqlSeen='', valuesSeen=[];
  const DB={prepare(sql){const statement={bind(...values){valuesSeen=values;return this;},
    async all(){return {results:[]};},async first(){sqlSeen=sql;return null;}};return statement;}};
  const response=await handleKoinRequest(new Request('https://example.test/api/koin/rounds/11111111-1111-4111-8111-111111111111'),
    {DB},{id:'member-B',role:'user'});
  assert.equal(response.status,404);
  assert.equal((await response.json()).error.code,'ROUND_NOT_FOUND');
  assert.match(sqlSeen,/WHERE id=\? AND user_id=\?/);
  assert.deepEqual(valuesSeen,['11111111-1111-4111-8111-111111111111','member-B']);
});

test('Admin and database contracts expose only Global/Per User Winrate controls', () => {
  assert.match(engine,/target_winrate_bp/);
  assert.match(engine,/effectiveWinrateBp/);
  assert.match(engine,/scope === 'PER_USER'/);
  assert.match(engine,/UNSUPPORTED_POLICY_FIELD/);
  assert.match(contractMigration,/KOIN_GLOBAL_POLICY_WINRATE_ONLY/);
  assert.match(contractMigration,/KOIN_PER_USER_POLICY_WINRATE_ONLY/);
  assert.doesNotMatch(engine,/BATCH_QUOTA|computeBatchQuota|allocateBatchOutcome/);
  assert.match(engine,/unsupportedFields = \['payout','payoutMultiplier','payoutFactor'/);
  assert.doesNotMatch(engine,/MIN_PAYOUT_FACTOR|MAX_PAYOUT_FACTOR|randomPayoutFactor/);
});

test('Koin migration enforces payout math, snapshots, manual provisioning and immutable ledger', () => {
  for (const table of ['koin_accounts','koin_admin_operations','koin_ledger','koin_policy_versions','koin_policy_control','koin_policy_audit','koin_policy_batches','koin_rounds']) {
    assert.match(migration,new RegExp('CREATE TABLE IF NOT EXISTS '+table));
  }
  for (const trigger of ['koin_round_reserve_stake','koin_round_apply_settlement','koin_ledger_no_update','koin_ledger_no_delete','koin_policy_audit_no_update','koin_policy_versions_no_update']) {
    assert.match(migration,new RegExp('CREATE TRIGGER IF NOT EXISTS '+trigger));
  }
  assert.match(migration,/INSUFFICIENT_KOIN/);
  assert.match(migration,/KOIN_ROUND_SNAPSHOT_IMMUTABLE/);
  assert.match(migration,/ROUND_SETTLED_WIN/);
  assert.match(migration,/ROUND_SETTLED_LOSS/);
  assert.match(migration,/UNIQUE\(user_id, idempotency_key\)/);
  assert.match(migration,/koin_admin_operation_apply/);
});

test('Explicit multiplier migration preserves legacy rounds and enforces 1.85x–1.95x inclusive', () => {
  assert.match(payoutRangeMigration,/payout_factor_bp[\s\S]*?BETWEEN 85 AND 95/);
  assert.match(contractMigration,/ADD COLUMN win_profit_percent/);
  assert.match(contractMigration,/ADD COLUMN total_multiplier_bp/);
  assert.match(contractMigration,/total_multiplier_bp NOT BETWEEN 18500 AND 19500/);
  assert.match(contractMigration,/UPDATE koin_rounds\s+SET win_profit_percent = payout_factor_bp,[\s\S]*?WHERE status='SETTLED'/);
  assert.match(contractMigration,/DROP TRIGGER IF EXISTS koin_round_validate_settlement/);
  assert.ok(contractMigration.indexOf('DROP TRIGGER IF EXISTS koin_round_validate_settlement') < contractMigration.indexOf('UPDATE koin_rounds'));
  assert.match(contractMigration,/koin_round_probability_only/);
  assert.ok(contractMigration.includes("json_extract(NEW.policy_snapshot_json, '$.payout_rule.mode')"));
  assert.match(contractMigration,/KOIN_ROUND_PAYOUT_SNAPSHOT_INVALID/);
  assert.match(engine,/payoutMultiplier:/);
  assert.doesNotMatch(engine,/totalMultiplier:/);
});

test('UP/DOWN outcomes remain tied to the server-side Winrate policy, never client results', () => {
  assert.match(engine,/secureRandomInt\(10000\) < policy\.effectiveWinrateBp/);
  assert.match(engine,/payout_rule:/);
  assert.match(engine,/min_total_multiplier_bp: MIN_TOTAL_MULTIPLIER_BP/);
  assert.match(engine,/max_total_multiplier_bp: MAX_TOTAL_MULTIPLIER_BP/);
  assert.match(engine,/UNIQUE/);
});

test('BINER v1.1 formally retires BATCH_QUOTA and supports PROBABILITY only', () => {
  assert.ok(productContract.includes('BINER v1.1 uses **PROBABILITY only**'));
  assert.match(productContract, /`BATCH_QUOTA` is officially retired/);
  assert.ok(productContract.includes('active policy/round rows must use `PROBABILITY`'));
  assert.match(productAmendment, /BOS officially removes `BATCH_QUOTA`/);
  assert.ok(productAmendment.includes('The only supported outcome distribution is **PROBABILITY**'));
  assert.doesNotMatch(engine, /BATCH_QUOTA|computeBatchQuota|allocateBatchOutcome/);
});

test('Obsolete legacy trading position contracts are removed and Koin rounds remain separate', () => {
  assert.match(legacyRetirement,/DROP TABLE IF EXISTS positions/);
  assert.match(legacyRetirement,/DROP TABLE IF EXISTS trade_open_rate_limits/);
  assert.match(migration,/CREATE TABLE IF NOT EXISTS koin_rounds/);
  assert.doesNotMatch(legacyRetirement,/DROP TABLE IF EXISTS koin_rounds/);
});


test('Five-minute duration validation accepts all twelve canonical symbols without changing existing outcome policy',()=>{
  for(const symbol of ["XAGUSD","XAUUSD","AUDUSD","EURUSD","GBPUSD","NZDUSD","BCHUSD","BTCEUR","BTCUSD","DOGEUSD","ETHUSD","LTCUSD"]){
    assert.equal(validateRoundInput({symbol,direction:'UP',stake:'100',durationSeconds:300}).symbol,symbol);
  }
  assert.throws(()=>validateRoundInput({symbol:'BTC/USDT',direction:'UP',stake:'100',durationSeconds:300}),error=>error.status===400&&error.code==='INVALID_SYMBOL');
});

test('Jakarta daily round window uses UTC+7 boundaries across midnight',()=>{
  const beforeMidnight=jakartaDayRange(new Date('2026-12-21T16:59:59.999Z'));
  assert.deepEqual(beforeMidnight,{
    start:'2026-12-20T17:00:00.000Z',
    end:'2026-12-21T17:00:00.000Z'
  });
  const afterMidnight=jakartaDayRange(new Date('2026-12-21T17:00:00.000Z'));
  assert.deepEqual(afterMidnight,{
    start:'2026-12-21T17:00:00.000Z',
    end:'2026-12-22T17:00:00.000Z'
  });
  assert.throws(()=>jakartaDayRange('not-a-date'),/Tanggal statistik tidak valid/);
});


test('Member account daily aggregates count opened and settled rounds on their respective Jakarta dates',()=>{
 const start=engine.indexOf("if (path === '/api/koin/account' && method === 'GET')");
 const end=engine.indexOf("if (path === '/api/koin/rounds' && method === 'POST')",start);
 assert.ok(start>=0&&end>start);
 const accountRoute=engine.slice(start,end);
 assert.ok(accountRoute.includes('created_at>=? AND created_at<?'));
 assert.ok(accountRoute.includes('settled_at>=? AND settled_at<?'));
 assert.match(accountRoute,/status='SETTLED'/);
 assert.match(accountRoute,/status='RUNNING'/);
});
