// spec: specs/broken-images.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

// From accessibility-names.spec.ts
test.describe('accessibility-names', () => {
  test.describe('Broken and Loaded Image Behavior', () => {
    test('@regression Content images are exposed with role img and empty accessible names', async ({
      page,
    }) => {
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
});

// From content-image-markup.spec.ts
test.describe('content-image-markup', () => {
  test.describe('Page Structure and Image Markup', () => {
    test('@regression Three content images use the expected sources and have no alt text', async ({
      page,
    }) => {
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
});

// From css-layout-boxes.spec.ts
test.describe('css-layout-boxes', () => {
  test.describe('Broken and Loaded Image Behavior', () => {
    test('@regression Broken images keep their 120x90 CSS layout boxes', async ({ page }) => {
      let firstBox: { x: number; y: number; width: number; height: number } | null;
      let secondBox: { x: number; y: number; width: number; height: number } | null;
      let avatarBox: { x: number; y: number; width: number; height: number } | null;

      await test.step('Navigate to https://the-internet.herokuapp.com/broken_images and read the bounding boxes of the three .example img el...', async () => {
        await page.goto('/broken_images', { waitUntil: 'load' });
        const firstImage = page.locator('.example img[src="asdf.jpg"]');
        const secondImage = page.locator('.example img[src="hjkl.jpg"]');
        const avatarImage = page.locator('.example img[src="img/avatar-blank.jpg"]');
        await expect(page.locator('.example img')).toHaveCount(3);

        firstBox = await firstImage.boundingBox();
        secondBox = await secondImage.boundingBox();
        avatarBox = await avatarImage.boundingBox();
        expect(firstBox).not.toBeNull();
        expect(secondBox).not.toBeNull();
        expect(avatarBox).not.toBeNull();

        // expect: img[src="asdf.jpg"] has a bounding box of width 120 and height 90.
        expect(firstBox!.width).toBe(120);
        expect(firstBox!.height).toBe(90);

        // expect: img[src="hjkl.jpg"] has a bounding box of width 120 and height 90.
        expect(secondBox!.width).toBe(120);
        expect(secondBox!.height).toBe(90);

        // expect: img[src="img/avatar-blank.jpg"] has a bounding box of width 120 and height 90 (natural 160x160 scaled by the page CSS).
        expect(avatarBox!.width).toBe(120);
        expect(avatarBox!.height).toBe(90);
      });

      await test.step('Compare the vertical positions of the three images.', async () => {
        // expect: All three images share the same top coordinate and sit side by side on one row in DOM order (asdf.jpg left of hjkl.jpg, left of avatar-blank.jpg), each with a non-zero width and height.
        expect(secondBox!.y).toBeCloseTo(firstBox!.y, 1);
        expect(avatarBox!.y).toBeCloseTo(firstBox!.y, 1);
        expect(firstBox!.x).toBeLessThan(secondBox!.x);
        expect(secondBox!.x).toBeLessThan(avatarBox!.x);
        for (const box of [firstBox!, secondBox!, avatarBox!]) {
          expect(box.width).toBeGreaterThan(0);
          expect(box.height).toBeGreaterThan(0);
        }
      });
    });
  });
});

// From hidden-fork-me-image.spec.ts
test.describe('hidden-fork-me-image', () => {
  test.describe('Page Structure and Image Markup', () => {
    test('@regression Fork-me GitHub image is present in the DOM but hidden', async ({ page }) => {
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
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Page Structure and Image Markup', () => {
    test('@regression Initial page structure and headings', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/broken_images.', async () => {
        await page.goto('/broken_images');

        // expect: The page URL is https://the-internet.herokuapp.com/broken_images and the page title is 'The Internet'.
        await expect(page).toHaveURL('/broken_images');
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 'Broken Images' is visible inside #content.
        await expect(
          page.locator('#content').getByRole('heading', { level: 3, name: 'Broken Images' }),
        ).toBeVisible();

        // expect: The #content region contains no paragraph elements.
        await expect(page.locator('#content p')).toHaveCount(0);

        // expect: The footer text 'Powered by Elemental Selenium and Sauce Labs' is visible.
        await expect(page.getByRole('contentinfo')).toContainText(
          'Powered by Elemental Selenium and Sauce Labs',
        );
      });

      await test.step('Inspect the header and footer links.', async () => {
        // expect: Link 'Skip to content' has href '#content'.
        await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
          'href',
          '#content',
        );

        // expect: Link 'The Internet: home' has href '/' and aria-label 'The Internet: home'.
        const homeLink = page.getByRole('link', { name: 'The Internet: home' });
        await expect(homeLink).toHaveAttribute('href', '/');
        await expect(homeLink).toHaveAttribute('aria-label', 'The Internet: home');

        // expect: Link 'Elemental Selenium' has href 'https://elementalselenium.com/' and target '_blank'.
        const footer = page.getByRole('contentinfo');
        await expect(footer.getByRole('link', { name: 'Elemental Selenium' })).toHaveAttribute(
          'href',
          'https://elementalselenium.com/',
        );
        await expect(footer.getByRole('link', { name: 'Elemental Selenium' })).toHaveAttribute(
          'target',
          '_blank',
        );

        // expect: Link 'Sauce Labs' has href 'https://saucelabs.com/' and target '_blank'.
        await expect(footer.getByRole('link', { name: 'Sauce Labs' })).toHaveAttribute(
          'href',
          'https://saucelabs.com/',
        );
        await expect(footer.getByRole('link', { name: 'Sauce Labs' })).toHaveAttribute(
          'target',
          '_blank',
        );
      });
    });
  });
});

// From load-state.spec.ts
test.describe('load-state', () => {
  test.describe('Broken and Loaded Image Behavior', () => {
    test('@regression Two broken images fail to load while the avatar image loads', async ({
      page,
    }) => {
      await test.step("Navigate to https://the-internet.herokuapp.com/broken_images and wait for the page 'load' event.", async () => {
        await page.goto('/broken_images', { waitUntil: 'load' });
        const contentImages = page.locator('.example img');
        await expect(contentImages).toHaveCount(3);

        // expect: All three .example img elements report complete === true.
        for (let index = 0; index < 3; index++) {
          await expect(contentImages.nth(index)).toHaveJSProperty('complete', true);
        }
      });

      await test.step('Read naturalWidth and naturalHeight for each .example img element.', async () => {
        const brokenImage = page.locator('.example img[src="asdf.jpg"]');
        const secondBrokenImage = page.locator('.example img[src="hjkl.jpg"]');
        const avatarImage = page.locator('.example img[src="img/avatar-blank.jpg"]');

        // expect: img[src="asdf.jpg"] has naturalWidth 0 and naturalHeight 0.
        await expect
          .poll(() => brokenImage.evaluate((img) => (img as HTMLImageElement).naturalWidth))
          .toBe(0);
        await expect
          .poll(() => brokenImage.evaluate((img) => (img as HTMLImageElement).naturalHeight))
          .toBe(0);

        // expect: img[src="hjkl.jpg"] has naturalWidth 0 and naturalHeight 0.
        await expect
          .poll(() => secondBrokenImage.evaluate((img) => (img as HTMLImageElement).naturalWidth))
          .toBe(0);
        await expect
          .poll(() => secondBrokenImage.evaluate((img) => (img as HTMLImageElement).naturalHeight))
          .toBe(0);

        // expect: img[src="img/avatar-blank.jpg"] has naturalWidth 160 and naturalHeight 160 (naturalWidth greater than 0), proving it loaded successfully.
        await expect
          .poll(() => avatarImage.evaluate((img) => (img as HTMLImageElement).naturalWidth))
          .toBe(160);
        await expect
          .poll(() => avatarImage.evaluate((img) => (img as HTMLImageElement).naturalHeight))
          .toBe(160);
        expect(
          await avatarImage.evaluate((img) => (img as HTMLImageElement).naturalWidth),
        ).toBeGreaterThan(0);
      });
    });
  });
});

// From network-statuses.spec.ts
test.describe('network-statuses', () => {
  interface ImageResponse {
    status: number;
    method: string;
  }

  test.describe('Broken and Loaded Image Behavior', () => {
    test('@regression Broken image requests return 404 and the valid images return 200', async ({
      page,
    }) => {
      const imageResponses = new Map<string, ImageResponse>();
      page.on('response', (response) => {
        const url = response.url();
        if (url.endsWith('.jpg') || url.endsWith('.svg')) {
          imageResponses.set(url, {
            status: response.status(),
            method: response.request().method(),
          });
        }
      });

      // 1. Attach a response listener for image requests, then navigate to https://the-internet.herokuapp.com/broken_images and wait for the load event.
      await page.goto('/broken_images', { waitUntil: 'load' });

      // expect: A GET request for https://the-internet.herokuapp.com/asdf.jpg returns HTTP 404.
      await expect.poll(() => imageResponses.get(fullUrl('/asdf.jpg'))?.status).toBe(404);
      expect(imageResponses.get(fullUrl('/asdf.jpg'))?.method).toBe('GET');

      // expect: A GET request for https://the-internet.herokuapp.com/hjkl.jpg returns HTTP 404.
      await expect.poll(() => imageResponses.get(fullUrl('/hjkl.jpg'))?.status).toBe(404);
      expect(imageResponses.get(fullUrl('/hjkl.jpg'))?.method).toBe('GET');

      // expect: A GET request for https://the-internet.herokuapp.com/img/avatar-blank.jpg returns HTTP 200.
      await expect
        .poll(() => imageResponses.get(fullUrl('/img/avatar-blank.jpg'))?.status)
        .toBe(200);
      expect(imageResponses.get(fullUrl('/img/avatar-blank.jpg'))?.method).toBe('GET');

      // expect: A GET request for https://the-internet.herokuapp.com/img/forkme_right_sauce.svg returns HTTP 200.
      await expect
        .poll(() => imageResponses.get(fullUrl('/img/forkme_right_sauce.svg'))?.status)
        .toBe(200);
      expect(imageResponses.get(fullUrl('/img/forkme_right_sauce.svg'))?.method).toBe('GET');
    });
  });
});

// From non-interactive-images.spec.ts
test.describe('non-interactive-images', () => {
  test.describe('Broken and Loaded Image Behavior', () => {
    test('@regression Broken images are non-interactive while page links still work', async ({
      page,
    }) => {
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
});

// From reload-state.spec.ts
test.describe('reload-state', () => {
  const ASDF_URL = fullUrl('/asdf.jpg');
  const HJKL_URL = fullUrl('/hjkl.jpg');
  const AVATAR_URL = fullUrl('/img/avatar-blank.jpg');

  test.describe('Broken and Loaded Image Behavior', () => {
    test('@regression Broken images remain broken across reload while the avatar stays loaded', async ({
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
});
