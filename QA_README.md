# QA submission: Claims Management Application

Everything I added is under `code/demo-app-ui/tests/e2e`, `docs/` and this file.
Original project README: `README.md`.

## Start the app

1. Install Docker Desktop, Java 21, Node 24 and Git.
2. In Git Bash from the project root (Java 21 must be on PATH in each window):
   ```
   ./start-infra.sh
   ./start-app.sh
   ```
3. If the UI fails with "Can't resolve './generated'":
   ```
   cd code/demo-app-ui && npm install && npm run generate:api
   ```
   then rebuild the UI container (see BUG-08).
4. UI: http://localhost:3001. Demo users: `admin@demo.com` / `Admin123!`, `claimant@demo.com` / `Claimant123!`.

## Run the tests

```
cd code/demo-app-ui
npm install
npx playwright install chromium
npx playwright test --workers=2 --reporter=list      # 20 E2E tests, expect 17 pass + 3 known defects
SHOW_DEFECT_DETAILS=1 npx playwright test known-defects --reporter=list   # see real defect failures
npx vitest run                                       # original unit tests: 2 theme tests fail (BUG-07)
```

The stack must be running first. The suite stops with a clear message if it is not.

## Documents

- `docs/TEST_STRATEGY.md`: risks, levels, gaps, next steps
- `docs/BUGS.md`: findings with severity and status
- `docs/AI_JOURNAL.md`: how AI was used, accepted, challenged, overridden
- `prompts/`: the prompts and conversation log (add your exported chat here)
- `code/demo-app-ui/tests/e2e/README.md`: how the E2E suite is organised

## Assumptions

- Local demo credentials in `docker/compose/.env` and the README are demo data, not secrets.
- E2E tests create their own claims, so they can run repeatedly against the same stack.
- Chromium only.
