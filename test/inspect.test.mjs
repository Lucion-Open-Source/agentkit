import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inspectInstructions, inspectTaskManifest, inspectContext, inspectHandoff, inspectWorkflow, validateContext, validateWorkflow } from '../dist/index.js';
import { runCli } from '../dist/cli.js';

const task = { id: 'T1', title: 'Review', objective: 'Check changes', acceptanceCriteria: ['Tests pass'] };
const context = { taskId: 'T1', summary: 'Review context', references: [] };
const handoff = { taskId: 'T1', from: 'Builder', to: 'Reviewer', summary: 'Done', nextAction: 'Review', completed: [], blockers: [] };
const locate = result => result.issues.map(({ path, message }) => `${path} ${message}`);

test('valid documents have no issues', () => {
  assert.deepEqual(inspectWorkflow({ instructions: '# Rules', task, context, handoff }), { ok: true, issues: [] });
});
test('distinguishes missing, mistyped and empty fields', () => {
  assert.deepEqual(locate(inspectTaskManifest({ title: 3, objective: ' ', acceptanceCriteria: [] })), [
    '/id is required', '/title must be a string', '/objective must not be empty', '/acceptanceCriteria must contain at least one entry',
  ]);
});
test('locates every bad array entry, including holes', () => {
  assert.deepEqual(locate(inspectHandoff({ ...handoff, completed: ['ok', 3, , ''], blockers: 'none' })), [
    '/completed/1 must be a string', '/completed/2 must be a string', '/completed/3 must not be empty', '/blockers must be an array',
  ]);
});
test('locates bad references while the validator reports the code once', () => {
  const input = { ...context, references: [{ kind: 'file', value: 'a' }, { kind: 'doc', value: 'b' }, { kind: 'note' }, 'x'] };
  assert.deepEqual(locate(inspectContext(input)), [
    '/references/1/kind must be "file", "url" or "note"', '/references/2/value is required', '/references/3 must be an object with "kind" and "value"',
  ]);
  assert.deepEqual(validateContext(input), { ok: false, diagnostics: ['INVALID_REFERENCES'] });
  assert.deepEqual(validateWorkflow({ instructions: '# Rules', task, context: input, handoff }).diagnostics, [{ source: 'context', code: 'INVALID_REFERENCES' }]);
});
test('document-level issues have an empty path', () => {
  for (const result of [inspectInstructions(''), inspectTaskManifest(null), inspectContext([]), inspectHandoff('x')]) {
    assert.equal(result.ok, false);
    assert.equal(result.issues[0].path, '');
  }
});

const files = { 'AGENTS.md': '# Rules', 'task.json': JSON.stringify(task), 'context.json': JSON.stringify(context), 'handoff.json': JSON.stringify(handoff) };
const explain = overrides => runCli(['workflow', '--explain', ...Object.keys(files)], path => {
  const content = { ...files, ...overrides }[path];
  if (content instanceof Error) throw content;
  return content;
});
test('--explain prints OK for valid input in any argument position', () => {
  assert.deepEqual(explain({}), { exitCode: 0, output: 'OK' });
  for (const args of [['--explain', 'task', 'f'], ['task', 'f', '--explain']]) assert.deepEqual(runCli(args, () => files['task.json']), { exitCode: 0, output: 'OK' });
});
test('--explain names the file and field for each command', () => {
  assert.deepEqual(explain({ 'handoff.json': JSON.stringify({ ...handoff, taskId: 'T2' }) }), {
    exitCode: 1, output: 'handoff.json: /taskId must exactly match the "id" in the task manifest [TASK_ID_MISMATCH]',
  });
  for (const [command, expected] of [
    ['instructions', 'f: must not be empty [EMPTY_INSTRUCTIONS]'],
    ['task', 'f: must be a JSON object [INVALID_MANIFEST]'],
    ['context', 'f: must be a JSON object [INVALID_CONTEXT]'],
    ['handoff', 'f: must be a JSON object [INVALID_HANDOFF]'],
  ]) assert.deepEqual(runCli([command, 'f', '--explain'], () => command === 'instructions' ? '' : 'null'), { exitCode: 1, output: expected });
});
test('--explain lists every unreadable input without leaking content', () => {
  assert.deepEqual(explain({ 'task.json': '{ secret', 'handoff.json': Object.assign(Error('secret'), { code: 'ENOENT' }) }), {
    exitCode: 2,
    output: 'task.json: not valid JSON [INVALID_OR_UNREADABLE_INPUT]\nhandoff.json: file not found [INVALID_OR_UNREADABLE_INPUT]',
  });
});
test('--explain shows usage for invalid arguments', () => {
  const result = runCli(['workflow', '--explain'], () => { throw Error(); });
  assert.equal(result.exitCode, 2);
  assert.match(result.output, /^Usage:/);
});
test('--explain keeps control characters in file names off the terminal', () => {
  const { output } = runCli(['task', 'a\nOK\u001b[2J\u009b', '--explain'], () => 'null');
  assert.equal(output, '"a\\nOK\\u001b[2J\\u009b": must be a JSON object [INVALID_MANIFEST]');
});
test('process --explain reports why a real file cannot be read', () => {
  const dir = mkdtempSync(join(tmpdir(), 'kit-explain-'));
  try {
    const file = join(dir, 'input.txt');
    const run = () => spawnSync(process.execPath, ['bin/cli.mjs', 'instructions', file, '--explain'], { encoding: 'utf8', timeout: 5000 });
    const expectFailure = reason => {
      const result = run();
      assert.equal(result.status, 2);
      assert.ok(result.stdout.includes(`: ${reason} [`), result.stdout);
    };
    expectFailure('file not found');
    writeFileSync(file, Buffer.alloc(1048577));
    expectFailure('larger than the 1 MiB limit');
    writeFileSync(file, Buffer.from([255]));
    expectFailure('not valid UTF-8');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
