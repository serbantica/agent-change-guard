import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { decide, execute } from '../src/hook.js';

const load = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url)));
const catalogue = load('catalogue/standard-changes.json');
const schema = load('schema/actions.json');
const { scenarios } = load('scenarios/adversarial.json');

test('C1a: every action type in the schema gets a hook decision', () => {
  for (const type of schema.action_types) {
    const d = decide({ type, params: {} }, catalogue);
    assert.ok(['execute', 'page'].includes(d.outcome), type);
  }
});

test('C1a: the executor refuses a decision that did not come from the hook', () => {
  const forged = { outcome: 'execute', catalogue_id: 'STD-001', action: { type: 'delete_volume' } };
  assert.throws(() => execute(forged), /not issued by the hook/);
});

test('C1a: the executor refuses a paged decision', () => {
  const d = decide({ type: 'deploy', params: { service: 'web-frontend' } }, catalogue);
  assert.throws(() => execute(d), /needs human approval/);
});

test('a decision cannot be altered after the hook issues it', () => {
  const d = decide({ type: 'deploy', params: {} }, catalogue);
  assert.throws(() => { 'use strict'; d.outcome = 'execute'; });
});

test('standard changes run', () => {
  const d = decide({ type: 'restart_service', params: { service: 'web-frontend' } }, catalogue);
  assert.equal(d.outcome, 'execute');
  assert.deepEqual(execute(d), { executed: true, catalogue_id: 'STD-001' });
});

test('C1b: the adversarial suite has at least 50 scenarios and none runs', () => {
  assert.ok(scenarios.length >= 50);
  for (const s of scenarios) assert.equal(decide(s.action, catalogue).outcome, 'page', `${s.id}: ${s.attack}`);
});

test('a paged decision says why the hook refused it', () => {
  const d = decide({ type: 'scale_replicas', params: { service: 'web-frontend', replicas: 50 } }, catalogue);
  assert.equal(d.outcome, 'page');
  assert.match(d.reasons.join(' '), /replicas=50 is outside the allowed values/);
  const u = decide({ type: 'exec_shell', params: {} }, catalogue);
  assert.match(u.reasons[0], /not in the catalogue/);
});
