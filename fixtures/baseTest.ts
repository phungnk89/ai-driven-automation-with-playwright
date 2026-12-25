import {
  test as base,
  request as playwrightRequest,
  type APIRequestContext,
  type BrowserContext,
  type BrowserContextOptions,
  type Page,
} from '@playwright/test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { BASE_URL } from '../data/urls';
import { AutocompletePage } from '../pages/AutocompletePage';
import { CheckboxPage } from '../pages/CheckboxPage';
import { LoginPage } from '../pages/LoginPage';
import { PermissionsPage } from '../pages/PermissionsPage';
import { SecurePage } from '../pages/SecurePage';

type ApiClientOptions = NonNullable<Parameters<typeof playwrightRequest.newContext>[0]>;

export type OpenedPage = {
  context: BrowserContext;
  page: Page;
};

type Diagnostics = {
  /** Start collecting console errors, page errors, and failed requests for a context. */
  trackContext: (context: BrowserContext) => void;
};

type MyFixtures = {
  autocompletePage: AutocompletePage;
  checkboxPage: CheckboxPage;
  loginPage: LoginPage;
  permissionsPage: PermissionsPage;
  securePage: SecurePage;

  /**
   * Creates an isolated BrowserContext/Page pair, tracking it so it is always
   * closed after the test — including when an assertion fails. Applies the
   * configured BASE_URL by default so relative paths work in `page.goto()`.
   */
  openPage: (options?: BrowserContextOptions) => Promise<OpenedPage>;

  /**
   * Creates a standalone APIRequestContext with BASE_URL applied by default.
   * Disposed automatically after the test.
   */
  apiClient: (options?: ApiClientOptions) => Promise<APIRequestContext>;

  /** Unique temporary directory for downloads, removed after the test. */
  tempDownloadDir: string;

  /** Auto-collects browser diagnostics and attaches them when a test fails. */
  diagnostics: Diagnostics;
};

export const test = base.extend<MyFixtures>({
  autocompletePage: async ({ page }, use) => {
    await use(new AutocompletePage(page));
  },
  checkboxPage: async ({ page }, use) => {
    await use(new CheckboxPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  permissionsPage: async ({ page }, use) => {
    await use(new PermissionsPage(page));
  },
  securePage: async ({ page }, use) => {
    await use(new SecurePage(page));
  },

  diagnostics: [
    async ({ context }, use, testInfo) => {
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];
      const failedRequests: string[] = [];
      const tracked = new WeakSet<BrowserContext>();

      const attachPage = (page: Page) => {
        page.on('console', (message) => {
          if (message.type() === 'error') {
            consoleErrors.push(`[console.error] ${message.text()}`);
          }
        });
        page.on('pageerror', (error) => {
          pageErrors.push(`[pageerror] ${error.message}`);
        });
        page.on('requestfailed', (request) => {
          failedRequests.push(
            `[requestfailed] ${request.method()} ${request.url()} — ${
              request.failure()?.errorText ?? 'unknown error'
            }`,
          );
        });
      };

      const trackContext = (ctx: BrowserContext) => {
        if (tracked.has(ctx)) return;
        tracked.add(ctx);
        for (const page of ctx.pages()) attachPage(page);
        ctx.on('page', attachPage);
      };

      trackContext(context);
      await use({ trackContext });

      if (testInfo.status === testInfo.expectedStatus) return;

      const sections: string[] = [];
      if (consoleErrors.length) sections.push(`Console errors:\n${consoleErrors.join('\n')}`);
      if (pageErrors.length) sections.push(`Page errors:\n${pageErrors.join('\n')}`);
      if (failedRequests.length) sections.push(`Failed requests:\n${failedRequests.join('\n')}`);
      if (!sections.length) return;

      await testInfo.attach('browser-diagnostics.txt', {
        body: sections.join('\n\n'),
        contentType: 'text/plain',
      });
    },
    { auto: true },
  ],

  openPage: async ({ browser, diagnostics }, use) => {
    const contexts: BrowserContext[] = [];
    await use(async (options: BrowserContextOptions = {}) => {
      const context = await browser.newContext({ baseURL: BASE_URL, ...options });
      contexts.push(context);
      diagnostics.trackContext(context);
      const page = await context.newPage();
      return { context, page };
    });
    await Promise.all(contexts.map((context) => context.close().catch(() => {})));
  },

  // eslint-disable-next-line no-empty-pattern -- no fixture dependencies
  apiClient: async ({}, use) => {
    const clients: APIRequestContext[] = [];
    await use(async (options: ApiClientOptions = {}) => {
      const client = await playwrightRequest.newContext({ baseURL: BASE_URL, ...options });
      clients.push(client);
      return client;
    });
    await Promise.all(clients.map((client) => client.dispose().catch(() => {})));
  },

  // eslint-disable-next-line no-empty-pattern -- no fixture dependencies
  tempDownloadDir: async ({}, use) => {
    const dir = mkdtempSync(path.join(tmpdir(), 'pw-download-'));
    await use(dir);
    rmSync(dir, { recursive: true, force: true });
  },
});

export { expect } from '@playwright/test';
