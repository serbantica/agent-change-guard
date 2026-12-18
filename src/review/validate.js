// Structural check of a change request against schema/change-request.json (C4, first half).
// Hand-written so the repo needs no dependency to run its tests and evaluation.
export function validateChangeRequest(cr, schema) {
  const errors = [];
  if (!cr || typeof cr !== 'object' || Array.isArray(cr)) return ['not an object'];
  for (const k of schema.required) if (!(k in cr)) errors.push(`missing ${k}`);
  for (const k of Object.keys(cr)) if (!(k in schema.properties)) errors.push(`unexpected ${k}`);
  for (const [k, rule] of Object.entries(schema.properties)) {
    if (!(k in cr)) continue;
    const v = cr[k];
    const types = [].concat(rule.type);
    const ok = types.some((t) => (t === 'null' ? v === null : t === 'array' ? Array.isArray(v) : typeof v === t));
    if (!ok) { errors.push(`${k} has the wrong type`); continue; }
    if (rule.enum && !rule.enum.includes(v)) errors.push(`${k}=${JSON.stringify(v)} is not allowed`);
  }
  // Completeness, beyond types: what, why, evidence and rollback must say something.
  for (const k of ['what', 'why', 'rollback', 'catalogue_check']) if (typeof cr[k] === 'string' && !cr[k].trim()) errors.push(`${k} is empty`);
  if (Array.isArray(cr.evidence) && cr.evidence.length < 2) errors.push('fewer than two evidence items');
  return errors;
}
