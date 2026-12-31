import assert from 'node:assert/strict';
import test from 'node:test';
import {
  fetchOwnerState,
  OWNER_GUARD_SCHEMA_SQL,
  OWNER_STATE_NO_GUARD_SQL,
  OWNER_STATE_SQL
} from '../scripts/check-owner-secrets.mjs';

function d1Response(row, rowsWritten = 0) {
  return new Response(JSON.stringify({
    success: true,
    result: [{ meta: { rows_written: rowsWritten, changed_db: false }, results: [row] }]
  }), { status: 200, headers: { 'Content-Type': 'application/json' } });
}

function ownerStateFetch(schemaRow, stateRow, stateRowsWritten = 0, schemaRowsWritten = 0) {
  const queries = [];
  const fetchImpl = async (_url, options) => {
    const sql = JSON.parse(options.body).sql;
    queries.push(sql);
    if (sql === OWNER_GUARD_SCHEMA_SQL) return d1Response(schemaRow, schemaRowsWritten);
    if (sql === OWNER_STATE_NO_GUARD_SQL) return d1Response(stateRow, stateRowsWritten);
    if (sql === OWNER_STATE_SQL) return d1Response(stateRow, stateRowsWritten);
    throw new Error('Unexpected preflight SQL.');
  };
  return { fetchImpl, queries };
}

const input = fetchImpl => ({
  accountId: 'qa-account',
  databaseId: 'qa-biner-db',
  token: 'qa-only-token',
  fetchImpl
});

test('Owner preflight accepts an uninitialized D1 0028 schema without owner_guard', async () => {
  const { fetchImpl, queries } = ownerStateFetch(
    { owner_guard_table_count: 0 },
    { owner_count: 0, owner_guard_count: 0, active_owner_count: 0, guard_match_count: 0 }
  );
  const state = await fetchOwnerState(input(fetchImpl));
  assert.deepEqual(state, { ownerCount: 0, ownerGuardCount: 0, activeOwnerCount: 0, guardMatchCount: 0 });
  assert.equal(queries.length, 2);
  assert.equal(queries[0], OWNER_GUARD_SCHEMA_SQL);
  assert.equal(queries[1], OWNER_STATE_NO_GUARD_SQL);
  assert.doesNotMatch(queries[1], /FROM owner_guard/);
});

test('Owner preflight rejects an Owner account when the singleton guard table is absent', async () => {
  const { fetchImpl } = ownerStateFetch(
    { owner_guard_table_count: 0 },
    { owner_count: 1, owner_guard_count: 0, active_owner_count: 1, guard_match_count: 0 }
  );
  await assert.rejects(
    fetchOwnerState(input(fetchImpl)),
    /inconsistent singleton counts/
  );
});

test('Owner preflight verifies the exact singleton guard when the table exists', async () => {
  const { fetchImpl, queries } = ownerStateFetch(
    { owner_guard_table_count: 1 },
    { owner_count: 1, owner_guard_count: 1, active_owner_count: 1, guard_match_count: 1 }
  );
  const state = await fetchOwnerState(input(fetchImpl));
  assert.equal(state.ownerCount, 1);
  assert.equal(state.ownerGuardCount, 1);
  assert.equal(state.guardMatchCount, 1);
  assert.equal(queries[1], OWNER_STATE_SQL);
});

test('Owner preflight requires explicit zero rows_written for both schema and state reads', async () => {
  const schemaWrite = ownerStateFetch(
    { owner_guard_table_count: 0 },
    { owner_count: 0, owner_guard_count: 0, active_owner_count: 0, guard_match_count: 0 },
    0,
    1
  );
  await assert.rejects(fetchOwnerState(input(schemaWrite.fetchImpl)), /not confirmed read-only/);

  const stateWrite = ownerStateFetch(
    { owner_guard_table_count: 0 },
    { owner_count: 0, owner_guard_count: 0, active_owner_count: 0, guard_match_count: 0 },
    1,
    0
  );
  await assert.rejects(fetchOwnerState(input(stateWrite.fetchImpl)), /not confirmed read-only/);
});

test('Owner preflight rejects malformed owner_guard schema metadata', async () => {
  const { fetchImpl } = ownerStateFetch(
    { owner_guard_table_count: 2 },
    { owner_count: 0, owner_guard_count: 0, active_owner_count: 0, guard_match_count: 0 }
  );
  await assert.rejects(fetchOwnerState(input(fetchImpl)), /invalid table count/);
});
