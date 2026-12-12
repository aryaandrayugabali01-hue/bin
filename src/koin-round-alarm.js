import { markKoinRoundReconciliation, runKoinRoundSettlement } from './koin-engine.js';

const TERMINAL_STATES = new Set(['SETTLED', 'VOID_REFUNDED', 'RECONCILIATION_REQUIRED']);
const MAX_MISSING_ROUND_CHECKS = 5;
const MAX_SETTLEMENT_ATTEMPTS = 5;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

function retryDelay(attempt) {
  return Math.min(30000, 1000 * (2 ** Math.min(attempt, 5)));
}

/**
 * One SQLite-backed Durable Object is addressed per round ID.
 * Alarms are durable and at-least-once; monetary writes stay guarded in D1.
 */
export class KoinRoundAlarm {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.storage = ctx.storage;
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname !== '/schedule') return json({ ok: false, error: 'NOT_FOUND' }, 404);
    if (request.method !== 'POST') return json({ ok: false, error: 'METHOD_NOT_ALLOWED' }, 405);

    let payload;
    try {
      payload = await request.json();
    } catch {
      return json({ ok: false, error: 'INVALID_JSON' }, 400);
    }

    const roundId = String(payload?.roundId || '').trim();
    const settleAtMs = Date.parse(String(payload?.settleAt || ''));
    if (!/^[A-Za-z0-9-]{8,128}$/.test(roundId) || !Number.isFinite(settleAtMs)) {
      return json({ ok: false, error: 'INVALID_SCHEDULE' }, 400);
    }

    const existing = await this.storage.get('task');
    if (existing && (existing.roundId !== roundId || existing.settleAtMs !== settleAtMs)) {
      return json({ ok: false, error: 'SCHEDULE_CONFLICT' }, 409);
    }

    const task = existing || { roundId, settleAtMs, attempts: 0, missingChecks: 0 };
    await this.storage.put('task', task);
    const currentAlarm = await this.storage.getAlarm();
    const targetAlarm = Math.max(Date.now() + 1000, settleAtMs);
    if (currentAlarm === null || currentAlarm > targetAlarm) {
      await this.storage.setAlarm(targetAlarm);
    }
    return json({ ok: true, scheduled: true, roundId, settleAt: new Date(settleAtMs).toISOString() }, 202);
  }

  async alarm() {
    const task = await this.storage.get('task');
    if (!task) {
      await this.storage.deleteAlarm();
      return;
    }

    const nowMs = Date.now();
    if (nowMs < task.settleAtMs) {
      await this.storage.setAlarm(task.settleAtMs);
      return;
    }

    const row = await this.env.DB.prepare(
      'SELECT technical_status,settle_at FROM coin_rounds WHERE id=? LIMIT 1'
    ).bind(task.roundId).first();

    if (!row) {
      const missingChecks = Number(task.missingChecks || 0) + 1;
      if (missingChecks >= MAX_MISSING_ROUND_CHECKS) {
        console.error(JSON.stringify({
          event: 'koin_round_alarm_orphan',
          roundId: task.roundId,
          missingChecks
        }));
        await this.clearTask();
        return;
      }
      await this.storage.put('task', { ...task, missingChecks });
      await this.storage.setAlarm(Date.now() + 1000);
      return;
    }

    if (TERMINAL_STATES.has(row.technical_status)) {
      await this.clearTask();
      return;
    }

    const storedSettleAt = Date.parse(row.settle_at || '');
    if (Number.isFinite(storedSettleAt) && storedSettleAt > nowMs) {
      await this.storage.setAlarm(storedSettleAt);
      return;
    }

    if (row.technical_status !== 'ACTIVE') {
      await this.retryOrReconcile(task, 'ROUND_NOT_SETTLEABLE');
      return;
    }

    try {
      const result = await runKoinRoundSettlement(
        this.env,
        task.roundId,
        new Date(nowMs).toISOString()
      );
      if (TERMINAL_STATES.has(result.status)) {
        await this.clearTask();
        return;
      }
      if (result.status === 'BLOCKED') {
        await this.storage.setAlarm(Date.now() + 30000);
        return;
      }
      await this.retryOrReconcile(task, 'SETTLEMENT_NOT_TERMINAL');
    } catch (error) {
      console.error(JSON.stringify({
        event: 'koin_round_alarm_settlement_error',
        roundId: task.roundId,
        message: String(error?.message || error)
      }));
      await this.retryOrReconcile(task, 'SETTLEMENT_EXCEPTION');
    }
  }

  async retryOrReconcile(task, reason) {
    const attempts = Number(task.attempts || 0) + 1;
    if (attempts < MAX_SETTLEMENT_ATTEMPTS) {
      await this.storage.put('task', { ...task, attempts });
      await this.storage.setAlarm(Date.now() + retryDelay(attempts));
      return;
    }

    try {
      const reconciliation = await markKoinRoundReconciliation(
        this.env,
        task.roundId,
        'SCHEDULER_' + reason
      );
      if (TERMINAL_STATES.has(reconciliation.status)) {
        await this.clearTask();
        return;
      }
      const row = await this.env.DB.prepare(
        'SELECT technical_status FROM coin_rounds WHERE id=? LIMIT 1'
      ).bind(task.roundId).first();
      if (TERMINAL_STATES.has(row?.technical_status)) {
        await this.clearTask();
        return;
      }
    } catch (error) {
      console.error(JSON.stringify({
        event: 'koin_round_alarm_reconciliation_error',
        roundId: task.roundId,
        message: String(error?.message || error)
      }));
    }

    await this.storage.put('task', { ...task, attempts, lastFailure: reason });
    await this.storage.setAlarm(Date.now() + 30000);
  }

  async clearTask() {
    await this.storage.delete('task');
    await this.storage.deleteAlarm();
  }
}
