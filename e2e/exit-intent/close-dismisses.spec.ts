// spec: specs/exit-intent.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Exit intent modal behavior', () => {
  test('Close control dismisses the modal and disables further triggers in the same page load', async ({
    page,
  }) => {
    const modal = page.locator('#ouibounce-modal');
    const pageFooter = page.locator('#page-footer');
    const backendRequests: string[] = [];
    page.on('request', (request) => {
      try {
        const url = new URL(request.url());
        if (
          url.origin === '' &&
          (request.method() === 'POST' ||
            request.resourceType() === 'xhr' ||
            request.resourceType() === 'fetch')
        ) {
          backendRequests.push(`${request.method()} ${url.pathname}`);
        }
      } catch {
        // Ignore unparseable URLs.
      }
    });

    await test.step("Navigate to /exit_intent, trigger the modal via mouseleave, then click the text 'Close' in #ouibounce-modal .modal-fo...", async () => {
      await page.goto('/exit_intent');
      await page.locator('html').dispatchEvent('mouseleave', { clientY: 0 });
      await expect(modal).toBeVisible({ timeout: 3000 });
      backendRequests.length = 0;
      await modal.locator('.modal-footer').click();

      // expect: #ouibounce-modal becomes hidden (display none).
      await expect(modal).toBeHidden();
      await expect(modal).toHaveCSS('display', 'none');

      // expect: #page-footer becomes visible again.
      await expect(pageFooter).toBeVisible();

      // expect: No POST or XHR request is sent when closing; page URL remains /exit_intent.
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing/negative assertion window from the spec
      await page.waitForTimeout(300);
      expect(backendRequests).toHaveLength(0);
      await expect(page).toHaveURL('/exit_intent');
    });

    await test.step('Trigger another mouseleave on document.documentElement with clientY 0 and wait about 200 ms.', async () => {
      await page.locator('html').dispatchEvent('mouseleave', { clientY: 0 });
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing/negative assertion window from the spec
      await page.waitForTimeout(200);

      // expect: #ouibounce-modal remains hidden and #page-footer stays visible (ouibounce removed its listeners after firing).
      await expect(modal).toBeHidden();
      await expect(pageFooter).toBeVisible();

      // expect: The viewedOuibounceModal cookie remains present.
      expect(await page.evaluate(() => document.cookie)).toContain('viewedOuibounceModal=true');
    });
  });
});
