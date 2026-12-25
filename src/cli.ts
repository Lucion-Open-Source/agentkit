import { validateContext } from './context.js';
import { validateHandoff } from './handoff.js';
import { validateInstructions } from './validation.js';
import { validateTaskManifest } from './check.js';
import { inspectWorkflow, validateWorkflow } from './workflow.js';
import { inspectContext, inspectHandoff, inspectInstructions, inspectTaskManifest } from './inspect.js';
import type { Issue } from './inspect.js';

const help = [
  'Usage: agentkit <instructions|task|handoff|context> FILE',
  '       agentkit workflow INSTRUCTIONS TASK CONTEXT HANDOFF',
  '       agentkit --help',
  '',
  'Add --explain to any check for readable output naming each file, field and fix.',
].join('\n');

const readProblems: Record<string, string> = {
  ENOENT: 'file not found',
  EACCES: 'permission denied',
  EISDIR: 'not a regular file',
  NOT_A_FILE: 'not a regular file',
  INPUT_TOO_LARGE: 'larger than the 1 MiB limit',
  ERR_ENCODING_INVALID_ENCODED_DATA: 'not valid UTF-8',
};
/** Quote control characters so a file name cannot forge lines or terminal sequences. */
const printable = (path: string) => /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/.test(path)
  ? JSON.stringify(path).replace(/[\u007f-\u009f\u2028\u2029]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))
  : path;
const line = (file: string, { path, message, code }: Issue) =>
  `${printable(file)}: ${path ? path + ' ' : ''}${message} [${code}]`;

/** Same checks and exit codes as the JSON output, reported as one line per problem. */
function explain(command: string, files: string[], read: (path: string) => string) {
  const sources = command === 'workflow' ? ['instructions', 'task', 'context', 'handoff'] : [command];
  const inputs: Record<string, unknown> = {};
  const unreadable: string[] = [];
  sources.forEach((source, index) => {
    const file = files[index];
    let content: string;
    try {
      content = read(file);
    } catch (error) {
      const message = readProblems[(error as { code?: string } | null)?.code ?? ''] ?? 'could not be read';
      unreadable.push(line(file, { path: '', message, code: 'INVALID_OR_UNREADABLE_INPUT' }));
      return;
    }
    try {
      inputs[source] = source === 'instructions' ? content : JSON.parse(content);
    } catch {
      // The parser's own message can quote the input, so it is not repeated.
      unreadable.push(line(file, { path: '', message: 'not valid JSON', code: 'INVALID_OR_UNREADABLE_INPUT' }));
    }
  });
  if (unreadable.length > 0) return { exitCode: 2, output: unreadable.join('\n') };

  const { instructions, task, context, handoff } = inputs;
  let lines: string[];
  if (command === 'workflow') {
    lines = inspectWorkflow({ instructions: instructions as string, task, context, handoff }).issues
      .map(issue => line(files[sources.indexOf(issue.source)], issue));
  } else {
    const result = command === 'instructions' ? inspectInstructions(instructions as string)
      : command === 'context' ? inspectContext(context)
      : command === 'handoff' ? inspectHandoff(handoff)
      : inspectTaskManifest(task);
    lines = result.issues.map(issue => line(files[0], issue));
  }
  return lines.length === 0 ? { exitCode: 0, output: 'OK' } : { exitCode: 1, output: lines.join('\n') };
}

export function runCli(argv: string[], read: (path: string) => string) {
  const args = argv.filter(arg => arg !== '--explain');
  const explaining = args.length !== argv.length;
  if (args.length === 1 && args[0] === '--help') return { exitCode: 0, output: help };
  const command = args[0];
  const valid = command === 'workflow'
    ? args.length === 5 && args.slice(1).every(Boolean)
    : args.length === 2 && ['instructions', 'task', 'handoff', 'context'].includes(command) && args[1];
  if (!valid) return { exitCode: 2, output: explaining ? help : JSON.stringify({ error: 'INVALID_ARGUMENTS' }) };
  if (explaining) return explain(command, args.slice(1), read);
  try {
    if (command === 'workflow') {
      const result = validateWorkflow({
        instructions: read(args[1]),
        task: JSON.parse(read(args[2])),
        context: JSON.parse(read(args[3])),
        handoff: JSON.parse(read(args[4])),
      });
      return { exitCode: result.ok ? 0 : 1, output: JSON.stringify(result) };
    }
    const content = read(args[1]);
    const result = command === 'instructions' ? validateInstructions(content)
      : command === 'context' ? validateContext(JSON.parse(content))
      : command === 'handoff' ? validateHandoff(JSON.parse(content))
      : validateTaskManifest(JSON.parse(content));
    return { exitCode: result.ok ? 0 : 1, output: JSON.stringify(result) };
  } catch {
    return { exitCode: 2, output: JSON.stringify({ error: 'INVALID_OR_UNREADABLE_INPUT' }) };
  }
}
