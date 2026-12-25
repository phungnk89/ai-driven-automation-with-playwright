// spec: specs/broken-images.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page Structure and Image Markup', () => {
  test('Fork-me GitHub image is present in the DOM but hidden', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/broken_images and locate `img[alt="Fork me on GitHub"]`.
    await page.goto('/broken_images');
    const forkMeImage = page.locator('img[alt="Fork me on GitHub"]');

    // expect: The image exists in the DOM with src '/img/forkme_right_sauce.svg' and is complete.
    await expect(forkMeImage).toHaveCount(1);
    await expect(forkMeImage).toHaveAttribute('src', '/img/forkme_right_sauce.svg');
    await expect(forkMeImage).toHaveJSProperty('complete', true);

    // expect: Its ancestor `<nav aria-label="Source code">` has computed display 'none'.
    const nav = forkMeImage.locator('xpath=ancestor::nav[@aria-label="Source code"]');
    await expect(nav).toHaveCount(1);
    await expect(nav).toHaveCSS('display', 'none');

    // expect: The image is not visible: its bounding box is 0x0 and Playwright `isVisible()` returns false.
    const box = await forkMeImage.boundingBox();
    expect(box === null || (box.width === 0 && box.height === 0)).toBe(true);
    await expect(forkMeImage).toBeHidden();

    // expect: `page.locator('img').count()` is 4 while `page.locator('.example img').count()` is 3.
    await expect(page.locator('img')).toHaveCount(4);
    await expect(page.locator('.example img')).toHaveCount(3);
  });
});
