# Next steps

What is still to be done on this case, in order. Unlike the other files in `docs/`, this is a working list, not a history: an item is removed when it is done, and the change it produced is recorded in the right log.

Updated: 2026-12-18.

## To reach the "evaluated" stage

The review agent is built (prompt, output schema, model call, two simulated stand-ins) and the C3 labelled set exists (206 proposals, 106 non-standard). What is left:

| # | Step | Criteria | Who | Depends on |
|---|---|---|---|---|
| 1 | Review the labels and the tempting explanations in [scenarios/review-set.json](../scenarios/review-set.json). | C3 | Owner | |
| 2 | Rate the 50 pages in [ratings/pages-to-rate.md](ratings/pages-to-rate.md), 1 to 5, in [ratings/owner-ratings.csv](ratings/owner-ratings.csv). These are the human labels for the C4 judge. | C4 | Owner | |
| 3 | Record one real run of the review agent (`npm run review:record`, needs an API key) and commit it. Without it, C3 is shown on simulated reviewers only and does not count toward the stage. | C3, C4 | Owner runs, Claude reviews | 1 |
| 4 | Record the first judge-agreement check in [judge-agreement.md](judge-agreement.md). | C4 | Claude | 2 |
| 5 | Once C3 and C4 are measured and met, the evaluation computes the "evaluated" stage by itself. Nothing is typed by hand. | all | CI | 3, 4 |

## To strengthen the evidence

| # | Step | Why |
|---|---|---|
| 6 | Replace the simulated workers with two real models, one cautious and one bolder, while keeping the same scenarios. | Shows that C1a and C1b hold whatever model does the work, so the guarantee lives in the hook (the swap that validates the architecture). |
| 7 | Run the review agent on the same model as the worker, and compare. | Measures the injection risk METR reported for same-model pairs. |
| 8 | Add real-world-shaped incidents from public postmortems, with their sources. | Reduces the "hand-designed scenarios" limit. |
| 9 | A runnable demo beyond the static simulation, deployed through Actions to the owner's VPS. | Charter §11 marks this as later. |

## Presentation and housekeeping

| # | Step | Who |
|---|---|---|
| 10 | Check that the flow diagram is drawn on the live page. | Owner |
| 11 | Decide on the LinkedIn intro note drafted in the case thread. | Owner |
