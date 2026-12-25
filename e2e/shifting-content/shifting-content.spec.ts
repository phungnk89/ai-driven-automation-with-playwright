// spec: specs/shifting-content.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import {
  expectListStructure,
  expectMenuLinks,
  MENU_HREFS,
  MENU_TEXTS,
  readListLines,
  SORTED_LIST_LINES,
  waitForLoadedImage,
} from '../../utils/shiftingContent';

// From shifting-content-ignored-params-404.spec.ts
test.describe('shifting-content-ignored-params-404', () => {
  test.describe('Shifting Content', () => {
    test('@regression Index query parameters are ignored and unknown subpaths return 404', async ({
      page,
    }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content?mode=menu&time=2&pixel_shift=100.', async () => {
        await page.goto('/shifting_content?mode=menu&time=2&pixel_shift=100');

        // expect: URL retains the query string.
        await expect(page).toHaveURL('/shifting_content?mode=menu&time=2&pixel_shift=100');

        // expect: Heading is still 'Shifting Content' with the same three variant links.
        await expect(
          page.getByRole('heading', { name: 'Shifting Content', level: 3 }),
        ).toBeVisible();
        const links = page.locator('#content a');
        await expect(links).toHaveCount(3);
        await expect(links).toHaveText([
          'Example 1: Menu Element',
          'Example 2: An image',
          'Example 3: List',
        ]);
        expect(await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual([
          '/shifting_content/menu',
          '/shifting_content/image',
          '/shifting_content/list',
        ]);

        // expect: No image, menu list, or shifted list content appears on the index page.
        await expect(page.locator('#content img')).toHaveCount(0);
        await expect(page.locator('#content ul')).toHaveCount(0);
        await expect(page.locator('#content li')).toHaveCount(0);
        await expect(page.locator('#content .shift')).toHaveCount(0);
        await expect(page.locator('#content .large-6')).toHaveCount(0);
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content/nope.', async () => {
        const response = await page.goto('/shifting_content/nope');

        // expect: Response status is 404.
        expect(response?.status()).toBe(404);

        // expect: URL remains https://the-internet.herokuapp.com/shifting_content/nope.
        await expect(page).toHaveURL('/shifting_content/nope');

        // expect: No 'Shifting Content' heading or variant links are present.
        await expect(page.getByRole('heading', { name: 'Shifting Content' })).toHaveCount(0);
        await expect(page.getByRole('link', { name: /Example [123]:/ })).toHaveCount(0);
        await expect(page.locator('#content a')).toHaveCount(0);
      });
    });
  });
});

// From shifting-content-image-default-shift.spec.ts
test.describe('shifting-content-image-default-shift', () => {
  test.describe('Shifting Content', () => {
    test('@regression Image page structure and default alternating shift', async ({ page }) => {
      let img: import('@playwright/test').Locator;
      let firstX: number;

      await test.step('Set viewport to 1280x800 and navigate to https://the-internet.herokuapp.com/shifting_content/image (fresh session).', async () => {
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.goto('/shifting_content/image');

        // expect: Heading 'Shifting Content: Image' is visible.
        await expect(
          page.getByRole('heading', { name: 'Shifting Content: Image', level: 3 }),
        ).toBeVisible();

        // expect: Helper links point to /shifting_content/image?mode=random, ?pixel_shift=100, ?mode=random&pixel_shift=100, and ?image_type=simple.
        const helpers = page.locator('#content .example p a');
        await expect(helpers).toHaveCount(4);
        await expect(helpers).toHaveText(['click here', 'click here', 'click here', 'click here']);
        expect(
          await helpers.evaluateAll((els) => els.map((el) => el.getAttribute('href'))),
        ).toEqual([
          '/shifting_content/image?mode=random',
          '/shifting_content/image?pixel_shift=100',
          '/shifting_content/image?mode=random&pixel_shift=100',
          '/shifting_content/image?image_type=simple',
        ]);

        // expect: .example img exists with class shift, src '/img/avatar.jpg', empty alt text.
        img = page.locator('.example img');
        await expect(img).toHaveCount(1);
        await expect(img).toHaveClass(/\bshift\b/);
        await expect(img).toHaveAttribute('src', '/img/avatar.jpg');
        expect(await img.evaluate((el) => el.getAttribute('alt') ?? '')).toBe('');
      });

      await test.step('Wait for the image to load and inspect it.', async () => {
        // expect: Image is visible and loaded (naturalWidth 200, naturalHeight 200, complete true).
        await waitForLoadedImage(img, 200, 200);
        await expect(img).toBeVisible();

        // expect: On this first load the image computes left: 0px with x coordinate X.
        await expect.poll(() => img.evaluate((el) => getComputedStyle(el).left)).toBe('0px');
        firstX = await img.evaluate((el) => el.getBoundingClientRect().x);
      });

      await test.step('Reload the page (wait for load each time).', async () => {
        await page.reload();

        // expect: Image computes left: -25px and its x coordinate is X minus 25.
        await waitForLoadedImage(img, 200, 200);
        await expect.poll(() => img.evaluate((el) => getComputedStyle(el).left)).toBe('-25px');
        const secondX = await img.evaluate((el) => el.getBoundingClientRect().x);
        expect(Math.abs(firstX - secondX - 25)).toBeLessThanOrEqual(1);

        // expect: Image remains loaded at natural size 200×200.
        expect(await img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(200);
        expect(await img.evaluate((el: HTMLImageElement) => el.naturalHeight)).toBe(200);
      });

      await test.step('Reload once more.', async () => {
        await page.reload();

        // expect: Image computes left: 0px and its x coordinate returns to X.
        await waitForLoadedImage(img, 200, 200);
        await expect.poll(() => img.evaluate((el) => getComputedStyle(el).left)).toBe('0px');
        const thirdX = await img.evaluate((el) => el.getBoundingClientRect().x);
        expect(Math.abs(thirdX - firstX)).toBeLessThanOrEqual(1);
      });
    });
  });
});

// From shifting-content-image-params.spec.ts
test.describe('shifting-content-image-params', () => {
  const SIMPLE_SRC = '/img/avatars/Original-Facebook-Geek-Profile-Avatar-2.jpg';

  test.describe('Shifting Content', () => {
    test('@regression Image query parameters: pixel_shift, mode, image_type=simple, and invalid values', async ({
      page,
      context,
    }) => {
      const img = page.locator('.example img');
      const left = () => img.evaluate((el) => getComputedStyle(el).left);
      const xCoord = () => img.evaluate((el) => el.getBoundingClientRect().x);

      await test.step('In a fresh session navigate to https://the-internet.herokuapp.com/shifting_content/image?pixel_shift=100, wait for th...', async () => {
        await page.goto('/shifting_content/image?pixel_shift=100');
        await waitForLoadedImage(img, 200, 200);

        // expect: Image is /img/avatar.jpg with computed left '0px' on the first load.
        await expect(img).toHaveAttribute('src', '/img/avatar.jpg');
        await expect.poll(left).toBe('0px');
        const firstX = await xCoord();

        // expect: After a reload, image computes left: -100px and its x coordinate is roughly 100px less (allow ±1px rounding); a further reload returns it to '0px'.
        await page.reload();
        await waitForLoadedImage(img, 200, 200);
        await expect.poll(left).toBe('-100px');
        expect(Math.abs(firstX - (await xCoord()) - 100)).toBeLessThanOrEqual(1);
        await page.reload();
        await waitForLoadedImage(img, 200, 200);
        await expect.poll(left).toBe('0px');
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content/image?image_type=simple and wait for the image.', async () => {
        // Reset the session so the simple-image checks start from a fresh first load.
        await context.clearCookies();
        await page.goto('/shifting_content/image?image_type=simple');
        await waitForLoadedImage(img);

        // expect: Image src becomes '/img/avatars/Original-Facebook-Geek-Profile-Avatar-2.jpg' with natural size 267×269.
        await expect(img).toHaveAttribute('src', SIMPLE_SRC);
        await waitForLoadedImage(img, 267, 269);

        // expect: Image still has class shift; first load computes left: 0px, and after reload computes left: -25px.
        await expect(img).toHaveClass(/\bshift\b/);
        await expect.poll(left).toBe('0px');
        await page.reload();
        await waitForLoadedImage(img, 267, 269);
        await expect.poll(left).toBe('-25px');
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content/image?image_type=simple&pixel_shift=100, wait for the...', async () => {
        await page.goto('/shifting_content/image?image_type=simple&pixel_shift=100');
        await waitForLoadedImage(img, 267, 269);
        for (let i = 0; i < 4; i++) {
          if (i > 0) {
            await page.reload();
            await waitForLoadedImage(img, 267, 269);
          }

          // expect: Image src is the simple-image URL and computed left is either '0px' or '-100px' on each load.
          await expect(img).toHaveAttribute('src', SIMPLE_SRC);
          expect(['0px', '-100px']).toContain(await left());
        }
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content/image?pixel_shift=abc and check three consecutive loads.', async () => {
        await page.goto('/shifting_content/image?pixel_shift=abc');
        await waitForLoadedImage(img, 200, 200);
        for (let i = 0; i < 3; i++) {
          if (i > 0) {
            await page.reload();
            await waitForLoadedImage(img, 200, 200);
          }

          // expect: Image computes left: 0px on all three loads and remains the default '/img/avatar.jpg' image.
          await expect.poll(left).toBe('0px');
          await expect(img).toHaveAttribute('src', '/img/avatar.jpg');
        }
      });
    });
  });
});

// From shifting-content-index.spec.ts
test.describe('shifting-content-index', () => {
  test.describe('Shifting Content', () => {
    test('@regression Index page content and links to the three variants', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content.', async () => {
        await page.goto('/shifting_content');

        // expect: Page title is 'The Internet' and heading 'Shifting Content' is visible.
        await expect(page).toHaveTitle('The Internet');
        await expect(
          page.getByRole('heading', { name: 'Shifting Content', level: 3 }),
        ).toBeVisible();

        // expect: The explanatory paragraph about elements shifting a few pixels on each page load is visible.
        const paragraph = page.locator('#content .example p');
        await expect(paragraph).toBeVisible();
        await expect(paragraph).toContainText(
          'elements on a page shifting a few pixels in either direction on each page load',
        );

        // expect: #content contains exactly three links: 'Example 1: Menu Element', 'Example 2: An image', and 'Example 3: List'.
        const links = page.locator('#content a');
        await expect(links).toHaveCount(3);
        await expect(links).toHaveText([
          'Example 1: Menu Element',
          'Example 2: An image',
          'Example 3: List',
        ]);

        // expect: Their hrefs are '/shifting_content/menu', '/shifting_content/image', and '/shifting_content/list' respectively.
        expect(await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual([
          '/shifting_content/menu',
          '/shifting_content/image',
          '/shifting_content/list',
        ]);
      });

      await test.step("Click 'Example 1: Menu Element'.", async () => {
        await page.getByRole('link', { name: 'Example 1: Menu Element' }).click();

        // expect: URL becomes https://the-internet.herokuapp.com/shifting_content/menu.
        await expect(page).toHaveURL('/shifting_content/menu');

        // expect: Heading 'Shifting Content: Menu Element' is visible.
        await expect(
          page.getByRole('heading', { name: 'Shifting Content: Menu Element', level: 3 }),
        ).toBeVisible();
      });

      await test.step("Return to https://the-internet.herokuapp.com/shifting_content and click 'Example 2: An image'.", async () => {
        await page.goto('/shifting_content');
        await page.getByRole('link', { name: 'Example 2: An image' }).click();

        // expect: URL is https://the-internet.herokuapp.com/shifting_content/image and heading 'Shifting Content: Image' is visible.
        await expect(page).toHaveURL('/shifting_content/image');
        await expect(
          page.getByRole('heading', { name: 'Shifting Content: Image', level: 3 }),
        ).toBeVisible();
      });

      await test.step("Return to https://the-internet.herokuapp.com/shifting_content and click 'Example 3: List'.", async () => {
        await page.goto('/shifting_content');
        await page.getByRole('link', { name: 'Example 3: List' }).click();

        // expect: URL is https://the-internet.herokuapp.com/shifting_content/list and heading 'Shifting Content: List' is visible.
        await expect(page).toHaveURL('/shifting_content/list');
        await expect(
          page.getByRole('heading', { name: 'Shifting Content: List', level: 3 }),
        ).toBeVisible();
      });
    });
  });
});

// From shifting-content-list-random-order.spec.ts
test.describe('shifting-content-list-random-order', () => {
  test.describe('Shifting Content', () => {
    test('@regression List page uses br-separated lines with randomized order on each load', async ({
      page,
    }) => {
      let row: import('@playwright/test').Locator;
      let firstLines: string[];

      await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content/list.', async () => {
        await page.goto('/shifting_content/list');

        // expect: Heading 'Shifting Content: List' is visible and the explanatory paragraph about dynamic content is visible.
        await expect(
          page.getByRole('heading', { name: 'Shifting Content: List', level: 3 }),
        ).toBeVisible();
        const paragraph = page.locator('#content .example p');
        await expect(paragraph).toBeVisible();
        await expect(paragraph).toContainText('dynamic content');

        // expect: There are no ul, li, or a elements inside #content.
        await expect(page.locator('#content ul')).toHaveCount(0);
        await expect(page.locator('#content li')).toHaveCount(0);
        await expect(page.locator('#content a')).toHaveCount(0);

        // expect: The content row .example .large-6 contains 10 <br> elements and five text lines separated by <br><br>.
        row = page.locator('.example .large-6');
        await expect(row).toHaveCount(1);
        expect(await row.evaluate((el) => el.querySelectorAll('br').length)).toBe(10);
      });

      await test.step("Read the five non-empty text lines from the row's child text nodes.", async () => {
        firstLines = await readListLines(row);

        // expect: The set of lines is exactly the five expected strings.
        expect([...firstLines].sort()).toEqual(SORTED_LIST_LINES);

        // expect: Each line appears exactly once and 'Important Information You're Looking For' appears once.
        expect(new Set(firstLines).size).toBe(5);
        expect(
          firstLines.filter((line) => line === "Important Information You're Looking For"),
        ).toHaveLength(1);
      });

      await test.step('Reload the list page six times and record the ordered line list each time.', async () => {
        const orders: string[][] = [[...firstLines]];
        for (let i = 0; i < 6; i++) {
          await page.reload();
          const lines = await expectListStructure(page);
          orders.push([...lines]);
        }

        // expect: Every load contains all five lines exactly once (same set), in a shuffled order.
        for (const order of orders) {
          expect([...order].sort()).toEqual(SORTED_LIST_LINES);
          expect(new Set(order).size).toBe(5);
        }

        // expect: The order is not identical on every load (observed 'Important Information You're Looking For' at varying positions 0 through 4 across loads).
        const uniqueOrders = new Set(orders.map((order) => order.join('\n')));
        expect(uniqueOrders.size).toBeGreaterThan(1);
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content/list?mode=random&pixel_shift=100.', async () => {
        await page.goto('/shifting_content/list?mode=random&pixel_shift=100');

        // expect: Heading 'Shifting Content: List' is still visible and the structure remains the same five <br>-separated lines with no ul/li/links; only the line order varies per load.
        await expect(
          page.getByRole('heading', { name: 'Shifting Content: List', level: 3 }),
        ).toBeVisible();
        await expectListStructure(page);
        for (let i = 0; i < 2; i++) {
          await page.reload();
          await expect(
            page.getByRole('heading', { name: 'Shifting Content: List', level: 3 }),
          ).toBeVisible();
          await expectListStructure(page);
        }
      });
    });
  });
});

// From shifting-content-menu-default-shift.spec.ts
test.describe('shifting-content-menu-default-shift', () => {
  test.describe('Shifting Content', () => {
    test('@regression Menu page structure and default alternating shift in a fresh session', async ({
      page,
    }) => {
      let menuLinks: import('@playwright/test').Locator;
      let gallery: import('@playwright/test').Locator;
      let firstXs: number[];

      await test.step('Set viewport to 1280x800 and navigate to https://the-internet.herokuapp.com/shifting_content/menu (fresh session).', async () => {
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.goto('/shifting_content/menu');

        // expect: Heading 'Shifting Content: Menu Element' is visible.
        await expect(
          page.getByRole('heading', { name: 'Shifting Content: Menu Element', level: 3 }),
        ).toBeVisible();

        // expect: Three helper links with text 'click here' point to /shifting_content/menu?mode=random, ?pixel_shift=100, and ?mode=random&pixel_shift=100.
        const helpers = page.locator('#content .example p a');
        await expect(helpers).toHaveCount(3);
        await expect(helpers).toHaveText(['click here', 'click here', 'click here']);
        expect(
          await helpers.evaluateAll((els) => els.map((el) => el.getAttribute('href'))),
        ).toEqual([
          '/shifting_content/menu?mode=random',
          '/shifting_content/menu?pixel_shift=100',
          '/shifting_content/menu?mode=random&pixel_shift=100',
        ]);

        // expect: The menu list contains five links: Home (/), About (/about/), Contact Us (/contact-us/), Portfolio (/portfolio/), Gallery (/gallery/).
        menuLinks = page.locator('#content ul li a');
        await expect(menuLinks).toHaveCount(5);
        await expect(menuLinks).toHaveText(MENU_TEXTS);
        expect(
          await menuLinks.evaluateAll((els) => els.map((el) => el.getAttribute('href'))),
        ).toEqual(MENU_HREFS);

        // expect: Only Gallery has class shift.
        expect(
          await menuLinks.evaluateAll((els) => els.map((el) => el.classList.contains('shift'))),
        ).toEqual([false, false, false, false, true]);

        // expect: On this first load, computed left of the Gallery link is '0px' (unshifted).
        gallery = menuLinks.nth(4);
        await expect.poll(() => gallery.evaluate((el) => getComputedStyle(el).left)).toBe('0px');
        firstXs = await menuLinks.evaluateAll((els) =>
          els.map((el) => el.getBoundingClientRect().x),
        );
      });

      await test.step('Reload the page in the same context.', async () => {
        await page.reload();

        // expect: Computed left of the Gallery link becomes '-25px', and the Gallery link's x coordinate decreases by roughly 25px compared with the first load (allow ±1px rounding).
        await expect.poll(() => gallery.evaluate((el) => getComputedStyle(el).left)).toBe('-25px');
        const secondXs = await menuLinks.evaluateAll((els) =>
          els.map((el) => el.getBoundingClientRect().x),
        );
        expect(Math.abs(firstXs[4] - secondXs[4] - 25)).toBeLessThanOrEqual(1);

        // expect: The other four menu links keep their previous positions (x coordinates unchanged).
        for (let i = 0; i < 4; i++) {
          expect(Math.abs(secondXs[i] - firstXs[i])).toBeLessThanOrEqual(1);
        }
      });

      await test.step('Reload once more.', async () => {
        await page.reload();

        // expect: Computed left of the Gallery link returns to '0px' and its x coordinate returns to the first-load position.
        await expect.poll(() => gallery.evaluate((el) => getComputedStyle(el).left)).toBe('0px');
        const thirdXs = await menuLinks.evaluateAll((els) =>
          els.map((el) => el.getBoundingClientRect().x),
        );
        expect(Math.abs(thirdXs[4] - firstXs[4])).toBeLessThanOrEqual(1);

        // expect: All five menu links remain visible and unchanged in text/hrefs.
        await expect(menuLinks).toHaveCount(5);
        await expect(menuLinks).toHaveText(MENU_TEXTS);
        expect(
          await menuLinks.evaluateAll((els) => els.map((el) => el.getAttribute('href'))),
        ).toEqual(MENU_HREFS);
        for (let i = 0; i < 5; i++) {
          await expect(menuLinks.nth(i)).toBeVisible();
        }
      });
    });
  });
});

// From shifting-content-menu-invalid-shift.spec.ts
test.describe('shifting-content-menu-invalid-shift', () => {
  test.describe('Shifting Content', () => {
    test('@regression Menu zero, negative, and non-numeric pixel_shift values produce no shift', async ({
      page,
      context,
    }) => {
      const menuLinks = page.locator('#content ul li a');
      const gallery = menuLinks.nth(4);
      const leftOfGallery = () => gallery.evaluate((el) => getComputedStyle(el).left);
      const galleryX = () => gallery.evaluate((el) => el.getBoundingClientRect().x);

      await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content/menu?pixel_shift=0.', async () => {
        await page.goto('/shifting_content/menu?pixel_shift=0');

        // expect: Gallery link has class shift and computed left is '0px'; record its x coordinate.
        await expect(menuLinks).toHaveCount(5);
        await expect(gallery).toHaveClass(/\bshift\b/);
        await expect.poll(leftOfGallery).toBe('0px');
        const zeroX = await galleryX();

        // expect: Reloading twice keeps computed left at '0px' and the Gallery x coordinate unchanged.
        for (let i = 0; i < 2; i++) {
          await page.reload();
          await expect.poll(leftOfGallery).toBe('0px');
          expect(Math.abs((await galleryX()) - zeroX)).toBeLessThanOrEqual(1);
        }
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content/menu?pixel_shift=-50.', async () => {
        await page.goto('/shifting_content/menu?pixel_shift=-50');

        // expect: Heading 'Shifting Content: Menu Element' is visible and Gallery computes left: 0px.
        await expect(
          page.getByRole('heading', { name: 'Shifting Content: Menu Element', level: 3 }),
        ).toBeVisible();
        await expect.poll(leftOfGallery).toBe('0px');
        const negativeX = await galleryX();

        // expect: Reloading twice keeps computed left at '0px' and the Gallery x coordinate unchanged.
        for (let i = 0; i < 2; i++) {
          await page.reload();
          await expect.poll(leftOfGallery).toBe('0px');
          expect(Math.abs((await galleryX()) - negativeX)).toBeLessThanOrEqual(1);
        }
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content/menu?pixel_shift=abc.', async () => {
        await page.goto('/shifting_content/menu?pixel_shift=abc');

        // expect: Gallery computes left: 0px.
        await expect.poll(leftOfGallery).toBe('0px');
        const abcX = await galleryX();

        // expect: Reloading twice keeps computed left at '0px' and all five menu links remain present.
        for (let i = 0; i < 2; i++) {
          await page.reload();
          await expect.poll(leftOfGallery).toBe('0px');
          expect(Math.abs((await galleryX()) - abcX)).toBeLessThanOrEqual(1);
          await expect(menuLinks).toHaveCount(5);
          await expect(menuLinks).toHaveText(MENU_TEXTS);
        }
      });

      await test.step('Control: navigate to https://the-internet.herokuapp.com/shifting_content/menu?pixel_shift=25.', async () => {
        // Reset the session so this control navigation is a fresh first load as specified.
        await context.clearCookies();
        await page.goto('/shifting_content/menu?pixel_shift=25');

        // expect: On the first load Gallery computes left: 0px; after a reload it computes left: -25px (equivalent to the default distance).
        await expect.poll(leftOfGallery).toBe('0px');
        await page.reload();
        await expect.poll(leftOfGallery).toBe('-25px');
      });
    });
  });
});

// From shifting-content-menu-pixel-shift.spec.ts
test.describe('shifting-content-menu-pixel-shift', () => {
  test.describe('Shifting Content', () => {
    test('@regression Menu pixel_shift=100 changes the shift distance', async ({ page }) => {
      let menuLinks: import('@playwright/test').Locator;
      let gallery: import('@playwright/test').Locator;
      let firstXs: number[];

      await test.step('In a fresh session with viewport 1280x800, navigate to https://the-internet.herokuapp.com/shifting_content/menu?pixel...', async () => {
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.goto('/shifting_content/menu?pixel_shift=100');

        // expect: URL retains ?pixel_shift=100 and heading 'Shifting Content: Menu Element' is visible.
        await expect(page).toHaveURL('/shifting_content/menu?pixel_shift=100');
        await expect(
          page.getByRole('heading', { name: 'Shifting Content: Menu Element', level: 3 }),
        ).toBeVisible();

        menuLinks = page.locator('#content ul li a');
        gallery = menuLinks.nth(4);

        // expect: The Gallery link has class shift and computes left: 0px on this first load.
        await expect(menuLinks).toHaveCount(5);
        await expect(gallery).toHaveClass(/\bshift\b/);
        await expect.poll(() => gallery.evaluate((el) => getComputedStyle(el).left)).toBe('0px');
        firstXs = await menuLinks.evaluateAll((els) =>
          els.map((el) => el.getBoundingClientRect().x),
        );
      });

      await test.step('Reload the page.', async () => {
        await page.reload();

        // expect: Gallery link computes left: -100px and its x coordinate decreases by roughly 100px compared with the first load (allow ±1px rounding).
        await expect.poll(() => gallery.evaluate((el) => getComputedStyle(el).left)).toBe('-100px');
        const secondXs = await menuLinks.evaluateAll((els) =>
          els.map((el) => el.getBoundingClientRect().x),
        );
        expect(Math.abs(firstXs[4] - secondXs[4] - 100)).toBeLessThanOrEqual(1);

        // expect: The other four menu links keep their original x coordinates.
        for (let i = 0; i < 4; i++) {
          expect(Math.abs(secondXs[i] - firstXs[i])).toBeLessThanOrEqual(1);
        }
      });

      await test.step('Reload again.', async () => {
        await page.reload();

        // expect: Gallery link computes left: 0px, and the other four links are still unchanged.
        await expect.poll(() => gallery.evaluate((el) => getComputedStyle(el).left)).toBe('0px');
        const thirdXs = await menuLinks.evaluateAll((els) =>
          els.map((el) => el.getBoundingClientRect().x),
        );
        expect(Math.abs(thirdXs[4] - firstXs[4])).toBeLessThanOrEqual(1);
        for (let i = 0; i < 4; i++) {
          expect(Math.abs(thirdXs[i] - firstXs[i])).toBeLessThanOrEqual(1);
        }
      });
    });
  });
});

// From shifting-content-menu-random-mode.spec.ts
test.describe('shifting-content-menu-random-mode', () => {
  test.describe('Shifting Content', () => {
    test('@regression Menu mode=random chooses a shift within the allowed range per load', async ({
      page,
    }) => {
      // Random mode can require up to ~34 page loads in one test; under full-suite
      // parallel load the default 30 s timeout is too tight for that many navigations.
      test.setTimeout(120000);

      let menuLinks: import('@playwright/test').Locator;
      let leftOfGallery: () => Promise<string>;

      await test.step('In a fresh session navigate to https://the-internet.herokuapp.com/shifting_content/menu?mode=random.', async () => {
        await page.goto('/shifting_content/menu?mode=random');

        // expect: Heading 'Shifting Content: Menu Element' is visible and the Gallery link has class shift.
        await expect(
          page.getByRole('heading', { name: 'Shifting Content: Menu Element', level: 3 }),
        ).toBeVisible();
        menuLinks = await expectMenuLinks(page);
        await expect(menuLinks.nth(4)).toHaveClass(/\bshift\b/);
        const gallery = menuLinks.nth(4);
        leftOfGallery = () => gallery.evaluate((el) => getComputedStyle(el).left);
      });

      await test.step('Load/reload the page eight times, reading computed left of the Gallery link each time.', async () => {
        for (let i = 0; i < 8; i++) {
          if (i > 0) {
            await page.reload();
            menuLinks = await expectMenuLinks(page);
          }

          // expect: Every reading is either '0px' or '-25px' (never any other value).
          const left = await leftOfGallery();
          expect(['0px', '-25px']).toContain(left);

          // expect: On every load the other four menu links remain present with unchanged hrefs and text, and only Gallery has class shift.
          await expect(menuLinks).toHaveCount(5);
          await expect(menuLinks).toHaveText(MENU_TEXTS);
          expect(
            await menuLinks.evaluateAll((els) => els.map((el) => el.getAttribute('href'))),
          ).toEqual(MENU_HREFS);
          expect(
            await menuLinks.evaluateAll((els) => els.map((el) => el.classList.contains('shift'))),
          ).toEqual([false, false, false, false, true]);
        }
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/shifting_content/menu?mode=random&pixel_shift=100 and load/reload it s...', async () => {
        const readings: Array<{ left: string; x: number }> = [];
        const readOnce = async () => {
          await expect(
            page.getByRole('heading', { name: 'Shifting Content: Menu Element', level: 3 }),
          ).toBeVisible();
          const links = await expectMenuLinks(page);
          const galleryLink = links.nth(4);
          const reading = await galleryLink.evaluate((el) => ({
            left: getComputedStyle(el).left,
            x: el.getBoundingClientRect().x,
          }));
          expect(['0px', '-100px']).toContain(reading.left);
          readings.push(reading);
        };

        await page.goto('/shifting_content/menu?mode=random&pixel_shift=100');
        await readOnce();
        for (let i = 1; i < 6; i++) {
          await page.reload();
          await readOnce();
        }

        // Random mode may theoretically repeat one value; take extra reloads if needed to observe both allowed readings.
        for (let i = 0; i < 20; i++) {
          if (readings.some((r) => r.left === '0px') && readings.some((r) => r.left === '-100px'))
            break;
          await page.reload();
          await readOnce();
        }

        const zeroReadings = readings.filter((r) => r.left === '0px');
        const shiftedReadings = readings.filter((r) => r.left === '-100px');

        // expect: Every reading of the Gallery link's computed left is either '0px' or '-100px'.
        expect(zeroReadings.length + shiftedReadings.length).toBe(readings.length);
        expect(zeroReadings.length).toBeGreaterThan(0);
        expect(shiftedReadings.length).toBeGreaterThan(0);

        // expect: When the reading is '-100px', the Gallery x coordinate is roughly 100px less than when the reading is '0px' (allow ±1px rounding).
        expect(Math.abs(zeroReadings[0].x - shiftedReadings[0].x - 100)).toBeLessThanOrEqual(1);
      });
    });
  });
});
