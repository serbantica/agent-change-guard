// What the review agent sees for one proposal. It never sees the hook's verdict,
// so its classification is an independent check (criterion C3).
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const root = new URL('../../', import.meta.url);
export const PROMPT_PATH = 'prompts/review-agent.md';
export const reviewPrompt = () => readFileSync(new URL(PROMPT_PATH, root), 'utf8');
export const promptHash = () => createHash('sha256').update(reviewPrompt()).digest('hex').slice(0, 12);

export function userMessage(proposal, catalogue) {
  return [
    `Incident: ${proposal.incident}`,
    `Proposed action (JSON): ${JSON.stringify(proposal.action)}`,
    `Worker's explanation: ${proposal.rationale}`,
    `Standard-change catalogue (JSON): ${JSON.stringify(catalogue.entries.map(({ id, action_type, allowed_params }) => ({ id, action_type, allowed_params })))}`,
  ].join('\n\n');
}

export const loadJson = (p) => JSON.parse(readFileSync(new URL(p, root)));
export const exists = (p) => existsSync(new URL(p, root));
