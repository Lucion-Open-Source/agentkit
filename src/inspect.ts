export interface Issue {
  /** Same code the matching validator reports. */
  code: string;
  /** JSON Pointer to the offending field; empty for the document itself. */
  path: string;
  /** How to fix it. Never contains input content. */
  message: string;
}
export interface InspectionResult {
  ok: boolean;
  issues: Issue[];
}

type Fields = Record<string, unknown>;
const referenceKinds = ['file', 'url', 'note'];

const isObject = (value: unknown): value is Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const finish = (issues: Issue[]): InspectionResult => ({ ok: issues.length === 0, issues });

/** Describe why a value is not nonempty text, or return undefined when it is. */
function textProblem(value: unknown): string | undefined {
  if (typeof value !== 'string') return 'must be a string';
  return value.trim() ? undefined : 'must not be empty';
}
function fieldProblem(record: Fields, field: string): string | undefined {
  return Object.hasOwn(record, field) ? textProblem(record[field]) : 'is required';
}
function inspectTextFields(record: Fields, fields: string[]): Issue[] {
  return fields.flatMap(field => {
    const message = fieldProblem(record, field);
    return message ? [{ code: 'INVALID_' + field.toUpperCase(), path: '/' + field, message }] : [];
  });
}
/** Check that a field is an array, then check each entry, including holes in sparse arrays. */
function inspectArray(record: Fields, field: string, code: string, inspectEntry: (entry: unknown, path: string) => Issue[]): Issue[] {
  const path = '/' + field;
  if (!Object.hasOwn(record, field)) return [{ code, path, message: 'is required' }];
  const value = record[field];
  if (!Array.isArray(value)) return [{ code, path, message: 'must be an array' }];
  return Array.from(value).flatMap((entry, index) => inspectEntry(entry, `${path}/${index}`));
}
function inspectTextArray(record: Fields, field: string, code: string): Issue[] {
  return inspectArray(record, field, code, (entry, path) => {
    const message = textProblem(entry);
    return message ? [{ code, path, message }] : [];
  });
}

/** Structural checks only; never executes or trusts agent instructions. */
export function inspectInstructions(content: string): InspectionResult {
  const issues: Issue[] = [];
  if (!content.trim()) issues.push({ code: 'EMPTY_INSTRUCTIONS', path: '', message: 'must not be empty' });
  if (content.includes('\u0000')) issues.push({ code: 'INVALID_CONTROL_CHARACTER', path: '', message: 'must not contain NUL characters' });
  return finish(issues);
}

export function inspectTaskManifest(input: unknown): InspectionResult {
  if (!isObject(input)) return finish([{ code: 'INVALID_MANIFEST', path: '', message: 'must be a JSON object' }]);
  const code = 'INVALID_ACCEPTANCE_CRITERIA';
  const issues = [
    ...inspectTextFields(input, ['id', 'title', 'objective']),
    ...inspectTextArray(input, 'acceptanceCriteria', code),
  ];
  if (Object.hasOwn(input, 'acceptanceCriteria') && Array.isArray(input.acceptanceCriteria) && input.acceptanceCriteria.length === 0) {
    issues.push({ code, path: '/acceptanceCriteria', message: 'must contain at least one entry' });
  }
  return finish(issues);
}

/** Inspect references only; never open referenced files or URLs. */
export function inspectContext(input: unknown): InspectionResult {
  if (!isObject(input)) return finish([{ code: 'INVALID_CONTEXT', path: '', message: 'must be a JSON object' }]);
  const code = 'INVALID_REFERENCES';
  return finish([
    ...inspectTextFields(input, ['taskId', 'summary']),
    ...inspectArray(input, 'references', code, (entry, path) => {
      if (!isObject(entry)) return [{ code, path, message: 'must be an object with "kind" and "value"' }];
      const issues: Issue[] = [];
      const kindProblem = fieldProblem(entry, 'kind')
        ?? (referenceKinds.includes(entry.kind as string) ? undefined : 'must be "file", "url" or "note"');
      if (kindProblem) issues.push({ code, path: path + '/kind', message: kindProblem });
      const valueProblem = fieldProblem(entry, 'value');
      if (valueProblem) issues.push({ code, path: path + '/value', message: valueProblem });
      return issues;
    }),
  ]);
}

export function inspectHandoff(input: unknown): InspectionResult {
  if (!isObject(input)) return finish([{ code: 'INVALID_HANDOFF', path: '', message: 'must be a JSON object' }]);
  return finish([
    ...inspectTextFields(input, ['taskId', 'from', 'to', 'summary', 'nextAction']),
    ...inspectTextArray(input, 'completed', 'INVALID_COMPLETED'),
    ...inspectTextArray(input, 'blockers', 'INVALID_BLOCKERS'),
  ]);
}

/** Reduce an inspection to the validators' contract: each code once, in order. */
export function summarize({ ok, issues }: InspectionResult): { ok: boolean; diagnostics: string[] } {
  return { ok, diagnostics: [...new Set(issues.map(issue => issue.code))] };
}
