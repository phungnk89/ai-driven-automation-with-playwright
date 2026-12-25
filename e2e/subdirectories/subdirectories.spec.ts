// spec: specs/subdirectories.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

// From child-one-content.spec.ts
test.describe('child-one-content', () => {
  test.describe('Child subdirectory pages', () => {
    test('@regression /subdirectories/one shows its path and links to parent and sibling', async ({
      page,
    }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/subdirectories/one and keep the main response.', async () => {
        const response = await page.goto('/subdirectories/one');

        // expect: The response status is 200.
        expect(response?.status()).toBe(200);

        // expect: Page title is "The Internet".
        await expect(page).toHaveTitle('The Internet');

        // expect: URL is https://the-internet.herokuapp.com/subdirectories/one.
        await expect(page).toHaveURL('/subdirectories/one');

        // expect: Heading level 1 "Subdirectory One" is visible and is the only heading in #content.
        await expect(
          page.getByRole('heading', { name: 'Subdirectory One', level: 1 }),
        ).toBeVisible();
        await expect(page.locator('#content').getByRole('heading')).toHaveCount(1);
      });

      await test.step('Inspect the "You are here" indicator.', async () => {
        // expect: Text "You are here:" is visible.
        await expect(page.locator('#content')).toContainText('You are here:');

        // expect: The first #content pre text is "/subdirectories/one".
        await expect(page.locator('#content pre').first()).toHaveText('/subdirectories/one');
      });

      await test.step('Inspect the ordered list of links.', async () => {
        // expect: #content ol li texts (trimmed) are ["/subdirectories", "/subdirectories/two"] in that order.
        expect(
          await page
            .locator('#content ol li')
            .evaluateAll((els) => els.map((el) => el.textContent?.trim())),
        ).toEqual(['/subdirectories', '/subdirectories/two']);

        // expect: #content ol li a count is 2 with href attributes ["/subdirectories", "/subdirectories/two"].
        const links = page.locator('#content ol li a');
        await expect(links).toHaveCount(2);
        expect(await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual([
          '/subdirectories',
          '/subdirectories/two',
        ]);

        // expect: Link texts are "/subdirectories" and "/subdirectories/two", each wrapping a <pre>.
        expect(await links.evaluateAll((els) => els.map((el) => el.textContent?.trim()))).toEqual([
          '/subdirectories',
          '/subdirectories/two',
        ]);
        await expect(page.locator('#content ol li a pre')).toHaveCount(2);
        await expect(page.locator('#content ol li a pre')).toHaveText([
          '/subdirectories',
          '/subdirectories/two',
        ]);

        // expect: No link to "/subdirectories/one" exists inside #content.
        await expect(page.locator('#content a[href="/subdirectories/one"]')).toHaveCount(0);
      });
    });
  });
});

// From child-two-content.spec.ts
test.describe('child-two-content', () => {
  test.describe('Child subdirectory pages', () => {
    test('@regression /subdirectories/two shows its path and links to parent and sibling', async ({
      page,
    }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/subdirectories/two and keep the main response.', async () => {
        const response = await page.goto('/subdirectories/two');

        // expect: The response status is 200.
        expect(response?.status()).toBe(200);

        // expect: Page title is "The Internet".
        await expect(page).toHaveTitle('The Internet');

        // expect: URL is https://the-internet.herokuapp.com/subdirectories/two.
        await expect(page).toHaveURL('/subdirectories/two');

        // expect: Heading level 1 "Subdirectory Two" is visible and is the only heading in #content.
        await expect(
          page.getByRole('heading', { name: 'Subdirectory Two', level: 1 }),
        ).toBeVisible();
        await expect(page.locator('#content').getByRole('heading')).toHaveCount(1);
      });

      await test.step('Inspect the "You are here" indicator.', async () => {
        // expect: Text "You are here:" is visible.
        await expect(page.locator('#content')).toContainText('You are here:');

        // expect: The first #content pre text is "/subdirectories/two".
        await expect(page.locator('#content pre').first()).toHaveText('/subdirectories/two');
      });

      await test.step('Inspect the ordered list of links.', async () => {
        // expect: #content ol li texts (trimmed) are ["/subdirectories", "/subdirectories/one"] in that order.
        expect(
          await page
            .locator('#content ol li')
            .evaluateAll((els) => els.map((el) => el.textContent?.trim())),
        ).toEqual(['/subdirectories', '/subdirectories/one']);

        // expect: #content ol li a count is 2 with href attributes ["/subdirectories", "/subdirectories/one"].
        const links = page.locator('#content ol li a');
        await expect(links).toHaveCount(2);
        expect(await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual([
          '/subdirectories',
          '/subdirectories/one',
        ]);

        // expect: Link texts are "/subdirectories" and "/subdirectories/one", each wrapping a <pre>.
        expect(await links.evaluateAll((els) => els.map((el) => el.textContent?.trim()))).toEqual([
          '/subdirectories',
          '/subdirectories/one',
        ]);
        await expect(page.locator('#content ol li a pre')).toHaveCount(2);
        await expect(page.locator('#content ol li a pre')).toHaveText([
          '/subdirectories',
          '/subdirectories/one',
        ]);

        // expect: No link to "/subdirectories/two" exists inside #content.
        await expect(page.locator('#content a[href="/subdirectories/two"]')).toHaveCount(0);
      });
    });
  });
});

// From home-and-history-navigation.spec.ts
test.describe('home-and-history-navigation', () => {
  test.describe('Boundary and error handling', () => {
    test('@regression Header home link and browser history navigation within the section', async ({
      page,
    }) => {
      let subdirectoriesLink: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/subdirectories/one.', async () => {
        await page.goto('/subdirectories/one');

        // expect: Heading level 1 "Subdirectory One" is visible.
        await expect(
          page.getByRole('heading', { name: 'Subdirectory One', level: 1 }),
        ).toBeVisible();
      });

      await test.step('Click the header home link a.home-link (accessible name "The Internet: home").', async () => {
        await Promise.all([page.waitForURL('/'), page.locator('a.home-link').click()]);

        // expect: URL becomes https://the-internet.herokuapp.com/.
        await expect(page).toHaveURL('/');

        // expect: Heading level 2 "Available Examples" is visible.
        await expect(
          page.getByRole('heading', { name: 'Available Examples', level: 2 }),
        ).toBeVisible();

        // expect: A link with text "Subdirectories" and href="/subdirectories" is visible in the examples list.
        subdirectoriesLink = page.getByRole('link', { name: 'Subdirectories', exact: true });
        await expect(subdirectoriesLink).toBeVisible();
        await expect(subdirectoriesLink).toHaveAttribute('href', '/subdirectories');
      });

      await test.step('Click the "Subdirectories" link.', async () => {
        await Promise.all([page.waitForURL('**/subdirectories'), subdirectoriesLink.click()]);

        // expect: URL becomes https://the-internet.herokuapp.com/subdirectories.
        await expect(page).toHaveURL('/subdirectories');

        // expect: Heading level 1 "Subdirectories" is visible and the current path <pre> is "/subdirectories".
        await expect(page.getByRole('heading', { name: 'Subdirectories', level: 1 })).toBeVisible();
        await expect(page.locator('#content pre').first()).toHaveText('/subdirectories');
      });

      await test.step('Call page.goBack(), then page.goForward().', async () => {
        await page.goBack();

        // expect: After goBack() URL is https://the-internet.herokuapp.com/ and heading level 2 "Available Examples" is visible.
        await expect(page).toHaveURL('/');
        await expect(
          page.getByRole('heading', { name: 'Available Examples', level: 2 }),
        ).toBeVisible();

        await page.goForward();

        // expect: After goForward() URL is https://the-internet.herokuapp.com/subdirectories
        // and heading level 1 "Subdirectories" is visible with the 2 child links.
        await expect(page).toHaveURL('/subdirectories');
        await expect(page.getByRole('heading', { name: 'Subdirectories', level: 1 })).toBeVisible();
        const childLinks = page.locator('#content ol li a');
        await expect(childLinks).toHaveCount(2);
        expect(
          await childLinks.evaluateAll((els) => els.map((el) => el.getAttribute('href'))),
        ).toEqual(['/subdirectories/one', '/subdirectories/two']);
      });
    });
  });
});

// From navigation-via-links.spec.ts
test.describe('navigation-via-links', () => {
  test.describe('Child subdirectory pages', () => {
    test('@regression Navigating the full section via links', async ({ page }) => {
      await test.step('Navigate to /subdirectories.', async () => {
        await page.goto('/subdirectories');

        // expect: Heading level 1 "Subdirectories" is visible and the current path <pre> is "/subdirectories".
        await expect(page.getByRole('heading', { name: 'Subdirectories', level: 1 })).toBeVisible();
        await expect(page.locator('#content pre').first()).toHaveText('/subdirectories');
      });

      await test.step('Click the link with text "/subdirectories/one" and wait for navigation.', async () => {
        await Promise.all([
          page.waitForURL('**/subdirectories/one'),
          page.getByRole('link', { name: '/subdirectories/one', exact: true }).click(),
        ]);

        // expect: URL becomes https://the-internet.herokuapp.com/subdirectories/one.
        await expect(page).toHaveURL('/subdirectories/one');

        // expect: Heading level 1 "Subdirectory One" is visible.
        await expect(
          page.getByRole('heading', { name: 'Subdirectory One', level: 1 }),
        ).toBeVisible();

        // expect: Current path <pre> is "/subdirectories/one".
        await expect(page.locator('#content pre').first()).toHaveText('/subdirectories/one');
      });

      await test.step('On that page, click the link with text "/subdirectories/two".', async () => {
        await Promise.all([
          page.waitForURL('**/subdirectories/two'),
          page.getByRole('link', { name: '/subdirectories/two', exact: true }).click(),
        ]);

        // expect: URL becomes https://the-internet.herokuapp.com/subdirectories/two.
        await expect(page).toHaveURL('/subdirectories/two');

        // expect: Heading level 1 "Subdirectory Two" is visible.
        await expect(
          page.getByRole('heading', { name: 'Subdirectory Two', level: 1 }),
        ).toBeVisible();

        // expect: Current path <pre> is "/subdirectories/two".
        await expect(page.locator('#content pre').first()).toHaveText('/subdirectories/two');

        // expect: The list links are "/subdirectories" and "/subdirectories/one".
        expect(
          await page
            .locator('#content ol li a')
            .evaluateAll((els) => els.map((el) => el.textContent?.trim())),
        ).toEqual(['/subdirectories', '/subdirectories/one']);
      });

      await test.step('Click the link with text "/subdirectories".', async () => {
        await Promise.all([
          page.waitForURL('**/subdirectories'),
          page.getByRole('link', { name: '/subdirectories', exact: true }).click(),
        ]);

        // expect: URL becomes https://the-internet.herokuapp.com/subdirectories.
        await expect(page).toHaveURL('/subdirectories');

        // expect: Heading level 1 "Subdirectories" is visible.
        await expect(page.getByRole('heading', { name: 'Subdirectories', level: 1 })).toBeVisible();

        // expect: Current path <pre> is "/subdirectories" and the list contains the 2 child links.
        await expect(page.locator('#content pre').first()).toHaveText('/subdirectories');
        const childLinks = page.locator('#content ol li a');
        await expect(childLinks).toHaveCount(2);
        expect(
          await childLinks.evaluateAll((els) => els.map((el) => el.getAttribute('href'))),
        ).toEqual(['/subdirectories/one', '/subdirectories/two']);
      });

      await test.step('Click the link with text "/subdirectories/two" from the root page.', async () => {
        await Promise.all([
          page.waitForURL('**/subdirectories/two'),
          page.getByRole('link', { name: '/subdirectories/two', exact: true }).click(),
        ]);

        // expect: URL becomes https://the-internet.herokuapp.com/subdirectories/two
        // and heading level 1 "Subdirectory Two" is visible.
        await expect(page).toHaveURL('/subdirectories/two');
        await expect(
          page.getByRole('heading', { name: 'Subdirectory Two', level: 1 }),
        ).toBeVisible();
      });
    });
  });
});

// From root-initial-state.spec.ts
test.describe('root-initial-state', () => {
  test.describe('Root subdirectory page', () => {
    test('@regression Initial state of /subdirectories', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/subdirectories (baseURL + /subdirectories) and keep the main response.', async () => {
        const response = await page.goto('/subdirectories');

        // expect: The response status is 200.
        expect(response?.status()).toBe(200);

        // expect: Page title is "The Internet".
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 1 "Subdirectories" is visible.
        await expect(page.getByRole('heading', { name: 'Subdirectories', level: 1 })).toBeVisible();

        // expect: #content has no h2, h3 or h4 headings (only the h1).
        await expect(page.locator('#content h2')).toHaveCount(0);
        await expect(page.locator('#content h3')).toHaveCount(0);
        await expect(page.locator('#content h4')).toHaveCount(0);
        await expect(page.locator('#content h1')).toHaveCount(1);

        // expect: URL is https://the-internet.herokuapp.com/subdirectories with no query string.
        await expect(page).toHaveURL('/subdirectories');
        expect(new URL(page.url()).search).toBe('');
      });

      await test.step('Inspect the "You are here" indicator and the ordered list.', async () => {
        // expect: Text "You are here:" is visible inside #content .example.
        await expect(page.locator('#content .example')).toContainText('You are here:');

        // expect: #content pre texts are exactly ["/subdirectories", "/subdirectories/one", "/subdirectories/two"].
        const pres = page.locator('#content pre');
        await expect(pres).toHaveText([
          '/subdirectories',
          '/subdirectories/one',
          '/subdirectories/two',
        ]);

        // expect: The first #content pre (current path, outside the list) has text "/subdirectories".
        await expect(pres.first()).toHaveText('/subdirectories');

        // expect: #content ol count is 1 and #content ol li count is 2.
        await expect(page.locator('#content ol')).toHaveCount(1);
        await expect(page.locator('#content ol li')).toHaveCount(2);
      });

      await test.step('Inspect site chrome.', async () => {
        // expect: Skip link a.skip-link has href="#content".
        await expect(page.locator('a.skip-link')).toHaveAttribute('href', '#content');

        // expect: Header home link a.home-link has href="/" and accessible name "The Internet: home".
        const homeLink = page.getByRole('link', { name: 'The Internet: home' });
        await expect(homeLink).toHaveAttribute('href', '/');
        await expect(page.locator('a.home-link')).toHaveAttribute('href', '/');
        await expect(page.locator('a.home-link')).toHaveAttribute(
          'aria-label',
          'The Internet: home',
        );

        // expect: Footer links "Elemental Selenium" and "Sauce Labs" are visible and have target="_blank".
        const selenium = page.getByRole('link', { name: 'Elemental Selenium' });
        const sauceLabs = page.getByRole('link', { name: 'Sauce Labs' });
        await expect(selenium).toBeVisible();
        await expect(selenium).toHaveAttribute('target', '_blank');
        await expect(sauceLabs).toBeVisible();
        await expect(sauceLabs).toHaveAttribute('target', '_blank');
      });
    });
  });
});

// From root-links.spec.ts
test.describe('root-links', () => {
  test.describe('Root subdirectory page', () => {
    test('@regression Root page links to both child directories with exact labels', async ({
      page,
    }) => {
      await test.step('Navigate to /subdirectories.', async () => {
        await page.goto('/subdirectories');

        // expect: Heading level 1 "Subdirectories" is visible.
        await expect(page.getByRole('heading', { name: 'Subdirectories', level: 1 })).toBeVisible();
      });

      await test.step('Inspect the ordered list links.', async () => {
        const links = page.locator('#content ol li a');

        // expect: #content ol li a count is 2.
        await expect(links).toHaveCount(2);

        // expect: Link texts (trimmed) are ["/subdirectories/one", "/subdirectories/two"] in that order.
        expect(await links.evaluateAll((els) => els.map((el) => el.textContent?.trim()))).toEqual([
          '/subdirectories/one',
          '/subdirectories/two',
        ]);

        // expect: href attributes are ["/subdirectories/one", "/subdirectories/two"].
        expect(await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual([
          '/subdirectories/one',
          '/subdirectories/two',
        ]);

        // expect: Resolved URLs are https://the-internet.herokuapp.com/subdirectories/one and .../two.
        expect(
          await links.evaluateAll((els) => els.map((el) => (el as HTMLAnchorElement).href)),
        ).toEqual([fullUrl('/subdirectories/one'), fullUrl('/subdirectories/two')]);

        // expect: Each link contains a <pre> element with matching text ("/subdirectories/one" and "/subdirectories/two").
        const linkPres = page.locator('#content ol li a pre');
        await expect(linkPres).toHaveCount(2);
        await expect(linkPres.nth(0)).toHaveText('/subdirectories/one');
        await expect(linkPres.nth(1)).toHaveText('/subdirectories/two');
      });

      await test.step('Confirm no self link and no extra links are inside the content area.', async () => {
        // expect: #content ol li texts (trimmed) are ["/subdirectories/one", "/subdirectories/two"].
        expect(
          await page
            .locator('#content ol li')
            .evaluateAll((els) => els.map((el) => el.textContent?.trim())),
        ).toEqual(['/subdirectories/one', '/subdirectories/two']);

        // expect: #content a count is 2 (no link to "/subdirectories" and no other links in #content).
        await expect(page.locator('#content a')).toHaveCount(2);
        await expect(page.locator('#content a[href="/subdirectories"]')).toHaveCount(0);
      });
    });
  });
});

// From trailing-slash-404.spec.ts
test.describe('trailing-slash-404', () => {
  test.describe('Boundary and error handling', () => {
    test('@regression Trailing slash paths return 404 Not Found', async ({ page }) => {
      let response: import('@playwright/test').Response | null;

      await test.step('Navigate to https://the-internet.herokuapp.com/subdirectories/one/ (trailing slash) and keep the response.', async () => {
        response = await page.goto('/subdirectories/one/');

        // expect: The response status is 404.
        expect(response?.status()).toBe(404);

        // expect: Heading level 1 "Not Found" is visible and the body text (trimmed) is "Not Found".
        await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
        expect((await page.locator('body').innerText()).trim()).toBe('Not Found');

        // expect: Document title is empty.
        await expect(page).toHaveTitle('');

        // expect: #content and #page-footer do not exist on the page (count 0).
        await expect(page.locator('#content')).toHaveCount(0);
        await expect(page.locator('#page-footer')).toHaveCount(0);

        // expect: URL remains https://the-internet.herokuapp.com/subdirectories/one/.
        await expect(page).toHaveURL('/subdirectories/one/');
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/subdirectories/two/ and keep the response.', async () => {
        response = await page.goto('/subdirectories/two/');

        // expect: The response status is 404.
        expect(response?.status()).toBe(404);

        // expect: Heading level 1 "Not Found" is visible and body text is "Not Found".
        await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
        expect((await page.locator('body').innerText()).trim()).toBe('Not Found');

        // expect: No app content (#content count 0) and no "Subdirectory Two" heading exists.
        await expect(page.locator('#content')).toHaveCount(0);
        await expect(page.getByRole('heading', { name: 'Subdirectory Two' })).toHaveCount(0);
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/subdirectories/ (trailing slash on the section root) and keep the resp...', async () => {
        response = await page.goto('/subdirectories/');

        // expect: The response status is 404.
        expect(response?.status()).toBe(404);

        // expect: Heading level 1 "Not Found" is visible and body text is "Not Found".
        await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
        expect((await page.locator('body').innerText()).trim()).toBe('Not Found');

        // expect: No "Subdirectories" heading is present.
        await expect(page.getByRole('heading', { name: 'Subdirectories' })).toHaveCount(0);
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/subdirectories/one// (double trailing slash) and keep the response.', async () => {
        response = await page.goto('/subdirectories/one//');

        // expect: The response status is 404.
        expect(response?.status()).toBe(404);

        // expect: Heading level 1 "Not Found" is visible and no "Subdirectory One" heading exists.
        await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Subdirectory One' })).toHaveCount(0);
      });
    });
  });
});

// From unknown-paths-404.spec.ts
test.describe('unknown-paths-404', () => {
  test.describe('Boundary and error handling', () => {
    test('@regression Unknown child and deeper nested paths return 404 Not Found', async ({
      page,
    }) => {
      let response: import('@playwright/test').Response | null;

      await test.step('Navigate to https://the-internet.herokuapp.com/subdirectories/three and keep the response.', async () => {
        response = await page.goto('/subdirectories/three');

        // expect: The response status is 404.
        expect(response?.status()).toBe(404);

        // expect: Heading level 1 "Not Found" is visible and body text (trimmed) is "Not Found".
        await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
        expect((await page.locator('body').innerText()).trim()).toBe('Not Found');

        // expect: Document title is empty.
        await expect(page).toHaveTitle('');

        // expect: #content count is 0 and no footer links ("Elemental Selenium", "Sauce Labs") are present.
        await expect(page.locator('#content')).toHaveCount(0);
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toHaveCount(0);
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toHaveCount(0);
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/subdirectories/one/extra and keep the response.', async () => {
        response = await page.goto('/subdirectories/one/extra');

        // expect: The response status is 404.
        expect(response?.status()).toBe(404);

        // expect: Heading level 1 "Not Found" is visible and body text is "Not Found".
        await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
        expect((await page.locator('body').innerText()).trim()).toBe('Not Found');

        // expect: No "Subdirectory One" heading and no #content element are present.
        await expect(page.getByRole('heading', { name: 'Subdirectory One' })).toHaveCount(0);
        await expect(page.locator('#content')).toHaveCount(0);
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/subdirectories/two/extra and keep the response.', async () => {
        response = await page.goto('/subdirectories/two/extra');

        // expect: The response status is 404.
        expect(response?.status()).toBe(404);

        // expect: Heading level 1 "Not Found" is visible and no "Subdirectory Two" heading exists.
        await expect(page.getByRole('heading', { name: 'Not Found', level: 1 })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Subdirectory Two' })).toHaveCount(0);
      });
    });
  });
});
