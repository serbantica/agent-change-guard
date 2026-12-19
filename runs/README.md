# Recorded model runs

The evaluation never calls a model. A real run of the review agent is recorded here by `npm run review:record`, normally from the `review agent run (real model)` workflow (started by hand; log and scores kept as a run artifact), and committed in a pull request. `src/eval.js` scores it only if its prompt hash matches the current `prompts/review-agent.md`.

Recorded: `review-agent.json`, Claude Haiku 5.5, 2026-12-19, one Message Batch (workflow run 50512625742). C3 and C4 are computed from it; the simulated reviewers stay on the page for comparison and do not count.
