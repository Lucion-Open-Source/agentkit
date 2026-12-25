export function validateTaskManifest(input: unknown) {
  const diagnostics: string[] = [];
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return {ok:false, diagnostics:['INVALID_MANIFEST']};
  const record = input as Record<string, unknown>;
  for (const field of ['id','title','objective']) {
    if (!Object.hasOwn(record,field) || typeof record[field] !== 'string' || !(record[field] as string).trim()) diagnostics.push('INVALID_'+field.toUpperCase());
  }
  if (!Object.hasOwn(record,'acceptanceCriteria') || !Array.isArray(record.acceptanceCriteria) || record.acceptanceCriteria.length === 0 || !Array.from(record.acceptanceCriteria).every(x => typeof x === 'string' && x.trim().length > 0)) diagnostics.push('INVALID_ACCEPTANCE_CRITERIA');
  return {ok:diagnostics.length === 0, diagnostics};
}
