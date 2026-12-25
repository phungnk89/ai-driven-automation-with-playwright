import type { Page, Route } from '@playwright/test';

export type MockRouteOptions = {
  /** HTTP status code to return. Defaults to 200. */
  status?: number;
  /** Extra response headers merged with the content-type. */
  headers?: Record<string, string>;
  /** Artificial delay applied inside the route handler before fulfilling. */
  delayMs?: number;
};

export type MockJsonOptions = MockRouteOptions & {
  contentType?: string;
};

type RoutePattern = string | RegExp | ((url: URL) => boolean);

async function applyDelay(options: MockRouteOptions): Promise<void> {
  if (!options.delayMs || options.delayMs <= 0) return;
  await new Promise<void>((resolve) => setTimeout(resolve, options.delayMs));
}

async function fulfill(
  route: Route,
  body: string | Buffer,
  contentType: string,
  options: MockRouteOptions,
): Promise<void> {
  await applyDelay(options);
  await route.fulfill({
    status: options.status ?? 200,
    contentType,
    headers: options.headers,
    body,
  });
}

/** Fulfills a Playwright route with a JSON payload. */
export async function fulfillJson(
  route: Route,
  body: unknown,
  options: MockJsonOptions = {},
): Promise<void> {
  await fulfill(route, JSON.stringify(body), options.contentType ?? 'application/json', options);
}

/** Fulfills a Playwright route with an HTML document. */
export async function fulfillHtml(
  route: Route,
  html: string,
  options: MockRouteOptions = {},
): Promise<void> {
  await fulfill(route, html, 'text/html; charset=utf-8', options);
}

/** Fulfills a Playwright route with plain text. */
export async function fulfillText(
  route: Route,
  text: string,
  options: MockRouteOptions = {},
): Promise<void> {
  await fulfill(route, text, 'text/plain; charset=utf-8', options);
}

/** Registers a deterministic JSON endpoint on the page. */
export async function mockJsonRoute(
  page: Page,
  url: RoutePattern,
  body: unknown,
  options: MockJsonOptions = {},
): Promise<void> {
  await page.route(url, (route) => fulfillJson(route, body, options));
}

/** Registers a deterministic HTML endpoint on the page. */
export async function mockHtmlRoute(
  page: Page,
  url: RoutePattern,
  html: string,
  options: MockRouteOptions = {},
): Promise<void> {
  await page.route(url, (route) => fulfillHtml(route, html, options));
}

/**
 * Aborts every request whose hostname is not in the allow-list.
 * Use this in hermetic specs that must never touch the shared SUT or a
 * third-party origin, even if a page accidentally triggers a stray fetch.
 */
export async function blockExternalRequests(page: Page, allowedHosts: string[]): Promise<void> {
  const allowed = new Set(allowedHosts.map((host) => host.toLowerCase()));
  await page.route('**/*', async (route) => {
    const { hostname } = new URL(route.request().url());
    if (
      allowed.has(hostname.toLowerCase()) ||
      hostname === 'localhost' ||
      hostname === '127.0.0.1'
    ) {
      await route.continue();
    } else {
      await route.abort('blockedbyclient');
    }
  });
}
