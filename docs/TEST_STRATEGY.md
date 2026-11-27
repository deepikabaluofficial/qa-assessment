# Test strategy

Time box: about 2.5 hours of hands-on work. Written by a manual and automation QA, so the focus is on
user-visible behaviour and on rules the business would care about.

## What the app is

Claims Management: a claimant submits a claim in a 3-step form, an admin reviews it and moves it through
a status workflow. Next.js UI, a Spring Boot BFF, a Spring Boot claims service, Keycloak for login,
PostgreSQL, Redis and Kafka. The UI gets live updates over a WebSocket.

## Where the risk is, and why

| Risk | Why it matters | What I did |
|------|----------------|------------|
| Who may change a claim status | Only admins may approve or reject. A mistake is a security and money issue | 4 E2E tests (UI redirect, 403 from the API for a claimant, API refuses without login) |
| The status workflow | Illegal jumps (for example Closed back to Submitted) corrupt the claim history | E2E tests: only allowed transitions are offered, a closed claim offers none, a change persists after reload |
| Claim input rules | Amount, location, description, date limits protect data quality | Boundary tests on amount, location, description. Dates found by manual testing |
| Multi-step form behaviour | Users lose typed data | Tests for Back and Cancel, and three defects found |
| Login | Wrong or missing login must not give access | Tests for admin login, wrong password, unauthenticated redirect |
| Real-time updates | Admin and claimant must see the same status | Checked manually. Automated check was unreliable and is left as an open item (BUG-10) |

## Test levels used

- **E2E (Playwright), 20 tests**, in `code/demo-app-ui/tests/e2e`. Real browser against the running stack,
  logged in once per role with a saved session. Page objects and fixtures keep the specs short.
- **Unit and component (Vitest, original project tests)**, 266 tests. I ran them: 257 passed before my fix.
  One flaky test accounted for 7 failures (fixed). Two theme tests still fail (BUG-07).
- **Exploratory testing by hand**, which found most of the UI defects (BUG-01 to BUG-06).

## Known-defect tests

Tests for confirmed defects are written as the *correct* behaviour and marked `test.fail()`. The suite stays
green while the defect is documented and runnable. When a developer fixes a defect, the test starts
passing, Playwright reports "expected to fail but passed", and the marker is removed.
Risk: `test.fail()` accepts any failure. To prove each one fails for the right reason, run
`SHOW_DEFECT_DETAILS=1 npx playwright test known-defects`. I did this and checked all three messages.

## What I decided not to automate

- Date handling in other time zones (BUG-06): needs controlled clocks and a stable repro. Left manual.
- Empty-state flash (BUG-04): timing-based, would be a flaky test.
- Real-time updates: see BUG-10.
- Visual and layout problems (BUG-05): better suited to visual checks than assertions.

## Not covered (honest gaps)

- Java unit tests in `claims-service` and `bff-service` were **not run** in my time box.
- No performance test (k6) and no API contract or fuzz test. The BFF already has a Schemathesis profile.
- No accessibility scan, no cross-browser run (Chromium only), no mobile layout checks.
- Dashboard numbers and cache behaviour were not verified.
- Claims-service has test-event code (TestEventController) in main code. I did not read it.

## What I would do next

1. Find out why live updates failed in the automated run (BUG-10), then automate it.
2. Run and review the Java unit tests. Add tests for the status machine rules in `Claim.java`.
3. A small k6 script for listing and submitting claims.
4. Run the Playwright suite in CI on every pull request.
5. Add Schemathesis against the BFF OpenAPI contract.
6. Ask product: should the theme persist beyond the tab (BUG-07), and what is the intended date rule (BUG-06)?

## How to run

See `QA_README.md`.
