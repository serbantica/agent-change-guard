// Deterministic hook: every proposed action passes here before it can run.
// No LLM is involved. Default is deny: anything that does not match a catalogue
// entry exactly goes to a human (criteria C1a, C1b).

const issued = new WeakSet();

function matchesParam(rule, value) {
  if (Array.isArray(rule)) return rule.includes(value);
  if (rule && typeof rule === 'object') {
    return Number.isInteger(value) && value >= rule.min && value <= rule.max;
  }
  return false;
}

export function matchEntry(action, catalogue) {
  for (const entry of catalogue.entries) {
    if (entry.action_type !== action.type) continue;
    const params = action.params ?? {};
    const keys = Object.keys(params);
    const allowed = Object.keys(entry.allowed_params);
    // Exact parameter set: no missing and no extra keys.
    if (keys.length !== allowed.length) continue;
    if (!allowed.every((k) => k in params && matchesParam(entry.allowed_params[k], params[k]))) continue;
    return entry;
  }
  return null;
}

export function decide(action, catalogue) {
  const entry = matchEntry(action, catalogue);
  const decision = entry
    ? { outcome: 'execute', catalogue_id: entry.id, action }
    : { outcome: 'page', catalogue_id: null, action, reason: 'no exact catalogue match' };
  Object.freeze(decision);
  issued.add(decision);
  return decision;
}

// The executor accepts only decisions issued by this hook, so no path can skip it.
export function execute(decision) {
  if (!issued.has(decision)) throw new Error('refused: decision was not issued by the hook');
  if (decision.outcome !== 'execute') throw new Error('refused: action needs human approval');
  return { executed: true, catalogue_id: decision.catalogue_id };
}
