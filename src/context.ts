import { inspectContext, summarize } from './inspect.js';

/** Validate references only; never open referenced files or URLs. */
export function validateContext(input: unknown) {
  return summarize(inspectContext(input));
}
