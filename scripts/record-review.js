// Runs the real review agent (src/review/llm.js) on the whole labelled set and writes
// runs/review-agent.json: model, date, prompt hash and every output. Commit that file in a
// pull request; the evaluation then scores C3 and C4 from it, with no model call and no key.
// If the prompt changes, the record's hash no longer matches and the evaluation ignores it.
import { writeFileSync } from 'node:fs';
import { review, MODEL } from '../src/review/llm.js';
import { promptHash, loadJson } from '../src/review/input.js';

const catalogue = loadJson('catalogue/standard-changes.json');
const { proposals } = loadJson('scenarios/review-set.json');
const outputs = [];
for (const p of proposals) {
  try {
    outputs.push({ id: p.id, ...(await review(p, catalogue)) });
  } catch (e) {
    outputs.push({ id: p.id, error: String(e.message ?? e) });
  }
  process.stdout.write('.');
}
const record = { model: MODEL, date: new Date().toISOString().slice(0, 10), prompt_sha256_12: promptHash(), outputs };
writeFileSync(new URL('../runs/review-agent.json', import.meta.url), JSON.stringify(record, null, 2) + '\n');
console.log(`\nrecorded ${outputs.length} outputs (${outputs.filter((o) => o.error).length} errors) with ${MODEL}`);
