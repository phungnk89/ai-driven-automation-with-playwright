// spec: specs/broken-images.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

const ASDF_URL = fullUrl('/asdf.jpg');
const HJKL_URL = fullUrl('/hjkl.jpg');
const AVATAR_URL = fullUrl('/img/avatar-blank.jpg');

test.describe('Broken and Loaded Image Behavior', () => {
  test('Broken images remain broken across reload while the avatar stays loaded', async ({
    page,
  }) => {
    const responses = new Map<string, number[]>();
    page.on('response', (response) => {
      const url = response.url();
      if ([ASDF_URL, HJKL_URL, AVATAR_URL].includes(url)) {
        responses.set(url, [...(responses.get(url) ?? []), response.status()]);
      }
    });

    await test.step('Attach a response listener, navigate to https://the-internet.herokuapp.com/broken_images and wait for load.', async () => {
      await page.goto('/broken_images', { waitUntil: 'load' });

      // expect: asdf.jpg and hjkl.jpg return HTTP 404 and img/avatar-blank.jpg returns HTTP 200.
      await expect.poll(() => responses.get(ASDF_URL)?.[0]).toBe(404);
      await expect.poll(() => responses.get(HJKL_URL)?.[0]).toBe(404);
      await expect.poll(() => responses.get(AVATAR_URL)?.[0]).toBe(200);
    });

    await test.step('Reload the page (page.reload()) and wait for the load event and the image responses.', async () => {
      await page.reload({ waitUntil: 'load' });

      // expect: The reload re-requests /asdf.jpg (404), /hjkl.jpg (404), and /img/avatar-blank.jpg (200).
      await expect.poll(() => responses.get(ASDF_URL)?.[1]).toBe(404);
      await expect.poll(() => responses.get(HJKL_URL)?.[1]).toBe(404);
      await expect.poll(() => responses.get(AVATAR_URL)?.[1]).toBe(200);

      const asdfImage = page.locator('.example img[src="asdf.jpg"]');
      const hjklImage = page.locator('.example img[src="hjkl.jpg"]');
      const avatarImage = page.locator('.example img[src="img/avatar-blank.jpg"]');

      // expect: After reload, img[src="asdf.jpg"] and img[src="hjkl.jpg"] still have naturalWidth 0 and complete === true.
      await expect
        .poll(() => asdfImage.evaluate((img) => (img as HTMLImageElement).naturalWidth))
        .toBe(0);
      await expect(asdfImage).toHaveJSProperty('complete', true);
      await expect
        .poll(() => hjklImage.evaluate((img) => (img as HTMLImageElement).naturalWidth))
        .toBe(0);
      await expect(hjklImage).toHaveJSProperty('complete', true);

      // expect: After reload, img[src="img/avatar-blank.jpg"] still has naturalWidth 160 and complete === true.
      await expect
        .poll(() => avatarImage.evaluate((img) => (img as HTMLImageElement).naturalWidth))
        .toBe(160);
      await expect(avatarImage).toHaveJSProperty('complete', true);
    });
  });
});
