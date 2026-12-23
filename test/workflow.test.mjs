import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWorkflow, validateInstructions, validateTaskManifest, validateContext, validateHandoff } from '../dist/index.js';
import { runCli } from '../dist/cli.js';

const task = { id: 'T1', title: 'Review', objective: 'Check changes', acceptanceCriteria: ['Tests pass'] };
const context = { taskId: 'T1', summary: 'Review context', references: [{ kind: 'file', value: 'does-not-exist' }] };
const handoff = { taskId: 'T1', from: 'Builder', to: 'Reviewer', summary: 'Build complete', nextAction: 'Review', completed: ['Build'], blockers: [] };
const bundle = { instructions: '# Instructions', task, context, handoff };

test('public entry point exports all validators', () => {
  for (const validator of [validateInstructions, validateTaskManifest, validateContext, validateHandoff, validateWorkflow]) assert.equal(typeof validator, 'function');
});
test('consistent workflow succeeds with inert references', () => {
  assert.deepEqual(validateWorkflow(bundle), { ok: true, diagnostics: [] });
});
test('reports both mismatched task IDs in deterministic order', () => {
  const result = validateWorkflow({ ...bundle, context: { ...context, taskId: 'T2' }, handoff: { ...handoff, taskId: 'T3' } });
  assert.deepEqual(result, { ok: false, diagnostics: [{ source: 'context', code: 'TASK_ID_MISMATCH' }, { source: 'handoff', code: 'TASK_ID_MISMATCH' }] });
});
test('collects structural failures without comparing invalid task IDs', () => {
  const result = validateWorkflow({ ...bundle, instructions: '', task: null, context: null, handoff: null });
  assert.deepEqual(result, { ok: false, diagnostics: [
    { source: 'instructions', code: 'EMPTY_INSTRUCTIONS' },
    { source: 'task', code: 'INVALID_MANIFEST' },
    { source: 'context', code: 'INVALID_CONTEXT' },
    { source: 'handoff', code: 'INVALID_HANDOFF' },
  ] });
});
test('invalid context does not suppress a valid handoff mismatch', () => {
  const result = validateWorkflow({ ...bundle, context: {}, handoff: { ...handoff, taskId: 'T2' } });
  assert.equal(result.ok, false);
  assert.ok(result.diagnostics.some(d => d.source === 'handoff' && d.code === 'TASK_ID_MISMATCH'));
  assert.ok(!result.diagnostics.some(d => d.source === 'context' && d.code === 'TASK_ID_MISMATCH'));
});
const paths = ['instructions', 'task', 'context', 'handoff'];
const read = path => path === 'instructions' ? bundle.instructions : JSON.stringify(bundle[path]);
test('workflow CLI reads exactly the four explicitly provided inputs', () => {
  const seen = [];
  const result = runCli(['workflow', ...paths], path => { seen.push(path); return read(path); });
  assert.deepEqual(seen, paths);
  assert.equal(result.exitCode, 0);
  assert.deepEqual(JSON.parse(result.output), { ok: true, diagnostics: [] });
});
test('workflow CLI rejects wrong arity before IO', () => {
  let reads = 0;
  assert.equal(runCli(['workflow', 'a'], () => { reads++; return ''; }).exitCode, 2);
  assert.equal(reads, 0);
});
test('workflow CLI reports parse errors without leaking content', () => {
  const result = runCli(['workflow', ...paths], path => path === 'task' ? '{ secret' : read(path));
  assert.equal(result.exitCode, 2);
  assert.deepEqual(JSON.parse(result.output), { error: 'INVALID_OR_UNREADABLE_INPUT' });
});
test('workflow CLI returns validation exit status', () => {
  const result = runCli(['workflow', ...paths], path => path === 'handoff' ? JSON.stringify({ ...handoff, taskId: 'wrong' }) : read(path));
  assert.equal(result.exitCode, 1);
  assert.deepEqual(JSON.parse(result.output).diagnostics, [{ source: 'handoff', code: 'TASK_ID_MISMATCH' }]);
});

test('programmatic validators reject sparse arrays like invalid entries', () => {
  assert.equal(validateTaskManifest({ ...task, acceptanceCriteria: Array(1) }).ok, false);
  assert.equal(validateContext({ ...context, references: Array(1) }).ok, false);
  assert.equal(validateHandoff({ ...handoff, completed: Array(1) }).ok, false);
});
