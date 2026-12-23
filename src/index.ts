/** AgentKit's experimental, local-first TypeScript API. */
export const projectName = "agentkit";
export { validateInstructions } from './validation.js';
export { validateTaskManifest } from './check.js';
export { validateHandoff } from './handoff.js';
export { validateContext } from './context.js';
export { validateWorkflow } from './workflow.js';
export type { WorkflowInput, WorkflowDiagnostic, WorkflowResult } from './workflow.js';
