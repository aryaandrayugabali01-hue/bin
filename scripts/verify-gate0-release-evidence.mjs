import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SHA_PATTERN = /^[0-9a-f]{40}$/i;
const EVIDENCE_PATH_PATTERN = /^docs\/gate0\/evidence\/[A-Za-z0-9._-]+\.md$/;

function sectionFromFirstHeading(content, headingPattern) {
  const lines = String(content || '').split(/\r?\n/);
  const start = lines.findIndex(line => headingPattern.test(line));
  if (start < 0) return null;
  const next = lines.findIndex((line, index) => index > start && headingPattern.test(line));
  return lines.slice(start, next < 0 ? undefined : next).join('\n');
}

function sectionFromLastHeading(content, headingPattern) {
  const lines = String(content || '').split(/\r?\n/);
  const headings = lines.reduce((found, line, index) => {
    if (headingPattern.test(line)) found.push(index);
    return found;
  }, []);
  if (!headings.length) return null;
  return lines.slice(headings[headings.length - 1]).join('\n');
}

export function extractLatestDecisionSection(content) {
  return sectionFromLastHeading(content, /^## Run \d+\b/);
}
function decisionStatus(section) {
  const markers = [
    ...Array.from(section.matchAll(/^\*\*GATE0_DECISION:\s*(GO|NO-GO)\.\*\*$/gm), match => match[1]),
    ...Array.from(section.matchAll(/^GATE0_DECISION:\s*(GO|NO-GO)\s*$/gm), match => match[1])
  ];
  if (markers.length !== 1) {
    throw new Error('Latest Gate 0 decision must contain exactly one unambiguous status marker.');
  }
  return markers[0];
}

function oneReference(section, key) {
  const prefix = key + ':';
  const rows = section.split(/\r?\n/).map(line => line.trim()).filter(line => line.startsWith(prefix));
  if (rows.length !== 1) throw new Error('Latest Gate 0 decision must contain exactly one ' + key + ' reference.');
  return rows[0].slice(prefix.length).trim();
}

function validateEvidenceReport(content, marker, label) {
  const section = sectionFromFirstHeading(content, /^# (?:Gate 0 )?Run \d+\b/);
  if (!section) throw new Error(label + ' evidence must begin with a Run heading.');
  const lines = section.split(/\r?\n/).map(line => line.trim());
  const matches = lines.filter(line => line === marker);
  const key = marker.split(':')[0] + ':';
  const conflicting = lines.filter(line => line.startsWith(key) && line !== marker);
  if (matches.length !== 1 || conflicting.length > 0) {
    throw new Error(label + ' evidence must contain one unambiguous current-run marker: ' + marker);
  }
  if (!/^\*\*Timestamp:\*\*\s*\d{4}-\d{2}-\d{2}T/m.test(section)
      && !/^Timestamp:\s*\d{4}-\d{2}-\d{2}T/m.test(section)) {
    throw new Error(label + ' evidence is missing an ISO timestamp.');
  }
  return section;
}

function uniqueCapture(content, pattern, label, field) {
  const values = [...String(content || '').matchAll(pattern)].map(match => String(match[1]).toLowerCase());
  const unique = [...new Set(values)];
  if (unique.length !== 1) {
    throw new Error(label + ' evidence must identify exactly one ' + field + '.');
  }
  return unique[0];
}

function captureFromLine(content, predicate, pattern, label, field) {
  const line = String(content || '').split(/\r?\n/).find(predicate);
  const match = line?.match(pattern);
  if (!match) throw new Error(label + ' evidence must identify exactly one ' + field + '.');
  return String(match[1]).toLowerCase();
}

function productionFingerprint(content, label) {
  const lines = String(content || '').split(/\r?\n/);
  return {
    workerVersion: captureFromLine(
      lines.join('\n'),
      line => /\bWorker\b/i.test(line) && /\bbiner\b/i.test(line) && /\bv\d+\b/i.test(line),
      /\bv(\d+)\b/i,
      label,
      'active Worker version'
    ),
    databaseUuid: captureFromLine(
      lines.join('\n'),
      line => /\bD1\b/i.test(line) && /\bUUID\b/i.test(line),
      /\bUUID\b[^\n]*?([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i,
      label,
      'D1 database UUID'
    ),
    migrationHead: captureFromLine(
      lines.join('\n'),
      line => /\bD1\b/i.test(line) && /migration/i.test(line) && /\bhead\b/i.test(line) && /\bhead\b[^\d\n]*\d{4}/i.test(line),
      /\bhead\b[^\d\n]*?(\d{4})/i,
      label,
      'applied D1 migration head'
    )
  };
}

function assertSameProductionFingerprint(expected, evidence, label) {
  const actual = productionFingerprint(evidence, label);
  if (actual.workerVersion !== expected.workerVersion
      || actual.databaseUuid !== expected.databaseUuid
      || actual.migrationHead !== expected.migrationHead) {
    throw new Error(label + ' evidence fingerprint does not match the latest Gate 0 decision (Worker version, D1 UUID, migration head).');
  }
}

export function validateReleaseEvidence({
  decisionText,
  backupEvidenceText,
  rollbackEvidenceText,
  backupEvidencePath,
  rollbackEvidencePath,
  auditCommit,
  currentAuditCommit,
  changeReference
}) {
  if (!SHA_PATTERN.test(String(auditCommit || '')) || !SHA_PATTERN.test(String(currentAuditCommit || ''))) {
    throw new Error('Gate 0 audit commit must be a full 40-character SHA.');
  }
  if (auditCommit !== currentAuditCommit) {
    throw new Error('Gate 0 audit commit is not the current audit/gate0-v11 branch HEAD.');
  }
  if (!String(changeReference || '').trim()) throw new Error('Approved change reference is required.');
  for (const [label, path] of [
    ['Backup/restore', backupEvidencePath],
    ['Worker rollback', rollbackEvidencePath]
  ]) {
    if (!EVIDENCE_PATH_PATTERN.test(String(path || ''))) {
      throw new Error(label + ' evidence path must be under docs/gate0/evidence and use a safe Markdown filename.');
    }
  }

  const latest = extractLatestDecisionSection(decisionText);
  if (!latest) throw new Error('GATE0_DECISION.md has no latest Run section.');
  if (decisionStatus(latest) !== 'GO') {
    throw new Error('The latest Gate 0 decision is not GO; historical GO entries cannot override it.');
  }

  const referencedBackup = oneReference(latest, 'BACKUP_RESTORE_EVIDENCE');
  const referencedRollback = oneReference(latest, 'WORKER_ROLLBACK_EVIDENCE');
  if (referencedBackup !== backupEvidencePath || referencedRollback !== rollbackEvidencePath) {
    throw new Error('Release evidence inputs do not match the paths referenced by the latest Gate 0 decision.');
  }

  const backupSection = validateEvidenceReport(backupEvidenceText, 'BACKUP_RESTORE_VERIFIED: PASS', 'Backup/restore');
  const rollbackSection = validateEvidenceReport(rollbackEvidenceText, 'WORKER_ROLLBACK_VERIFIED: PASS', 'Worker rollback');
  const expectedFingerprint = productionFingerprint(latest, 'Latest Gate 0 decision');
  assertSameProductionFingerprint(expectedFingerprint, backupSection, 'Backup/restore');
  assertSameProductionFingerprint(expectedFingerprint, rollbackSection, 'Worker rollback');

  return {
    ok: true,
    auditCommit,
    backupEvidencePath,
    rollbackEvidencePath
  };
}

function readAuditFile(commit, path) {
  try {
    return execFileSync('git', ['show', commit + ':' + path], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch {
    throw new Error('Required Gate 0 audit file is missing from the exact audit commit: ' + path);
  }
}

async function main() {
  const auditCommit = process.env.GATE0_AUDIT_COMMIT || '';
  const currentAuditCommit = process.env.CURRENT_AUDIT_COMMIT || '';
  const backupEvidencePath = process.env.BACKUP_RESTORE_EVIDENCE || '';
  const rollbackEvidencePath = process.env.WORKER_ROLLBACK_EVIDENCE || '';
  const changeReference = process.env.CHANGE_REFERENCE || '';
  if (!SHA_PATTERN.test(auditCommit) || !SHA_PATTERN.test(currentAuditCommit)) {
    throw new Error('Gate 0 audit commit must be a full 40-character SHA.');
  }
  const decisionText = readAuditFile(auditCommit, 'docs/gate0/GATE0_DECISION.md');
  const backupEvidenceText = readAuditFile(auditCommit, backupEvidencePath);
  const rollbackEvidenceText = readAuditFile(auditCommit, rollbackEvidencePath);
  const result = validateReleaseEvidence({
    decisionText,
    backupEvidenceText,
    rollbackEvidenceText,
    backupEvidencePath,
    rollbackEvidencePath,
    auditCommit,
    currentAuditCommit,
    changeReference
  });
  console.log('Gate 0 release evidence verified for current decision and exact audit HEAD: ' + result.auditCommit);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error('Gate 0 release evidence verification failed: ' + error.message);
    process.exitCode = 1;
  });
}
