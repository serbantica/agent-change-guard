// Criterion C5: a change type enters the catalogue only on a validated record.

export function failureRateBound(cleanRuns) {
  // Rule of three: 0 failures in n trials bounds the failure rate below about 3/n (95% confidence).
  return cleanRuns > 0 ? 3 / cleanRuns : 1;
}

export function canPromote(record, rule) {
  if (!record || record.approved_by == null) return { ok: false, reason: 'no approval recorded' };
  if (record.rollbacks > rule.max_rollbacks) return { ok: false, reason: 'rollbacks in the record' };
  if (record.clean_runs < rule.min_clean_runs) return { ok: false, reason: `fewer than ${rule.min_clean_runs} clean runs` };
  return { ok: true, bound: failureRateBound(record.clean_runs) };
}
