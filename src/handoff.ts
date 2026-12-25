export function validateHandoff(input: unknown) {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return {ok:false,diagnostics:['INVALID_HANDOFF']};
  const record = input as Record<string,unknown>;
  const diagnostics: string[] = [];
  for (const field of ['taskId','from','to','summary','nextAction']) {
    if (!Object.hasOwn(record,field) || typeof record[field] !== 'string' || !(record[field] as string).trim()) diagnostics.push('INVALID_'+field.toUpperCase());
  }
  for (const field of ['completed','blockers']) {
    if (!Object.hasOwn(record,field) || !Array.isArray(record[field]) || !Array.from(record[field]).every(x=>typeof x==='string' && x.trim().length>0)) diagnostics.push('INVALID_'+field.toUpperCase());
  }
  return {ok:diagnostics.length===0,diagnostics};
}
