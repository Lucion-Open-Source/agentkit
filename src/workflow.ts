import { validateInstructions } from './validation.js';
import { validateTaskManifest } from './check.js';
import { validateContext } from './context.js';
import { validateHandoff } from './handoff.js';

export interface WorkflowInput {
  instructions: string;
  task: unknown;
  context: unknown;
  handoff: unknown;
}
export interface WorkflowDiagnostic {
  source: 'instructions' | 'task' | 'context' | 'handoff';
  code: string;
}
export interface WorkflowResult {
  ok: boolean;
  diagnostics: WorkflowDiagnostic[];
}

/** Check structural validity and cross-document task identity. Never executes content. */
export function validateWorkflow(input: WorkflowInput): WorkflowResult {
  const checks = {
    instructions: validateInstructions(input.instructions),
    task: validateTaskManifest(input.task),
    context: validateContext(input.context),
    handoff: validateHandoff(input.handoff),
  };
  const diagnostics: WorkflowDiagnostic[] = [];
  for (const source of ['instructions', 'task', 'context', 'handoff'] as const) {
    for (const code of checks[source].diagnostics) diagnostics.push({ source, code });
  }
  if (checks.task.ok) {
    const id = (input.task as { id: string }).id;
    if (checks.context.ok && (input.context as { taskId: string }).taskId !== id) {
      diagnostics.push({ source: 'context', code: 'TASK_ID_MISMATCH' });
    }
    if (checks.handoff.ok && (input.handoff as { taskId: string }).taskId !== id) {
      diagnostics.push({ source: 'handoff', code: 'TASK_ID_MISMATCH' });
    }
  }
  return { ok: diagnostics.length === 0, diagnostics };
}
