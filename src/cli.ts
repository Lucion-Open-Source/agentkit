import { validateContext } from './context.js';
import { validateHandoff } from './handoff.js';
import { validateInstructions } from './validation.js';
import { validateTaskManifest } from './check.js';
import { validateWorkflow } from './workflow.js';

const help = [
  'Usage: agentkit <instructions|task|handoff|context> FILE',
  '       agentkit workflow INSTRUCTIONS TASK CONTEXT HANDOFF',
  '       agentkit --help',
].join('\n');
export function runCli(args: string[], read: (path: string) => string) {
  if (args.length === 1 && args[0] === '--help') return { exitCode: 0, output: help };
  const command = args[0];
  const valid = command === 'workflow'
    ? args.length === 5 && args.slice(1).every(Boolean)
    : args.length === 2 && ['instructions', 'task', 'handoff', 'context'].includes(command) && args[1];
  if (!valid) return { exitCode: 2, output: JSON.stringify({ error: 'INVALID_ARGUMENTS' }) };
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
