import type { Page, Request } from '@playwright/test';

/**
 * Records every request whose URL contains `urlSubstring`.
 *
 * Replaces the copy-pasted pattern:
 *   const requests: string[] = [];
 *   page.on('request', (request) => {
 *     if (request.url().includes('/infinite_scroll/')) requests.push(request.url());
 *   });
 */
export class RequestTracker {
  readonly urls: string[] = [];
  readonly requests: Request[] = [];

  constructor(
    private readonly page: Page,
    private readonly urlSubstring: string,
  ) {
    this.page.on('request', (request) => {
      if (request.url().includes(this.urlSubstring)) {
        this.requests.push(request);
        this.urls.push(request.url());
      }
    });
  }

  get count(): number {
    return this.urls.length;
  }
}

/** Convenience factory: `const tracker = trackRequests(page, '/infinite_scroll/');` */
export function trackRequests(page: Page, urlSubstring: string): RequestTracker {
  return new RequestTracker(page, urlSubstring);
}
