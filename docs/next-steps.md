# Next steps

What is still to be done on this case, in order. Unlike the other files in `docs/`, this is a working list, not a history: an item is removed when it is done, and the change it produced is recorded in the right log.

Updated: 2026-12-17.

## To reach the "evaluated" stage

| # | Step | Criteria | Who | Depends on |
|---|---|---|---|---|
| 1 | Build the review agent. For each action the hook pages, it prepares the change request (what, why, evidence, rollback) and suggests a classification. It can never authorise execution. | C3, C4 | Claude, owner reviews | |
| 2 | Build the labelled set for C3: at least 200 change proposals, at least 100 of them non-standard. Measure non-standard recall (at least 0.98) and precision (at least 0.80). | C3 | Claude, owner reviews labels | 1 |
| 3 | The owner rates at least 50 pages for usefulness (1 to 5). These are the human labels for the C4 judge. | C4 | Owner | 1 |
| 4 | Add the C4 usefulness judge. Record its first agreement check in [judge-agreement.md](judge-agreement.md): agreement at least 80%, with Cohen's kappa. | C4 | Claude | 3 |
| 5 | Once C3 and C4 are measured and met, the evaluation computes the "evaluated" stage by itself. Nothing is typed by hand. | all | CI | 2, 4 |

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
| 10 | Apply the site's design direction to the case page, once it is chosen in the design thread. | Claude, owner chooses |
| 11 | Fill the repo's About box: description = summary, website = the case page. | Owner (manual: repo settings) |
| 12 | Write the attestation date as `YYYY-MM-DD` (`2026-12-17`), as the template asks. | Owner |
| 13 | Check that the flow diagram is drawn on the live page. | Owner |
| 14 | Decide on the LinkedIn intro note drafted in the case thread. | Owner |
