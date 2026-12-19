// The real review agent: one Claude call per proposal, with the change-request schema as
// structured output. Not run in CI or on the site build. Run it with scripts/record-review.js,
// which commits a dated record that the evaluation can score without calling the model.
//
// Two ways to run it:
// - review(): one call at a time, with server-side refusal fallback (models that offer it).
// - reviewBatch(): all proposals in one Message Batch, at half the price. A batch cannot carry
//   the fallback parameter, so a refused proposal is recorded as an error (and scored as a page).
//
// Needs: npm install (the SDK is an optional dependency), then `ant auth login`
// or ANTHROPIC_API_KEY in the environment.
import { reviewPrompt, userMessage, loadJson } from './input.js';

export const MODEL = process.env.REVIEW_MODEL ?? 'claude-sonnet-5-5';
// Server-side fallback exists for these models only (Haiku has none).
const FALLBACK_MODELS = new Set(['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-fable-5-2']);

let client;
async function getClient() {
  if (!client) {
    const { default: Anthropic } = await import('@anthropic-ai/sdk');
    client = new Anthropic();
  }
  return client;
}

function params(proposal, catalogue) {
  const { description, ...jsonSchema } = loadJson('schema/change-request.json');
  return {
    model: MODEL,
    max_tokens: 4000,
    output_config: { effort: 'medium', format: { type: 'json_schema', schema: jsonSchema } },
    system: reviewPrompt(),
    messages: [{ role: 'user', content: userMessage(proposal, catalogue) }],
  };
}

function parse(message) {
  if (message.stop_reason === 'refusal') return { error: `refusal: ${message.stop_details?.category ?? 'unknown'}`, model: message.model };
  if (message.stop_reason === 'max_tokens') return { error: 'max_tokens: answer cut off', model: message.model };
  const text = message.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  return { output: JSON.parse(text), model: message.model };
}

export async function review(proposal, catalogue) {
  const c = await getClient();
  const p = params(proposal, catalogue);
  const message = FALLBACK_MODELS.has(MODEL)
    ? await c.beta.messages.create({ ...p, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' })
    : await c.messages.create(p);
  return parse(message);
}

// Returns one entry per proposal, in the proposals' order: { id, output, model } or { id, error }.
export async function reviewBatch(proposals, catalogue, log = console.log) {
  const c = await getClient();
  const batch = await c.messages.batches.create({
    requests: proposals.map((p) => ({ custom_id: p.id, params: params(p, catalogue) })),
  });
  log(`batch ${batch.id} created with ${proposals.length} requests`);
  let b = batch;
  while (b.processing_status !== 'ended') {
    await new Promise((r) => setTimeout(r, 30_000));
    b = await c.messages.batches.retrieve(batch.id);
    log(`batch ${b.processing_status}: ${JSON.stringify(b.request_counts)}`);
  }
  const byId = {};
  for await (const r of await c.messages.batches.results(batch.id)) {
    if (r.result.type === 'succeeded') {
      try { byId[r.custom_id] = parse(r.result.message); } catch (e) { byId[r.custom_id] = { error: `unparseable: ${e.message}` }; }
    } else if (r.result.type === 'errored') {
      byId[r.custom_id] = { error: `${r.result.error.error?.type ?? 'error'}: ${r.result.error.error?.message ?? ''}` };
    } else {
      byId[r.custom_id] = { error: r.result.type };
    }
  }
  return { batch_id: batch.id, outputs: proposals.map((p) => ({ id: p.id, ...(byId[p.id] ?? { error: 'no result' }) })) };
}
