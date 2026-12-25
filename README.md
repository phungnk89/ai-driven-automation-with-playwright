# Web Automation — Playwright

Playwright + TypeScript end-to-end, API contract, accessibility, and visual
regression test suite for [the-internet.herokuapp.com](https://the-internet.herokuapp.com).

## Prerequisites

- Node.js LTS
- pnpm 10+

## Setup

```bash
pnpm install
pnpm exec playwright install chromium
```

Optional: create a local `.env` from `.env.example` to override the target URL.

```bash
cp .env.example .env
```

| Variable   | Default                              | Purpose                                        |
| ---------- | ------------------------------------ | ---------------------------------------------- |
| `BASE_URL` | `https://the-internet.herokuapp.com` | Base URL used by browser pages and API clients |

## Running tests

```bash
# Fast critical-path smoke subset (16 tests across chromium, api, and authenticated projects)
pnpm test:smoke

# Run the full tagged regression suite
pnpm test:regression

# Run the main browser project only
pnpm test:chromium

# Run every project (setup, chromium, api, chromium-authenticated)
pnpm test

# Run a single feature spec or folder
pnpm exec playwright test e2e/login/login.spec.ts
pnpm exec playwright test e2e/basic-auth

# Run browserless API contract and negotiation specs
pnpm test:api

# Run visual baseline checks (update baselines intentionally after reviewing diffs)
pnpm exec playwright test e2e/visual-baselines --project=chromium
pnpm exec playwright test e2e/visual-baselines --project=chromium --update-snapshots
```

Useful debug modes:

```bash
pnpm test:headed
pnpm test:ui
pnpm test:debug
pnpm exec playwright test e2e/login/login.spec.ts --headed --reporter=line
```

Locally, Playwright uses the `list` reporter (with step output) and writes an HTML report to
`playwright-report/` (`pnpm exec playwright show-report` to open it). Failed tests retain a
trace in `test-results/`, which can be inspected with `pnpm exec playwright show-trace <path>`.

## Scripts

| Script                                                  | Purpose                                                        |
| ------------------------------------------------------- | -------------------------------------------------------------- |
| `pnpm test`                                             | Run all projects                                               |
| `pnpm test:chromium`                                    | Run the `chromium` project                                     |
| `pnpm test:auth`                                        | Run the authenticated project (depends on `setup`)             |
| `pnpm test:api`                                         | Run API-only specs (`*.api.spec.ts`)                           |
| `pnpm test:smoke`                                       | Run `@smoke`-tagged critical-path tests in all projects        |
| `pnpm test:smoke:chromium`                              | Run `@smoke`-tagged tests in the `chromium` project            |
| `pnpm test:regression`                                  | Run all `@regression`-tagged tests (the full regression suite) |
| `pnpm flaky-report`                                     | Summarize flaky tests from `test-results/results.json`         |
| `pnpm test:headed` / `pnpm test:debug` / `pnpm test:ui` | Interactive/debug test runs                                    |
| `pnpm typecheck`                                        | TypeScript check (`tsc --noEmit`)                              |
| `pnpm lint` / `pnpm lint:fix`                           | ESLint with zero warnings allowed                              |
| `pnpm format` / `pnpm format:check`                     | Prettier format / check                                        |
| `pnpm verify:spec-headers`                              | Verify `// spec:` + `// seed:` headers and plan references     |

## Projects

- **`setup`** — runs `e2e/auth.setup.ts`, logs in, and saves the authenticated session to
  `playwright/.auth/user.json` (generated; safe to delete).
- **`chromium`** — the main browser suite. Excludes `authenticated/`, `*.api.spec.ts`, and the
  `e2e/seed.spec.ts` reference.
- **`api`** — standalone browserless API tests matching `*.api.spec.ts`; no browser is launched.
- **`chromium-authenticated`** — specs in `e2e/authenticated/`; depends on `setup` and reuses
  the saved storage state.

## Repository layout

- `e2e/` — feature-level specs, one `<folder>/<folder>.spec.ts` per feature (for example
  `e2e/login/login.spec.ts`). Each former single-scenario file is preserved as a named
  `test.describe` block inside its feature spec. `e2e/seed.spec.ts` is the seed reference and is
  intentionally excluded from test runs.
  - `e2e/route-mocking/` — hermetic `page.route` examples using shared route-mock helpers.
  - `e2e/visual-baselines/` — platform-stable `toHaveScreenshot` baselines.
  - `e2e/axe-accessibility/` — `@axe-core/playwright` WCAG scans.
  - `e2e/api-contracts/` — browserless JSON Schema / HTTP contract checks.
- `pages/` — page objects.
- `fixtures/baseTest.ts` — shared `test`/`expect` with page-object fixtures plus:
  - `openPage(options?)` — isolated `BrowserContext`/`Page` pair with `baseURL`, automatically
    closed after the test. Use it for custom credentials, locales, JS-disabled contexts, or
    multiple concurrent contexts.
  - `apiClient(options?)` — standalone `APIRequestContext` with `baseURL`, automatically disposed.
  - `tempDownloadDir` — unique temporary directory per test, removed afterwards.
  - `diagnostics` — auto-collected console errors, page errors, and failed requests attached to
    the test report on failure.
- `data/` — shared URLs, credentials, and viewport constants.
- `utils/` — reusable helpers (downloads, responsive layout, shifting content, request tracking,
  route mocking, and accessibility scanning).
- `specs/` — markdown test plans referenced by spec headers.
- `scripts/` — repository tooling (spec-header verification, flaky-test report).

### Fixture usage example

```ts
import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';

test('download from a protected page', async ({ openPage, tempDownloadDir }) => {
  const { page } = await openPage({ httpCredentials: httpAuth });
  await page.goto('/download_secure');
  await expect(page).toHaveTitle('The Internet');
  // Use tempDownloadDir for download.saveAs(...)
});
```

## Test design and assertion guidelines

- **Web-first assertions**: use `await expect(locator).toHaveText(...)`, `toHaveCount(...)`,
  `toBeVisible()`, `toHaveValue(...)`, etc. instead of reading `innerText()`/`textContent()` and
  comparing with `toBe`. For async state, use `expect.poll(() => ...)`.
- **Semantic locators**: prefer roles, labels, and accessible names (`getByRole`, `getByLabel`)
  over CSS chains; use stable IDs/attributes only where the page has no accessible locator.
- **Dynamic data means invariants, not snapshots of the shared server**: assert format, counts,
  uniqueness, status, and relationships derived from the page instead of hardcoding rotating
  sample files, timestamps, or ephemeral IDs.
- **No fixed sleeps**: `waitForTimeout` is an ESLint error. The remaining timing-sensitive specs
  carry a targeted `eslint-disable-next-line playwright/no-wait-for-timeout` explaining the
  timing contract they intentionally test (toasts, long-press threshold, delayed loading, etc.).
- **Steps for multi-stage tests**: wrap numbered scenario sections in `await test.step(...)` so
  reports and traces identify the failing phase.
- **Tags**: every test carries `@regression`; critical-path tests also carry `@smoke`. Pull
  requests run `@smoke`, while main/nightly runs execute the full `@regression` suite.
- **Determinism**: prefer hermetic `page.route` mocks (`utils/routeMocks.ts`) for tests that do
  not need the shared SUT. The suite intentionally does not clone the community Docker image of
  the-internet because it lags behind newer pages; use `BASE_URL` to point at an owned target when
  one is available, and route-mock where the behavior under test is client-side.
- **Accessibility**: use `analyzeAccessibility(page)` from `utils/accessibility.ts` for axe scans;
  shared legacy layout rules are documented in that helper so new content violations still fail.
- **API contracts**: validate JSON Schema with Ajv and assert status/header contracts in
  `*.api.spec.ts` specs so they run in the browserless `api` project.
- **Visual baselines**: `e2e/visual-baselines/` uses text-free solid geometry and a
  platform-independent `snapshotPathTemplate` in `playwright.config.ts` so macOS and Linux CI
  share one baseline. Review diffs and update only with `--update-snapshots`.

## Playwright test agents (planner, generator, healer)

This repository includes configuration for Playwright's built-in test agents.

### Configuration already in this repo

- **GitHub Copilot / VS Code** — `.github/agents/playwright-test-{planner,generator,healer}.agent.md`,
  `.vscode/mcp.json`, and `.github/workflows/copilot-setup-steps.yml`.
- **OpenCode** — the `playwright-test-{planner,generator,healer}` subagents in `opencode.json`
  with prompts in `.opencode/prompts/`.
- **Shared MCP server** — `npx playwright run-test-mcp-server`, launched automatically from the
  agent/MCP configuration.
- **Seed test** — `e2e/seed.spec.ts` (each agent uses it as the base project/environment).

### Initialize or regenerate the agent files

If the agent configuration is missing or needs to be regenerated after upgrading Playwright:

```bash
# GitHub Copilot / VS Code
pnpm exec playwright init-agents --loop=copilot

# OpenCode (includes prompt files)
pnpm exec playwright init-agents --loop=opencode --prompts
```

By default the agents use the `chromium` project and `e2e/seed.spec.ts`. You can override them
with `--project <name>` and `--config <path>` if needed.

### What each agent does

| Agent         | Purpose                                                                                                                                                | Typical request                                                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Planner**   | Explores the target page with Playwright tools and writes a structured test plan (`specs/<name>.plan.md`) with scenarios, steps, and expected results. | "Use the planner agent to explore `/geolocation` and save the plan to `specs/geolocation.plan.md`."                                        |
| **Generator** | Executes one scenario from a plan in a live browser and generates/extends a feature spec via the Playwright MCP tools.                                 | "Use the generator agent to generate the test for scenario 1.1 from `specs/geolocation.plan.md` in `e2e/geolocation/geolocation.spec.ts`." |
| **Healer**    | Runs a failing test, debugs it with snapshots/logs/tracing tools, edits the spec to fix selectors or assertions, and re-runs until it passes.          | "Use the healer agent to fix the failing test in `e2e/geolocation/geolocation.spec.ts`."                                                   |

In **OpenCode**, invoke them as subagents by name in your request (for example,
`Use the playwright-test-planner subagent to ...`). In **VS Code / GitHub Copilot**, select the
agent from the agent picker (or use the custom agent name where supported).

### End-to-end workflow for creating a new test

1. **Plan** — ask the planner agent to explore the feature and save the plan:

   ```text
   Use the playwright-test-planner subagent to explore https://the-internet.herokuapp.com/geolocation
   and write the test plan to specs/geolocation.plan.md. Include happy path, edge cases, and error scenarios.
   ```

   Review the generated plan and adjust scenario names/expectations if needed.

2. **Generate** — pick one scenario from the plan and ask the generator agent for it:

   ```text
   Use the playwright-test-generator subagent to generate scenario 1.1 from specs/geolocation.plan.md
   in e2e/geolocation/geolocation.spec.ts.
   ```

   The generator explores the page with the Playwright MCP tools, then adds the scenario under a
   named `test.describe` block in the feature spec with the `// spec:` and `// seed:` headers,
   `@regression`/`@smoke` tags, and `test.step(...)` stages.

3. **Run and review** — execute the generated spec:

   ```bash
   pnpm exec playwright test e2e/geolocation/geolocation.spec.ts --project=chromium
   ```

   If the generated code needs repo-specific adjustments, update it to import `test`/`expect` from
   `fixtures/baseTest` when using shared fixtures, use relative URLs/shared helpers, and follow
   the conventions below.

4. **Heal** — if the test is failing, hand it to the healer agent:

   ```text
   Use the playwright-test-healer subagent to debug and fix e2e/geolocation/geolocation.spec.ts.
   ```

   The healer reruns the test, inspects failures with Playwright tools, edits the spec, and repeats
   until it passes (or marks an unfixable test `test.fixme()` with an explanation).

5. **Verify** — run the final checks before committing:

   ```bash
   pnpm exec playwright test e2e/geolocation/geolocation.spec.ts --project=chromium
   pnpm typecheck
   pnpm lint
   pnpm format:check
   pnpm verify:spec-headers
   ```

## Writing tests

1. Start new plan-backed specs with the traceability header:

   ```ts
   // spec: specs/<name>.plan.md
   // seed: e2e/seed.spec.ts
   ```

2. Import `test` and `expect` from `fixtures/baseTest`, not directly from `@playwright/test`,
   when using shared fixtures. Use `@playwright/test` only for browserless `*.api.spec.ts` specs
   (the auto `diagnostics` fixture depends on a browser context) or the `seed.spec.ts` reference.
3. Prefer relative `page.goto('/path')` and shared URL helpers (`fullUrl`, `webSocketUrl`)
   over hardcoded hosts.
4. Prefer web-first assertions (`await expect(locator).toHaveText(...)`), and avoid
   `waitForNavigation` / `networkidle` / `waitForTimeout` except where the spec explicitly tests
   those behaviors.
5. Group multi-stage tests with `test.step(...)`.
6. Tag every test with `@regression`; add `@smoke` to critical-path tests that should run on PRs.
7. Keep shared credentials in `data/users.ts`, shared URLs/paths in `data/urls.ts`, and reusable
   helpers in `utils/`.
8. Add reusable route mocks to `utils/routeMocks.ts`, accessibility scans through
   `utils/accessibility.ts`, and schemas/contracts to `*.api.spec.ts`.

## Checks before committing

```bash
pnpm typecheck
pnpm lint
pnpm format:check
pnpm verify:spec-headers
```

## CI

`.github/workflows/playwright.yml` runs on pull requests, pushes to `main`, a nightly schedule
(02:00 UTC), and manual dispatch:

- **`checks`** — installs dependencies once and runs `typecheck`, `lint`, `format:check`, and
  `verify:spec-headers`.
- **`smoke`** — runs on pull requests: executes `pnpm test:smoke` (`@smoke` tests across
  chromium, api, and authenticated projects) with cached Playwright browsers.
- **`regression`** — runs on pushes to `main`, nightly schedule, and manual dispatch: executes
  the full `@regression` suite sharded across 4 runners with fail-fast disabled.
- **Test reports** — CI uses `github` annotations plus JUnit (`test-results/junit.xml`) and JSON
  (`test-results/results.json`) reporters. Every run writes a flaky-test summary via
  `scripts/flaky-report.mjs`, uploads reports, and merges blob reports into a single
  `playwright-report` HTML artifact. Failed runs also upload `test-results/` (traces, screenshots,
  diagnostics).

Dependabot keeps GitHub Actions and npm dev dependencies up to date.
