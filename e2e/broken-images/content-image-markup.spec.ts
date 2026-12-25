// spec: specs/broken-images.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page Structure and Image Markup', () => {
  test('Three content images use the expected sources and have no alt text', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/broken_images and inspect the images inside .example.', async () => {
      await page.goto('/broken_images');
      const exampleImages = page.locator('.example img');

      // expect: Exactly three images exist inside .example.
      await expect(exampleImages).toHaveCount(3);

      // expect: Their src attributes are, in DOM order, 'asdf.jpg', 'hjkl.jpg', and 'img/avatar-blank.jpg'.
      await expect(exampleImages).toHaveCount(3);
      const sources = await exampleImages.evaluateAll((images) =>
        images.map((img) => img.getAttribute('src')),
      );
      expect(sources).toEqual(['asdf.jpg', 'hjkl.jpg', 'img/avatar-blank.jpg']);

      // expect: None of the three images has an alt attribute, id, or class.
      const attributes = await exampleImages.evaluateAll((images) =>
        images.map((img) => ({
          alt: img.getAttribute('alt'),
          id: img.getAttribute('id'),
          className: img.getAttribute('class'),
        })),
      );
      expect(attributes).toEqual([
        { alt: null, id: null, className: null },
        { alt: null, id: null, className: null },
        { alt: null, id: null, className: null },
      ]);
    });

    await test.step("Inspect all images on the page with `page.locator('img')` and check the GitHub fork-me image.", async () => {
      // expect: Four img elements exist in the DOM in total.
      await expect(page.locator('img')).toHaveCount(4);

      // expect: The fourth is `img[alt="Fork me on GitHub"]` with src '/img/forkme_right_sauce.svg', located inside the `<nav aria-label="Source code">`.
      const forkMeImage = page.locator('img[alt="Fork me on GitHub"]');
      await expect(forkMeImage).toHaveCount(1);
      await expect(forkMeImage).toHaveAttribute('src', '/img/forkme_right_sauce.svg');
      await expect(page.locator('nav[aria-label="Source code"] img')).toHaveCount(1);
      await expect(
        page.locator('nav[aria-label="Source code"] img[alt="Fork me on GitHub"]'),
      ).toHaveCount(1);

      // expect: All .example img elements match via `img[src="asdf.jpg"]`, `img[src="hjkl.jpg"]`, and `img[src="img/avatar-blank.jpg"]`.
      await expect(page.locator('.example img[src="asdf.jpg"]')).toHaveCount(1);
      await expect(page.locator('.example img[src="hjkl.jpg"]')).toHaveCount(1);
      await expect(page.locator('.example img[src="img/avatar-blank.jpg"]')).toHaveCount(1);
    });
  });
});
