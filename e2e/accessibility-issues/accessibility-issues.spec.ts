// spec: specs/accessibility-issues.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From broken-page-structure.spec.ts
test.describe('broken-page-structure', () => {
  test.describe('Broken variant (default)', () => {
    test('@regression Initial broken page and known-issues table', async ({ page }) => {
      await test.step('Navigate to /accessibility_issues.', async () => {
        await page.goto('/accessibility_issues');

        // expect: The page title is 'The Internet' and the URL is https://the-internet.herokuapp.com/accessibility_issues.
        await expect(page).toHaveTitle('The Internet');
        await expect(page).toHaveURL('/accessibility_issues');

        // expect: The content heading is an H3 'Accessibility Issues'.
        await expect(
          page.getByRole('heading', { level: 3, name: 'Accessibility Issues' }),
        ).toBeVisible();

        // expect: #mode reads 'This page has accessibility issues on purpose, for testing scanners such as axe. Show the fixed page.'
        await expect(page.locator('#mode')).toHaveText(
          'This page has accessibility issues on purpose, for testing scanners such as axe. Show the fixed page.',
        );

        // expect: The #mode link has text 'Show the fixed page' and href '/accessibility_issues?fixed=true'.
        const modeLink = page.locator('#mode a');
        await expect(modeLink).toHaveText('Show the fixed page');
        await expect(modeLink).toHaveAttribute('href', '/accessibility_issues?fixed=true');
      });

      await test.step('Inspect the #known-issues table.', async () => {
        const table = page.locator('#known-issues');

        // expect: The table has headers 'axe rule', 'Element' and 'Problem'.
        await expect(table.locator('thead th')).toHaveText(['axe rule', 'Element', 'Problem']);

        // expect: The tbody has exactly 8 rows.
        const rows = table.locator('tbody tr');
        await expect(rows).toHaveCount(8);

        // expect: The data-rule values in order are image-alt, label, select-name, button-name, link-name, color-contrast, aria-roles, heading-order.
        expect(
          await rows.evaluateAll((elements) =>
            elements.map((row) => row.getAttribute('data-rule')),
          ),
        ).toEqual([
          'image-alt',
          'label',
          'select-name',
          'button-name',
          'link-name',
          'color-contrast',
          'aria-roles',
          'heading-order',
        ]);

        // expect: The row for image-alt references '#profile-image' and 'Image without alt text'.
        const imageAltRow = table.locator('tbody tr[data-rule="image-alt"]');
        await expect(imageAltRow).toContainText('#profile-image');
        await expect(imageAltRow).toContainText('Image without alt text');
      });

      await test.step('Inspect the heading sequence in #content.', async () => {
        const headings = page.locator(
          '#content h1, #content h2, #content h3, #content h4, #content h5, #content h6',
        );

        // expect: The headings are H3 'Accessibility Issues' followed by H6 'A heading that skips levels'.
        expect(
          await headings.evaluateAll((elements) =>
            elements.map((el) => el.tagName + ':' + el.textContent?.trim()),
          ),
        ).toEqual(['H3:Accessibility Issues', 'H6:A heading that skips levels']);

        // expect: There is no H4 or H5 in the content, so the heading level jumps from 3 to 6.
        await expect(page.locator('#content h4, #content h5')).toHaveCount(0);
      });
    });
  });
});

// From broken-widget-defects.spec.ts
test.describe('broken-widget-defects', () => {
  test.describe('Broken variant (default)', () => {
    test('@regression Broken widgets expose the documented accessibility defects', async ({
      page,
    }) => {
      await test.step('Navigate to /accessibility_issues and inspect each widget in #widgets.', async () => {
        await page.goto('/accessibility_issues');
        await expect(
          page.getByRole('heading', { level: 3, name: 'Accessibility Issues' }),
        ).toBeVisible();

        // expect: #profile-image has no alt attribute.
        expect(await page.locator('#profile-image').getAttribute('alt')).toBeNull();

        // expect: #search-input has no associated label and no aria-label or aria-labelledby.
        const searchInput = page.locator('#search-input');
        await expect(searchInput).toHaveCount(1);
        await expect(page.locator('label[for="search-input"]')).toHaveCount(0);
        expect(await searchInput.getAttribute('aria-label')).toBeNull();
        expect(await searchInput.getAttribute('aria-labelledby')).toBeNull();

        // expect: #size-select has no associated label and no aria-label or aria-labelledby.
        const sizeSelect = page.locator('#size-select');
        await expect(sizeSelect).toHaveCount(1);
        await expect(page.locator('label[for="size-select"]')).toHaveCount(0);
        expect(await sizeSelect.getAttribute('aria-label')).toBeNull();
        expect(await sizeSelect.getAttribute('aria-labelledby')).toBeNull();

        // expect: #icon-button has no text content other than the icon glyph and no aria-label.
        const iconButton = page.locator('#icon-button');
        expect((await iconButton.textContent())?.trim()).toBe('');
        expect(await iconButton.getAttribute('aria-label')).toBeNull();

        // expect: #icon-link has no text content other than the icon glyph, no aria-label and href '/accessibility_issues'.
        const iconLink = page.locator('#icon-link');
        expect((await iconLink.textContent())?.trim()).toBe('');
        expect(await iconLink.getAttribute('aria-label')).toBeNull();
        await expect(iconLink).toHaveAttribute('href', '/accessibility_issues');

        // expect: #faint-text has computed color rgb(204, 204, 204) and text 'This text is hard to read.'.
        const faintText = page.locator('#faint-text');
        await expect(faintText).toHaveCSS('color', 'rgb(204, 204, 204)');
        await expect(faintText).toHaveText('This text is hard to read.');

        // expect: #bad-role has role 'buton' (misspelled) and tabindex '0'.
        const badRole = page.locator('#bad-role');
        await expect(badRole).toHaveAttribute('role', 'buton');
        await expect(badRole).toHaveAttribute('tabindex', '0');

        // expect: #skipped-heading is an H6 with text 'A heading that skips levels'.
        const skippedHeading = page.locator('#skipped-heading');
        await expect(skippedHeading).toHaveCount(1);
        expect(await skippedHeading.evaluate((el) => el.tagName)).toBe('H6');
        await expect(skippedHeading).toHaveText('A heading that skips levels');
      });

      await test.step('Probe the accessibility tree with Playwright role locators.', async () => {
        // expect: getByRole('img', { name: 'Profile photo' }) matches 0 elements (the image has no alt, so it is not exposed as an image).
        await expect(page.getByRole('img', { name: 'Profile photo', exact: true })).toHaveCount(0);

        // expect: getByRole('textbox', { name: 'Search' }) matches 0 elements.
        await expect(page.getByRole('textbox', { name: 'Search', exact: true })).toHaveCount(0);

        // expect: getByRole('combobox', { name: 'Size' }) matches 0 elements.
        await expect(page.getByRole('combobox', { name: 'Size', exact: true })).toHaveCount(0);

        // expect: getByRole('button', { name: 'Settings' }) matches 0 elements.
        await expect(page.getByRole('button', { name: 'Settings', exact: true })).toHaveCount(0);

        // expect: getByRole('link', { name: 'Home' }) matches 0 elements.
        await expect(page.getByRole('link', { name: 'Home', exact: true })).toHaveCount(0);

        // expect: getByRole('button', { name: 'A div acting as a button' }) matches 0 elements.
        await expect(
          page.getByRole('button', { name: 'A div acting as a button', exact: true }),
        ).toHaveCount(0);
      });
    });
  });
});

// From broken-widgets-functional.spec.ts
test.describe('broken-widgets-functional', () => {
  test.describe('Broken variant (default)', () => {
    test('@regression Broken widgets remain functional but inert controls do nothing', async ({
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

      await test.step("Navigate to /accessibility_issues and type 'hello' into #search-input.", async () => {
        await page.goto('/accessibility_issues');
        const searchInput = page.locator('#search-input');
        await searchInput.fill('hello');

        // expect: The input value becomes 'hello'.
        await expect(searchInput).toHaveValue('hello');
      });

      await test.step("Select the 'Large' option in #size-select.", async () => {
        const sizeSelect = page.locator('#size-select');
        await sizeSelect.selectOption('Large');

        // expect: The select value becomes 'Large'.
        await expect(sizeSelect).toHaveValue('Large');
      });

      await test.step('Click #icon-button.', async () => {
        const iconButton = page.locator('#icon-button');
        const navigationsBeforeClick = navigations.length;
        await iconButton.click();

        // expect: The URL remains https://the-internet.herokuapp.com/accessibility_issues.
        await expect(page).toHaveURL('/accessibility_issues');

        // expect: No navigation, dialog or page change occurs.
        expect(navigations.slice(navigationsBeforeClick)).toEqual([]);
        expect(dialogs).toEqual([]);

        // expect: The button receives focus.
        await expect(iconButton).toBeFocused();
      });

      await test.step('Click #icon-link.', async () => {
        const iconLink = page.locator('#icon-link');
        await iconLink.click();

        // expect: The browser navigates to /accessibility_issues (the same URL).
        await expect(page).toHaveURL('/accessibility_issues');

        // expect: The page still renders the broken variant with #profile-image alt absent.
        await expect(page.locator('#mode')).toContainText(
          'This page has accessibility issues on purpose',
        );
        expect(await page.locator('#profile-image').getAttribute('alt')).toBeNull();
      });

      await test.step('Click #bad-role, then press Enter and Space while it is focused.', async () => {
        const badRole = page.locator('#bad-role');
        await badRole.click();
        await expect(badRole).toBeFocused();
        const navigationsBeforeKeys = navigations.length;
        await page.keyboard.press('Enter');
        await page.keyboard.press('Space');

        // expect: The URL remains unchanged.
        await expect(page).toHaveURL('/accessibility_issues');

        // expect: No action or navigation occurs.
        expect(navigations.slice(navigationsBeforeKeys)).toEqual([]);
        expect(dialogs).toEqual([]);

        // expect: The role attribute is still 'buton' and focus stays on the div.
        await expect(badRole).toHaveAttribute('role', 'buton');
        await expect(badRole).toBeFocused();
      });
    });
  });
});

// From fixed-accessible-names.spec.ts
test.describe('fixed-accessible-names', () => {
  test.describe('Fixed variant (?fixed=true)', () => {
    test('@regression Fixed widgets expose accessible names', async ({ page }) => {
      await test.step('Navigate to /accessibility_issues?fixed=true and inspect the widget attributes.', async () => {
        await page.goto('/accessibility_issues?fixed=true');
        await expect(page.locator('#mode')).toContainText('All issues on this page are fixed');

        // expect: #profile-image has alt 'Profile photo'.
        await expect(page.locator('#profile-image')).toHaveAttribute('alt', 'Profile photo');

        // expect: label[for=search-input] has text 'Search' and label[for=size-select] has text 'Size'.
        await expect(page.locator('label[for="search-input"]')).toHaveText('Search');
        await expect(page.locator('label[for="size-select"]')).toHaveText('Size');

        // expect: #icon-button has aria-label 'Settings' and its icon element has aria-hidden 'true'.
        const iconButton = page.locator('#icon-button');
        await expect(iconButton).toHaveAttribute('aria-label', 'Settings');
        await expect(iconButton.locator('i')).toHaveAttribute('aria-hidden', 'true');

        // expect: #icon-link has aria-label 'Home', href '/accessibility_issues?fixed=true' and an aria-hidden icon.
        const iconLink = page.locator('#icon-link');
        await expect(iconLink).toHaveAttribute('aria-label', 'Home');
        await expect(iconLink).toHaveAttribute('href', '/accessibility_issues?fixed=true');
        await expect(iconLink.locator('i')).toHaveAttribute('aria-hidden', 'true');

        // expect: #bad-role has role 'button'.
        await expect(page.locator('#bad-role')).toHaveAttribute('role', 'button');

        // expect: #skipped-heading is an H4 with text 'A heading at the right level'.
        const skippedHeading = page.locator('#skipped-heading');
        expect(await skippedHeading.evaluate((el) => el.tagName)).toBe('H4');
        await expect(skippedHeading).toHaveText('A heading at the right level');

        // expect: #faint-text has computed color rgb(89, 89, 89) and text 'This text is easy to read.'.
        await expect(page.locator('#faint-text')).toHaveCSS('color', 'rgb(89, 89, 89)');
        await expect(page.locator('#faint-text')).toHaveText('This text is easy to read.');
      });

      await test.step('Probe the accessibility tree with Playwright role locators.', async () => {
        // expect: getByRole('img', { name: 'Profile photo' }) matches 1 element.
        await expect(page.getByRole('img', { name: 'Profile photo', exact: true })).toHaveCount(1);

        // expect: getByRole('textbox', { name: 'Search' }) matches 1 element.
        await expect(page.getByRole('textbox', { name: 'Search', exact: true })).toHaveCount(1);

        // expect: getByRole('combobox', { name: 'Size' }) matches 1 element.
        await expect(page.getByRole('combobox', { name: 'Size', exact: true })).toHaveCount(1);

        // expect: getByRole('button', { name: 'Settings' }) matches 1 element.
        await expect(page.getByRole('button', { name: 'Settings', exact: true })).toHaveCount(1);

        // expect: getByRole('link', { name: 'Home' }) matches 1 element.
        await expect(page.getByRole('link', { name: 'Home', exact: true })).toHaveCount(1);

        // expect: getByRole('button', { name: 'A div acting as a button' }) matches 1 element.
        await expect(
          page.getByRole('button', { name: 'A div acting as a button', exact: true }),
        ).toHaveCount(1);
      });
    });
  });
});

// From fixed-page-structure.spec.ts
test.describe('fixed-page-structure', () => {
  test.describe('Fixed variant (?fixed=true)', () => {
    test('@regression Fixed page structure and known-issues table', async ({ page }) => {
      await test.step('Navigate to /accessibility_issues?fixed=true.', async () => {
        await page.goto('/accessibility_issues?fixed=true');

        // expect: The page title is 'The Internet' and the URL keeps '?fixed=true'.
        await expect(page).toHaveTitle('The Internet');
        await expect(page).toHaveURL('/accessibility_issues?fixed=true');

        // expect: The content heading is an H3 'Accessibility Issues'.
        await expect(
          page.getByRole('heading', { level: 3, name: 'Accessibility Issues' }),
        ).toBeVisible();

        // expect: #mode reads 'All issues on this page are fixed. Show the page with issues.'
        await expect(page.locator('#mode')).toHaveText(
          'All issues on this page are fixed. Show the page with issues.',
        );

        // expect: The #mode link has text 'Show the page with issues' and href '/accessibility_issues'.
        const modeLink = page.locator('#mode a');
        await expect(modeLink).toHaveText('Show the page with issues');
        await expect(modeLink).toHaveAttribute('href', '/accessibility_issues');
      });

      await test.step('Inspect the #known-issues table and heading sequence.', async () => {
        const table = page.locator('#known-issues');

        // expect: The table still has the same 3 headers and 8 data-rule rows as the broken variant.
        await expect(table.locator('thead th')).toHaveText(['axe rule', 'Element', 'Problem']);
        const rows = table.locator('tbody tr');
        await expect(rows).toHaveCount(8);
        expect(
          await rows.evaluateAll((elements) =>
            elements.map((row) => row.getAttribute('data-rule')),
          ),
        ).toEqual([
          'image-alt',
          'label',
          'select-name',
          'button-name',
          'link-name',
          'color-contrast',
          'aria-roles',
          'heading-order',
        ]);

        // expect: The content headings are H3 'Accessibility Issues' followed by H4 'A heading at the right level'.
        const headings = page.locator(
          '#content h1, #content h2, #content h3, #content h4, #content h5, #content h6',
        );
        expect(
          await headings.evaluateAll((elements) =>
            elements.map((el) => el.tagName + ':' + el.textContent?.trim()),
          ),
        ).toEqual(['H3:Accessibility Issues', 'H4:A heading at the right level']);

        // expect: No H6 heading remains in #content.
        await expect(page.locator('#content h6')).toHaveCount(0);
      });
    });
  });
});

// From fixed-param-boundary.spec.ts
test.describe('fixed-param-boundary', () => {
  const NON_FIXED_QUERIES = [
    '?fixed=false',
    '?fixed=1',
    '?fixed=0',
    '?fixed=TRUE',
    '?fixed=yes',
    '?fixed',
    '?other=1',
  ];

  test.describe('Variant switching and edge cases', () => {
    test('@regression Only the exact fixed=true parameter enables the fixed variant', async ({
      page,
    }) => {
      await test.step('Navigate to each of /accessibility_issues?fixed=false, ?fixed=1, ?fixed=0, ?fixed=TRUE, ?fixed=yes, ?fixed and ?other=1.', async () => {
        for (const query of NON_FIXED_QUERIES) {
          await page.goto('/accessibility_issues' + query);

          // expect: Every one of these URLs renders the broken variant.
          await expect(page).toHaveURL('/accessibility_issues' + query);
          await expect(page.locator('#mode a')).toHaveText('Show the fixed page');

          // expect: #mode contains 'This page has accessibility issues on purpose'.
          await expect(page.locator('#mode')).toContainText(
            'This page has accessibility issues on purpose',
          );

          // expect: #profile-image has no alt, #bad-role role is 'buton', #skipped-heading is an H6, and the #mode link points to /accessibility_issues?fixed=true.
          expect(await page.locator('#profile-image').getAttribute('alt')).toBeNull();
          await expect(page.locator('#bad-role')).toHaveAttribute('role', 'buton');
          expect(await page.locator('#skipped-heading').evaluate((el) => el.tagName)).toBe('H6');
          await expect(page.locator('#mode a')).toHaveAttribute(
            'href',
            '/accessibility_issues?fixed=true',
          );
        }
      });

      await test.step('Navigate to /accessibility_issues?fixed=true.', async () => {
        await page.goto('/accessibility_issues?fixed=true');

        // expect: The fixed variant is rendered.
        await expect(page.locator('#bad-role')).toHaveAttribute('role', 'button');
        await expect(page.locator('#skipped-heading')).toHaveText('A heading at the right level');

        // expect: #mode contains 'All issues on this page are fixed' and #profile-image alt is 'Profile photo'.
        await expect(page.locator('#mode')).toContainText('All issues on this page are fixed');
        await expect(page.locator('#profile-image')).toHaveAttribute('alt', 'Profile photo');
      });
    });
  });
});

// From history-reload.spec.ts
test.describe('history-reload', () => {
  test.describe('Variant switching and edge cases', () => {
    test('@regression Reload and history preserve the selected variant', async ({ page }) => {
      await test.step('Navigate to /accessibility_issues?fixed=true and reload.', async () => {
        await page.goto('/accessibility_issues?fixed=true');
        await expect(page.locator('#profile-image')).toHaveAttribute('alt', 'Profile photo');
        await page.reload();

        // expect: After the reload the fixed variant is still shown.
        await expect(page).toHaveURL('/accessibility_issues?fixed=true');
        await expect(page.locator('#bad-role')).toHaveAttribute('role', 'button');

        // expect: #profile-image alt is still 'Profile photo' and #mode still reports the fixed page.
        await expect(page.locator('#profile-image')).toHaveAttribute('alt', 'Profile photo');
        await expect(page.locator('#mode')).toContainText('All issues on this page are fixed');
      });

      await test.step('Navigate to /accessibility_issues, click the toggle link, then use browser back and forward.', async () => {
        await page.goto('/accessibility_issues');
        await page.getByRole('link', { name: 'Show the fixed page' }).click();
        await expect(page).toHaveURL('/accessibility_issues?fixed=true');

        await page.goBack();

        // expect: After back, the URL is /accessibility_issues and the broken variant is shown (no alt on #profile-image).
        await expect(page).toHaveURL('/accessibility_issues');
        await expect(page.locator('#mode')).toContainText(
          'This page has accessibility issues on purpose',
        );
        expect(await page.locator('#profile-image').getAttribute('alt')).toBeNull();

        await page.goForward();

        // expect: After forward, the URL is /accessibility_issues?fixed=true and the fixed variant is shown (alt 'Profile photo').
        await expect(page).toHaveURL('/accessibility_issues?fixed=true');
        await expect(page.locator('#profile-image')).toHaveAttribute('alt', 'Profile photo');
        await expect(page.locator('#mode')).toContainText('All issues on this page are fixed');
      });
    });
  });
});

// From toggle-variants.spec.ts
test.describe('toggle-variants', () => {
  test.describe('Variant switching and edge cases', () => {
    test('@regression Toggle links switch between broken and fixed variants', async ({ page }) => {
      await test.step("Navigate to /accessibility_issues and click the 'Show the fixed page' link.", async () => {
        await page.goto('/accessibility_issues');
        await page.getByRole('link', { name: 'Show the fixed page' }).click();

        // expect: The URL becomes /accessibility_issues?fixed=true.
        await expect(page).toHaveURL('/accessibility_issues?fixed=true');

        // expect: #mode text changes to 'All issues on this page are fixed. Show the page with issues.'
        await expect(page.locator('#mode')).toHaveText(
          'All issues on this page are fixed. Show the page with issues.',
        );

        // expect: #profile-image alt becomes 'Profile photo' and #bad-role role becomes 'button'.
        await expect(page.locator('#profile-image')).toHaveAttribute('alt', 'Profile photo');
        await expect(page.locator('#bad-role')).toHaveAttribute('role', 'button');
      });

      await test.step("Click the 'Show the page with issues' link on the fixed page.", async () => {
        await page.getByRole('link', { name: 'Show the page with issues' }).click();

        // expect: The URL becomes /accessibility_issues.
        await expect(page).toHaveURL('/accessibility_issues');

        // expect: #mode text changes back to the broken description.
        await expect(page.locator('#mode')).toHaveText(
          'This page has accessibility issues on purpose, for testing scanners such as axe. Show the fixed page.',
        );

        // expect: #profile-image has no alt and #bad-role role is 'buton' again.
        expect(await page.locator('#profile-image').getAttribute('alt')).toBeNull();
        await expect(page.locator('#bad-role')).toHaveAttribute('role', 'buton');
      });
    });
  });
});

// From trailing-slash-404.spec.ts
test.describe('trailing-slash-404', () => {
  test.describe('Variant switching and edge cases', () => {
    test('@regression Trailing slash returns 404', async ({ page }) => {
      // 1. Navigate to https://the-internet.herokuapp.com/accessibility_issues/ and capture the response.
      const response = await page.goto('/accessibility_issues/');

      // expect: The response status is 404.
      expect(response?.status()).toBe(404);

      // expect: The body contains 'Not Found'.
      await expect(page.locator('body')).toContainText('Not Found');

      // expect: No 'Accessibility Issues' heading or #known-issues table is rendered.
      await expect(page.getByRole('heading', { name: 'Accessibility Issues' })).toHaveCount(0);
      await expect(page.locator('#known-issues')).toHaveCount(0);
    });
  });
});
