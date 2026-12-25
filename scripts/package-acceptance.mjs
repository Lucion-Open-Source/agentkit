import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';

const dir = mkdtempSync(join(tmpdir(), 'package-acceptance-'));
const npm = (args, cwd) => {
  const options = { cwd, encoding: 'utf8', timeout: 60000 };
  // npm scripts expose the CLI path, so Windows never needs shell execution
  // of npm.cmd. The direct fallback supports the existing POSIX command.
  if (process.env.npm_execpath) {
    return execFileSync(process.execPath, [process.env.npm_execpath, ...args], options);
  }
  if (process.platform === 'win32') throw new Error('Run npm run test:package on Windows');
  return execFileSync('npm', args, options);
};

try {
  const [pack] = JSON.parse(npm(['pack', '--ignore-scripts', '--json', '--pack-destination', dir], process.cwd()));
  const paths = pack.files.map(f => f.path);
  for (const file of ['package.json','README.md','LICENSE','NOTICE','CHANGELOG.md','bin/cli.mjs','dist/cli.js','dist/index.js','dist/index.d.ts','dist/inspect.js','dist/inspect.d.ts','dist/workflow.js','dist/workflow.d.ts','examples/AGENTS.md','examples/task.json','examples/context.json','examples/handoff.json']) {
    assert(paths.includes(file), file);
  }
  for (const path of paths) {
    assert(/^(package\.json|README\.md|LICENSE|NOTICE|CHANGELOG\.md|(?:bin|dist|examples)\/[^/]+)$/.test(path), 'Unexpected package file: ' + path);
  }
  writeFileSync(join(dir, 'package.json'), JSON.stringify({
    name: 'isolated-test', version: '0.0.0', private: true,
    scripts: { 'test:agentkit': 'agentkit' }
  }));
  npm(['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', join(dir, pack.filename)], dir);
  const windows = process.platform === 'win32';
  const executable = join(dir, 'node_modules', '.bin', windows ? 'agentkit.cmd' : 'agentkit');
  assert(existsSync(executable), 'Missing installed command shim');
  const installed = join(dir, 'node_modules', '@lucion-open-source', 'agentkit', 'examples');
  // npm run tests the installed command through its platform-specific shim.
  // All arguments are fixed commands and generated example paths.
  const run = args => JSON.parse(npm(['run', '--silent', 'test:agentkit', '--', ...args], dir));
  for (const [command, filename] of [['instructions','AGENTS.md'],['task','task.json'],['handoff','handoff.json'],['context','context.json']]) {
    assert.deepEqual(run([command, resolve(installed, filename)]), { ok: true, diagnostics: [] });
  }
  assert.deepEqual(run(['workflow', ...['AGENTS.md','task.json','context.json','handoff.json'].map(file => resolve(installed,file))]), { ok: true, diagnostics: [] });
  const api = execFileSync(process.execPath, ['--input-type=module', '-e', "import { validateWorkflow } from '@lucion-open-source/agentkit'; if (typeof validateWorkflow !== 'function') process.exit(1);"], { cwd: dir, encoding: 'utf8', timeout: 5000 });
  assert.equal(api, '');
  console.log('Package acceptance passed:', pack.filename, paths.length, 'files');
} finally {
  rmSync(dir, { recursive: true, force: true });
}
