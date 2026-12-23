import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const workflow = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');

test('production deployment is never triggered by a main push or pull request', () => {
  const deployStart = workflow.indexOf('  deploy-production:');
  assert.notEqual(deployStart, -1);
  const deployJob = workflow.slice(deployStart);
  assert.match(deployJob, /github\.event_name == 'workflow_dispatch'/);
  assert.doesNotMatch(deployJob, /github\.event_name == 'push'/);
  assert.doesNotMatch(deployJob, /github\.event_name == 'pull_request'/);
});

test('production release approvals default to NO and require explicit migration and deploy approval', () => {
  for (const name of ['release_authorized', 'approve_d1_migrations', 'approve_worker_deploy']) {
    const start = workflow.indexOf('      ' + name + ':');
    assert.notEqual(start, -1);
    const nextInput = workflow.slice(start + 8).match(/\\n      [a-z_]+:/);
    const end = nextInput ? start + 8 + nextInput.index : workflow.length;
    const block = workflow.slice(start, end);
    assert.match(block, /default: "NO"/);
    assert.match(block, /required: true/);
  }
  assert.match(workflow, /inputs\.release_authorized == 'YES'/);
  assert.match(workflow, /inputs\.approve_d1_migrations == 'YES'/);
  assert.match(workflow, /inputs\.approve_worker_deploy == 'YES'/);
});

test('production migrations require the exact current Gate 0 decision and its referenced evidence', () => {
  assert.match(workflow, /node scripts\\/verify-gate0-release-evidence\\.mjs/);
  assert.match(workflow, /GATE0_AUDIT_COMMIT: \\$\\{\\{ inputs\\.gate0_audit_commit \\}\\}/);
  assert.match(workflow, /BACKUP_RESTORE_EVIDENCE: \\$\\{\\{ inputs\\.backup_restore_evidence \\}\\}/);
  assert.match(workflow, /WORKER_ROLLBACK_EVIDENCE: \\$\\{\\{ inputs\\.worker_rollback_evidence \\}\\}/);
  assert.match(workflow, /git fetch --no-tags origin refs\\/heads\\/audit\\/gate0-v11/);
  assert.match(workflow, /test "\\$GATE0_AUDIT_COMMIT" = "\\$audit_head"/);
  assert.match(workflow, /CURRENT_AUDIT_COMMIT="\\$audit_head" node scripts\\/verify-gate0-release-evidence\\.mjs/);
  assert.doesNotMatch(workflow, /grep -qx 'GATE0_DECISION: GO'/);
}


test('main validation applies the full migration history only to isolated local D1 before tests', () => {
  const deployStart = workflow.indexOf('  deploy-production:');
  const validation = workflow.slice(0, deployStart);
  assert.match(validation, /run: npm run db:local/);
  assert.ok(validation.indexOf('npm run db:local') < validation.indexOf('npm run check && npm test'));
  assert.match(workflow, /run: npm run db:remote/);
  assert.match(workflow, /github\.event_name == 'workflow_dispatch'/);
});
