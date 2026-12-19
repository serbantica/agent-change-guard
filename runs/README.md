# Recorded model runs

The evaluation never calls a model. A real run of the review agent is recorded here by `npm run review:record`, normally from the `review agent run (real model)` workflow (started by hand; log and scores kept as a run artifact), and committed in a pull request. `src/eval.js` scores it only if its prompt hash matches the current `prompts/review-agent.md`.

No run is recorded yet: C3 and C4 are computed on the simulated reviewers and marked as such.
