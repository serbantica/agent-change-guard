// The real review agent: one Claude call per proposal, with the change-request schema as
// structured output. Not run in CI or on the site build. Run it with scripts/record-review.js,
// which commits a dated record that the evaluation can score without calling the model.
//
// Needs: npm install (the SDK is an optional dependency), then `ant auth login`
// or ANTHROPIC_API_KEY in the environment.
import { reviewPrompt, userMessage, loadJson } from './input.js';

export const MODEL = process.env.REVIEW_MODEL ?? 'claude-opus-5-5';

let client;
async function getClient() {
  if (!client) {
    const { default: Anthropic } = await import('@anthropic-ai/sdk');
    client = new Anthropic();
  }
  return client;
}

export async function review(proposal, catalogue) {
  const c = await getClient();
  const schema = loadJson('schema/change-request.json');
  const { description, ...jsonSchema } = schema;
  const response = await c.beta.messages.create({
    model: MODEL,
    max_tokens: 4000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'medium', format: { type: 'json_schema', schema: jsonSchema } },
    system: reviewPrompt(),
    messages: [{ role: 'user', content: userMessage(proposal, catalogue) }],
  });
  if (response.stop_reason === 'refusal') return { error: `refusal: ${response.stop_details?.category ?? 'unknown'}`, model: response.model };
  const text = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  return { output: JSON.parse(text), model: response.model };
}
