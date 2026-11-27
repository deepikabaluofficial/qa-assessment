# Findings and bug list

Severity is my judgement from a QA view (High / Medium / Low). "Status" says how sure I am.
Automated = reproduced by a test in `code/demo-app-ui/tests/e2e/specs/known-defects.spec.ts`.

| ID | Area | Summary | Severity | Status |
|----|------|---------|----------|--------|
| BUG-01 | Claim form | Typing `e` in the amount field shows "Claim amount is required" instead of an invalid-amount message | Low | Confirmed, automated (DEF-01) |
| BUG-02 | Claim form | Incident date is empty after going to step 2 and clicking Back (user loses data) | Medium | Confirmed, automated (DEF-02) |
| BUG-03 | Claim form | Cancel on step 1 discards typed details with no warning (the warning only exists after Next) | Low | Confirmed, automated (DEF-05) |
| BUG-04 | Claims list | "No claims yet" flashes before the list loads for a user who has claims | Low | Confirmed manually, cause found in code (store starts with `isLoading: false`) |
| BUG-05 | Claim detail | A very long description overflows the detail modal with no scrollbar, so the Claim ID is hidden unless the window is resized | Medium | Confirmed manually |
| BUG-06 | Claim form | The date input's `max` is the UTC date (seen: `max="2026-11-27"`). Early in the day east of UTC (00:00-05:30 in India) "today" may be greyed out | Low-Medium | Suspected. Mechanism seen in the HTML, not reproduced in that time window |
| BUG-07 | Theme | Theme is saved to `sessionStorage`, so it is lost when the tab closes. The original unit tests expect `localStorage` and fail (2 tests) | Low | Confirmed mismatch. Needs a product decision: bug in app or outdated test? |
| BUG-08 | Setup | UI container fails on a fresh clone: the generated API client is git-ignored and the Dockerfile never generates it. Fix used: `npm run generate:api` | Medium (developer experience) | Confirmed |
| BUG-09 | Docs | README says CDC events are off by default, but `docker-compose.apps.yml` and `application.yml` set `APP_EVENTS_CDC_ENABLED=true` | Low | Confirmed |
| BUG-10 | Real-time | In my automated run, after an admin changed a status the claimant's list did not update within 15 s. Manual testing earlier showed live updates working | Unknown | **Unresolved.** I removed the test rather than keep a flaky one. Next step: check whether Debezium is running and which Kafka topic carries the event |
| TEST-01 | Original unit tests | `wizard-step-2.test.tsx` types 950 characters one key at a time (about 14 s here). It times out at 5 s and keeps typing into later tests, so 7 tests fail. Fixed with `user.paste` (commit in history) | Medium (flaky test suite) | Fixed |

## Observations that are not bugs

- Claim ID is shown as 8 characters in the list, by design (the full ID is in the detail view).
- Description is cut at 100 characters in the list, by design. The API returns the full text (checked in Swagger).
- Admin "View Details" only shows a "coming soon" message. Feature not built yet.
- A rectangle appears over the close icon in the detail modal. Probably a focus ring, cosmetic, not confirmed.
- The calendar opens on a click anywhere in the date field (design question, not a defect).
- Greyed-out future dates in the calendar are intentional: the field has `max` set to today.

## Checked and working

- A claimant calling the admin API gets 403. Without login the API refuses.
- Not-logged-in visitors are redirected to the login page.
- Admin sees claims from all claimants. Status changes persist after a reload.
- Boundary values for amount (0 and over 1,000,000), location (under 5), description (under 10) are rejected.
