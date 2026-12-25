// spec: specs/exit-intent.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Exit intent modal behavior', () => {
  test('Sensitivity boundary only triggers for clientY at or above 20', async ({ page }) => {
    const modal = page.locator('#ouibounce-modal');
    const pageFooter = page.locator('#page-footer');

    await test.step('Navigate to /exit_intent and dispatch mouseleave with clientY 21 on document.documentElement, then dispatch mouseleav...', async () => {
      await page.goto('/exit_intent');
      await page.locator('html').dispatchEvent('mouseleave', { clientY: 21 });
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing/negative assertion window from the spec
      await page.waitForTimeout(300);

      // expect: After clientY 21 the modal remains hidden and #page-footer stays visible.
      await expect(modal).toBeHidden();
      await expect(pageFooter).toBeVisible();

      await page.locator('html').dispatchEvent('mouseleave', { clientY: 100 });
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing/negative assertion window from the spec
      await page.waitForTimeout(300);

      // expect: After clientY 100 the modal remains hidden and no viewedOuibounceModal cookie is set.
      await expect(modal).toBeHidden();
      expect(await page.evaluate(() => document.cookie)).not.toContain('viewedOuibounceModal');
    });

    await test.step('On the same page dispatch mouseleave with clientY 20.', async () => {
      await page.locator('html').dispatchEvent('mouseleave', { clientY: 20 });

      // expect: #ouibounce-modal becomes visible, #page-footer is hidden, and the viewedOuibounceModal cookie is set.
      await expect(modal).toBeVisible({ timeout: 3000 });
      await expect(pageFooter).toBeHidden();
      expect(await page.evaluate(() => document.cookie)).toContain('viewedOuibounceModal=true');
    });

    await test.step('In a fresh navigation to /exit_intent, dispatch mouseleave with clientY -5 on document.documentElement.', async () => {
      await page.goto('/exit_intent');
      await expect(modal).toBeHidden();
      await page.locator('html').dispatchEvent('mouseleave', { clientY: -5 });

      // expect: #ouibounce-modal becomes visible and #page-footer is hidden, confirming negative clientY also triggers.
      await expect(modal).toBeVisible({ timeout: 3000 });
      await expect(pageFooter).toBeHidden();
    });
  });
});
