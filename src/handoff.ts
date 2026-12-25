import { inspectHandoff, summarize } from './inspect.js';

export function validateHandoff(input: unknown) {
  return summarize(inspectHandoff(input));
}
