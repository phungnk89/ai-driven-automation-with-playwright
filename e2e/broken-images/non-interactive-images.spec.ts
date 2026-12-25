// spec: specs/broken-images.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Broken and Loaded Image Behavior', () => {
  test('Broken images are non-interactive while page links still work', async ({ page }) => {
    const navigations: string[] = [];
    const dialogs: string[] = [];
    page.on('framenavigated', (frame) => {
      if (frame === page.mainFrame()) navigations.push(frame.url());
    });
    page.on('dialog', (dialog) => {
      dialogs.push(dialog.message());
      void dialog.dismiss();
    });

    const firstImage = page.locator('.example img[src="asdf.jpg"]');
    const secondImage = page.locator('.example img[src="hjkl.jpg"]');

    await test.step('Navigate to https://the-internet.herokuapp.com/broken_images and click on img[src="asdf.jpg"], then on img[src="hjkl....', async () => {
      await page.goto('/broken_images', { waitUntil: 'load' });
      const navigationsBeforeClicks = navigations.length;
      await firstImage.click();
      await secondImage.click();

      // expect: No navigation or dialog occurs; the page URL remains https://the-internet.herokuapp.com/broken_images.
      expect(navigations.slice(navigationsBeforeClicks)).toEqual([]);
      expect(dialogs).toEqual([]);
      await expect(page).toHaveURL('/broken_images');

      // expect: Heading 'Broken Images' remains visible and neither image is wrapped in a link.
      await expect(
        page.locator('#content').getByRole('heading', { level: 3, name: 'Broken Images' }),
      ).toBeVisible();
      await expect(page.locator('.example a img')).toHaveCount(0);
      expect(await firstImage.evaluate((img) => img.closest('a') === null)).toBe(true);
      expect(await secondImage.evaluate((img) => img.closest('a') === null)).toBe(true);
    });

    await test.step("Click the 'The Internet: home' link, then navigate back to /broken_images.", async () => {
      await page.getByRole('link', { name: 'The Internet: home' }).click();

      // expect: After clicking home, the URL is https://the-internet.herokuapp.com/ and heading level 1 'Welcome to the-internet' is visible.
      await expect(page).toHaveURL('/');
      await expect(
        page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' }),
      ).toBeVisible();

      await page.goBack();

      // expect: After navigating back to /broken_images, heading 'Broken Images' is visible and the first two images are still unloaded (naturalWidth 0).
      await expect(page).toHaveURL('/broken_images');
      await expect(
        page.locator('#content').getByRole('heading', { level: 3, name: 'Broken Images' }),
      ).toBeVisible();
      await expect
        .poll(() => firstImage.evaluate((img) => (img as HTMLImageElement).naturalWidth))
        .toBe(0);
      await expect
        .poll(() => secondImage.evaluate((img) => (img as HTMLImageElement).naturalWidth))
        .toBe(0);
    });
  });
});
