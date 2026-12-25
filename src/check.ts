import { inspectTaskManifest, summarize } from './inspect.js';

export function validateTaskManifest(input: unknown) {
  return summarize(inspectTaskManifest(input));
}
