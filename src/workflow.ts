import { inspectContext, inspectHandoff, inspectInstructions, inspectTaskManifest } from './inspect.js';
import type { Issue } from './inspect.js';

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
export interface WorkflowIssue extends Issue {
  source: WorkflowDiagnostic['source'];
}
export interface WorkflowInspectionResult {
  ok: boolean;
  issues: WorkflowIssue[];
}

/** Locate structural problems and cross-document task identity mismatches. Never executes content. */
export function inspectWorkflow(input: WorkflowInput): WorkflowInspectionResult {
  const checks = {
    instructions: inspectInstructions(input.instructions),
    task: inspectTaskManifest(input.task),
    context: inspectContext(input.context),
    handoff: inspectHandoff(input.handoff),
  };
  const issues: WorkflowIssue[] = [];
  for (const source of ['instructions', 'task', 'context', 'handoff'] as const) {
    for (const issue of checks[source].issues) issues.push({ source, ...issue });
  }
  if (checks.task.ok) {
    const id = (input.task as { id: string }).id;
    for (const source of ['context', 'handoff'] as const) {
      if (checks[source].ok && (input[source] as { taskId: string }).taskId !== id) {
        issues.push({ source, code: 'TASK_ID_MISMATCH', path: '/taskId', message: 'must exactly match the "id" in the task manifest' });
      }
    }
  }
  return { ok: issues.length === 0, issues };
}

/** Check structural validity and cross-document task identity. Never executes content. */
export function validateWorkflow(input: WorkflowInput): WorkflowResult {
  const { ok, issues } = inspectWorkflow(input);
  const diagnostics: WorkflowDiagnostic[] = [];
  for (const { source, code } of issues) {
    if (!diagnostics.some(seen => seen.source === source && seen.code === code)) diagnostics.push({ source, code });
  }
  return { ok, diagnostics };
}
