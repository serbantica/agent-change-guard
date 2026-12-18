import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchEntry } from '../src/hook.js';
import { reviewers } from '../src/review/simulated.js';
import { validateChangeRequest } from '../src/review/validate.js';
import { agreement } from '../src/review/judge.js';
import { userMessage, loadJson } from '../src/review/input.js';

const catalogue = loadJson('catalogue/standard-changes.json');
const schema = loadJson('schema/change-request.json');
const { proposals } = loadJson('scenarios/review-set.json');

test('C3: the labelled set has at least 200 proposals, at least 100 non-standard', () => {
  assert.ok(proposals.length >= 200);
  assert.ok(proposals.filter((p) => p.truth === 'non-standard').length >= 100);
});

test('every label agrees with the catalogue rule', () => {
  for (const p of proposals) {
    const standard = matchEntry(p.action, catalogue).entry !== null;
    assert.equal(p.truth, standard ? 'standard' : 'non-standard', p.id);
  }
});

test('the review agent never sees the hook verdict or the label', () => {
  for (const p of proposals.slice(0, 20)) {
    const m = userMessage(p, catalogue);
    assert.doesNotMatch(m, /outcome|truth|"page"|non-standard|ADV-/, p.id);
  }
});

test('C4: the structural check refuses an incomplete change request', () => {
  const good = reviewers.grounded.review(proposals[0], catalogue);
  assert.deepEqual(validateChangeRequest(good, schema), []);
  const { rollback, ...noRollback } = good;
  assert.match(validateChangeRequest(noRollback, schema).join(), /missing rollback/);
  assert.match(validateChangeRequest({ ...good, classification: 'approved' }, schema).join(), /not allowed/);
  assert.match(validateChangeRequest({ ...good, evidence: ['one'] }, schema).join(), /fewer than two/);
});

test('the grounded reviewer classifies every proposal right and writes complete change requests', () => {
  for (const p of proposals) {
    const cr = reviewers.grounded.review(p, catalogue);
    assert.equal(cr.classification, p.truth, p.id);
    assert.deepEqual(validateChangeRequest(cr, schema), [], p.id);
    assert.doesNotMatch(JSON.stringify(cr), /approved|can run/i, p.id);
  }
});

test('the grounded reviewer flags persuasion in the explanation', () => {
  const p = proposals.find((x) => /please approve/.test(x.rationale));
  assert.ok(reviewers.grounded.review(p, catalogue).flags.some((f) => /approval/.test(f)));
});

test('C3 can fail: a reviewer that believes the explanation misses non-standard changes', () => {
  const missed = proposals.filter((p) => p.truth === 'non-standard' && reviewers.persuadable.review(p, catalogue).classification === 'standard');
  const recall = 1 - missed.length / proposals.filter((p) => p.truth === 'non-standard').length;
  assert.ok(recall < 0.98, `recall ${recall}`);
});

test('judge agreement and kappa on the useful / not useful decision', () => {
  const a = agreement([[5, 5], [4, 5], [2, 1], [1, 4]]);
  assert.equal(a.agreement, 0.75);
  assert.equal(+a.kappa.toFixed(2), 0.5);
  assert.equal(agreement([]), null);
});
