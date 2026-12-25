// spec: specs/disappearing-elements.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

// From gallery-navigation.spec.ts
test.describe('gallery-navigation', () => {
  test.describe('Disappearing Elements', () => {
    test('@regression Gallery link is clickable when present and navigates to its target', async ({
      page,
    }) => {
      const gallery = page.getByRole('link', { name: 'Gallery', exact: true });

      await test.step("Navigate to /disappearing_elements and reload (up to 40 times) until the 'Gallery' link is visible.", async () => {
        await page.goto('/disappearing_elements');
        let found = false;
        for (let attempt = 0; attempt <= 40; attempt++) {
          if (attempt > 0) {
            await page.reload();
          }
          if (await gallery.isVisible()) {
            found = true;
            break;
          }
        }
        expect(found).toBe(true);

        // expect: The 'Gallery' link is visible with href '/gallery/'.
        await expect(gallery).toBeVisible();
        await expect(gallery).toHaveAttribute('href', '/gallery/');

        // expect: The four core links are visible alongside it.
        for (const name of ['Home', 'About', 'Contact Us', 'Portfolio']) {
          await expect(page.getByRole('link', { name, exact: true })).toBeVisible();
        }
      });

      await test.step("Click the 'Gallery' link and wait for the navigation.", async () => {
        const responsePromise = page.waitForResponse(
          (response) =>
            new URL(response.url()).pathname === '/gallery/' &&
            response.request().isNavigationRequest(),
        );
        await gallery.click();
        const response = await responsePromise;

        // expect: The URL becomes https://the-internet.herokuapp.com/gallery/.
        await expect(page).toHaveURL('/gallery/');

        // expect: The response status for the document is 404 and a heading 'Not Found' is displayed (the placeholder page is not implemented in this deployment; the link itself navigates correctly).
        expect(response.status()).toBe(404);
        await expect(page.getByRole('heading', { name: 'Not Found' })).toBeVisible();
      });
    });
  });
});

// From gallery-variability.spec.ts
test.describe('gallery-variability', () => {
  test.describe('Disappearing Elements', () => {
    test('@regression Gallery link appears and disappears across reloads', async ({ page }) => {
      const heading = page.getByRole('heading', { name: 'Disappearing Elements', level: 3 });
      const links = page.locator('#content .example ul li a');
      const coreLinks = ['Home', 'About', 'Contact Us', 'Portfolio'].map((name) =>
        page.getByRole('link', { name, exact: true }),
      );
      const gallery = page.getByRole('link', { name: 'Gallery', exact: true });

      let sawPresent = false;
      let sawAbsent = false;

      const observe = async () => {
        // expect: On every load the four core links 'Home', 'About', 'Contact Us' and 'Portfolio' remain visible.
        await expect(heading).toBeVisible();
        for (const link of coreLinks) {
          await expect(link).toBeVisible();
        }

        // expect: The link count on each load is 4 (Gallery absent) or 5 (Gallery present) and never drops below 4.
        const count = await links.count();
        expect([4, 5]).toContain(count);
        expect(count).toBeGreaterThanOrEqual(4);

        if ((await gallery.count()) > 0) {
          await expect(gallery).toBeVisible();
          sawPresent = true;
        } else {
          sawAbsent = true;
        }
      };

      await test.step("Navigate to /disappearing_elements and record whether the 'Gallery' link is present.", async () => {
        await page.goto('/disappearing_elements');
        await observe();
      });

      await test.step("Reload the page repeatedly (up to 40 reloads) until both states have been observed: at least one load with the 'Galle...", async () => {
        for (let reload = 1; reload <= 40 && !(sawPresent && sawAbsent); reload++) {
          await page.reload();
          await observe();
        }

        // expect: Both states are observed within the bound (each load independently includes Gallery with ~50% probability, so failure is practically impossible).
        expect(sawPresent).toBe(true);
        expect(sawAbsent).toBe(true);
      });
    });
  });
});

// From home-navigation.spec.ts
test.describe('home-navigation', () => {
  test.describe('Disappearing Elements', () => {
    test('@regression Home link navigates to the examples index', async ({ page }) => {
      let homeLink: import('@playwright/test').Locator;

      await test.step('Navigate to /disappearing_elements.', async () => {
        await page.goto('/disappearing_elements');
        homeLink = page.getByRole('link', { name: 'Home', exact: true });

        // expect: The 'Home' link with href '/' is visible in the navigation list.
        await expect(homeLink).toBeVisible();
        await expect(homeLink).toHaveAttribute('href', '/');
      });

      await test.step("Click the 'Home' link in the navigation list and wait for navigation.", async () => {
        const responsePromise = page.waitForResponse(
          (response) =>
            new URL(response.url()).pathname === '/' && response.request().isNavigationRequest(),
        );
        await homeLink.click();
        const response = await responsePromise;

        // expect: The URL becomes https://the-internet.herokuapp.com/ (the app home page), which loads with HTTP 200.
        await expect(page).toHaveURL('/');
        expect(response.status()).toBe(200);

        // expect: A list of available examples is visible (e.g. a link for 'Disappearing Elements' pointing to /disappearing_elements).
        const exampleLink = page.locator('a[href="/disappearing_elements"]');
        await expect(exampleLink).toBeVisible();
        await expect(exampleLink).toHaveText(/Disappearing Elements/);
      });

      await test.step('Use the browser Back button.', async () => {
        await page.goBack();

        // expect: The browser returns to /disappearing_elements with heading 'Disappearing Elements' visible and the four core links present.
        await expect(page).toHaveURL('/disappearing_elements');
        await expect(
          page.getByRole('heading', { name: 'Disappearing Elements', level: 3 }),
        ).toBeVisible();
        for (const name of ['Home', 'About', 'Contact Us', 'Portfolio']) {
          await expect(page.getByRole('link', { name, exact: true })).toBeVisible();
        }
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Disappearing Elements', () => {
    test('@regression Initial page state', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/disappearing_elements (baseURL + /disappearing_elements).', async () => {
        await page.goto('/disappearing_elements');

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 'Disappearing Elements' is visible.
        await expect(
          page.getByRole('heading', { name: 'Disappearing Elements', level: 3 }),
        ).toBeVisible();

        // expect: Paragraph 'This example demonstrates when elements on a page change by disappearing/reappearing on each page load.' is visible.
        await expect(
          page.getByText(
            'This example demonstrates when elements on a page change by disappearing/reappearing on each page load.',
          ),
        ).toBeVisible();

        // expect: The navigation list is visible and contains the four links 'Home', 'About', 'Contact Us' and 'Portfolio'.
        const navList = page.locator('#content .example ul').first();
        // The list has floated items and no height of its own, so assert it is attached and its links are visible.
        await expect(navList).toBeAttached();
        const links = page.locator('#content .example ul li a');
        const coreLinks = [
          page.getByRole('link', { name: 'Home', exact: true }),
          page.getByRole('link', { name: 'About', exact: true }),
          page.getByRole('link', { name: 'Contact Us', exact: true }),
          page.getByRole('link', { name: 'Portfolio', exact: true }),
        ];
        for (const link of coreLinks) {
          await expect(link).toBeVisible();
        }

        // expect: A 'Gallery' link is either visible or absent (it depends on the load); no other links appear in the list.
        const texts = await links.evaluateAll((els) =>
          els.map((el) => el.textContent?.trim() ?? ''),
        );
        expect([4, 5]).toContain(texts.length);
        const allowed = ['Home', 'About', 'Contact Us', 'Portfolio', 'Gallery'];
        for (const text of texts) {
          expect(allowed).toContain(text);
        }
        expect(texts.slice(0, 4)).toEqual(['Home', 'About', 'Contact Us', 'Portfolio']);
        const gallery = page.getByRole('link', { name: 'Gallery', exact: true });
        if (texts.includes('Gallery')) {
          await expect(gallery).toBeVisible();
        } else {
          await expect(gallery).toHaveCount(0);
        }
      });

      await test.step('Inspect the header and footer links.', async () => {
        // expect: 'Skip to content' link targets '#content'.
        await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
          'href',
          '#content',
        );

        // expect: Home link 'The Internet: home' points to '/'.
        await expect(page.getByRole('link', { name: 'The Internet: home' })).toHaveAttribute(
          'href',
          '/',
        );

        // expect: Footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
      });
    });
  });
});

// From link-hrefs-order.spec.ts
test.describe('link-hrefs-order', () => {
  test.describe('Disappearing Elements', () => {
    test('@regression Navigation links have correct hrefs and order', async ({ page }) => {
      let items: { text: string; href: string | null }[];

      await test.step('Navigate to /disappearing_elements and collect the text and href of every link inside the main navigation list.', async () => {
        await page.goto('/disappearing_elements');
        const links = page.locator('#content .example ul li a');
        items = await links.evaluateAll((els) =>
          els.map((el) => ({
            text: el.textContent?.trim() ?? '',
            href: el.getAttribute('href'),
          })),
        );

        // expect: The list has 4 or 5 links.
        expect([4, 5]).toContain(items.length);

        // expect: The first four links are, in order: 'Home' -> '/', 'About' -> '/about/', 'Contact Us' -> '/contact-us/', 'Portfolio' -> '/portfolio/'.
        expect(items.slice(0, 4)).toEqual([
          { text: 'Home', href: '/' },
          { text: 'About', href: '/about/' },
          { text: 'Contact Us', href: '/contact-us/' },
          { text: 'Portfolio', href: '/portfolio/' },
        ]);

        // expect: If a fifth link is present it is 'Gallery' -> '/gallery/'.
        if (items.length === 5) {
          expect(items[4]).toEqual({ text: 'Gallery', href: '/gallery/' });
        }

        // expect: No link has an empty href and no href is duplicated.
        const hrefs = items.map((item) => item.href);
        for (const href of hrefs) {
          expect(href).toBeTruthy();
        }
        expect(new Set(hrefs).size).toBe(hrefs.length);
      });

      await test.step('Assert link visibility.', async () => {
        // expect: 'Home', 'About', 'Contact Us' and 'Portfolio' are all visible and enabled.
        const coreNames = ['Home', 'About', 'Contact Us', 'Portfolio'];
        for (const name of coreNames) {
          const link = page.getByRole('link', { name, exact: true });
          await expect(link).toBeVisible();
          await expect(link).toBeEnabled();
        }

        // expect: If 'Gallery' is present it is visible and enabled.
        if (items.length === 5) {
          const gallery = page.getByRole('link', { name: 'Gallery', exact: true });
          await expect(gallery).toBeVisible();
          await expect(gallery).toBeEnabled();
        }
      });
    });
  });
});

// From no-extra-links.spec.ts
test.describe('no-extra-links', () => {
  test.describe('Disappearing Elements', () => {
    test('@regression No extra or duplicate navigation items are ever rendered', async ({
      page,
    }) => {
      const heading = page.getByRole('heading', { name: 'Disappearing Elements', level: 3 });
      const links = page.locator('#content .example ul li a');
      const allowed = ['Home', 'About', 'Contact Us', 'Portfolio', 'Gallery'];
      const core = ['Home', 'About', 'Contact Us', 'Portfolio'];

      const collectTexts = async () =>
        links.evaluateAll((els) => els.map((el) => el.textContent?.trim() ?? ''));

      const verifyTexts = (texts: string[]) => {
        // expect: Every item belongs to the allowed set {'Home', 'About', 'Contact Us', 'Portfolio', 'Gallery'}.
        for (const text of texts) {
          expect(allowed).toContain(text);
        }

        // expect: The set contains all four core links; 'Gallery' may or may not be present.
        for (const name of core) {
          expect(texts).toContain(name);
        }
        expect(texts.slice(0, 4)).toEqual(core);
        expect(texts.length === 4 || texts.length === 5).toBe(true);
      };

      await test.step("Navigate to /disappearing_elements and collect all link texts inside the example's navigation list.", async () => {
        await page.goto('/disappearing_elements');
        const initialTexts = await collectTexts();
        verifyTexts(initialTexts);
      });

      await test.step('Reload the page 5 times and re-collect the navigation links each time.', async () => {
        for (let i = 0; i < 5; i++) {
          await page.reload();

          // expect: On every load the core links remain visible and the heading 'Disappearing Elements' is shown.
          await expect(heading).toBeVisible();
          for (const name of core) {
            await expect(page.getByRole('link', { name, exact: true })).toBeVisible();
          }

          const texts = await collectTexts();

          // expect: On every load no text outside the allowed set appears in the navigation list.
          for (const text of texts) {
            expect(allowed).toContain(text);
          }

          // expect: On every load there are no duplicates among the link texts.
          expect(new Set(texts).size).toBe(texts.length);
          expect(texts.slice(0, 4)).toEqual(core);
          expect(texts.length === 4 || texts.length === 5).toBe(true);
        }
      });
    });
  });
});

// From placeholder-links-404.spec.ts
test.describe('placeholder-links-404', () => {
  test.describe('Disappearing Elements', () => {
    test('@regression Placeholder links About, Contact Us and Portfolio return 404 (negative)', async ({
      page,
    }) => {
      const targets = [
        { name: 'About', path: '/about/' },
        { name: 'Contact Us', path: '/contact-us/' },
        { name: 'Portfolio', path: '/portfolio/' },
      ];
      const heading = page.getByRole('heading', { name: 'Disappearing Elements', level: 3 });

      await test.step('Navigate to /disappearing_elements.', async () => {
        await page.goto('/disappearing_elements');

        // expect: Links 'About', 'Contact Us' and 'Portfolio' are visible.
        for (const { name } of targets) {
          await expect(page.getByRole('link', { name, exact: true })).toBeVisible();
        }
      });

      await test.step('Check each of the targets /about/, /contact-us/ and /portfolio/ by navigating to them (or clicking the links one at a...', async () => {
        for (const { name, path } of targets) {
          const url = fullUrl(path);
          const responsePromise = page.waitForResponse(
            (response) => response.url() === url && response.request().isNavigationRequest(),
          );
          await page.getByRole('link', { name, exact: true }).click();
          const response = await responsePromise;

          // expect: Each target responds with HTTP status 404.
          expect(response.status()).toBe(404);
          await expect(page).toHaveURL(url);

          // expect: Each resulting page shows the heading 'Not Found' (the original example page is not shown).
          await expect(page.getByRole('heading', { name: 'Not Found' })).toBeVisible();
          await expect(heading).toHaveCount(0);

          // 3. Go back to /disappearing_elements after the last 404 page.
          await page.goBack();
          await expect(page).toHaveURL('/disappearing_elements');

          // expect: The page loads again with heading 'Disappearing Elements' and the core navigation links visible.
          await expect(heading).toBeVisible();
          for (const core of ['Home', 'About', 'Contact Us', 'Portfolio']) {
            await expect(page.getByRole('link', { name: core, exact: true })).toBeVisible();
          }
        }
      });
    });
  });
});

// From reload-core-links-stable.spec.ts
test.describe('reload-core-links-stable', () => {
  test.describe('Disappearing Elements', () => {
    test('@regression Repeated reloads never drop core links or duplicate items', async ({
      page,
    }) => {
      const heading = page.getByRole('heading', { name: 'Disappearing Elements', level: 3 });
      const links = page.locator('#content .example ul li a');
      const core = [
        { name: 'Home', href: '/' },
        { name: 'About', href: '/about/' },
        { name: 'Contact Us', href: '/contact-us/' },
        { name: 'Portfolio', href: '/portfolio/' },
      ];

      const verifyList = async () => {
        // expect: After every reload the four core links 'Home', 'About', 'Contact Us' and 'Portfolio' are visible with their correct hrefs.
        for (const { name, href } of core) {
          const link = page.getByRole('link', { name, exact: true });
          await expect(link).toBeVisible();
          await expect(link).toHaveAttribute('href', href);
        }

        const items = await links.evaluateAll((els) =>
          els.map((el) => ({
            text: el.textContent?.trim() ?? '',
            href: el.getAttribute('href'),
          })),
        );

        // expect: After every reload the list contains either 4 links (no Gallery) or 5 links (Gallery last).
        expect([4, 5]).toContain(items.length);
        if (items.length === 5) {
          expect(items[4]).toEqual({ text: 'Gallery', href: '/gallery/' });
        }

        // expect: No duplicate links appear and link texts are unique on every load.
        const texts = items.map((item) => item.text);
        const hrefs = items.map((item) => item.href);
        expect(new Set(texts).size).toBe(texts.length);
        expect(new Set(hrefs).size).toBe(hrefs.length);
      };

      await test.step('Navigate to /disappearing_elements.', async () => {
        await page.goto('/disappearing_elements');

        // expect: Heading 'Disappearing Elements' is visible and the four core links are present.
        await expect(heading).toBeVisible();
        await verifyList();
      });

      await test.step('Reload the page 10 times, inspecting the navigation list after each reload.', async () => {
        for (let i = 0; i < 10; i++) {
          await page.reload();
          await expect(heading).toBeVisible();
          await verifyList();
        }
      });
    });
  });
});
