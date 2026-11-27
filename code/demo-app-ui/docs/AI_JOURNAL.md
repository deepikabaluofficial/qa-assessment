# AI working journal

I used Claude as a pairing partner for setup, test design and code. Below is what I accepted, what I
challenged, and what I overrode. Most of the value came from checking its claims against the real app.

## Accepted

- Test structure: page objects, shared fixtures, one saved login per role, a `support` folder for data.
- Writing known defects as tests marked `test.fail()`.
- Using the project's own limits (amount, location, description) from one place in the tests.
- The explanation of the 7 unit test failures: one slow test timing out and leaking typing into later tests.
  I did not accept this on its word: I confirmed it by running the file alone and with a 30 s timeout, then
  applied the fix and re-ran.

## Challenged (AI was wrong or unproven, and the run showed it)

| What the AI said or wrote | What actually happened | What I did |
|---------------------------|------------------------|------------|
| Button locators with name "Next" | Matched the Next.js dev-tools button, strict mode error | Added exact matching |
| Cancel always shows a discard dialog | The dialog only appears after Next. This turned into BUG-03 | Rewrote the test, logged a defect |
| `fill('e')` reproduces BUG-01 | No input event fires. The test "failed as expected" for the wrong reason | Typed `1e`, then verified the message |
| "Submit Claim" button locator | Also matched the header menu button | Scoped to the review step |
| Status dropdown by test id | The page renders each claim twice (table and card) | Scoped to the table row, added a wait |
| Future-date test expects an error message | The app blocks future dates in the picker instead | Dropped the test, noted behaviour |
| Time-zone defect (BUG-06) | Could not be reproduced | Left as "suspected" |
| `test.fail()` is safe | It passes on any failure | Added a switch to see real failures |

## Overrode (my decisions)

- Cut the suite from 36 to 20 focused tests, dropping low-value and flaky ones.
- Kept the theme-store failure as a finding rather than changing app code or the test.
- Chose not to chase the real-time failure or the unit test details beyond the time box.
- Used a personal laptop; the company laptop was locked down. Chubb's code stays in a private repository.

## Lessons

1. AI-written tests need a run before trust. Several "passes" were false.
2. Ask the AI for the evidence file (error context, defect details) instead of a guess.
3. Tests that pass for the wrong reason are worse than a missing test.
