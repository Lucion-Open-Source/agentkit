/** Structural checks only; never executes or trusts agent instructions. */
export function validateInstructions(content: string) {
  const diagnostics: string[] = [];
  if (!content.trim()) diagnostics.push("EMPTY_INSTRUCTIONS");
  if (content.includes("\u0000")) diagnostics.push("INVALID_CONTROL_CHARACTER");
  return { ok: diagnostics.length === 0, diagnostics };
}
