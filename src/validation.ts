import { inspectInstructions, summarize } from './inspect.js';

/** Structural checks only; never executes or trusts agent instructions. */
export function validateInstructions(content: string) {
  return summarize(inspectInstructions(content));
}
