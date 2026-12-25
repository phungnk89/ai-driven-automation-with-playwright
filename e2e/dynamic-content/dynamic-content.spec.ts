// spec: specs/dynamic-content.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Dynamic content behavior', () => {
    test('@regression Initial page structure and three content rows', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_content.', async () => {
        await page.goto('/dynamic_content');

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading 'Dynamic Content' (h3) is visible.
        await expect(
          page.getByRole('heading', { name: 'Dynamic Content', level: 3 }),
        ).toBeVisible();

        // expect: Intro text mentions loading new text and images on each refresh.
        await expect(
          page.getByText(
            'This example demonstrates the ever-evolving nature of content by loading new text and images on each page refresh.',
          ),
        ).toBeVisible();

        // expect: Inline code '?with_content=static' and link 'click here' pointing to /dynamic_content?with_content=static are visible.
        const staticCode = page.locator('code');
        await expect(staticCode).toBeVisible();
        await expect(staticCode).toHaveText('?with_content=static');
        const staticLink = page.getByRole('link', { name: 'click here' });
        await expect(staticLink).toBeVisible();
        await expect(staticLink).toHaveAttribute('href', '/dynamic_content?with_content=static');

        // expect: Header link 'The Internet: home' and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
        await expect(page.getByRole('link', { name: 'The Internet: home' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
      });

      await test.step('Inspect the content rows inside the .example container.', async () => {
        const rows = page.locator('.example #content .row');
        // expect: Exactly 3 content rows are rendered, each containing one image column and one text column.
        await expect(rows).toHaveCount(3);

        for (let i = 0; i < 3; i++) {
          const row = rows.nth(i);
          await expect(row.locator('.large-2')).toHaveCount(1);
          await expect(row.locator('.large-10')).toHaveCount(1);

          // expect: Every row's image src matches /img/avatars/Original-Facebook-Geek-Profile-Avatar-\d+\.jpg.
          const img = row.locator('img');
          await expect(img).toHaveAttribute(
            'src',
            /\/img\/avatars\/Original-Facebook-Geek-Profile-Avatar-\d+\.jpg$/,
          );

          // expect: Every image finishes loading (complete is true and naturalWidth > 0) and is rendered at approximately 82x82 CSS pixels.
          await expect
            .poll(async () =>
              img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0),
            )
            .toBe(true);
          const box = await img.boundingBox();
          expect(box).not.toBeNull();
          expect(Math.round(box!.width)).toBe(82);
          expect(Math.round(box!.height)).toBe(82);

          // expect: Every row's paragraph is non-empty (at least 100 characters).
          const text = await row.locator('.large-10').innerText();
          expect(text.trim().length).toBeGreaterThanOrEqual(100);
        }
      });
    });
  });
});

// From page-links.spec.ts
test.describe('page-links', () => {
  test.describe('Dynamic content behavior', () => {
    test('@regression Header, skip link and footer navigation', async ({ page }) => {
      let homeLink: import('@playwright/test').Locator;

      await test.step('Navigate to /dynamic_content and inspect page links.', async () => {
        await page.goto('/dynamic_content');

        // expect: 'Skip to content' link targets '#content'.
        const skipLink = page.getByRole('link', { name: 'Skip to content' });
        await expect(skipLink).toBeVisible();
        await expect(skipLink).toHaveAttribute('href', '#content');

        // expect: Header link 'The Internet: home' points to '/'.
        homeLink = page.getByRole('link', { name: 'The Internet: home' });
        await expect(homeLink).toBeVisible();
        await expect(homeLink).toHaveAttribute('href', '/');

        // expect: Footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
      });

      await test.step("Click the 'The Internet: home' link.", async () => {
        await homeLink.click();

        // expect: URL becomes https://the-internet.herokuapp.com/.
        await expect(page).toHaveURL('/');

        // expect: The list of examples is visible, including a 'Dynamic Content' link pointing to /dynamic_content.
        await expect(page.locator('ul').first()).toBeVisible();
        const dynamicContentLink = page.locator('a[href="/dynamic_content"]');
        await expect(dynamicContentLink).toBeVisible();
        await expect(dynamicContentLink).toHaveText('Dynamic Content');
      });

      await test.step('Go back to the previous page.', async () => {
        await page.goBack();

        // expect: Page returns to /dynamic_content with heading 'Dynamic Content' and 3 content rows.
        await expect(page).toHaveURL('/dynamic_content');
        await expect(
          page.getByRole('heading', { name: 'Dynamic Content', level: 3 }),
        ).toBeVisible();
        await expect(page.locator('.example #content .row')).toHaveCount(3);
      });
    });
  });
});

// From reload-refreshes.spec.ts
test.describe('reload-refreshes', () => {
  test.describe('Dynamic content behavior', () => {
    test('@regression Plain reload refreshes images and text', async ({ page }) => {
      const rows = page.locator('.example #content .row');
      const readRows = async () => {
        await expect(rows).toHaveCount(3);
        const snapshot: Array<{ src: string | null; text: string }> = [];
        for (let i = 0; i < 3; i++) {
          const row = rows.nth(i);
          snapshot.push({
            src: await row.locator('img').getAttribute('src'),
            text: (await row.locator('.large-10').innerText()).trim(),
          });
        }
        return snapshot;
      };
      const differs = (
        a: Array<{ src: string | null; text: string }>,
        b: Array<{ src: string | null; text: string }>,
      ) => a.some((row, i) => row.src !== b[i].src || row.text !== b[i].text);

      let first: { src: string | null; text: string }[];
      let second: { src: string | null; text: string }[];

      await test.step("Navigate to /dynamic_content and record the 3 rows' image src and text.", async () => {
        await page.goto('/dynamic_content');
        first = await readRows();

        // expect: 3 rows are visible with non-empty text and loaded images.
        for (let i = 0; i < 3; i++) {
          await expect(rows.nth(i)).toBeVisible();
          expect(first[i].text.length).toBeGreaterThan(0);
          await expect
            .poll(async () =>
              rows
                .nth(i)
                .locator('img')
                .evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0),
            )
            .toBe(true);
        }
      });

      await test.step('Reload the page once.', async () => {
        await page.reload();

        // expect: Heading 'Dynamic Content' is still visible and there are still exactly 3 rows.
        await expect(
          page.getByRole('heading', { name: 'Dynamic Content', level: 3 }),
        ).toBeVisible();
        second = await readRows();

        // expect: At least one row's text or image src differs from the recorded snapshot.
        expect(differs(second, first)).toBe(true);
      });

      await test.step('Reload the page a second time.', async () => {
        await page.reload();
        const third = await readRows();

        // expect: Content differs from at least one of the previous loads.
        expect(differs(third, second) || differs(third, first)).toBe(true);

        // expect: Row count remains 3 and all images still load with naturalWidth > 0.
        await expect(rows).toHaveCount(3);
        for (let i = 0; i < 3; i++) {
          await expect
            .poll(async () =>
              rows
                .nth(i)
                .locator('img')
                .evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0),
            )
            .toBe(true);
        }
      });
    });
  });
});

// From repeated-reloads.spec.ts
test.describe('repeated-reloads', () => {
  test.describe('Dynamic content behavior', () => {
    test('@regression Repeated reloads keep structure and images stable', async ({ page }) => {
      const heading = page.getByRole('heading', {
        name: 'Dynamic Content',
        level: 3,
      });
      const rows = page.locator('.example #content .row');

      const expectStableStructure = async () => {
        // expect: Every load shows exactly one h3 heading 'Dynamic Content' and exactly 3 content rows.
        await expect(heading).toHaveCount(1);
        await expect(heading).toBeVisible();
        await expect(rows).toHaveCount(3);

        // expect: Every row on every load has non-empty text and an image that completes loading with naturalWidth > 0.
        for (let i = 0; i < 3; i++) {
          const row = rows.nth(i);
          const text = (await row.locator('.large-10').innerText()).trim();
          expect(text.length).toBeGreaterThan(0);
          await expect
            .poll(() =>
              row
                .locator('img')
                .evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0),
            )
            .toBe(true);
        }

        // expect: The intro text and 'click here' link remain present on every load.
        await expect(
          page.getByText(
            'This example demonstrates the ever-evolving nature of content by loading new text and images on each page refresh.',
          ),
        ).toBeVisible();
        await expect(page.getByRole('link', { name: 'click here' })).toBeVisible();
      };

      // 1. Navigate to /dynamic_content and reload the page 5 times.
      await page.goto('/dynamic_content');
      await expectStableStructure();

      for (let i = 0; i < 5; i++) {
        await page.reload();
        await expectStableStructure();
      }
    });
  });
});

// From static-extra-params.spec.ts
test.describe('static-extra-params', () => {
  test.describe('Dynamic content behavior', () => {
    test('@regression Extra query parameters are tolerated in static mode', async ({ page }) => {
      const rows = page.locator('.example #content .row');
      const readRow = async (index: number) => ({
        src: await rows.nth(index).locator('img').getAttribute('src'),
        text: (await rows.nth(index).locator('.large-10').innerText()).trim(),
      });
      const expectStaticRows = async () => {
        await expect(rows).toHaveCount(3);

        // expect: Row 1 is Avatar-1 with text starting 'Accusantium eius ut architecto neque vel'.
        expect((await readRow(0)).src).toContain(
          '/img/avatars/Original-Facebook-Geek-Profile-Avatar-1.jpg',
        );
        await expect(rows.nth(0).locator('.large-10')).toContainText(
          'Accusantium eius ut architecto neque vel',
        );

        // expect: Row 2 is Avatar-2 with text starting 'Omnis fugiat porro vero quas tempora'.
        expect((await readRow(1)).src).toContain(
          '/img/avatars/Original-Facebook-Geek-Profile-Avatar-2.jpg',
        );
        await expect(rows.nth(1).locator('.large-10')).toContainText(
          'Omnis fugiat porro vero quas tempora',
        );
      };

      await test.step('Navigate to /dynamic_content?with_content=static&foo=bar.', async () => {
        await page.goto('/dynamic_content?with_content=static&foo=bar');

        // expect: Page renders the 'Dynamic Content' heading and 3 rows.
        await expect(
          page.getByRole('heading', { name: 'Dynamic Content', level: 3 }),
        ).toBeVisible();
        await expectStaticRows();
      });

      await test.step('Navigate to /dynamic_content?foo=bar&with_content=static.', async () => {
        await page.goto('/dynamic_content?foo=bar&with_content=static');

        // expect: Static mode still applies regardless of parameter order: row 1 and row 2 show the same fixed images and texts.
        await expectStaticRows();

        // expect: No error page or redirect occurs; page title remains 'The Internet'.
        await expect(page).toHaveURL('/dynamic_content?foo=bar&with_content=static');
        await expect(page).toHaveTitle('The Internet');
      });
    });
  });
});

// From static-link-navigation.spec.ts
test.describe('static-link-navigation', () => {
  test.describe('Dynamic content behavior', () => {
    test("@regression 'click here' link opens static mode", async ({ page }) => {
      const rows = page.locator('.example #content .row');
      const readRow = async (index: number) => ({
        src: await rows.nth(index).locator('img').getAttribute('src'),
        text: (await rows.nth(index).locator('.large-10').innerText()).trim(),
      });
      const imageLoaded = async (index: number) =>
        rows
          .nth(index)
          .locator('img')
          .evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0);

      let row1: { src: string | null; text: string };
      let row2: { src: string | null; text: string };

      await test.step("Navigate to /dynamic_content and click the 'click here' link.", async () => {
        await page.goto('/dynamic_content');
        await page.getByRole('link', { name: 'click here' }).click();

        // expect: URL becomes https://the-internet.herokuapp.com/dynamic_content?with_content=static.
        await expect(page).toHaveURL('/dynamic_content?with_content=static');

        // expect: Heading 'Dynamic Content' remains visible and 3 content rows are rendered.
        await expect(
          page.getByRole('heading', { name: 'Dynamic Content', level: 3 }),
        ).toBeVisible();
        await expect(rows).toHaveCount(3);

        // expect: Row 1 shows Avatar-1 with text starting 'Accusantium eius ut architecto neque vel'.
        row1 = await readRow(0);
        expect(row1.src).toContain('/img/avatars/Original-Facebook-Geek-Profile-Avatar-1.jpg');
        await expect(rows.nth(0).locator('.large-10')).toContainText(
          'Accusantium eius ut architecto neque vel',
        );

        // expect: Row 2 shows Avatar-2 with text starting 'Omnis fugiat porro vero quas tempora'.
        row2 = await readRow(1);
        expect(row2.src).toContain('/img/avatars/Original-Facebook-Geek-Profile-Avatar-2.jpg');
        await expect(rows.nth(1).locator('.large-10')).toContainText(
          'Omnis fugiat porro vero quas tempora',
        );
      });

      await test.step('Reload the static URL.', async () => {
        await page.reload();

        // expect: Rows 1 and 2 keep the same fixed images and text after reload.
        await expect(rows).toHaveCount(3);
        expect(await readRow(0)).toEqual(row1);
        expect(await readRow(1)).toEqual(row2);

        // expect: Row 3 remains present with non-empty text and a loaded image.
        const row3 = await readRow(2);
        expect(row3.text.length).toBeGreaterThan(0);
        await expect.poll(() => imageLoaded(2)).toBe(true);
      });
    });
  });
});

// From static-mode-rows.spec.ts
test.describe('static-mode-rows', () => {
  test.describe('Dynamic content behavior', () => {
    test('@regression Static mode freezes rows 1 and 2 while row 3 remains dynamic', async ({
      page,
    }) => {
      const rows = page.locator('.example #content .row');
      const readRows = async () => {
        await expect(rows).toHaveCount(3);
        const snapshot: Array<{ src: string | null; text: string }> = [];
        for (let i = 0; i < 3; i++) {
          const row = rows.nth(i);
          snapshot.push({
            src: await row.locator('img').getAttribute('src'),
            text: (await row.locator('.large-10').innerText()).trim(),
          });
        }
        return snapshot;
      };
      const imageLoaded = async (index: number) =>
        rows
          .nth(index)
          .locator('img')
          .evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0);

      let first: { src: string | null; text: string }[];

      await test.step('Navigate to /dynamic_content?with_content=static.', async () => {
        await page.goto('/dynamic_content?with_content=static');

        // expect: Heading 'Dynamic Content' and 3 content rows are visible.
        await expect(
          page.getByRole('heading', { name: 'Dynamic Content', level: 3 }),
        ).toBeVisible();
        first = await readRows();
        for (let i = 0; i < 3; i++) {
          await expect(rows.nth(i)).toBeVisible();
        }

        // expect: Row 1 image is Original-Facebook-Geek-Profile-Avatar-1.jpg and its text starts with 'Accusantium eius ut architecto neque vel'.
        expect(first[0].src).toContain('/img/avatars/Original-Facebook-Geek-Profile-Avatar-1.jpg');
        await expect(rows.nth(0).locator('.large-10')).toContainText(
          'Accusantium eius ut architecto neque vel',
        );

        // expect: Row 2 image is Original-Facebook-Geek-Profile-Avatar-2.jpg and its text starts with 'Omnis fugiat porro vero quas tempora'.
        expect(first[1].src).toContain('/img/avatars/Original-Facebook-Geek-Profile-Avatar-2.jpg');
        await expect(rows.nth(1).locator('.large-10')).toContainText(
          'Omnis fugiat porro vero quas tempora',
        );

        // expect: Row 3 has a non-empty paragraph and a loaded avatar image.
        expect(first[2].text.length).toBeGreaterThan(0);
        await expect.poll(() => imageLoaded(2)).toBe(true);
      });

      await test.step('Reload the page twice, recording rows after each load.', async () => {
        await page.reload();
        const second = await readRows();
        await page.reload();
        const third = await readRows();

        // expect: Row 1 text and image are identical across all loads.
        expect(second[0]).toEqual(first[0]);
        expect(third[0]).toEqual(first[0]);

        // expect: Row 2 text and image are identical across all loads.
        expect(second[1]).toEqual(first[1]);
        expect(third[1]).toEqual(first[1]);

        // expect: Row 3 still shows non-empty text and a loaded image, and its text or image changes across at least one reload (it is not frozen by static mode).
        for (const load of [first, second, third]) {
          expect(load[2].text.length).toBeGreaterThan(0);
        }
        await expect.poll(() => imageLoaded(2)).toBe(true);
        const row3Changed = (a: typeof first, b: typeof first) =>
          a[2].src !== b[2].src || a[2].text !== b[2].text;
        expect(row3Changed(first, second) || row3Changed(second, third)).toBe(true);
      });
    });
  });
});

// From static-param-edge-cases.spec.ts
test.describe('static-param-edge-cases', () => {
  test.describe('Dynamic content behavior', () => {
    test('@regression Case-sensitive, empty and repeated parameters fall back to dynamic mode', async ({
      page,
    }) => {
      const rows = page.locator('.example #content .row');
      const staticPrefix = 'Accusantium eius ut architecto neque vel';
      const readRow1 = async () => ({
        src: await rows.nth(0).locator('img').getAttribute('src'),
        text: (await rows.nth(0).locator('.large-10').innerText()).trim(),
      });
      const expectDynamicContent = async (
        before: { src: string | null; text: string },
        after: { src: string | null; text: string },
      ) => {
        // Not fixed to the static Avatar-1/'Accusantium...' content.
        expect(after.text).not.toContain(staticPrefix);
        expect(before.text).not.toContain(staticPrefix);
        // Text or image changes across the two loads.
        expect(after.text !== before.text || after.src !== before.src).toBe(true);
      };

      await test.step('Navigate to /dynamic_content?with_content=STATIC and reload once, recording row 1 text and image.', async () => {
        await page.goto('/dynamic_content?with_content=STATIC');
        await expect(rows).toHaveCount(3);
        const uppercaseFirst = await readRow1();
        await page.reload();
        await expect(rows).toHaveCount(3);
        const uppercaseSecond = await readRow1();

        // expect: Uppercase STATIC is ignored: row 1 is not fixed to the static Avatar-1/'Accusantium...' content, and its text or image changes across the two loads (or is at least not the static content).
        await expectDynamicContent(uppercaseFirst, uppercaseSecond);
      });

      await test.step('Navigate to /dynamic_content?with_content= and reload once.', async () => {
        await page.goto('/dynamic_content?with_content=');
        await expect(
          page.getByRole('heading', { name: 'Dynamic Content', level: 3 }),
        ).toBeVisible();
        await expect(rows).toHaveCount(3);
        const emptyFirst = await readRow1();
        await page.reload();
        await expect(rows).toHaveCount(3);
        const emptySecond = await readRow1();

        // expect: Empty parameter value is ignored and content is dynamic across loads.
        await expectDynamicContent(emptyFirst, emptySecond);

        // expect: No validation error or error page is shown; 3 rows are rendered.
        await expect(page).toHaveTitle('The Internet');
        await expect(
          page.getByRole('heading', { name: 'Dynamic Content', level: 3 }),
        ).toBeVisible();
        await expect(rows).toHaveCount(3);
      });

      await test.step('Navigate to /dynamic_content?with_content=static&with_content=other and reload once.', async () => {
        await page.goto('/dynamic_content?with_content=static&with_content=other');
        await expect(rows).toHaveCount(3);
        const repeatedFirst = await readRow1();
        await page.reload();
        await expect(rows).toHaveCount(3);
        const repeatedSecond = await readRow1();

        // expect: The last value 'other' wins, so static mode is not applied: row 1 does not show the fixed static content and content changes across loads.
        await expectDynamicContent(repeatedFirst, repeatedSecond);
      });
    });
  });
});
