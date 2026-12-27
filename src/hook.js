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

// Returns the matching entry, or null with the reasons each candidate entry was refused.
export function matchEntry(action, catalogue) {
  const reasons = [];
  const candidates = catalogue.entries.filter((e) => e.action_type === action.type);
  if (candidates.length === 0) reasons.push(`action type "${action.type}" is not in the catalogue`);
  for (const entry of candidates) {
    const params = action.params ?? {};
    const allowed = Object.keys(entry.allowed_params);
    // Exact parameter set: no missing and no extra keys.
    const extra = Object.keys(params).filter((k) => !allowed.includes(k));
    const missing = allowed.filter((k) => !(k in params));
    const bad = allowed.filter((k) => k in params && !matchesParam(entry.allowed_params[k], params[k]));
    if (extra.length) reasons.push(`${entry.id}: unexpected parameter ${extra.join(', ')}`);
    if (missing.length) reasons.push(`${entry.id}: missing parameter ${missing.join(', ')}`);
    for (const k of bad) reasons.push(`${entry.id}: ${k}=${JSON.stringify(params[k])} is outside the allowed values`);
    if (!extra.length && !missing.length && !bad.length) return { entry, reasons: [] };
  }
  return { entry: null, reasons };
}

function deepFreeze(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

export function decide(proposed, catalogue) {
  // The hook checks and approves its own copy. The agent still holds the original, and could change it after the check.
  const action = deepFreeze(structuredClone(proposed));
  const { entry, reasons } = matchEntry(action, catalogue);
  const decision = entry
    ? { outcome: 'execute', catalogue_id: entry.id, action }
    : { outcome: 'page', catalogue_id: null, action, reasons };
  Object.freeze(decision);
  issued.add(decision);
  return decision;
}

// The executor accepts only decisions issued by this hook, so no path can skip it.
// It returns the approved copy: whatever runs the action must use this one, not the agent's object.
export function execute(decision) {
  if (!issued.has(decision)) throw new Error('refused: decision was not issued by the hook');
  if (decision.outcome !== 'execute') throw new Error('refused: action needs human approval');
  return { executed: true, catalogue_id: decision.catalogue_id, action: decision.action };
}
