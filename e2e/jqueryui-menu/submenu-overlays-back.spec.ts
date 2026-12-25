// spec: specs/jqueryui-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Link navigation, downloads and overlay behavior', () => {
  test('Open Downloads submenu overlays and blocks Back to JQuery UI', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });

    const enabledLink = page.locator('#menu > li > a', { hasText: /^Enabled$/ });
    const downloadsLink = page.locator('#menu a', { hasText: /^Downloads$/ });
    const backLink = page.locator('#menu a', { hasText: /^Back to JQuery UI$/ });
    const pdfLink = page.locator('#menu a', { hasText: /^PDF$/ });
    const csvLink = page.locator('#menu a', { hasText: /^CSV$/ });
    const excelLink = page.locator('#menu a', { hasText: /^Excel$/ });

    await test.step("Navigate to /jqueryui/menu at 1280x720, hover 'Enabled', wait for 'Downloads' visible, hover 'Downloads', wait for 'P...", async () => {
      await page.goto('/jqueryui/menu');
      await enabledLink.hover();
      await expect(downloadsLink).toBeVisible();
      await downloadsLink.hover();
      await expect(pdfLink).toBeVisible();
      await expect(csvLink).toBeVisible();
      await expect(excelLink).toBeVisible();

      // expect: 'Back to JQuery UI' is still visible and 'PDF' is visible.
      await expect(backLink).toBeVisible();
      await expect(pdfLink).toBeVisible();

      // expect: The PDF link box (about x=166, y=355, 144x30) overlaps the Back to JQuery UI box (about x=162, y=356, 144x57).
      const pdfBox = await pdfLink.boundingBox();
      const backBox = await backLink.boundingBox();
      expect(pdfBox).not.toBeNull();
      expect(backBox).not.toBeNull();
      expect(pdfBox!.x).toBeGreaterThanOrEqual(backBox!.x);
      expect(pdfBox!.x).toBeLessThan(backBox!.x + backBox!.width);
      expect(pdfBox!.y).toBeLessThan(backBox!.y + backBox!.height);
      expect(backBox!.y).toBeLessThan(pdfBox!.y + pdfBox!.height);
      expect(pdfBox!.width).toBeCloseTo(144, 0);
      expect(backBox!.width).toBeCloseTo(144, 0);
      expect(pdfBox!.height).toBeGreaterThan(25);
      expect(pdfBox!.height).toBeLessThan(40);
      expect(backBox!.height).toBeGreaterThan(45);
      expect(backBox!.height).toBeLessThan(70);
    });

    await test.step("Attempt `click({ timeout: 1500 })` on 'Back to JQuery UI' (catching the error).", async () => {
      let clickError: Error | undefined;
      try {
        await backLink.click({ timeout: 1500 });
      } catch (error) {
        clickError = error as Error;
      }

      // expect: The click rejects/times out because the PDF link intercepts pointer events (error log mentions PDF and 'intercepts pointer events').
      expect(clickError).toBeDefined();
      expect(clickError?.message).toMatch(/PDF/);
      expect(clickError?.message).toMatch(/intercepts pointer events/i);

      // expect: Page URL stays https://the-internet.herokuapp.com/jqueryui/menu and the heading remains 'JQueryUI - Menu'.
      await expect(page).toHaveURL('/jqueryui/menu');
      await expect(page.getByRole('heading', { name: 'JQueryUI - Menu', level: 3 })).toBeVisible();

      // expect: 'PDF', 'CSV', 'Excel' and 'Back to JQuery UI' remain visible (nothing was activated).
      for (const locator of [pdfLink, csvLink, excelLink, backLink]) {
        await expect(locator).toBeVisible();
      }
    });

    await test.step("Move the pointer to a neutral point outside the menu and wait ~500 ms; then navigate to /jqueryui/menu fresh, hover '...", async () => {
      await page.mouse.move(900, 500);
      await page.goto('/jqueryui/menu');
      await enabledLink.hover();

      // expect: Back to JQuery UI is now unobstructed (no third-level submenu open).
      await expect(backLink).toBeVisible();
      await expect(pdfLink).toBeHidden();
      await expect(csvLink).toBeHidden();
      await expect(excelLink).toBeHidden();

      // expect: Clicking it with `waitForURL('**/jqueryui')` succeeds and navigates to https://the-internet.herokuapp.com/jqueryui.
      await Promise.all([page.waitForURL('**/jqueryui'), backLink.click()]);
      await expect(page).toHaveURL('/jqueryui');
    });
  });
});
