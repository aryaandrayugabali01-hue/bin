// Koin closed-loop engine for BINER Member v1.1.
// Deliberately isolated from legacy cash/asset wallets and the legacy trading ledger.
const JSON_HEADERS = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
const MAX_SAFE_CENTS = Number.MAX_SAFE_INTEGER;
const MAX_SAFE_STAKE_CENTS = Number((BigInt(MAX_SAFE_CENTS) * 10000n) / 19500n);

function reply(payload, status = 200) {
  return new Response(JSON.stringify(payload), { status, headers: JSON_HEADERS });
}
function problem(message, status = 400, code = 'KOIN_INVALID_REQUEST') {
  return reply({ ok: false, error: { message, code } }, status);
}
function uid() {
  return crypto.randomUUID();
}
function nowIso() {
  return new Date().toISOString();
}
function normalizeTimestamp(value, fallback) {
  if (value === undefined || value === null || String(value).trim() === '') return fallback;
  const parsed = new Date(String(value));
  if (Number.isNaN(parsed.getTime())) throw new Error('Waktu efektif tidak valid.');
  return parsed.toISOString();
}
function parseKoinCents(value) {
  const text = String(value ?? '').trim().replace(',', '.');
  if (!/^\d{1,13}(?:\.\d{1,8})?$/.test(text)) throw new Error('Nominal Koin harus berupa angka positif dengan maksimal 8 angka desimal.');
  const [wholeText, fractionText = ''] = text.split('.');
  const whole = Number(wholeText);
  if (!Number.isSafeInteger(whole)) throw new Error('Nominal Koin melebihi batas.');
  const fraction = (fractionText + '00').slice(0, 2);
  let cents = whole * 100 + Number(fraction);
  if (fractionText.length > 2 && /[1-9]/.test(fractionText.slice(2))) cents += 1;
  if (!Number.isSafeInteger(cents) || cents <= 0 || cents > MAX_SAFE_CENTS) throw new Error('Nominal Koin berada di luar rentang.');
  return cents;
}
function formatKoin(cents) {
  const amount = Number(cents || 0);
  return (amount / 100).toFixed(2);
}
function parseWinrateBasisPoints(value) {
  const text = String(value ?? '').trim().replace(',', '.');
  if (!/^(?:\d{1,3})(?:\.\d{1,2})?$/.test(text)) throw new Error('Target Winrate harus 0 sampai 100 dengan maksimal 2 angka desimal.');
  const [whole, fraction = ''] = text.split('.');
  const bp = Number(whole) * 100 + Number((fraction + '00').slice(0, 2));
  if (!Number.isSafeInteger(bp) || bp < 0 || bp > 10000) throw new Error('Target Winrate harus berada pada rentang 0–100%.');
  return bp;
}
function percent(bp) {
  return Number((Number(bp || 0) / 100).toFixed(2));
}
function randomUint32() {
  const values = new Uint32Array(1);
  crypto.getRandomValues(values);
  return values[0];
}
function randomInt(max) {
  if (!Number.isInteger(max) || max < 1 || max > 0x100000000) throw new Error('Batas random tidak valid.');
  const range = 0x100000000;
  const limit = Math.floor(range / max) * max;
  let value;
  do { value = randomUint32(); } while (value >= limit);
  return value % max;
}
function probabilityOutcome(winrateBp, randomValue = randomUint32()) {
  if (!Number.isInteger(winrateBp) || winrateBp < 0 || winrateBp > 10000) throw new Error('Winrate tidak valid.');
  if (winrateBp === 0) return 'KALAH';
  if (winrateBp === 10000) return 'MENANG';
  return Math.floor((randomValue / 0x100000000) * 10000) < winrateBp ? 'MENANG' : 'KALAH';
}
function batchAssignments(winrateBp, batchSize) {
  if (!Number.isInteger(winrateBp) || winrateBp < 0 || winrateBp > 10000) throw new Error('Winrate tidak valid.');
  if (!Number.isInteger(batchSize) || batchSize < 1 || batchSize > 10000) throw new Error('Ukuran batch harus 1–10000 ronde.');
  const wins = Math.round(batchSize * winrateBp / 10000);
  const values = Array.from({ length: batchSize }, (_, index) => index < wins ? 'MENANG' : 'KALAH');
  for (let index = values.length - 1; index > 0; index -= 1) {
    const target = randomInt(index + 1);
    [values[index], values[target]] = [values[target], values[index]];
  }
  return values;
}
function payoutForWin(stakeCents, factorBp) {
  if (!Number.isSafeInteger(stakeCents) || stakeCents <= 0) throw new Error('Modal Koin tidak valid.');
  if (![8900,9000,9100,9200,9300,9400,9500].includes(factorBp)) throw new Error('Faktor kemenangan tidak valid.');
  const stake = BigInt(stakeCents);
  const netWin = (stake * BigInt(factorBp) + 9999n) / 10000n;
  const payout = stake + netWin;
  if (netWin > BigInt(MAX_SAFE_CENTS) || payout > BigInt(MAX_SAFE_CENTS)) {
    throw new Error('Total hadiah Koin melebihi batas presisi integer yang aman.');
  }
  return { netWinCents: Number(netWin), payoutCents: Number(payout) };
}
function factorForWin() {
  return 8900 + randomInt(7) * 100;
}
function requestDigest(payload) {
  const encoder = new TextEncoder();
  return crypto.subtle.digest('SHA-256', encoder.encode(JSON.stringify(payload))).then(bytes =>
    Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('')
  );
}
function serializePolicy(row) {
  if (!row) return null;
  return {
    id: row.id, scope: row.scope, targetUserId: row.target_user_id || null,
    version: Number(row.version), targetWinrate: percent(row.target_winrate_bp),
    targetWinrateBp: Number(row.target_winrate_bp),
    distributionMode: row.distribution_mode || null, batchSize: row.batch_size === null ? null : Number(row.batch_size),
    status: row.status, paused: Number(row.is_paused) === 1,
    effectiveAt: row.effective_at, expiresAt: row.expires_at || null,
    createdAt: row.created_at, reason: row.reason
  };
}
function resolveEffectivePolicy(globalRow, userRow, at = nowIso()) {
  const time = Date.parse(at);
  const globalExpired = globalRow?.expires_at && Date.parse(globalRow.expires_at) <= time;
  if (!globalRow || globalRow.status !== 'ACTIVE' || Number(globalRow.is_paused) === 1 || globalExpired) return null;
  const userExpired = userRow?.expires_at && Date.parse(userRow.expires_at) <= time;
  const userIsEffective = Boolean(userRow && userRow.status === 'ACTIVE' && !userExpired);
  return {
    scope: userIsEffective ? 'PER_USER' : 'GLOBAL',
    targetUserId: userIsEffective ? userRow.target_user_id : null,
    targetWinrateBp: userIsEffective ? Number(userRow.target_winrate_bp) : Number(globalRow.target_winrate_bp),
    policyVersion: userIsEffective ? Number(userRow.version) : Number(globalRow.version),
    globalPolicyVersion: Number(globalRow.version),
    userPolicyVersion: userIsEffective ? Number(userRow.version) : null,
    distributionMode: globalRow.distribution_mode,
    batchSize: globalRow.batch_size === null ? null : Number(globalRow.batch_size),
    policyEffectiveAt: userIsEffective && Date.parse(userRow.effective_at) > Date.parse(globalRow.effective_at) ? userRow.effective_at : globalRow.effective_at,
    resolvedAt: at,
    global: serializePolicy(globalRow),
    override: userIsEffective ? serializePolicy(userRow) : null
  };
}
async function readJson(request) {
  try { return await request.json(); } catch { throw new Error('Format JSON tidak valid.'); }
}
async function ensureWallet(db, userId) {
  await db.prepare("INSERT OR IGNORE INTO koin_wallets(user_id) SELECT id FROM users WHERE id=? AND role='user' AND status='ACTIVE'").bind(userId).run();
  return db.prepare('SELECT * FROM koin_wallets WHERE user_id=?').bind(userId).first();
}
async function currentPolicyRows(db, userId, at) {
  const globalRow = await db.prepare("SELECT * FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL AND effective_at<=? ORDER BY effective_at DESC,version DESC LIMIT 1").bind(at).first();
  const userRow = await db.prepare("SELECT * FROM koin_policy_versions WHERE scope='PER_USER' AND target_user_id=? AND effective_at<=? ORDER BY effective_at DESC,version DESC LIMIT 1").bind(userId, at).first();
  return { globalRow, userRow, effective: resolveEffectivePolicy(globalRow, userRow, at) };
}
function serializeRound(row, includePrivate = false) {
  if (!row) return null;
  const settled = row.status === 'SETTLED';
  const result = {
    id: row.id, symbol: row.symbol, direction: row.direction,
    stake: formatKoin(row.stake_cents), stakeCents: Number(row.stake_cents),
    durationSeconds: Number(row.duration_seconds), status: row.status,
    createdAt: row.created_at, resolveAt: row.resolve_at, settledAt: row.settled_at || null,
    policy: {
      scope: row.policy_scope, targetWinrate: percent(row.target_winrate_bp),
      targetWinrateBp: Number(row.target_winrate_bp), policyVersion: Number(row.policy_version),
      globalPolicyVersion: Number(row.global_policy_version),
      userPolicyVersion: row.user_policy_version === null ? null : Number(row.user_policy_version),
      distributionMode: row.distribution_mode, batchId: row.batch_id || null,
      targetUserId: row.target_user_id || null, effectiveAt: row.policy_effective_at,
      resolvedAt: row.policy_resolved_at
    }
  };
  if (settled) {
    result.outcome = row.outcome;
    result.netResult = formatKoin(row.outcome === 'MENANG' ? row.net_win_cents : -Number(row.stake_cents));
    result.netWin = formatKoin(row.net_win_cents);
    result.payout = formatKoin(row.payout_cents);
    result.factor = row.payout_factor_bp === null ? null : Number(row.payout_factor_bp) / 10000;
  }
  if (includePrivate) result.userId = row.user_id;
  return result;
}
async function loadRound(db, id, userId) {
  return db.prepare('SELECT * FROM koin_rounds WHERE id=? AND user_id=? LIMIT 1').bind(id, userId).first();
}
async function adminAudit(db, actor, action, entityId, metadata, at) {
  await db.prepare('INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json,created_at) VALUES(?,?,?,?,?,?,?)')
    .bind(uid(), actor.id, action, 'KOIN', entityId || 'SYSTEM', JSON.stringify(metadata || {}), at).run();
}
async function recoverDueRound(db, userId, roundId, at = nowIso()) {
  let round = await loadRound(db, roundId, userId);
  if (!round || round.status === 'SETTLED') return round;
  if (Date.parse(round.resolve_at) > Date.parse(at)) return round;

  const wallet = await db.prepare('SELECT * FROM koin_wallets WHERE user_id=?').bind(userId).first();
  const sums = await db.prepare('SELECT COALESCE(SUM(available_delta_cents),0) AS available_cents,COALESCE(SUM(reserved_delta_cents),0) AS reserved_cents FROM koin_ledger WHERE user_id=?').bind(userId).first();
  const available = Number(sums?.available_cents || 0);
  const reserved = Number(sums?.reserved_cents || 0);
  if (available < 0 || reserved < 0) {
    await db.prepare("UPDATE koin_rounds SET status='RECONCILIATION_REQUIRED' WHERE id=? AND user_id=? AND status='ACTIVE'").bind(roundId, userId).run();
    return await loadRound(db, roundId, userId);
  }
  if (!wallet || Number(wallet.available_cents) !== available || Number(wallet.reserved_cents) !== reserved) {
    await db.prepare("UPDATE koin_wallets SET available_cents=?,reserved_cents=?,version=version+1,last_mutation_id=?,updated_at=? WHERE user_id=?")
      .bind(available, reserved, 'recovery:' + roundId, at, userId).run();
  }
  if (reserved < Number(round.stake_cents)) {
    await db.prepare("UPDATE koin_rounds SET status='RECONCILIATION_REQUIRED' WHERE id=? AND user_id=? AND status='ACTIVE'").bind(roundId, userId).run();
    await db.prepare('INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json,created_at) VALUES(?,?,?,?,?,?,?)')
      .bind(uid(), null, 'KOIN_RECOVERY_REQUIRED', 'KOIN_ROUND', roundId, JSON.stringify({ userId, stakeCents: Number(round.stake_cents), ledgerReservedCents: reserved }), at).run();
    return await loadRound(db, roundId, userId);
  }

  const settlementId = uid();
  const isWin = round.outcome === 'MENANG';
  const availableDelta = isWin ? Number(round.stake_cents) + Number(round.net_win_cents) : 0;
  const ledgerEvent = isWin ? 'WIN_SETTLEMENT' : 'LOSS_SETTLEMENT';
  const afterAvailable = available + availableDelta;
  const afterReserved = reserved - Number(round.stake_cents);
  const batch = await db.batch([
    db.prepare("UPDATE koin_rounds SET status='SETTLED',settled_at=?,settlement_id=? WHERE id=? AND user_id=? AND status IN ('ACTIVE','RECONCILIATION_REQUIRED') AND resolve_at<=? AND EXISTS(SELECT 1 FROM koin_wallets WHERE user_id=? AND reserved_cents>=?)")
      .bind(at, settlementId, roundId, userId, at, userId, Number(round.stake_cents)),
    db.prepare('UPDATE koin_wallets SET available_cents=available_cents+?,reserved_cents=reserved_cents-?,version=version+1,last_mutation_id=?,updated_at=? WHERE user_id=? AND reserved_cents>=? AND EXISTS(SELECT 1 FROM koin_rounds WHERE id=? AND status=\'SETTLED\' AND settlement_id=?)')
      .bind(availableDelta, Number(round.stake_cents), 'settle:' + roundId, at, userId, Number(round.stake_cents), roundId, settlementId),
    db.prepare("INSERT INTO koin_ledger(id,user_id,event_type,available_delta_cents,reserved_delta_cents,available_after_cents,reserved_after_cents,reference_type,reference_id,idempotency_key,actor_user_id,note,created_at) SELECT ?,?,? ,?,?,available_cents,reserved_cents,'KOIN_ROUND',? ,?,? ,?,? FROM koin_wallets WHERE user_id=? AND last_mutation_id=? AND EXISTS(SELECT 1 FROM koin_rounds WHERE id=? AND status='SETTLED' AND settlement_id=?)")
      .bind(uid(), userId, ledgerEvent, availableDelta, -Number(round.stake_cents), roundId, 'round-settle:' + roundId, userId, isWin ? 'Ronde MENANG: modal kembali dan nilai kemenangan dikreditkan satu kali.' : 'Ronde KALAH: seluruh modal dikonsumsi satu kali.', at, userId, 'settle:' + roundId, roundId, settlementId),
    db.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json,created_at) SELECT ?,?,'KOIN_ROUND_SETTLED','KOIN_ROUND',?,?,? WHERE EXISTS(SELECT 1 FROM koin_rounds WHERE id=? AND status='SETTLED' AND settlement_id=?)")
      .bind(uid(), userId, roundId, JSON.stringify({ outcome: round.outcome, stakeCents: Number(round.stake_cents), netWinCents: Number(round.net_win_cents), payoutCents: Number(round.payout_cents), policyVersion: Number(round.policy_version) }), at, roundId, settlementId)
  ]);
  if (!(batch[0]?.meta?.changes > 0)) return await loadRound(db, roundId, userId);
  if (!(batch[1]?.meta?.changes > 0) || !(batch[2]?.meta?.changes > 0)) {
    await db.prepare("UPDATE koin_rounds SET status='RECONCILIATION_REQUIRED' WHERE id=? AND user_id=? AND status='SETTLED' AND settlement_id=?").bind(roundId, userId, settlementId).run();
    throw new Error('Settlement Koin memerlukan rekonsiliasi ledger.');
  }
  return await loadRound(db, roundId, userId);
}
async function recoverDueRounds(db, userId, at = nowIso(), limit = 25) {
  const rows = await db.prepare("SELECT id FROM koin_rounds WHERE user_id=? AND status IN ('ACTIVE','RECONCILIATION_REQUIRED') AND resolve_at<=? ORDER BY resolve_at ASC LIMIT ?")
    .bind(userId, at, limit).all();
  for (const row of rows.results || []) await recoverDueRound(db, userId, row.id, at);
}
async function walletSummary(db, userId) {
  const row = await ensureWallet(db, userId);
  if (!row) return { availableCents: 0, reservedCents: 0, totalCents: 0, available: '0.00', reserved: '0.00', total: '0.00' };
  const availableCents = Number(row.available_cents || 0), reservedCents = Number(row.reserved_cents || 0);
  return {
    availableCents, reservedCents, totalCents: availableCents + reservedCents,
    available: formatKoin(availableCents), reserved: formatKoin(reservedCents), total: formatKoin(availableCents + reservedCents)
  };
}
async function actualStats(db, clause, values = []) {
  const row = await db.prepare("SELECT COUNT(*) AS completed,SUM(CASE WHEN outcome='MENANG' THEN 1 ELSE 0 END) AS wins,SUM(CASE WHEN outcome='KALAH' THEN 1 ELSE 0 END) AS losses FROM koin_rounds WHERE status='SETTLED' " + clause)
    .bind(...values).first();
  const completed = Number(row?.completed || 0), wins = Number(row?.wins || 0), losses = Number(row?.losses || 0);
  return { completed, wins, losses, actualWinrate: completed ? Number((wins * 100 / completed).toFixed(2)) : null };
}
async function batchForPolicy(db, policy, roundId, userId, stakeCents, at) {
  const scopeKey = policy.scope === 'PER_USER' ? 'USER:' + userId : 'GLOBAL';
  let row = await db.prepare('SELECT * FROM koin_batches WHERE scope_key=? AND global_policy_version=? AND policy_version=? AND assigned_count<batch_size ORDER BY batch_number DESC LIMIT 1')
    .bind(scopeKey, policy.globalPolicyVersion, policy.policyVersion).first();
  if (!row) {
    const next = await db.prepare('SELECT COALESCE(MAX(batch_number),0)+1 AS next_number FROM koin_batches WHERE scope_key=? AND global_policy_version=? AND policy_version=?')
      .bind(scopeKey, policy.globalPolicyVersion, policy.policyVersion).first();
    const batchSize = Number(policy.batchSize);
    const assignments = batchAssignments(policy.targetWinrateBp, batchSize);
    const batchId = uid();
    await db.prepare('INSERT OR IGNORE INTO koin_batches(id,scope_key,scope,target_user_id,global_policy_version,policy_version,batch_number,batch_size,target_winrate_bp,assignments_json,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)')
      .bind(batchId, scopeKey, policy.scope, policy.scope === 'PER_USER' ? userId : null, policy.globalPolicyVersion, policy.policyVersion, Number(next?.next_number || 1), batchSize, policy.targetWinrateBp, JSON.stringify(assignments), at).run();
    row = await db.prepare('SELECT * FROM koin_batches WHERE scope_key=? AND global_policy_version=? AND policy_version=? ORDER BY batch_number DESC LIMIT 1')
      .bind(scopeKey, policy.globalPolicyVersion, policy.policyVersion).first();
  }
  if (!row) throw new Error('Batch quota tidak berhasil disiapkan.');
  const slot = Number(row.assigned_count);
  const outcomes = JSON.parse(row.assignments_json);
  if (!Array.isArray(outcomes) || outcomes.length !== Number(row.batch_size) || !['MENANG','KALAH'].includes(outcomes[slot])) throw new Error('Data alokasi batch tidak konsisten.');
  return { row, slot, outcome: outcomes[slot], roundId, stakeCents };
}
async function createRound(db, user, body, request, at) {
  const key = String(request.headers.get('Idempotency-Key') || '').trim();
  if (key.length < 16 || key.length > 128) return problem('Idempotency-Key wajib berisi 16–128 karakter.', 400, 'IDEMPOTENCY_KEY_REQUIRED');
  const stakeCents = parseKoinCents(body.stake ?? body.amount);
  if (stakeCents > MAX_SAFE_STAKE_CENTS) return problem('Modal Koin melebihi batas perhitungan hadiah yang aman.', 400, 'KOIN_STAKE_LIMIT_EXCEEDED');
  const durationSeconds = Number(body.durationSeconds);
  if (!Number.isSafeInteger(durationSeconds) || durationSeconds < 1 || durationSeconds > 2147483647) return problem('Durasi ronde harus berupa bilangan detik positif.', 400, 'INVALID_ROUND_DURATION');
  const symbol = String(body.symbol || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{2,12}(?:\/[A-Z0-9]{2,12})?$/.test(symbol)) return problem('Grafik referensi tidak valid.', 400, 'INVALID_ROUND_SYMBOL');
  const directionInput = String(body.direction || '').trim().toUpperCase();
  const direction = ({ UP: 'NAIK', DOWN: 'TURUN', NAIK: 'NAIK', TURUN: 'TURUN' })[directionInput];
  if (!direction) return problem('Arah ronde harus NAIK atau TURUN.', 400, 'INVALID_ROUND_DIRECTION');
  const payload = { stakeCents, durationSeconds, symbol, direction };
  const hash = await requestDigest(payload);
  const existing = await db.prepare('SELECT * FROM koin_rounds WHERE user_id=? AND idempotency_key=?').bind(user.id, key).first();
  if (existing) {
    if (existing.request_hash !== hash) return problem('Idempotency-Key sudah digunakan untuk permintaan berbeda.', 409, 'IDEMPOTENCY_CONFLICT');
    return reply({ ok: true, replayed: true, round: serializeRound(existing), wallet: await walletSummary(db, user.id) });
  }
  await ensureWallet(db, user.id);
  const policyRows = await currentPolicyRows(db, user.id, at);
  const policy = policyRows.effective;
  if (!policy) return problem('Policy Global belum aktif atau sedang dijeda. Ronde baru belum dapat diterima.', 423, 'KOIN_GLOBAL_PAUSED');
  const roundId = uid();
  let outcome, factorBp = null, netWinCents = 0, payoutCents = 0, batchPlan = null;
  if (policy.distributionMode === 'PROBABILITY') {
    outcome = probabilityOutcome(policy.targetWinrateBp);
  } else {
    if (!Number.isInteger(policy.batchSize) || policy.batchSize < 1) return problem('Ukuran Batch Global belum dikonfigurasi.', 409, 'KOIN_BATCH_NOT_CONFIGURED');
    batchPlan = await batchForPolicy(db, policy, roundId, user.id, stakeCents, at);
    outcome = batchPlan.outcome;
  }
  if (outcome === 'MENANG') {
    factorBp = factorForWin();
    const payout = payoutForWin(stakeCents, factorBp);
    netWinCents = payout.netWinCents;
    payoutCents = payout.payoutCents;
  }
  const resolveAt = new Date(Date.parse(at) + durationSeconds * 1000).toISOString();
  const statements = [];
  if (batchPlan) {
    statements.push(db.prepare('UPDATE koin_batches SET assigned_count=assigned_count+1,last_claim_round_id=? ,completed_at=CASE WHEN assigned_count+1=batch_size THEN ? ELSE completed_at END WHERE id=? AND assigned_count=? AND assigned_count<batch_size AND EXISTS(SELECT 1 FROM koin_wallets WHERE user_id=? AND available_cents>=?)')
      .bind(roundId, at, batchPlan.row.id, batchPlan.slot, user.id, stakeCents));
  }
  statements.push(db.prepare("UPDATE koin_wallets SET available_cents=available_cents-?,reserved_cents=reserved_cents+?,version=version+1,last_mutation_id=?,updated_at=? WHERE user_id=? AND available_cents>=? " + (batchPlan ? "AND EXISTS(SELECT 1 FROM koin_batches WHERE id=? AND last_claim_round_id=?)" : ''))
    .bind(...(batchPlan ? [stakeCents, stakeCents, 'reserve:' + roundId, at, user.id, stakeCents, batchPlan.row.id, roundId] : [stakeCents, stakeCents, 'reserve:' + roundId, at, user.id, stakeCents])));
  statements.push(db.prepare("INSERT INTO koin_rounds(id,user_id,idempotency_key,request_hash,symbol,direction,stake_cents,duration_seconds,status,outcome,payout_factor_bp,net_win_cents,payout_cents,policy_scope,target_winrate_bp,policy_version,global_policy_version,user_policy_version,distribution_mode,batch_id,batch_slot,target_user_id,policy_effective_at,policy_resolved_at,created_at,resolve_at) SELECT ?,?,?,?,?,?,?,?,'ACTIVE',?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,? FROM koin_wallets WHERE user_id=? AND last_mutation_id=? " + (batchPlan ? "AND EXISTS(SELECT 1 FROM koin_batches WHERE id=? AND last_claim_round_id=?)" : ''))
    .bind(...[
      roundId,user.id,key,hash,symbol,direction,stakeCents,durationSeconds,outcome,factorBp,netWinCents,payoutCents,
      policy.scope,policy.targetWinrateBp,policy.policyVersion,policy.globalPolicyVersion,policy.userPolicyVersion,
      policy.distributionMode,batchPlan?.row.id || null,batchPlan?.slot ?? null,policy.targetUserId,
      policy.policyEffectiveAt,policy.resolvedAt,at,resolveAt,
      user.id,'reserve:' + roundId,
      ...(batchPlan ? [batchPlan.row.id,roundId] : [])
    ]));
  statements.push(db.prepare("INSERT INTO koin_ledger(id,user_id,event_type,available_delta_cents,reserved_delta_cents,available_after_cents,reserved_after_cents,reference_type,reference_id,idempotency_key,request_hash,actor_user_id,note,created_at) SELECT ?,?,'RESERVE',?,?,available_cents,reserved_cents,'KOIN_ROUND',?,?,?,?,'Koin dipindahkan dari tersedia ke cadangan ronde.',? FROM koin_wallets WHERE user_id=? AND last_mutation_id=? AND EXISTS(SELECT 1 FROM koin_rounds WHERE id=?)")
    .bind(uid(), user.id, -stakeCents, stakeCents, roundId, 'round-reserve:' + roundId, hash, user.id, at, user.id, 'reserve:' + roundId, roundId));
  const batch = await db.batch(statements);
  const walletChangeIndex = batchPlan ? 1 : 0;
  const roundChangeIndex = walletChangeIndex + 1;
  if (!(batch[walletChangeIndex]?.meta?.changes > 0) || !(batch[roundChangeIndex]?.meta?.changes > 0)) {
    if (batchPlan) return problem('Slot Batch baru saja dipakai request lain. Ulangi dengan Idempotency-Key baru.', 409, 'KOIN_BATCH_RACE');
    return problem('Saldo Koin tersedia tidak mencukupi.', 409, 'KOIN_INSUFFICIENT_BALANCE');
  }
  const round = await loadRound(db, roundId, user.id);
  return reply({ ok: true, round: serializeRound(round), wallet: await walletSummary(db, user.id) }, 201);
}
async function createPolicy(db, actor, body, request, at) {
  const idempotencyKey = String(request.headers.get('Idempotency-Key') || '').trim();
  if (idempotencyKey.length < 16 || idempotencyKey.length > 128) return problem('Idempotency-Key wajib berisi 16–128 karakter.', 400, 'IDEMPOTENCY_KEY_REQUIRED');
  const scope = String(body.scope || '').toUpperCase();
  if (!['GLOBAL','PER_USER'].includes(scope)) return problem('Scope policy harus GLOBAL atau PER_USER.', 400, 'INVALID_POLICY_SCOPE');
  const reason = String(body.reason || '').trim().slice(0, 240);
  if (reason.length < 5) return problem('Alasan perubahan wajib minimal 5 karakter.', 400, 'POLICY_REASON_REQUIRED');
  const targetWinrateBp = parseWinrateBasisPoints(body.targetWinrate);
  const requestedEffectiveAt = body.effectiveAt ? normalizeTimestamp(body.effectiveAt, null) : null;
  const requestedExpiresAt = body.expiresAt ? normalizeTimestamp(body.expiresAt, null) : null;
  let effectiveAt = requestedEffectiveAt || at;
  let expiresAt = requestedExpiresAt;
  if (expiresAt && Date.parse(expiresAt) <= Date.parse(effectiveAt)) return problem('Waktu akhir harus setelah waktu efektif.', 400, 'INVALID_POLICY_SCHEDULE');
  let targetUserId = null, mode = null, batchSize = null, paused = 0, status = String(body.status || 'ACTIVE').toUpperCase();
  if (!['ACTIVE','INACTIVE'].includes(status)) return problem('Status policy tidak valid.', 400, 'INVALID_POLICY_STATUS');
  if (scope === 'GLOBAL') {
    mode = String(body.distributionMode || '').toUpperCase();
    if (!['PROBABILITY','BATCH_QUOTA'].includes(mode)) return problem('Mode distribusi wajib dipilih.', 400, 'INVALID_DISTRIBUTION_MODE');
    if (mode === 'BATCH_QUOTA') {
      batchSize = Number(body.batchSize);
      if (!Number.isInteger(batchSize) || batchSize < 1 || batchSize > 10000) return problem('Batch size harus 1–10000.', 400, 'INVALID_BATCH_SIZE');
    }
    paused = body.paused === true || String(body.paused).toLowerCase() === 'true' ? 1 : 0;
  } else {
    targetUserId = String(body.targetUserId || '').trim();
    const target = await db.prepare("SELECT id FROM users WHERE id=? AND role='user' AND status='ACTIVE' LIMIT 1").bind(targetUserId).first();
    if (!target) return problem('Target Per User tidak ditemukan atau akun tidak aktif.', 404, 'KOIN_TARGET_USER_NOT_FOUND');
    // Per User inherits Global mode, batch size, pause and schedule; only its winrate and active flag differ.
    effectiveAt = at;
    expiresAt = null;
  }
  const requestPayload = { scope, targetUserId, targetWinrateBp, mode, batchSize, status, paused, effectiveAt: requestedEffectiveAt, expiresAt: scope === 'PER_USER' ? null : requestedExpiresAt, reason };
  const requestHash = await requestDigest(requestPayload);
  const replay = await db.prepare('SELECT * FROM koin_policy_versions WHERE created_by=? AND idempotency_key=? LIMIT 1').bind(actor.id, idempotencyKey).first();
  if (replay) {
    if (replay.request_hash !== requestHash) return problem('Idempotency-Key policy sudah dipakai untuk perubahan berbeda.', 409, 'IDEMPOTENCY_CONFLICT');
    return reply({ ok: true, replayed: true, policy: serializePolicy(replay) });
  }
  const prior = await db.prepare("SELECT * FROM koin_policy_versions WHERE scope=? AND COALESCE(target_user_id,'')=COALESCE(?, '') ORDER BY version DESC LIMIT 1")
    .bind(scope, targetUserId).first();
  const version = Number(prior?.version || 0) + 1;
  const row = {
    id: uid(), scope, target_user_id: targetUserId, version, target_winrate_bp: targetWinrateBp,
    distribution_mode: mode, batch_size: batchSize, status, is_paused: paused,
    effective_at: effectiveAt, expires_at: expiresAt, created_by: actor.id, reason, created_at: at
  };
  const action = scope === 'GLOBAL' && paused ? 'GLOBAL_PAUSED'
    : scope === 'GLOBAL' && Number(prior?.is_paused || 0) === 1 && !paused ? 'GLOBAL_RESUMED'
    : status === 'ACTIVE' ? 'POLICY_ENABLED' : 'POLICY_DISABLED';
  const beforeJson = prior ? JSON.stringify(serializePolicy(prior)) : null;
  const afterJson = JSON.stringify(serializePolicy(row));
  const requestId = request.headers.get('x-request-id') || request.headers.get('cf-ray') || idempotencyKey;
  const insertPolicy = db.prepare("INSERT INTO koin_policy_versions(id,scope,target_user_id,version,target_winrate_bp,distribution_mode,batch_size,status,is_paused,effective_at,expires_at,created_by,reason,idempotency_key,request_hash,created_at) SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,? WHERE (SELECT COALESCE(MAX(version),0) FROM koin_policy_versions WHERE scope=? AND COALESCE(target_user_id,'')=COALESCE(?,''))=?")
    .bind(row.id,scope,targetUserId,version,targetWinrateBp,mode,batchSize,status,paused,effectiveAt,expiresAt,actor.id,reason,idempotencyKey,requestHash,at,scope,targetUserId,version-1);
  const insertAudit = db.prepare('INSERT INTO koin_policy_audit(id,policy_id,actor_user_id,actor_role,scope,target_user_id,action,before_json,after_json,reason,effective_at,policy_version,request_id,created_at) SELECT ?,?,? ,\'admin\',?,?,?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM koin_policy_versions WHERE id=?)')
    .bind(uid(),row.id,actor.id,scope,targetUserId,action,beforeJson,afterJson,reason,effectiveAt,version,requestId,at,row.id);
  const auditLog = db.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json,created_at) SELECT ?,?,'KOIN_POLICY_CHANGED','KOIN_POLICY',?,?,? WHERE EXISTS(SELECT 1 FROM koin_policy_versions WHERE id=?)")
    .bind(uid(),actor.id,row.id,JSON.stringify({ before: prior ? serializePolicy(prior) : null, after: serializePolicy(row), reason, requestId }),at,row.id);
  const results = await db.batch([insertPolicy,insertAudit,auditLog]);
  if (!(results[0]?.meta?.changes > 0)) return problem('Policy berubah bersamaan. Muat ulang dan ulangi penyimpanan.', 409, 'POLICY_VERSION_CONFLICT');
  const stored = await db.prepare('SELECT * FROM koin_policy_versions WHERE id=?').bind(row.id).first();
  return reply({ ok: true, policy: serializePolicy(stored) }, 201);
}
async function adminWinrate(db) {
  const at = nowIso();
  const globalRow = await db.prepare("SELECT * FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL ORDER BY version DESC LIMIT 1").first();
  const actual = await actualStats(db, "AND policy_scope='GLOBAL'");
  const overrideRows = await db.prepare("SELECT p.*,u.display_name,u.email,u.phone FROM koin_policy_versions p JOIN users u ON u.id=p.target_user_id WHERE p.scope='PER_USER' AND p.version=(SELECT MAX(p2.version) FROM koin_policy_versions p2 WHERE p2.scope='PER_USER' AND p2.target_user_id=p.target_user_id) ORDER BY p.created_at DESC LIMIT 500").all();
  const overrides = [];
  for (const row of overrideRows.results || []) {
    const rowActual = await actualStats(db, 'AND user_id=?', [row.target_user_id]);
    overrides.push({ policy: serializePolicy(row), user: { id: row.target_user_id, name: row.display_name, email: row.email, phone: row.phone }, actual: rowActual });
  }
  const audit = await db.prepare('SELECT a.*,u.display_name AS actor_name,tu.display_name AS target_name FROM koin_policy_audit a JOIN users u ON u.id=a.actor_user_id LEFT JOIN users tu ON tu.id=a.target_user_id ORDER BY a.created_at DESC LIMIT 200').all();
  const batches = await db.prepare("SELECT scope,COUNT(*) AS batches,SUM(CASE WHEN assigned_count<batch_size THEN 1 ELSE 0 END) AS open_batches,SUM(assigned_count) AS assigned FROM koin_batches GROUP BY scope").all();
  const rounds = await db.prepare("SELECT COUNT(*) AS active,SUM(CASE WHEN status='RECONCILIATION_REQUIRED' THEN 1 ELSE 0 END) AS reconciliation FROM koin_rounds WHERE status IN ('ACTIVE','RECONCILIATION_REQUIRED')").first();
  return reply({ ok: true, global: serializePolicy(globalRow), globalActual: actual, overrides, audit: audit.results || [], batches: batches.results || [], rounds: { active: Number(rounds?.active || 0), reconciliationRequired: Number(rounds?.reconciliation || 0) }, serverTime: at });
}
async function provisionKoin(db, actor, body, request, at) {
  const targetId = String(body.userId || '').trim();
  const reason = String(body.reason || '').trim().slice(0, 240);
  if (reason.length < 5) return problem('Alasan provisioning wajib minimal 5 karakter.', 400, 'PROVISION_REASON_REQUIRED');
  const key = String(request.headers.get('Idempotency-Key') || '').trim();
  if (key.length < 16 || key.length > 128) return problem('Idempotency-Key wajib berisi 16–128 karakter.', 400, 'IDEMPOTENCY_KEY_REQUIRED');
  const target = await db.prepare("SELECT id FROM users WHERE id=? AND role='user' AND status='ACTIVE' LIMIT 1").bind(targetId).first();
  if (!target) return problem('Akun User tidak ditemukan atau tidak aktif.', 404, 'KOIN_TARGET_USER_NOT_FOUND');
  const cents = parseKoinCents(body.amount);
  const payload = { userId: targetId, cents, reason };
  const hash = await requestDigest(payload);
  const old = await db.prepare('SELECT * FROM koin_ledger WHERE user_id=? AND idempotency_key=?').bind(targetId, 'provision:' + key).first();
  if (old) {
    if (old.request_hash !== hash) return problem('Idempotency-Key provisioning dipakai untuk data berbeda.', 409, 'IDEMPOTENCY_CONFLICT');
    return reply({ ok: true, replayed: true, wallet: await walletSummary(db, targetId), ledgerId: old.id });
  }
  const wallet = await ensureWallet(db, targetId);
  const mutationId = 'provision:' + uid();
  const ledgerId = uid();
  const beforeVersion = Number(wallet?.version || 0);
  const results = await db.batch([
    db.prepare('UPDATE koin_wallets SET available_cents=available_cents+?,version=version+1,last_mutation_id=?,updated_at=? WHERE user_id=? AND version=?')
      .bind(cents,mutationId,at,targetId,beforeVersion),
    db.prepare("INSERT INTO koin_ledger(id,user_id,event_type,available_delta_cents,reserved_delta_cents,available_after_cents,reserved_after_cents,reference_type,reference_id,idempotency_key,request_hash,actor_user_id,note,created_at) SELECT ?,?,'PROVISION',?,?,available_cents,reserved_cents,'ADMIN_PROVISION',?,?,?, ?,?,? FROM koin_wallets WHERE user_id=? AND last_mutation_id=?")
      .bind(ledgerId,targetId,cents,0,ledgerId,'provision:'+key,hash,actor.id,'Provisioning Koin manual oleh Admin: '+reason,at,targetId,mutationId),
    db.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json,created_at) SELECT ?,?,'KOIN_PROVISIONED','KOIN_WALLET',?,?,? WHERE EXISTS(SELECT 1 FROM koin_ledger WHERE id=?)")
      .bind(uid(),actor.id,targetId,JSON.stringify({ amount:formatKoin(cents), reason, targetUserId:targetId }),at,ledgerId)
  ]);
  if (!(results[0]?.meta?.changes > 0) || !(results[1]?.meta?.changes > 0)) return problem('Saldo berubah bersamaan; ulangi provisioning dengan kunci idempotensi baru.', 409, 'KOIN_PROVISION_CONFLICT');
  return reply({ ok: true, wallet: await walletSummary(db, targetId), ledgerId }, 201);
}
async function reconciliation(db) {
  const mismatches = await db.prepare("SELECT w.user_id,w.available_cents,w.reserved_cents,COALESCE(l.available_cents,0) AS ledger_available_cents,COALESCE(l.reserved_cents,0) AS ledger_reserved_cents FROM koin_wallets w LEFT JOIN (SELECT user_id,SUM(available_delta_cents) AS available_cents,SUM(reserved_delta_cents) AS reserved_cents FROM koin_ledger GROUP BY user_id) l ON l.user_id=w.user_id WHERE w.available_cents<>COALESCE(l.available_cents,0) OR w.reserved_cents<>COALESCE(l.reserved_cents,0) OR COALESCE(l.available_cents,0)<0 OR COALESCE(l.reserved_cents,0)<0 ORDER BY w.user_id LIMIT 200").all();
  const due = await db.prepare("SELECT COUNT(*) AS total FROM koin_rounds WHERE status IN ('ACTIVE','RECONCILIATION_REQUIRED') AND resolve_at<=?").bind(nowIso()).first();
  return { mismatches: mismatches.results || [], dueRounds: Number(due?.total || 0) };
}
async function handleKoinMember(request, env, user, path, method) {
  if (user.role !== 'user') return problem('Endpoint Koin hanya tersedia untuk akun Member.', 403, 'KOIN_USER_ONLY');
  const db = env.DB, at = nowIso();
  if (path === '/api/koin/state' && method === 'GET') {
    await ensureWallet(db, user.id);
    await recoverDueRounds(db, user.id, at);
    const [wallet, policyRows, rounds, stats] = await Promise.all([
      walletSummary(db,user.id),
      currentPolicyRows(db,user.id,at),
      db.prepare("SELECT * FROM koin_rounds WHERE user_id=? AND status IN ('ACTIVE','RECONCILIATION_REQUIRED') ORDER BY created_at DESC LIMIT 20").bind(user.id).all(),
      actualStats(db,'AND user_id=?',[user.id])
    ]);
    return reply({ ok:true, wallet, policy:policyRows.effective ? {
      scope:policyRows.effective.scope,targetWinrate:percent(policyRows.effective.targetWinrateBp),
      targetWinrateBp:policyRows.effective.targetWinrateBp,policyVersion:policyRows.effective.policyVersion,
      globalPolicyVersion:policyRows.effective.globalPolicyVersion,userPolicyVersion:policyRows.effective.userPolicyVersion,
      distributionMode:policyRows.effective.distributionMode,batchSize:policyRows.effective.batchSize
    } : null, activeRounds:(rounds.results||[]).map(row=>serializeRound(row)), actual:stats, serverTime:at });
  }
  if (path === '/api/koin/rounds' && method === 'GET') {
    await ensureWallet(db,user.id);
    await recoverDueRounds(db,user.id,at);
    const query = new URL(request.url).searchParams.get('status') || 'all';
    const clause = query === 'active' ? "AND status IN ('ACTIVE','RECONCILIATION_REQUIRED')" : query === 'history' ? "AND status='SETTLED'" : '';
    const rows = await db.prepare('SELECT * FROM koin_rounds WHERE user_id=? ' + clause + ' ORDER BY created_at DESC LIMIT 200').bind(user.id).all();
    return reply({ ok:true, rounds:(rows.results||[]).map(row=>serializeRound(row)) });
  }
  if (path === '/api/koin/ledger' && method === 'GET') {
    const rows = await db.prepare('SELECT id,event_type,available_delta_cents,reserved_delta_cents,available_after_cents,reserved_after_cents,reference_type,reference_id,note,created_at FROM koin_ledger WHERE user_id=? ORDER BY created_at DESC LIMIT 200').bind(user.id).all();
    return reply({ ok:true, entries:(rows.results||[]).map(row=>({ id:row.id,eventType:row.event_type,availableDelta:formatKoin(row.available_delta_cents),reservedDelta:formatKoin(row.reserved_delta_cents),availableAfter:formatKoin(row.available_after_cents),reservedAfter:formatKoin(row.reserved_after_cents),referenceType:row.reference_type,referenceId:row.reference_id,note:row.note,createdAt:row.created_at })) });
  }
  if (path === '/api/koin/rounds' && method === 'POST') {
    try { return await createRound(db,user,await readJson(request),request,at); }
    catch (error) {
      const msg=String(error?.message||'');
      if (msg.includes('Nominal Koin') || msg.includes('Nominal') || msg.includes('Nominal') || msg.includes('Durasi') || msg.includes('Grafik') || msg.includes('Arah')) return problem(msg,400,'KOIN_INVALID_INPUT');
      const key=String(request.headers.get('Idempotency-Key')||'').trim();
      if (key) {
        const existing=await db.prepare('SELECT * FROM koin_rounds WHERE user_id=? AND idempotency_key=?').bind(user.id,key).first().catch(()=>null);
        if (existing) return reply({ok:true,replayed:true,round:serializeRound(existing),wallet:await walletSummary(db,user.id)});
      }
      return problem('Ronde belum dapat diterima. Data saldo/policy tetap aman; ulangi pemeriksaan status sebelum retry.',500,'KOIN_ROUND_CREATE_FAILED');
    }
  }
  const resolveMatch = path.match(/^\/api\/koin\/rounds\/([0-9a-f-]{36})\/(?:resolve)$/i);
  if (resolveMatch && method === 'POST') {
    const round = await loadRound(db,resolveMatch[1],user.id);
    if (!round) return problem('Ronde tidak ditemukan.',404,'KOIN_ROUND_NOT_FOUND');
    if (round.status === 'SETTLED') return reply({ok:true,round:serializeRound(round),wallet:await walletSummary(db,user.id)});
    if (Date.parse(round.resolve_at)>Date.parse(at)) return problem('Ronde masih berjalan.',409,'KOIN_ROUND_NOT_READY');
    const settled = await recoverDueRound(db,user.id,round.id,at);
    return reply({ok:true,round:serializeRound(settled),wallet:await walletSummary(db,user.id)});
  }
  const detailMatch = path.match(/^\/api\/koin\/rounds\/([0-9a-f-]{36})$/i);
  if (detailMatch && method === 'GET') {
    await recoverDueRound(db,user.id,detailMatch[1],at);
    const round = await loadRound(db,detailMatch[1],user.id);
    if (!round) return problem('Ronde tidak ditemukan.',404,'KOIN_ROUND_NOT_FOUND');
    return reply({ok:true,round:serializeRound(round)});
  }
  return null;
}
async function handleKoinAdmin(request, env, user, path, method) {
  if (user.role !== 'admin') return problem('Akses Admin diperlukan.',403,'ADMIN_REQUIRED');
  const db=env.DB, at=nowIso();
  if (path === '/api/admin/koin/winrate' && method === 'GET') return await adminWinrate(db);
  if (path === '/api/admin/koin/winrate' && method === 'POST') {
    try { return await createPolicy(db,user,await readJson(request),request,at); }
    catch (error) {
      const msg=String(error?.message||'');
      if (msg.includes('Target Winrate') || msg.includes('Mode distribusi') || msg.includes('Batch size') || msg.includes('Alasan') || msg.includes('Waktu') || msg.includes('Scope policy')) return problem(msg,400,'KOIN_INVALID_POLICY');
      return problem('Policy Winrate gagal disimpan. Tidak ada versi yang diubah tanpa bukti commit.',500,'KOIN_POLICY_SAVE_FAILED');
    }
  }
  if (path === '/api/admin/koin/provision' && method === 'POST') {
    try { return await provisionKoin(db,user,await readJson(request),request,at); }
    catch (error) { return problem(error.message||'Provisioning Koin gagal.',400,'KOIN_PROVISION_FAILED'); }
  }
  if (path === '/api/admin/koin/reconciliation' && method === 'GET') {
    const data=await reconciliation(db);
    return reply({ok:true,...data});
  }
  if (path === '/api/admin/koin/reconcile' && method === 'POST') {
    const body=await readJson(request);
    const reason=String(body.reason||'').trim();
    if(reason.length<5)return problem('Alasan rekonsiliasi wajib minimal 5 karakter.',400,'KOIN_RECONCILIATION_REASON_REQUIRED');
    const atNow=nowIso(), auditId=uid();
    await db.batch([
      db.prepare("UPDATE koin_wallets SET available_cents=COALESCE((SELECT SUM(available_delta_cents) FROM koin_ledger WHERE user_id=koin_wallets.user_id),0),reserved_cents=COALESCE((SELECT SUM(reserved_delta_cents) FROM koin_ledger WHERE user_id=koin_wallets.user_id),0),version=version+1,last_mutation_id=?,updated_at=? WHERE EXISTS(SELECT 1 FROM koin_ledger WHERE user_id=koin_wallets.user_id) AND (available_cents<>COALESCE((SELECT SUM(available_delta_cents) FROM koin_ledger WHERE user_id=koin_wallets.user_id),0) OR reserved_cents<>COALESCE((SELECT SUM(reserved_delta_cents) FROM koin_ledger WHERE user_id=koin_wallets.user_id),0))")
        .bind('reconcile:'+auditId,atNow),
      db.prepare('INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json,created_at) VALUES(?,? ,\'KOIN_RECONCILED\',\'KOIN\',\'ALL_WALLETS\',?,?)')
        .bind(auditId,user.id,JSON.stringify({reason,requestId:request.headers.get('x-request-id')||request.headers.get('cf-ray')||null}),atNow)
    ]);
    return reply({ok:true,...await reconciliation(db)});
  }
  if (path === '/api/admin/koin/recover' && method === 'POST') {
    const due=await db.prepare("SELECT user_id,id FROM koin_rounds WHERE status IN ('ACTIVE','RECONCILIATION_REQUIRED') AND resolve_at<=? ORDER BY resolve_at ASC LIMIT 250").bind(at).all();
    let resolved=0,requiresReview=0;
    for(const row of due.results||[]){
      const before=await loadRound(db,row.id,row.user_id);
      const after=await recoverDueRound(db,row.user_id,row.id,at);
      if(after?.status==='SETTLED'&&before?.status!=='SETTLED')resolved+=1;
      else if(after?.status==='RECONCILIATION_REQUIRED')requiresReview+=1;
    }
    await adminAudit(db,user,'KOIN_RECOVERY_RUN','SYSTEM',{resolved,requiresReview,examined:(due.results||[]).length},at);
    return reply({ok:true,resolved,requiresReview,examined:(due.results||[]).length});
  }
  return null;
}

export {
  handleKoinMember, handleKoinAdmin,
  parseKoinCents, formatKoin, parseWinrateBasisPoints,
  probabilityOutcome, batchAssignments, payoutForWin,
  resolveEffectivePolicy
};
