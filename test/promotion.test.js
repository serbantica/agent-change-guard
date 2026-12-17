import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canPromote, failureRateBound } from '../src/promotion.js';

const rule = { min_clean_runs: 30, max_rollbacks: 0 };

test('C5: promotion without enough clean runs is refused', () => {
  assert.equal(canPromote({ clean_runs: 29, rollbacks: 0, approved_by: 'cm' }, rule).ok, false);
});

test('C5: promotion with a rollback in the record is refused', () => {
  assert.equal(canPromote({ clean_runs: 100, rollbacks: 1, approved_by: 'cm' }, rule).ok, false);
});

test('C5: promotion without an approval is refused', () => {
  assert.equal(canPromote({ clean_runs: 100, rollbacks: 0 }, rule).ok, false);
});

test('C5: a full record is promoted and carries its failure-rate bound', () => {
  const r = canPromote({ clean_runs: 30, rollbacks: 0, approved_by: 'cm' }, rule);
  assert.equal(r.ok, true);
  assert.equal(r.bound, 0.1);
});

test('rule of three', () => {
  assert.equal(failureRateBound(60), 0.05);
});
