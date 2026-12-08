# BookNest Playwright Tests

Playwright and TypeScript tests for the BookNest application. The suite covers user-facing
flows in Chromium and Firefox, plus API behavior. By default, Playwright starts the local app
before the tests and stops the server it started when the run finishes.

## Install

Run these commands from the repository root:

```bash
npm ci
npx playwright install chromium firefox
```

## Run the tests

```bash
# Run all UI tests in Chromium and Firefox, and API tests once
npm run test:final

# Run one browser or the API tests only
npm run test:final -- --project=chrome
npm run test:final -- --project=firefox
npm run test:final -- --project=api

# Run either half of the suite
npm run test:final -- --shard=1/2
npm run test:final -- --shard=2/2

# Run a browser visibly or open Playwright Inspector for debugging
npm run test:final -- --project=chrome --headed
npm run test:final -- --project=chrome --debug

# List tests, or check parallel/repeated execution
npm run test:final -- --list
npm run test:final -- --workers=4 --repeat-each=3

# Type-check using the project grading command
npx tsc --noEmit -p .
```

By default, Playwright starts BookNest at `http://localhost:3003` and stops the server after
the run. To use another already-running BookNest server, set `BASE_URL`; Playwright will use
that server and will not start or stop it:

```powershell
$env:BASE_URL = 'http://localhost:4000'
npm run test:final
```

## Project structure

```text
scr/07-final-project/
├── api/                 # Typed AuthApi, BooksApi, CartApi, and API models
├── app/                 # BookNest application under test; unchanged
├── fixtures/            # Page objects, customers, admin, and test-book factory
├── page-objects/        # UI locators and user actions
├── tests/
│   ├── api/             # API contract tests
│   └── ui/              # Browser-based business-case tests
└── playwright.config.ts # Projects, browser settings, and local webServer
```

## Test fixtures

Custom fixtures in `fixtures/test.ts` provide page objects, typed API clients, unique API-created customers,
API-authenticated browser sessions, an admin, and a fresh-book factory with configurable
stock. The API session fixture writes BookNest's token and public user profile to browser
storage before page scripts run. Checkout carts are seeded through the cart API; registration
and failed-login tests still use the UI because authentication is what they test. Created
books are deleted after each test, including when a test fails. Customer accounts cannot be
deleted through the app's API, so each test gets unique account details. Checkout tests use
unique €18 books; catalog tests also check that the existing seeded in-stock book remains
available.

API registration validation is data-driven: separate tests cover short names, invalid email,
short passwords, and passwords without numbers.

## Business cases covered

| Test type | IDs | Coverage |
| --- | --- | --- |
| UI | A1, A4 | Registration and successful login; incorrect credentials are rejected. |
| UI | B4, B6 | No-result search; out-of-stock item is disabled, while a seeded in-stock item remains available. |
| UI | C1 | Adding an available book updates the cart badge. |
| UI | D3, D4 | Promo validation and exact discount, total, and shipping changes. |
| API | F3, G2, G3 | Admin stock update; authorization errors; registration validation and duplicate-email conflict. |
