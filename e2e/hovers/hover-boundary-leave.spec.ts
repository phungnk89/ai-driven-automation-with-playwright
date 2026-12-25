// spec: specs/hovers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Figure hover interactions', () => {
  test('Pointer inside the figure keeps the caption open and leaving hides it', async ({
    page,
  }) => {
    // 1. Navigate to /hovers and hover the first figure.
    await page.goto('/hovers');
    const firstFigure = page.locator('.figure').nth(0);
    const captions = page.locator('.figcaption');
    await firstFigure.hover();

    // expect: The first caption is visible.
    await expect(captions.nth(0)).toBeVisible();

    // 2. Move the pointer onto the caption area (e.g. center of `.figure` nth 0 `.figcaption`) and then onto its 'View profile' link.
    const captionBox = await captions.nth(0).boundingBox();
    if (!captionBox) throw new Error('First caption has no bounding box');
    await page.mouse.move(
      captionBox.x + captionBox.width / 2,
      captionBox.y + captionBox.height / 2,
    );

    // expect: The first caption remains visible while the pointer is over the caption.
    await expect(captions.nth(0)).toBeVisible();

    const link = firstFigure.getByRole('link', { name: 'View profile' });
    const linkBox = await link.boundingBox();
    if (!linkBox) throw new Error('View profile link has no bounding box');
    await page.mouse.move(linkBox.x + linkBox.width / 2, linkBox.y + linkBox.height / 2);

    // expect: The first caption remains visible while the pointer is over the 'View profile' link (the link stays hovered/clickable).
    await expect(captions.nth(0)).toBeVisible();
    await expect(link).toBeVisible();

    // 3. Move the pointer to a neutral point outside all figures (e.g. `page.mouse.move(900, 500)`).
    await page.mouse.move(900, 500);

    // expect: All three captions are hidden again.
    for (let i = 0; i < 3; i++) {
      await expect(captions.nth(i)).toBeHidden();
    }
    // expect: `getByRole('link', { name: 'View profile' })` matches 0 elements.
    await expect(page.getByRole('link', { name: 'View profile' })).toHaveCount(0);

    // 4. Move the pointer to the right-hand padding inside a figure box but outside the image (e.g. figure box x + width - 2, y + height - 2).
    const figureBox = await firstFigure.boundingBox();
    if (!figureBox) throw new Error('First figure has no bounding box');
    await page.mouse.move(figureBox.x + figureBox.width - 2, figureBox.y + figureBox.height - 2);

    // expect: That figure's caption becomes visible again (the `:hover` applies to the whole `.figure` box, not only the image).
    await expect(captions.nth(0)).toBeVisible();
  });
});
