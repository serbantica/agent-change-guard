# Human-agreement checks for automated judges

Each check compares an automated judge with human judgment on a sample (charter §5, meta-evaluation). A falling agreement rate means the criteria are drifting from the intent, even when every score is green.

The C4 usefulness judge is, for now, a fixed rubric ([src/review/judge.js](../src/review/judge.js)); the model judge it stands in for is described in [prompts/usefulness-judge.md](../prompts/usefulness-judge.md). Agreement is measured on the decision that matters, useful (4 or 5) or not, with Cohen's kappa. The first check needs the owner's ratings of the 50 pages in [ratings/pages-to-rate.md](ratings/pages-to-rate.md), entered in [ratings/owner-ratings.csv](ratings/owner-ratings.csv). `npm run eval` computes it as soon as 50 ratings are there; the result is then recorded in the table below.

| Date | Judge (model, prompt version) | Criteria judged | Sample size | Agreement rate | Trust threshold | Action taken |
|---|---|---|---|---|---|---|
