# End-to-end tests (Playwright)

Browser tests that drive the real stack: UI, BFF, Claims Service, Keycloak, Kafka.
They log in as the two demo users and exercise the main user journeys.

## Run

```bash
# 1. Start the stack (from the repo root)
./start-infra.sh
./start-app.sh

# 2. Run the tests (from code/demo-app-ui)
cd code/demo-app-ui
npm install
npx playwright install chromium     # first time only
npx playwright test --workers=2     # the stack is heavy, keep parallelism low
npx playwright show-report          # open the HTML report
```

`global-setup.ts` checks that the BFF and UI are reachable (and says how to start
them if not), then logs in once per role and saves the session to `.auth/`
(git-ignored). Override defaults with `UI_URL`, `BFF_URL`, `E2E_ADMIN_EMAIL`,
`E2E_ADMIN_PASSWORD`, `E2E_CLAIMANT_EMAIL`, `E2E_CLAIMANT_PASSWORD`.

## Layout

| Path | Responsibility |
|------|----------------|
| `specs/` | Tests, one file per area. Test names read as specifications. |
| `pages/` | Page objects. Every locator lives here, none in the specs. |
| `fixtures.ts` | Logged-in browser sessions (claimant, admin) and a ready-made submitted claim. |
| `support/` | Environment settings, claim limits and test-data builders (no magic numbers). |
| `global-setup.ts` | Stack health check and one-time login per role. |

## What is covered and why

Chosen by risk: where a defect would cost the most, or where two layers meet.

| Area | Spec | Why it matters |
|------|------|----------------|
| Login, redirects | `auth.spec.ts` | Entry point; wrong credentials and unauthenticated access. |
| Claim submission | `claim-submission.spec.ts` | The core business journey, end to end through UI, BFF, Claims Service and database. |
| Validation boundaries | `claim-validation.spec.ts` | Claim rules are numeric limits; off-by-one errors live at the edges. |
| Status lifecycle | `claim-status-workflow.spec.ts` | State machine, admin confirmation, persistence, and the real-time WebSocket push. |
| Role-based access | `access-control.spec.ts` | Claimant must never reach admin data. Tested at the UI **and** at the API (403). |
| Known defects | `known-defects.spec.ts` | Findings as executable tests. See below. |

## Known defects

Written with `test.fail()`: each test states the correct behaviour and is expected to
fail today, so the suite stays green and the defect stays documented. When a defect is
fixed the test reports "expected to fail but passed" and the marker should be removed.

| ID | Defect | Basis |
|----|--------|-------|
| DEF-01 | Letter `e` in the amount field shows "Claim amount is required" instead of an invalid-amount message. | Observed + code (`type=number` with `valueAsNumber` gives NaN). |
| DEF-02 | Incident date is blank after going Back from step 2. | Observed + code. |
| DEF-05 | Cancel on step 1 discards typed details with no warning (the wizard only counts data saved by Next). | Test run + code (`hasData` in the new-claim page). |

## Deliberately not covered (time-boxed)

- Load/performance tests; Kafka-level integration tests; contract tests (Pact).
- Signup and password rules; the admin dashboard and users screens.
- Cross-browser runs (Chromium only locally).
- Logout, because it invalidates the saved sessions the other tests share.

## Limitations to know about

- `test.fail()` passes on **any** failure, including a broken environment. To see the real
  failure message of each known defect, run
  `SHOW_DEFECT_DETAILS=1 npx playwright test known-defects --reporter=list`.
- Tests create claims and there is no delete API, so test data accumulates. Every test
  claim description starts with `E2E` so it can be recognised.
- Real-time test needs the WebSocket path working; it waits for the header's "Live"
  indicator before acting, and allows 15 s for the push.
- Demo credentials are the ones published in the project README; they are demo data.
