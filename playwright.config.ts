import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

// Load BASE_URL (and any other env vars) from .env; see .env.example.
dotenv.config({ path: path.resolve(__dirname, '.env') });

const isCI = !!process.env.CI;

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './e2e',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: isCI,
  /* Retry on CI only */
  retries: isCI ? 2 : 0,
  /* Use a few workers on CI (sharding handles the rest). */
  workers: isCI ? 4 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters
   * CI emits blob reports so shards/smoke runs can be merged into one HTML report,
   * plus JUnit/JSON artifacts, flaky-report input, and GitHub annotations. */
  reporter: isCI
    ? [
        ['blob', { outputDir: 'blob-report' }],
        ['list', { printSteps: true }],
        ['github'],
        ['junit', { outputFile: 'test-results/junit.xml' }],
        ['json', { outputFile: 'test-results/results.json' }],
      ]
    : [
        ['list', { printSteps: true }],
        ['html', { open: 'never' }],
      ],
  /* Keep visual baselines platform-independent: the visual-baseline specs use
   * text-free solid geometry that renders identically on Linux CI and macOS. */
  snapshotPathTemplate: '{testDir}/{testFileDir}/{testFileName}-snapshots/{arg}{-projectName}{ext}',

  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL that `page.goto('/path')` resolves against. Override via BASE_URL in .env. */
    baseURL: process.env.BASE_URL ?? 'https://the-internet.herokuapp.com',

    /* Capture a trace for every failing test, both locally and on CI. */
    trace: 'retain-on-failure',
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },
    {
      name: 'chromium',
      testIgnore: [/e2e\/authenticated\//, /\.api\.spec\.ts$/, /e2e\/seed\.spec\.ts$/],
      use: { ...devices['Desktop Chrome'] },
    },
    {
      // API-only specs (*.api.spec.ts): no browser is launched.
      name: 'api',
      testMatch: /.*\.api\.spec\.ts/,
    },
    {
      // Tests that need an authenticated session: reuse the storage state
      // saved by the setup project instead of logging in per test.
      name: 'chromium-authenticated',
      testMatch: /e2e\/authenticated\//,
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'playwright/.auth/user.json',
      },
    },
  ],
});
