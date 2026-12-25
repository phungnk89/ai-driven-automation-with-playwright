// spec: specs/broken-images.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Broken and Loaded Image Behavior', () => {
  test('Content images are exposed with role img and empty accessible names', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/broken_images and query `page.getByRole('img')`.
    await page.goto('/broken_images', { waitUntil: 'load' });
    const images = page.getByRole('img');

    // expect: getByRole('img') matches exactly 3 elements (the three content images); the hidden fork-me image is not included.
    await expect(images).toHaveCount(3);

    // expect: Each matched image has an empty accessible name (no alt text), and `page.getByAltText('Fork me on GitHub')` does not find any visible element.
    for (let index = 0; index < 3; index++) {
      await expect(images.nth(index)).toHaveAccessibleName('');
      expect(await images.nth(index).getAttribute('alt')).toBeNull();
    }
    await expect(page.getByAltText('Fork me on GitHub').filter({ visible: true })).toHaveCount(0);

    // expect: The three matched images correspond in order to src 'asdf.jpg', 'hjkl.jpg', and 'img/avatar-blank.jpg'.
    const sources: Array<string | null> = [];
    for (let index = 0; index < 3; index++) {
      sources.push(await images.nth(index).getAttribute('src'));
    }
    expect(sources).toEqual(['asdf.jpg', 'hjkl.jpg', 'img/avatar-blank.jpg']);
  });
});
