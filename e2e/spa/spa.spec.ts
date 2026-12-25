// spec: specs/spa.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From spa-active-link-noop.spec.ts
test.describe('spa-active-link-noop', () => {
  test.describe('SPA Routing', () => {
    test('@regression Clicking the already-active link is a no-op', async ({ page }) => {
      const nav = page.locator('#spa-nav');

      let H: number;

      await test.step("Navigate to https://the-internet.herokuapp.com/spa, record history.length, and set window.__marker = 'alive'.", async () => {
        await page.goto('/spa');
        H = await page.evaluate(() => window.history.length);
        await page.evaluate(() => {
          window.__marker = 'alive';
        });

        // expect: Home is the active view and #page-loads ends with ': 0'.
        await expect(page.locator('#view-title')).toHaveText('Home');
        await expect(page.locator('#page-loads')).toHaveText(
          /Page loaded once; views shown without a reload: 0$/,
        );

        // expect: history.length is H.
        expect(H).toBe(await page.evaluate(() => window.history.length));
      });

      await test.step("Click the active 'Home' link.", async () => {
        await nav.getByRole('link', { name: 'Home' }).click();

        // expect: URL remains https://the-internet.herokuapp.com/spa.
        await expect(page).toHaveURL('/spa');

        // expect: #view-title remains 'Home' and #page-loads remains 'Page loaded once; views shown without a reload: 0'.
        await expect(page.locator('#view-title')).toHaveText('Home');
        await expect(page.locator('#page-loads')).toHaveText(
          'Page loaded once; views shown without a reload: 0',
        );

        // expect: history.length remains H and window.__marker is 'alive'.
        expect(await page.evaluate(() => window.history.length)).toBe(H);
        expect(await page.evaluate(() => window.__marker)).toBe('alive');
      });

      await test.step("Click 'About', then click 'About' again.", async () => {
        await nav.getByRole('link', { name: 'About' }).click();

        // expect: After the first click URL is /spa/about, #view-title is 'About', #page-loads ends with ': 1', and history.length is H+1.
        await expect(page).toHaveURL('/spa/about');
        await expect(page.locator('#view-title')).toHaveText('About');
        await expect(page.locator('#page-loads')).toHaveText(
          /Page loaded once; views shown without a reload: 1$/,
        );
        expect(await page.evaluate(() => window.history.length)).toBe(H + 1);

        await nav.getByRole('link', { name: 'About' }).click();

        // expect: After clicking About again, URL remains /spa/about, #view-title remains 'About',
        // #page-loads still ends with ': 1', history.length remains H+1, and window.__marker is 'alive'.
        await expect(page).toHaveURL('/spa/about');
        await expect(page.locator('#view-title')).toHaveText('About');
        await expect(page.locator('#page-loads')).toHaveText(
          /Page loaded once; views shown without a reload: 1$/,
        );
        expect(await page.evaluate(() => window.history.length)).toBe(H + 1);
        expect(await page.evaluate(() => window.__marker)).toBe('alive');
      });
    });
  });
});

// From spa-back-forward.spec.ts
test.describe('spa-back-forward', () => {
  test.describe('SPA Routing', () => {
    test('@regression Browser Back and Forward traverse SPA views and increment the counter', async ({
      page,
    }) => {
      const nav = page.locator('#spa-nav');

      await test.step("Navigate to https://the-internet.herokuapp.com/spa, then click 'About' and 'Contact'.", async () => {
        await page.goto('/spa');
        await nav.getByRole('link', { name: 'About' }).click();
        await expect(page).toHaveURL('/spa/about');
        await nav.getByRole('link', { name: 'Contact' }).click();

        // expect: URL is /spa/contact, #view-title reads 'Contact',
        // and #page-loads reads 'Page loaded once; views shown without a reload: 2'.
        await expect(page).toHaveURL('/spa/contact');
        await expect(page.locator('#view-title')).toHaveText('Contact');
        await expect(page.locator('#page-loads')).toHaveText(
          'Page loaded once; views shown without a reload: 2',
        );
      });

      await test.step('Call page.goBack().', async () => {
        await page.goBack();

        // expect: URL becomes https://the-internet.herokuapp.com/spa/about.
        await expect(page).toHaveURL('/spa/about');

        // expect: #view-title reads 'About' and #view-text reads 'This view was drawn by JavaScript.'.
        await expect(page.locator('#view-title')).toHaveText('About');
        await expect(page.locator('#view-text')).toHaveText('This view was drawn by JavaScript.');

        // expect: #page-loads reads 'Page loaded once; views shown without a reload: 3'.
        await expect(page.locator('#page-loads')).toHaveText(
          'Page loaded once; views shown without a reload: 3',
        );

        // expect: About has aria-current="page" and Contact does not.
        await expect(nav.getByRole('link', { name: 'About' })).toHaveAttribute(
          'aria-current',
          'page',
        );
        await expect(nav.getByRole('link', { name: 'Contact' })).not.toHaveAttribute(
          'aria-current',
          /.*/,
        );
      });

      await test.step('Call page.goBack() again.', async () => {
        await page.goBack();

        // expect: URL becomes https://the-internet.herokuapp.com/spa.
        await expect(page).toHaveURL('/spa');

        // expect: #view-title reads 'Home' and #page-loads reads 'Page loaded once; views shown without a reload: 4'.
        await expect(page.locator('#view-title')).toHaveText('Home');
        await expect(page.locator('#page-loads')).toHaveText(
          'Page loaded once; views shown without a reload: 4',
        );

        // expect: Home has aria-current="page".
        await expect(nav.getByRole('link', { name: 'Home' })).toHaveAttribute(
          'aria-current',
          'page',
        );
      });

      await test.step('Call page.goForward().', async () => {
        await page.goForward();

        // expect: URL becomes https://the-internet.herokuapp.com/spa/about.
        await expect(page).toHaveURL('/spa/about');

        // expect: #view-title reads 'About' and #page-loads reads 'Page loaded once; views shown without a reload: 5'.
        await expect(page.locator('#view-title')).toHaveText('About');
        await expect(page.locator('#page-loads')).toHaveText(
          'Page loaded once; views shown without a reload: 5',
        );

        // expect: About has aria-current="page".
        await expect(nav.getByRole('link', { name: 'About' })).toHaveAttribute(
          'aria-current',
          'page',
        );

        // expect: Exactly one h4 exists in #content.
        await expect(page.locator('#content h4')).toHaveCount(1);
      });
    });
  });
});

// From spa-click-about-client-side.spec.ts
test.describe('spa-click-about-client-side', () => {
  test.describe('SPA Routing', () => {
    test('@regression Clicking About swaps the view without a full page reload', async ({
      page,
    }) => {
      await test.step("Navigate to https://the-internet.herokuapp.com/spa and set a window marker (window.__marker = 'alive').", async () => {
        await page.goto('/spa');
        await page.evaluate(() => {
          window.__marker = 'alive';
        });

        // expect: URL is https://the-internet.herokuapp.com/spa and #view-title reads 'Home'.
        await expect(page).toHaveURL('/spa');
        await expect(page.locator('#view-title')).toHaveText('Home');
      });

      await test.step("Click the 'About' link in #spa-nav.", async () => {
        await page.locator('#spa-nav').getByRole('link', { name: 'About' }).click();

        // expect: URL becomes https://the-internet.herokuapp.com/spa/about.
        await expect(page).toHaveURL('/spa/about');

        // expect: #view-title reads 'About' and #view-text reads 'This view was drawn by JavaScript.'.
        await expect(page.locator('#view-title')).toHaveText('About');
        await expect(page.locator('#view-text')).toHaveText('This view was drawn by JavaScript.');

        // expect: #page-loads reads 'Page loaded once; views shown without a reload: 1'.
        await expect(page.locator('#page-loads')).toHaveText(
          'Page loaded once; views shown without a reload: 1',
        );

        // expect: window.__marker is still 'alive' (no page reload occurred).
        expect(await page.evaluate(() => window.__marker)).toBe('alive');

        // expect: #spa-nav a[aria-current="page"] is About only; Home loses aria-current.
        await expect(page.locator('#spa-nav a[aria-current="page"]')).toHaveCount(1);
        await expect(page.locator('#spa-nav a[aria-current="page"]')).toHaveText('About');
        await expect(
          page.locator('#spa-nav').getByRole('link', { name: 'Home' }),
        ).not.toHaveAttribute('aria-current', /.*/);

        // expect: Exactly one h4 exists in #content.
        await expect(page.locator('#content h4')).toHaveCount(1);
      });
    });
  });
});

// From spa-contact-then-home.spec.ts
test.describe('spa-contact-then-home', () => {
  test.describe('SPA Routing', () => {
    test('@regression Navigating Contact then Home updates view and counter', async ({ page }) => {
      const nav = page.locator('#spa-nav');

      await test.step('Navigate to https://the-internet.herokuapp.com/spa.', async () => {
        await page.goto('/spa');

        // expect: #view-title reads 'Home' and #page-loads ends with ': 0'.
        await expect(page.locator('#view-title')).toHaveText('Home');
        await expect(page.locator('#page-loads')).toHaveText(
          /Page loaded once; views shown without a reload: 0$/,
        );
      });

      await test.step("Click 'Contact'.", async () => {
        await nav.getByRole('link', { name: 'Contact' }).click();

        // expect: URL is https://the-internet.herokuapp.com/spa/contact.
        await expect(page).toHaveURL('/spa/contact');

        // expect: #view-title reads 'Contact' and #view-text reads 'Write to us at contact@example.com.'.
        await expect(page.locator('#view-title')).toHaveText('Contact');
        await expect(page.locator('#view-text')).toHaveText('Write to us at contact@example.com.');

        // expect: #page-loads reads 'Page loaded once; views shown without a reload: 1'.
        await expect(page.locator('#page-loads')).toHaveText(
          'Page loaded once; views shown without a reload: 1',
        );

        // expect: Contact has aria-current="page" and Home does not.
        await expect(nav.getByRole('link', { name: 'Contact' })).toHaveAttribute(
          'aria-current',
          'page',
        );
        await expect(nav.getByRole('link', { name: 'Home' })).not.toHaveAttribute(
          'aria-current',
          /.*/,
        );
      });

      await test.step("Click 'Home'.", async () => {
        await nav.getByRole('link', { name: 'Home' }).click();

        // expect: URL returns to https://the-internet.herokuapp.com/spa.
        await expect(page).toHaveURL('/spa');

        // expect: #view-title reads 'Home' and #view-text reads 'Welcome to the single-page app.'.
        await expect(page.locator('#view-title')).toHaveText('Home');
        await expect(page.locator('#view-text')).toHaveText('Welcome to the single-page app.');

        // expect: #page-loads reads 'Page loaded once; views shown without a reload: 2'.
        await expect(page.locator('#page-loads')).toHaveText(
          'Page loaded once; views shown without a reload: 2',
        );

        // expect: Home has aria-current="page" and Contact does not.
        await expect(nav.getByRole('link', { name: 'Home' })).toHaveAttribute(
          'aria-current',
          'page',
        );
        await expect(nav.getByRole('link', { name: 'Contact' })).not.toHaveAttribute(
          'aria-current',
          /.*/,
        );

        // expect: Exactly one h4 exists in #content.
        await expect(page.locator('#content h4')).toHaveCount(1);
      });
    });
  });
});

// From spa-direct-load-routes.spec.ts
test.describe('spa-direct-load-routes', () => {
  test.describe('SPA Routing', () => {
    test('@regression Direct loading each SPA route renders the matching view', async ({
      page,
    }) => {
      let response: import('@playwright/test').Response | null;

      await test.step('Navigate directly to https://the-internet.herokuapp.com/spa/about.', async () => {
        response = await page.goto('/spa/about');

        // expect: Response status is 200 and page title is 'The Internet'.
        expect(response?.status()).toBe(200);
        await expect(page).toHaveTitle('The Internet');

        // expect: URL is https://the-internet.herokuapp.com/spa/about.
        await expect(page).toHaveURL('/spa/about');

        // expect: Heading 'SPA Routing' is visible.
        await expect(page.getByRole('heading', { name: 'SPA Routing', level: 3 })).toBeVisible();

        // expect: #view-title reads 'About' and #view-text reads 'This view was drawn by JavaScript.'.
        await expect(page.locator('#view-title')).toHaveText('About');
        await expect(page.locator('#view-text')).toHaveText('This view was drawn by JavaScript.');

        // expect: #page-loads reads 'Page loaded once; views shown without a reload: 0'.
        await expect(page.locator('#page-loads')).toHaveText(
          'Page loaded once; views shown without a reload: 0',
        );

        // expect: About has aria-current="page".
        await expect(page.locator('#spa-nav').getByRole('link', { name: 'About' })).toHaveAttribute(
          'aria-current',
          'page',
        );
      });

      await test.step('Navigate directly to https://the-internet.herokuapp.com/spa/contact.', async () => {
        response = await page.goto('/spa/contact');

        // expect: Response status is 200.
        expect(response?.status()).toBe(200);

        // expect: #view-title reads 'Contact' and #view-text reads 'Write to us at contact@example.com.'.
        await expect(page.locator('#view-title')).toHaveText('Contact');
        await expect(page.locator('#view-text')).toHaveText('Write to us at contact@example.com.');

        // expect: #page-loads ends with ': 0' and Contact has aria-current="page".
        await expect(page.locator('#page-loads')).toHaveText(
          /Page loaded once; views shown without a reload: 0$/,
        );
        await expect(
          page.locator('#spa-nav').getByRole('link', { name: 'Contact' }),
        ).toHaveAttribute('aria-current', 'page');
      });

      await test.step('Navigate directly to https://the-internet.herokuapp.com/spa.', async () => {
        response = await page.goto('/spa');

        // expect: Response status is 200.
        expect(response?.status()).toBe(200);

        // expect: #view-title reads 'Home' and #view-text reads 'Welcome to the single-page app.'.
        await expect(page.locator('#view-title')).toHaveText('Home');
        await expect(page.locator('#view-text')).toHaveText('Welcome to the single-page app.');

        // expect: #page-loads ends with ': 0' and Home has aria-current="page".
        await expect(page.locator('#page-loads')).toHaveText(
          /Page loaded once; views shown without a reload: 0$/,
        );
        await expect(page.locator('#spa-nav').getByRole('link', { name: 'Home' })).toHaveAttribute(
          'aria-current',
          'page',
        );
      });
    });
  });
});

// From spa-initial-state.spec.ts
test.describe('spa-initial-state', () => {
  test.describe('SPA Routing', () => {
    test('@regression Initial SPA page state', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/spa (fresh load).', async () => {
        const response = await page.goto('/spa');

        // expect: Response status is 200 and page title is 'The Internet'.
        expect(response?.status()).toBe(200);
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading 'SPA Routing' is visible.
        await expect(page.getByRole('heading', { name: 'SPA Routing', level: 3 })).toBeVisible();
      });

      await test.step('Inspect the SPA navigation.', async () => {
        const nav = page.locator('#spa-nav');

        // expect: #spa-nav has aria-label 'SPA'.
        await expect(nav).toHaveAttribute('aria-label', 'SPA');

        // expect: It contains exactly three links: Home with href '/spa' and data-view 'home',
        // About with href '/spa/about' and data-view 'about', Contact with href '/spa/contact' and data-view 'contact'.
        const links = nav.locator('a');
        await expect(links).toHaveCount(3);
        expect(
          await links.evaluateAll((els) =>
            els.map((el) => ({
              text: el.textContent?.trim(),
              href: el.getAttribute('href'),
              dataView: el.getAttribute('data-view'),
            })),
          ),
        ).toEqual([
          { text: 'Home', href: '/spa', dataView: 'home' },
          { text: 'About', href: '/spa/about', dataView: 'about' },
          { text: 'Contact', href: '/spa/contact', dataView: 'contact' },
        ]);

        // expect: Home has aria-current="page"; About and Contact do not have aria-current.
        await expect(nav.getByRole('link', { name: 'Home' })).toHaveAttribute(
          'aria-current',
          'page',
        );
        await expect(nav.getByRole('link', { name: 'About' })).not.toHaveAttribute(
          'aria-current',
          /.*/,
        );
        await expect(nav.getByRole('link', { name: 'Contact' })).not.toHaveAttribute(
          'aria-current',
          /.*/,
        );
      });

      await test.step('Inspect the rendered view and counters.', async () => {
        // expect: #spa-view has aria-live="polite".
        await expect(page.locator('#spa-view')).toHaveAttribute('aria-live', 'polite');

        // expect: #view-title reads 'Home' and #view-text reads 'Welcome to the single-page app.'.
        await expect(page.locator('#view-title')).toHaveText('Home');
        await expect(page.locator('#view-text')).toHaveText('Welcome to the single-page app.');

        // expect: There is exactly one h4 inside #content.
        await expect(page.locator('#content h4')).toHaveCount(1);

        // expect: #page-loads reads 'Page loaded once; views shown without a reload: 0'.
        await expect(page.locator('#page-loads')).toHaveText(
          'Page loaded once; views shown without a reload: 0',
        );
      });
    });
  });
});

// From spa-keyboard-and-active-styling.spec.ts
test.describe('spa-keyboard-and-active-styling', () => {
  test.describe('SPA Routing', () => {
    test('@regression Keyboard activation and active-link styling', async ({ page }) => {
      const nav = page.locator('#spa-nav');

      await test.step('Navigate to https://the-internet.herokuapp.com/spa and inspect link styles and ARIA.', async () => {
        await page.goto('/spa');

        // expect: #spa-view has aria-live="polite" and #spa-nav has aria-label 'SPA'.
        await expect(page.locator('#spa-view')).toHaveAttribute('aria-live', 'polite');
        await expect(nav).toHaveAttribute('aria-label', 'SPA');

        // expect: The active link Home has computed font-weight '700' and text-decoration-line 'none'.
        await expect(nav.getByRole('link', { name: 'Home' })).toHaveCSS('font-weight', '700');
        await expect(nav.getByRole('link', { name: 'Home' })).toHaveCSS(
          'text-decoration-line',
          'none',
        );

        // expect: Non-active links About and Contact have computed font-weight '400' and text-decoration-line 'underline'.
        for (const name of ['About', 'Contact']) {
          await expect(nav.getByRole('link', { name })).toHaveCSS('font-weight', '400');
          await expect(nav.getByRole('link', { name })).toHaveCSS(
            'text-decoration-line',
            'underline',
          );
        }
      });

      await test.step("Focus the 'Contact' link with locator.focus() and press Enter.", async () => {
        const contact = nav.getByRole('link', { name: 'Contact' });
        await contact.focus();
        await page.keyboard.press('Enter');

        // expect: URL becomes https://the-internet.herokuapp.com/spa/contact.
        await expect(page).toHaveURL('/spa/contact');

        // expect: #view-title reads 'Contact' and #view-text reads 'Write to us at contact@example.com.'.
        await expect(page.locator('#view-title')).toHaveText('Contact');
        await expect(page.locator('#view-text')).toHaveText('Write to us at contact@example.com.');

        // expect: #page-loads reads 'Page loaded once; views shown without a reload: 1'.
        await expect(page.locator('#page-loads')).toHaveText(
          'Page loaded once; views shown without a reload: 1',
        );

        // expect: Contact now has aria-current="page", Home no longer has aria-current, and exactly one h4 exists in #content.
        await expect(contact).toHaveAttribute('aria-current', 'page');
        await expect(nav.getByRole('link', { name: 'Home' })).not.toHaveAttribute(
          'aria-current',
          /.*/,
        );
        await expect(page.locator('#content h4')).toHaveCount(1);

        // expect: Heading 'SPA Routing' and document title 'The Internet' remain unchanged.
        await expect(page.getByRole('heading', { name: 'SPA Routing', level: 3 })).toBeVisible();
        await expect(page).toHaveTitle('The Internet');
      });
    });
  });
});

// From spa-reload-resets-counter.spec.ts
test.describe('spa-reload-resets-counter', () => {
  test.describe('SPA Routing', () => {
    test('@regression Reloading an SPA route keeps the view but resets the counter', async ({
      page,
    }) => {
      await test.step("Navigate to https://the-internet.herokuapp.com/spa and click 'About'.", async () => {
        await page.goto('/spa');
        await page.locator('#spa-nav').getByRole('link', { name: 'About' }).click();

        // expect: URL is https://the-internet.herokuapp.com/spa/about.
        await expect(page).toHaveURL('/spa/about');

        // expect: #view-title reads 'About' and #page-loads reads 'Page loaded once; views shown without a reload: 1'.
        await expect(page.locator('#view-title')).toHaveText('About');
        await expect(page.locator('#page-loads')).toHaveText(
          'Page loaded once; views shown without a reload: 1',
        );
      });

      await test.step('Reload the page.', async () => {
        await page.reload();

        // expect: URL remains https://the-internet.herokuapp.com/spa/about.
        await expect(page).toHaveURL('/spa/about');

        // expect: Page title is 'The Internet' and heading 'SPA Routing' is visible.
        await expect(page).toHaveTitle('The Internet');
        await expect(page.getByRole('heading', { name: 'SPA Routing', level: 3 })).toBeVisible();

        // expect: #view-title reads 'About' and #view-text reads 'This view was drawn by JavaScript.'
        // (server renders the route directly).
        await expect(page.locator('#view-title')).toHaveText('About');
        await expect(page.locator('#view-text')).toHaveText('This view was drawn by JavaScript.');

        // expect: #page-loads reads 'Page loaded once; views shown without a reload: 0'.
        await expect(page.locator('#page-loads')).toHaveText(
          'Page loaded once; views shown without a reload: 0',
        );

        // expect: About still has aria-current="page".
        await expect(page.locator('#spa-nav').getByRole('link', { name: 'About' })).toHaveAttribute(
          'aria-current',
          'page',
        );
      });
    });
  });
});

// From spa-unknown-routes-404.spec.ts
test.describe('spa-unknown-routes-404', () => {
  test.describe('SPA Routing', () => {
    test('@regression Unknown and trailing-slash SPA paths return 404 without the SPA view', async ({
      page,
    }) => {
      let response: import('@playwright/test').Response | null;

      await test.step('Navigate to https://the-internet.herokuapp.com/spa/unknown.', async () => {
        response = await page.goto('/spa/unknown');

        // expect: Response status is 404.
        expect(response?.status()).toBe(404);

        // expect: URL stays https://the-internet.herokuapp.com/spa/unknown.
        await expect(page).toHaveURL('/spa/unknown');

        // expect: #spa-view, #view-title, #view-text, and #page-loads are absent (count 0).
        await expect(page.locator('#spa-view')).toHaveCount(0);
        await expect(page.locator('#view-title')).toHaveCount(0);
        await expect(page.locator('#view-text')).toHaveCount(0);
        await expect(page.locator('#page-loads')).toHaveCount(0);
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/spa/about/ (trailing slash).', async () => {
        response = await page.goto('/spa/about/');

        // expect: Response status is 404.
        expect(response?.status()).toBe(404);

        // expect: URL stays https://the-internet.herokuapp.com/spa/about/.
        await expect(page).toHaveURL('/spa/about/');

        // expect: #view-title and #spa-view are absent.
        await expect(page.locator('#view-title')).toHaveCount(0);
        await expect(page.locator('#spa-view')).toHaveCount(0);
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/spa.', async () => {
        response = await page.goto('/spa');

        // expect: Response status is 200 and heading 'SPA Routing' is visible.
        expect(response?.status()).toBe(200);
        await expect(page.getByRole('heading', { name: 'SPA Routing', level: 3 })).toBeVisible();

        // expect: #view-title reads 'Home' and #page-loads ends with ': 0', confirming the SPA itself still loads.
        await expect(page.locator('#view-title')).toHaveText('Home');
        await expect(page.locator('#page-loads')).toHaveText(
          /Page loaded once; views shown without a reload: 0$/,
        );
      });
    });
  });
});
