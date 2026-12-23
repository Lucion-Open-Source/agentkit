/** Validate references only; never open referenced files or URLs. */
export function validateContext(input: unknown) {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return {ok:false,diagnostics:['INVALID_CONTEXT']};
  const r=input as Record<string,unknown>;
  const diagnostics:string[]=[];
  for(const field of ['taskId','summary']) if(!Object.hasOwn(r,field)||typeof r[field]!=='string'||!(r[field] as string).trim()) diagnostics.push('INVALID_'+field.toUpperCase());
  if(!Object.hasOwn(r,'references')||!Array.isArray(r.references)||!Array.from(r.references).every(x=>{
    if(typeof x!=='object'||x===null||Array.isArray(x)) return false;
    const ref=x as Record<string,unknown>;
    return ['kind','value'].every(k=>Object.hasOwn(ref,k)&&typeof ref[k]==='string'&&(ref[k] as string).trim().length>0)&&['file','url','note'].includes(ref.kind as string);
  })) diagnostics.push('INVALID_REFERENCES');
  return {ok:diagnostics.length===0,diagnostics};
}
