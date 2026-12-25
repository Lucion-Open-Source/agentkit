/** AgentKit's experimental, local-first TypeScript API. */
export const projectName = "agentkit";
export { validateInstructions } from './validation.js';
export { validateTaskManifest } from './check.js';
export { validateHandoff } from './handoff.js';
export { validateContext } from './context.js';
export { validateWorkflow, inspectWorkflow } from './workflow.js';
export { inspectInstructions, inspectTaskManifest, inspectContext, inspectHandoff } from './inspect.js';
export type { WorkflowInput, WorkflowDiagnostic, WorkflowResult, WorkflowIssue, WorkflowInspectionResult } from './workflow.js';
export type { Issue, InspectionResult } from './inspect.js';
