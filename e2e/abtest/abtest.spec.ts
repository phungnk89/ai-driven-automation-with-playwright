// spec: specs/abtest.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From no-javascript-baseline.spec.ts
test.describe('no-javascript-baseline', () => {
  test.describe('Baseline and variants', () => {
    test('@regression Baseline page without JavaScript', async ({ openPage }) => {
      // 1. Create a new browser context with javaScriptEnabled: false and navigate to /abtest.
      const { page } = await openPage({ javaScriptEnabled: false });
      const response = await page.goto('/abtest');

      // expect: The response status is 200 and the URL is https://the-internet.herokuapp.com/abtest.
      expect(response?.status()).toBe(200);
      await expect(page).toHaveURL('/abtest');

      // expect: The page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: The only content heading is an H3 with text 'No A/B Test'.
      const headings = page.locator(
        '#content h1, #content h2, #content h3, #content h4, #content h5, #content h6',
      );
      await expect(headings).toHaveCount(1);
      await expect(page.getByRole('heading', { level: 3, name: 'No A/B Test' })).toBeVisible();

      // expect: The paragraph contains 'Also known as split testing' and 'learn from different versions of a page'.
      const paragraph = page.locator('#content p');
      await expect(paragraph).toHaveCount(1);
      await expect(paragraph).toContainText('Also known as split testing');
      await expect(paragraph).toContainText('learn from different versions of a page');

      // expect: There is exactly one .example block and no links or buttons inside #content.
      await expect(page.locator('.example')).toHaveCount(1);
      await expect(page.locator('#content a, #content button')).toHaveCount(0);
    });
  });
});

// From query-string.spec.ts
test.describe('query-string', () => {
  test.describe('Edge cases and shared chrome', () => {
    test('@regression Query string does not disable the experiment', async ({ page, context }) => {
      // 1. Navigate to /abtest?utm=test and wait for the H3 to match the variant pattern.
      await page.goto('/abtest?utm=test');
      const heading = page.locator('#content h3');
      await expect(heading).toHaveText(/A\/B Test (Control|Variation 1)/);

      // expect: The URL keeps the query string '?utm=test'.
      await expect(page).toHaveURL('/abtest?utm=test');

      // expect: The page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: The H3 is either 'A/B Test Control' or 'A/B Test Variation 1'.
      expect(['A/B Test Control', 'A/B Test Variation 1']).toContain(
        (await heading.textContent())?.trim(),
      );

      // expect: The optimizelyBuckets cookie is present and maps to a variation id.
      const bucketsCookie = (await context.cookies()).find(
        (cookie) => cookie.name === 'optimizelyBuckets',
      );
      expect(bucketsCookie).toBeDefined();
      const buckets = JSON.parse(decodeURIComponent(bucketsCookie!.value)) as Record<
        string,
        string
      >;
      expect(['298291000', '298343790']).toContain(buckets['298349752']);
    });
  });
});

// From shared-navigation.spec.ts
test.describe('shared-navigation', () => {
  test.describe('Edge cases and shared chrome', () => {
    test('@regression Shared header, footer and skip link work', async ({ page }) => {
      let skipLink: import('@playwright/test').Locator;
      let homeLink: import('@playwright/test').Locator;

      await test.step('Navigate to /abtest.', async () => {
        await page.goto('/abtest');
        await expect(page.locator('#content h3')).toHaveText(/A\/B Test (Control|Variation 1)/);

        skipLink = page.locator('a.skip-link');
        homeLink = page.locator('a[aria-label="The Internet: home"]');
        const footer = page.getByRole('contentinfo');

        // expect: The skip link with href '#content' and text 'Skip to content' is the first focusable element.
        await expect(skipLink).toHaveAttribute('href', '#content');
        await expect(skipLink).toHaveText('Skip to content');
        expect(
          await page.evaluate(
            () =>
              Array.from(
                document.querySelectorAll<HTMLElement>(
                  'a[href], button, input, select, textarea, [tabindex]',
                ),
              )
                .filter((el) => el.tabIndex >= 0)
                .map((el) => el.textContent?.trim())[0],
          ),
        ).toBe('Skip to content');

        // expect: The home link has href '/' and aria-label 'The Internet: home'.
        await expect(homeLink).toHaveAttribute('href', '/');
        await expect(homeLink).toHaveAttribute('aria-label', 'The Internet: home');

        // expect: The footer has role 'contentinfo' with 'Elemental Selenium' and 'Sauce Labs' links pointing to https://elementalselenium.com/ and https://saucelabs.com/ with target '_blank'.
        await expect(footer).toHaveAttribute('role', 'contentinfo');
        const elementalLink = footer.getByRole('link', { name: 'Elemental Selenium' });
        const sauceLink = footer.getByRole('link', { name: 'Sauce Labs' });
        await expect(elementalLink).toHaveAttribute('href', 'https://elementalselenium.com/');
        await expect(elementalLink).toHaveAttribute('target', '_blank');
        await expect(sauceLink).toHaveAttribute('href', 'https://saucelabs.com/');
        await expect(sauceLink).toHaveAttribute('target', '_blank');
      });

      await test.step('Press Tab once and then Enter.', async () => {
        const beforeTabBox = await skipLink.boundingBox();
        await page.keyboard.press('Tab');

        // expect: The skip link becomes visible when focused.
        await expect(skipLink).toBeFocused();
        const focusedBox = await skipLink.boundingBox();
        expect(focusedBox).not.toBeNull();
        expect(focusedBox!.y).toBeGreaterThanOrEqual(0);
        expect(focusedBox!.y).toBeGreaterThan(beforeTabBox!.y);

        await page.keyboard.press('Enter');

        // expect: The URL ends with '/abtest#content' and the content region is scrolled into view.
        await expect(page).toHaveURL(/\/abtest#content$/);
        await expect(page.locator('#content')).toBeInViewport();
      });

      await test.step('Click the home link.', async () => {
        await homeLink.click();

        // expect: The browser navigates to https://the-internet.herokuapp.com/.
        await expect(page).toHaveURL('/');

        // expect: The H1 'Welcome to the-internet' and the example list are visible.
        await expect(
          page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' }),
        ).toBeVisible();
        const exampleList = page.locator('#content ul').first();
        await expect(exampleList).toBeVisible();
        await expect(exampleList.getByRole('link', { name: 'A/B Testing' })).toBeVisible();
        await expect(exampleList.getByRole('link', { name: 'Broken Images' })).toBeVisible();
      });
    });
  });
});

// From trailing-slash-404.spec.ts
test.describe('trailing-slash-404', () => {
  test.describe('Edge cases and shared chrome', () => {
    test('@regression Trailing slash returns 404', async ({ page }) => {
      // 1. Navigate to https://the-internet.herokuapp.com/abtest/ and capture the response.
      const response = await page.goto('/abtest/');

      // expect: The response status is 404.
      expect(response?.status()).toBe(404);

      // expect: The page body contains 'Not Found'.
      await expect(page.locator('body')).toContainText('Not Found');

      // expect: No .example block or A/B Test heading is rendered.
      await expect(page.locator('.example')).toHaveCount(0);
      await expect(page.locator('#content h3')).toHaveCount(0);
      await expect(
        page.getByRole('heading', { name: /A\/B Test (Control|Variation 1)|No A\/B Test/ }),
      ).toHaveCount(0);

      // expect: The page title is empty or does not contain 'The Internet'.
      await expect(page).not.toHaveTitle(/The Internet/);
    });
  });
});

// From variant-content.spec.ts
test.describe('variant-content', () => {
  const VARIANT_HEADING = /A\/B Test (Control|Variation 1)/;
  const VARIANT_PARAGRAPH =
    'Also known as split testing. This is a way in which businesses are able to simultaneously test and learn different versions of a page to see which text and/or functionality works best towards a desired outcome (e.g. a user action such as a click-through).';

  test.describe('Baseline and variants', () => {
    test('@regression Loaded page shows one of the two A/B variants', async ({ page, context }) => {
      await test.step('Navigate to /abtest and wait for the H3 to match /A\\/B Test (Control|Variation 1)/.', async () => {
        await page.goto('/abtest');
        const heading = page.locator('#content h3');
        await expect(heading).toHaveText(VARIANT_HEADING);

        // expect: The page title is 'The Internet' and the URL is https://the-internet.herokuapp.com/abtest.
        await expect(page).toHaveTitle('The Internet');
        await expect(page).toHaveURL('/abtest');

        // expect: Exactly one H3 is present and its text is either 'A/B Test Control' or 'A/B Test Variation 1'.
        await expect(page.locator('#content h3')).toHaveCount(1);
        expect(['A/B Test Control', 'A/B Test Variation 1']).toContain(
          (await heading.textContent())?.trim(),
        );

        // expect: The paragraph is exactly 'Also known as split testing. This is a way in which businesses are able to simultaneously test and learn different versions of a page to see which text and/or functionality works best towards a desired outcome (e.g. a user action such as a click-through).'
        const paragraph = page.locator('#content p');
        await expect(paragraph).toHaveCount(1);
        await expect(paragraph).toHaveText(VARIANT_PARAGRAPH);

        // expect: The paragraph does not contain 'learn from different'.
        await expect(paragraph).not.toContainText('learn from different');

        // expect: There are no links or buttons inside #content.
        await expect(page.locator('#content a, #content button')).toHaveCount(0);
      });

      await test.step('Read the optimizelyBuckets cookie and decode it.', async () => {
        const cookies = await context.cookies();
        const bucketsCookie = cookies.find((cookie) => cookie.name === 'optimizelyBuckets');

        // expect: The cookie exists and decodes to a JSON object with the key '298349752'.
        expect(bucketsCookie).toBeDefined();
        const buckets = JSON.parse(decodeURIComponent(bucketsCookie!.value)) as Record<
          string,
          string
        >;
        expect(Object.keys(buckets)).toContain('298349752');

        // expect: The mapped value is either '298291000' (Control) or '298343790' (Variation 1).
        expect(['298291000', '298343790']).toContain(buckets['298349752']);

        // expect: The optimizelyEndUserId cookie is also present.
        expect(cookies.some((cookie) => cookie.name === 'optimizelyEndUserId')).toBe(true);
      });
    });
  });
});

// From variant-persists-navigation.spec.ts
test.describe('variant-persists-navigation', () => {
  const VARIANT_HEADING = /A\/B Test (Control|Variation 1)/;

  test.describe('Baseline and variants', () => {
    test('@regression Variant persists across navigation away and back', async ({
      page,
      context,
    }) => {
      let initialHeading: string | undefined;
      let initialBuckets: Record<string, string>;

      await test.step('Navigate to /abtest, wait for a variant heading and record it.', async () => {
        await page.goto('/abtest');
        const heading = page.locator('#content h3');
        await expect(heading).toHaveText(VARIANT_HEADING);

        initialHeading = (await heading.textContent())?.trim();
        initialBuckets = JSON.parse(
          decodeURIComponent(
            (await context.cookies()).find((cookie) => cookie.name === 'optimizelyBuckets')!.value,
          ),
        ) as Record<string, string>;

        // expect: The heading is either 'A/B Test Control' or 'A/B Test Variation 1'.
        expect(['A/B Test Control', 'A/B Test Variation 1']).toContain(initialHeading);
      });

      await test.step("Click the home link (aria-label 'The Internet: home').", async () => {
        await page.locator('a[aria-label="The Internet: home"]').click();

        // expect: The URL becomes https://the-internet.herokuapp.com/ and the H1 'Welcome to the-internet' is visible.
        await expect(page).toHaveURL('/');
        await expect(
          page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' }),
        ).toBeVisible();
      });

      await test.step("Click the 'A/B Testing' example link on the index page.", async () => {
        await page.getByRole('link', { name: 'A/B Testing' }).click();

        // expect: The URL is /abtest again.
        await expect(page).toHaveURL('/abtest');

        // expect: The heading equals the one recorded before navigating away.
        await expect(page.locator('#content h3')).toHaveText(VARIANT_HEADING);
        await expect(page.locator('#content h3')).toHaveText(initialHeading!);

        // expect: The optimizelyBuckets cookie still maps to the same variation id.
        const buckets = JSON.parse(
          decodeURIComponent(
            (await context.cookies()).find((cookie) => cookie.name === 'optimizelyBuckets')!.value,
          ),
        ) as Record<string, string>;
        expect(buckets['298349752']).toBe(initialBuckets['298349752']);
      });
    });
  });
});

// From variant-sticky-reload.spec.ts
test.describe('variant-sticky-reload', () => {
  const VARIANT_HEADING = /A\/B Test (Control|Variation 1)/;

  test.describe('Baseline and variants', () => {
    test('@regression Variant is stable across reloads', async ({ page, context }) => {
      let heading: import('@playwright/test').Locator;
      let initialHeading: string | undefined;
      let initialBuckets: import('@playwright/test').Cookie | undefined;

      await test.step('Navigate to /abtest, wait for a variant heading, and record the heading and the optimizelyBuckets cookie.', async () => {
        await page.goto('/abtest');
        heading = page.locator('#content h3');
        await expect(heading).toHaveText(VARIANT_HEADING);

        initialHeading = (await heading.textContent())?.trim();
        initialBuckets = (await context.cookies()).find(
          (cookie) => cookie.name === 'optimizelyBuckets',
        );

        // expect: The heading is one of the two variant headings.
        expect(['A/B Test Control', 'A/B Test Variation 1']).toContain(initialHeading);

        // expect: The bucket cookie maps experiment 298349752 to a variation id.
        expect(initialBuckets).toBeDefined();
        const buckets = JSON.parse(decodeURIComponent(initialBuckets!.value)) as Record<
          string,
          string
        >;
        expect(['298291000', '298343790']).toContain(buckets['298349752']);
      });

      await test.step('Reload the page three times, checking the heading after each load.', async () => {
        for (let reload = 1; reload <= 3; reload++) {
          await page.reload();
          await expect(heading).toHaveText(VARIANT_HEADING);

          // expect: Every reload shows the same heading as the first load.
          await expect(heading).toHaveText(initialHeading!);

          // expect: The optimizelyBuckets value is unchanged after every reload.
          const currentBuckets = (await context.cookies()).find(
            (cookie) => cookie.name === 'optimizelyBuckets',
          );
          expect(currentBuckets?.value).toBe(initialBuckets!.value);

          // expect: Only one H3 exists after each reload (the script does not duplicate content).
          await expect(page.locator('#content h3')).toHaveCount(1);
        }
      });
    });
  });
});
