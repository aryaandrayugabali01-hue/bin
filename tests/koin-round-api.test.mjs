import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const worker = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const engine = await readFile(new URL('../src/round-engine.js', import.meta.url), 'utf8');

test('Member round routes require the Member role and never accept a client outcome', () => {
  for (const route of [
    "path === '/api/koin/rounds' && method === 'POST'",
    "path === '/api/koin/rounds' && method === 'GET'",
    "roundPath && method === 'GET'"
  ]) assert.ok(worker.includes(route), 'missing Member route ' + route);

  const create = worker.slice(worker.indexOf("path === '/api/koin/rounds' && method === 'POST'"));
  assert.ok(create.indexOf("requireRole(user, ['user'])") < create.indexOf('createKoinRound('));
  assert.ok(create.includes('assetSymbol: body.assetSymbol'));
  assert.ok(create.includes('direction: body.direction'));
  assert.ok(create.includes('amount: body.amount'));
  assert.ok(create.includes('durationSeconds: body.durationSeconds'));
  assert.ok(create.includes("idempotencyKey: request.headers.get('Idempotency-Key')"));
  assert.equal(create.includes('outcome: body.outcome'), false);
  assert.equal(create.includes('winrate: body.winrate'), false);
});

test('Round creation uses the server market snapshot only as a reference and keeps outcome independent from market data', () => {
  const route = worker.slice(worker.indexOf("path === '/api/koin/rounds' && method === 'POST'"));
  assert.ok(route.includes('let marketSnapshot = null'));
  assert.ok(route.includes('try { marketSnapshot = await marketData(); } catch {}'));
  assert.ok(route.includes('marketSnapshot'));

  assert.match(engine, /outcome_draw_basis_points/);
  assert.ok(engine.includes('market_reference_json'));
  assert.ok(engine.includes('const reference = marketReference(marketSnapshot, symbol, nowMs);'));
  assert.ok(engine.includes("const plannedOutcome = draw.value < policy.targetWinratePercent * 100 ? 'MENANG' : 'KALAH';"));

  const drawStart = engine.indexOf('const draw = randomInteger(10000, cryptoApi);');
  const snapshotStart = engine.indexOf('const ticketContext =', drawStart);
  assert.ok(drawStart >= 0 && snapshotStart > drawStart);
  const outcomeSelection = engine.slice(drawStart, snapshotStart);
  assert.doesNotMatch(outcomeSelection, /marketSnapshot|marketReference/);

  const paramsStart = engine.indexOf('const roundParams = [');
  const paramsEnd = engine.indexOf('];', paramsStart);
  assert.ok(paramsStart >= 0 && paramsEnd > paramsStart);
  assert.ok(engine.slice(paramsStart, paramsEnd).includes('plannedOutcome'));
});

test('Round status routes are scoped to the authenticated Member and invoke due-round recovery', () => {
  assert.ok(worker.includes("const roundPath = path.match(/^\\/api\\/koin\\/rounds\\/([0-9a-f-]{36})$/i)"));
  assert.ok(worker.includes("listKoinRounds({ db:env.DB,userId:user.id,limit })"));
  assert.ok(worker.includes("getKoinRound({ db:env.DB,userId:user.id,roundId:roundPath[1] })"));
  assert.match(engine, /recoverDueKoinRounds\(/);
  assert.match(engine, /export async function listKoinRounds[\s\S]*?recoverDueKoinRounds/);
});

test('The round engine uses cryptographic rejection sampling and keeps planned outcome private until settlement', () => {
  assert.match(engine, /WEB_CRYPTO_UNIFORM_10000_V1/);
  assert.match(engine, /getRandomValues/);
  assert.match(engine, /const limit = Math\.floor\(range \/ maxExclusive\) \* maxExclusive/);
  const publicView = engine.slice(engine.indexOf('function roundView'),engine.indexOf('function resolveReplay'));
  assert.match(publicView,/outcome: row\.outcome \|\| null/);
  assert.doesNotMatch(publicView,/planned_outcome|outcome_draw_basis_points|planned_payout_factor_basis_points/);
});
