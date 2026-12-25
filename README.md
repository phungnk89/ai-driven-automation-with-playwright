# Web Automation — Playwright

Playwright + TypeScript end-to-end and API test suite for
[the-internet.herokuapp.com](https://the-internet.herokuapp.com).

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
# Quick sanity check
pnpm test:smoke:chromium

# Run the main browser suite
pnpm test:chromium

# Run every project
pnpm test

# Run a single spec or directory
pnpm exec playwright test e2e/login/logout.spec.ts
pnpm exec playwright test e2e/basic-auth

# Run tagged smoke tests across all projects
pnpm test:smoke
```

Useful debug modes:

```bash
pnpm test:headed
pnpm test:ui
pnpm test:debug
pnpm exec playwright test e2e/login/logout.spec.ts --headed --reporter=line
```

Locally, Playwright uses the `list` reporter (with step output) and writes an HTML report to
`playwright-report/` (`pnpm exec playwright show-report` to open it). Failed tests retain a
trace in `test-results/`, which can be inspected with `pnpm exec playwright show-trace <path>`.

## Scripts

| Script                                                  | Purpose                                                    |
| ------------------------------------------------------- | ---------------------------------------------------------- |
| `pnpm test`                                             | Run all projects                                           |
| `pnpm test:chromium`                                    | Run the `chromium` project                                 |
| `pnpm test:auth`                                        | Run the authenticated project (depends on `setup`)         |
| `pnpm test:api`                                         | Run API-only specs (`*.api.spec.ts`)                       |
| `pnpm test:smoke`                                       | Run `@smoke`-tagged tests in all projects                  |
| `pnpm test:smoke:chromium`                              | Run `@smoke`-tagged tests in the `chromium` project        |
| `pnpm test:headed` / `pnpm test:debug` / `pnpm test:ui` | Interactive/debug test runs                                |
| `pnpm typecheck`                                        | TypeScript check (`tsc --noEmit`)                          |
| `pnpm lint` / `pnpm lint:fix`                           | ESLint with zero warnings allowed                          |
| `pnpm format` / `pnpm format:check`                     | Prettier format / check                                    |
| `pnpm verify:spec-headers`                              | Verify `// spec:` + `// seed:` headers and plan references |

## Projects

- **`setup`** — runs `e2e/auth.setup.ts`, logs in, and saves the authenticated session to
  `playwright/.auth/user.json` (generated; safe to delete).
- **`chromium`** — the main browser suite. Excludes `authenticated/` and `*.api.spec.ts`.
- **`api`** — standalone API tests matching `*.api.spec.ts`; no browser is launched.
- **`chromium-authenticated`** — specs in `e2e/authenticated/`; depends on `setup` and reuses
  the saved storage state.

## Repository layout

- `e2e/` — specs grouped by feature/page. `e2e/seed.spec.ts` is the seed reference and is
  intentionally excluded from test runs.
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
- `utils/` — reusable helpers (downloads, responsive layout, shifting content, request tracking).
- `specs/` — markdown test plans referenced by spec headers.
- `scripts/` — repository tooling.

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

| Agent         | Purpose                                                                                                                                                | Typical request                                                                                                                          |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **Planner**   | Explores the target page with Playwright tools and writes a structured test plan (`specs/<name>.plan.md`) with scenarios, steps, and expected results. | "Use the planner agent to explore `/geolocation` and save the plan to `specs/geolocation.plan.md`."                                      |
| **Generator** | Executes one scenario from a plan in a live browser and generates a single spec file via the Playwright MCP tools.                                     | "Use the generator agent to create the test for scenario 1.1 in `specs/geolocation.plan.md` at `e2e/geolocation/initial-state.spec.ts`." |
| **Healer**    | Runs a failing test, debugs it with snapshots/logs/tracing tools, edits the spec to fix selectors or assertions, and re-runs until it passes.          | "Use the healer agent to fix the failing test in `e2e/geolocation/initial-state.spec.ts`."                                               |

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
   into e2e/geolocation/initial-state.spec.ts.
   ```

   The generator explores the page with the Playwright MCP tools, then writes the spec with the
   `// spec:` and `// seed:` headers and one test per file. Repeat per scenario.

3. **Run and review** — execute the generated spec:

   ```bash
   pnpm exec playwright test e2e/geolocation/initial-state.spec.ts --project=chromium
   ```

   If the generated code needs repo-specific adjustments, update it to import `test`/`expect` from
   `fixtures/baseTest` when using shared fixtures, use relative URLs/shared helpers, and follow
   the conventions below.

4. **Heal** — if the test is failing, hand it to the healer agent:

   ```text
   Use the playwright-test-healer subagent to debug and fix e2e/geolocation/initial-state.spec.ts.
   ```

   The healer reruns the test, inspects failures with Playwright tools, edits the spec, and repeats
   until it passes (or marks an unfixable test `test.fixme()` with an explanation).

5. **Verify** — run the final checks before committing:

   ```bash
   pnpm exec playwright test e2e/geolocation/initial-state.spec.ts --project=chromium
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
   when using shared fixtures.
3. Prefer relative `page.goto('/path')` and shared URL helpers (`fullUrl`, `webSocketUrl`)
   over hardcoded hosts.
4. Prefer web-first assertions (`await expect(locator).toHaveText(...)`), and avoid
   `waitForNavigation` / `networkidle` except where the spec explicitly tests those behaviors.
5. Group multi-stage tests with `test.step(...)`.
6. Add `@smoke` to test titles for selective runs.
7. Keep shared credentials in `data/users.ts`, shared URLs/paths in `data/urls.ts`, and reusable
   helpers in `utils/`.

## Checks before committing

```bash
pnpm typecheck
pnpm lint
pnpm format:check
pnpm verify:spec-headers
```

## CI

`.github/workflows/playwright.yml` runs typecheck, lint, format check, spec-header verification,
and the suite sharded across 4 runners on every push/PR. Blob reports are merged into a single
HTML report artifact; failed runs also upload `test-results/` (traces, screenshots, diagnostics).
Dependabot keeps GitHub Actions and npm dev dependencies up to date.
