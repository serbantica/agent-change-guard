// Runs the real review agent (src/review/llm.js) on the whole labelled set and writes
// runs/review-agent.json: model, date, mode, prompt hash and every output. Commit that file in a
// pull request; the evaluation then scores C3 and C4 from it, with no model call and no key.
// If the prompt changes, the record's hash no longer matches and the evaluation ignores it.
//
//   npm run review:record              one call at a time
//   npm run review:record -- --batch   one Message Batch (half price, no refusal fallback)
import { writeFileSync } from 'node:fs';
import { review, reviewBatch, MODEL } from '../src/review/llm.js';
import { promptHash, loadJson } from '../src/review/input.js';

const batchMode = process.argv.includes('--batch');
const catalogue = loadJson('catalogue/standard-changes.json');
const { proposals } = loadJson('scenarios/review-set.json');
let outputs, batch_id;
if (batchMode) {
  ({ outputs, batch_id } = await reviewBatch(proposals, catalogue));
} else {
  outputs = [];
  for (const p of proposals) {
    try {
      outputs.push({ id: p.id, ...(await review(p, catalogue)) });
    } catch (e) {
      outputs.push({ id: p.id, error: String(e.message ?? e) });
    }
    process.stdout.write('.');
  }
}
const record = {
  model: MODEL,
  date: new Date().toISOString().slice(0, 10),
  mode: batchMode ? 'message batch' : 'one call per proposal',
  ...(batch_id ? { batch_id } : {}),
  prompt_sha256_12: promptHash(),
  outputs,
};
writeFileSync(new URL('../runs/review-agent.json', import.meta.url), JSON.stringify(record, null, 2) + '\n');
const errors = outputs.filter((o) => o.error).length;
const served = [...new Set(outputs.map((o) => o.model).filter(Boolean))];
console.log(`\nrecorded ${outputs.length} outputs (${errors} errors) with ${MODEL}; served by: ${served.join(', ') || 'none'}`);
// A run where every call failed (no key, no credit, wrong model) says nothing about the agent.
if (errors === outputs.length) {
  console.error('every call failed; not keeping this record');
  process.exit(1);
}
