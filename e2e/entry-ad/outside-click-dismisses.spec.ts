// spec: specs/entry-ad.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Entry ad modal behavior', () => {
  test('Clicking the backdrop outside the modal dismisses it', async ({ page }) => {
    const modal = page.locator('#modal');
    const modalDialog = modal.locator('.modal');
    const underlay = modal.locator('.underlay');
    const pageFooter = page.locator('#page-footer');

    await test.step('Navigate to /entry_ad and wait for the modal to be visible.', async () => {
      await page.goto('/entry_ad');
      await expect(modal).toBeVisible({ timeout: 3000 });

      // expect: #modal is visible with the 600x400 .modal centered and the .underlay backdrop covering the viewport.
      await expect(modal).toBeVisible();
      await expect
        .poll(async () => {
          const box = await modalDialog.boundingBox();
          return box ? `${Math.round(box.width)}x${Math.round(box.height)}` : '';
        })
        .toBe('600x400');
      const viewport = page.viewportSize();
      expect(viewport).not.toBeNull();
      const dialogBox = await modalDialog.boundingBox();
      expect(dialogBox).not.toBeNull();
      expect(
        Math.abs(dialogBox!.x + dialogBox!.width / 2 - viewport!.width / 2),
      ).toBeLessThanOrEqual(2);
      expect(
        Math.abs(dialogBox!.y + dialogBox!.height / 2 - viewport!.height / 2),
      ).toBeLessThanOrEqual(2);
      const underlayBox = await underlay.boundingBox();
      expect(underlayBox).not.toBeNull();
      expect(Math.round(underlayBox!.width)).toBe(viewport!.width);
      expect(Math.round(underlayBox!.height)).toBe(viewport!.height);
    });

    await test.step('Click outside the modal dialog on the underlay backdrop, e.g. page.mouse.click(10, 300) (avoid the top-left home-link...', async () => {
      const clickTargetClass = await page.evaluate(() => {
        const element = document.elementFromPoint(10, 300);
        return element?.className ?? '';
      });
      expect(clickTargetClass).toContain('underlay');

      const responsePromise = page.waitForResponse(
        (response) =>
          response.url().endsWith('/entry_ad') && response.request().method() === 'POST',
      );
      await page.mouse.click(10, 300);

      // expect: The click targets .underlay and bubbles to body, sending POST /entry_ad (HTTP 200).
      const response = await responsePromise;
      expect(response.status()).toBe(200);

      // expect: #modal becomes hidden.
      await expect(modal).toBeHidden();

      // expect: #page-footer becomes visible again.
      await expect(pageFooter).toBeVisible();
    });
  });
});
