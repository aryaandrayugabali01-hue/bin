import assert from 'node:assert/strict';
import test from 'node:test';
import { validateReleaseEvidence } from '../scripts/verify-gate0-release-evidence.mjs';

const auditCommit = 'a'.repeat(40);
const backupPath = 'docs/gate0/evidence/run442-backup.md';
const rollbackPath = 'docs/gate0/evidence/run442-rollback.md';

function decision(latest = 'GO', historical = 'NO-GO', backup = backupPath, rollback = rollbackPath) {
  return [
    '## Run 441 — historical decision',
    '**GATE0_DECISION: ' + historical + '.**',
    '',
    '## Run 442 — current Gate 0 decision',
    '**GATE0_DECISION: ' + latest + '.**',
    'Worker biner v89; D1 binding DB to biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; applied migration head 0028.',
    'BACKUP_RESTORE_EVIDENCE: ' + backup,
    'WORKER_ROLLBACK_EVIDENCE: ' + rollback
  ].join('\n');
}

function evidence(run, marker) {
  return [
    '# Run ' + run + ' — evidence',
    '**Timestamp:** 2026-12-23T13:00:00+07:00 (Asia/Jakarta)',
    'Worker biner v89; D1 binding DB to biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; applied migration head 0028.',
    '',
    marker
  ].join('\n');
}

function input(overrides = {}) {
  return {
    decisionText: decision(),
    backupEvidenceText: evidence(442, 'BACKUP_RESTORE_VERIFIED: PASS'),
    rollbackEvidenceText: evidence(442, 'WORKER_ROLLBACK_VERIFIED: PASS'),
    backupEvidencePath: backupPath,
    rollbackEvidencePath: rollbackPath,
    auditCommit,
    currentAuditCommit: auditCommit,
    changeReference: 'BINER-GATE0-RELEASE-001',
    ...overrides
  };
}

test('accepts only the latest GO decision with its explicitly referenced current evidence', () => {
  assert.equal(validateReleaseEvidence(input()).ok, true);
});

test('latest NO-GO overrides an older historical GO', () => {
  assert.throws(
    () => validateReleaseEvidence(input({ decisionText: decision('NO-GO', 'GO') })),
    /latest Gate 0 decision is not GO/
  );
});

test('rejects duplicate Gate 0 status markers in the latest decision section', () => {
  const ambiguous = decision('GO') + '\nGATE0_DECISION: GO';
  assert.throws(
    () => validateReleaseEvidence(input({ decisionText: ambiguous })),
    /exactly one unambiguous status marker/
  );
});

test('rejects contradictory Gate 0 status markers in the latest decision section', () => {
  const ambiguous = decision('GO') + '\nGATE0_DECISION: NO-GO';
  assert.throws(
    () => validateReleaseEvidence(input({ decisionText: ambiguous })),
    /exactly one unambiguous status marker/
  );
});

test('rejects evidence paths that do not match the latest decision references', () => {
  assert.throws(
    () => validateReleaseEvidence(input({ backupEvidencePath: 'docs/gate0/evidence/old-backup.md' })),
    /do not match the paths referenced/
  );
});

test('rejects a marker that appears only in a historical evidence section', () => {
  const stale = [
    '# Run 442 — current evidence',
    '**Timestamp:** 2026-12-23T13:00:00+07:00',
    'WORKER_ROLLBACK_VERIFIED: NOT VERIFIED',
    '',
    '# Run 441 — old evidence',
    '**Timestamp:** 2026-12-23T12:00:00+07:00',
    'WORKER_ROLLBACK_VERIFIED: PASS'
  ].join('\n');
  assert.throws(
    () => validateReleaseEvidence(input({ rollbackEvidenceText: stale })),
    /one unambiguous current-run marker/
  );
});

test('rejects duplicated or contradictory evidence markers', () => {
  const duplicate = evidence(442, 'BACKUP_RESTORE_VERIFIED: PASS\nBACKUP_RESTORE_VERIFIED: PASS');
  assert.throws(
    () => validateReleaseEvidence(input({ backupEvidenceText: duplicate })),
    /one unambiguous current-run marker/
  );
});

test('rejects audit commits that are not the exact current branch HEAD', () => {
  assert.throws(
    () => validateReleaseEvidence(input({ currentAuditCommit: 'b'.repeat(40) })),
    /not the current audit/
  );
});

test('rejects unsafe evidence paths', () => {
  assert.throws(
    () => validateReleaseEvidence(input({ rollbackEvidencePath: '../run442-rollback.md' })),
    /safe Markdown filename/
  );
});

test('rejects a release decision that omits current evidence references', () => {
  assert.throws(
    () => validateReleaseEvidence(input({ decisionText: '## Run 442\n**GATE0_DECISION: GO.**' })),
    /exactly one BACKUP_RESTORE_EVIDENCE/
  );
});

test('rejects rollback evidence from a different Worker version', () => {
  const stale = evidence(442, 'WORKER_ROLLBACK_VERIFIED: PASS').replace('Worker biner v89', 'Worker biner v88');
  assert.throws(
    () => validateReleaseEvidence(input({ rollbackEvidenceText: stale })),
    /fingerprint does not match the latest Gate 0 decision/
  );
});

test('rejects backup evidence from a different D1 migration head', () => {
  const stale = evidence(442, 'BACKUP_RESTORE_VERIFIED: PASS').replace('applied migration head 0028', 'applied migration head 0027');
  assert.throws(
    () => validateReleaseEvidence(input({ backupEvidenceText: stale })),
    /fingerprint does not match the latest Gate 0 decision/
  );
});

test('rejects evidence from a different D1 database UUID', () => {
  const stale = evidence(442, 'BACKUP_RESTORE_VERIFIED: PASS').replace(
    '25ca82bc-ff0a-48ef-8a53-71cfa9832485',
    '11111111-1111-4111-8111-111111111111'
  );
  assert.throws(
    () => validateReleaseEvidence(input({ backupEvidenceText: stale })),
    /fingerprint does not match the latest Gate 0 decision/
  );
});

test('rejects evidence that omits the active production fingerprint', () => {
  const stale = evidence(442, 'WORKER_ROLLBACK_VERIFIED: PASS').replace(/Worker biner v89;[^\\n]*/, 'Worker biner v89.');
  assert.throws(
    () => validateReleaseEvidence(input({ rollbackEvidenceText: stale })),
    /D1 database UUID/
  );
});
