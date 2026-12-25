// spec: specs/index.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page structure and shared navigation', () => {
  test('Initial page structure and example list', async ({ page }) => {
    let list: import('@playwright/test').Locator;

    await test.step("Navigate to https://the-internet.herokuapp.com/ (baseURL + '/').", async () => {
      await page.goto('/');

      // expect: Page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 1 'Welcome to the-internet' and heading level 2 'Available Examples' are visible.
      const h1 = page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' });
      const h2 = page.getByRole('heading', { level: 2, name: 'Available Examples' });
      await expect(h1).toBeVisible();
      await expect(h2).toBeVisible();

      // expect: The Filter examples label, the searchbox #example-filter and the H2 are visible above the list.
      const filterLabel = page.locator('label[for="example-filter"]');
      const filterInput = page.getByRole('searchbox', { name: 'Filter examples' });
      list = page.locator('#content ul');
      await expect(filterLabel).toBeVisible();
      await expect(filterLabel).toHaveText('Filter examples');
      await expect(filterInput).toBeVisible();
      await expect(h2).toBeVisible();
      await expect(list).toHaveCount(1);
      const h2Box = await h2.boundingBox();
      const filterBox = await page.locator('#example-filter-box').boundingBox();
      const listBox = await list.boundingBox();
      expect(h2Box).not.toBeNull();
      expect(filterBox).not.toBeNull();
      expect(listBox).not.toBeNull();
      expect(h2Box!.y).toBeLessThan(listBox!.y);
      expect(filterBox!.y).toBeLessThan(listBox!.y);

      // expect: The searchbox has type 'search', placeholder 'Type a name or a word from the description', autocomplete 'off' and an empty value.
      await expect(filterInput).toHaveAttribute('id', 'example-filter');
      await expect(filterInput).toHaveAttribute('type', 'search');
      await expect(filterInput).toHaveAttribute(
        'placeholder',
        'Type a name or a word from the description',
      );
      await expect(filterInput).toHaveAttribute('autocomplete', 'off');
      await expect(filterInput).toHaveValue('');

      // expect: #example-filter-empty exists with text 'No examples match.' and is hidden.
      const empty = page.locator('#example-filter-empty');
      await expect(empty).toBeAttached();
      await expect(empty).toHaveText('No examples match.');
      await expect(empty).toBeHidden();
      await expect(empty).toHaveAttribute('hidden', '');
    });

    await test.step('Count the example list items and inspect the first item.', async () => {
      const items = list.locator('li');

      // expect: The ul following the H2 contains exactly 76 li elements.
      await expect(items).toHaveCount(76);

      // expect: Every li contains exactly one anchor and has non-empty title and data-description attributes.
      const itemDetails = await items.evaluateAll((els) =>
        els.map((li) => ({
          anchors: li.querySelectorAll('a').length,
          title: li.getAttribute('title'),
          description: li.getAttribute('data-description'),
        })),
      );
      expect(itemDetails).toHaveLength(76);
      for (const item of itemDetails) {
        expect(item.anchors).toBe(1);
        expect(item.title?.trim()).toBeTruthy();
        expect(item.description?.trim()).toBeTruthy();
      }

      // expect: The first li is 'A/B Testing' and its link href is '/abtest'.
      const firstItem = items.first();
      expect((await firstItem.getAttribute('title'))?.startsWith('A/B Testing')).toBe(true);
      const firstLink = firstItem.locator('a');
      await expect(firstLink).toHaveText('A/B Testing');
      await expect(firstLink).toHaveAttribute('href', '/abtest');

      // expect: The list contains the 'Advanced Iframes', 'Advanced Shadow DOM' and 'Accessibility Issues' entries with links to /iframes_advanced, /shadowdom_advanced and /accessibility_issues.
      for (const [name, href] of [
        ['Advanced Iframes', '/iframes_advanced'],
        ['Advanced Shadow DOM', '/shadowdom_advanced'],
        ['Accessibility Issues', '/accessibility_issues'],
      ] as const) {
        const link = list.getByRole('link', { name, exact: true });
        await expect(link).toHaveCount(1);
        await expect(link).toHaveAttribute('href', href);
      }
    });

    await test.step('Inspect the shared header, skip link and footer.', async () => {
      // expect: The first focusable element is the 'Skip to content' link with href '#content'.
      const firstFocusable = await page.evaluate(() => {
        const selector = 'a[href], button, input, select, textarea, [tabindex]';
        const candidates = Array.from(document.querySelectorAll<HTMLElement>(selector)).filter(
          (el) => {
            if ((el as HTMLButtonElement).disabled) return false;
            if (el.tabIndex < 0) return false;
            const style = window.getComputedStyle(el);
            return style.display !== 'none' && style.visibility !== 'hidden';
          },
        );
        const first = candidates[0];
        return first
          ? {
              tag: first.tagName,
              text: (first.textContent ?? '').trim(),
              href: first.getAttribute('href'),
              className: first.className,
            }
          : null;
      });
      expect(firstFocusable).toEqual({
        tag: 'A',
        text: 'Skip to content',
        href: '#content',
        className: 'skip-link',
      });

      // expect: The home link has href '/' and aria-label 'The Internet: home'.
      const homeLink = page.getByRole('link', { name: 'The Internet: home', exact: true });
      await expect(homeLink).toHaveAttribute('href', '/');
      await expect(homeLink).toHaveAttribute('aria-label', 'The Internet: home');

      // expect: The footer has role 'contentinfo' and contains 'Elemental Selenium' and 'Sauce Labs' links.
      const footer = page.getByRole('contentinfo');
      await expect(footer).toBeVisible();
      const elementalLink = footer.getByRole('link', { name: 'Elemental Selenium', exact: true });
      const sauceLink = footer.getByRole('link', { name: 'Sauce Labs', exact: true });
      await expect(elementalLink).toBeVisible();
      await expect(sauceLink).toBeVisible();

      // expect: Both footer links have target '_blank' and point to https://elementalselenium.com/ and https://saucelabs.com/.
      await expect(elementalLink).toHaveAttribute('target', '_blank');
      await expect(elementalLink).toHaveAttribute('href', 'https://elementalselenium.com/');
      await expect(sauceLink).toHaveAttribute('target', '_blank');
      await expect(sauceLink).toHaveAttribute('href', 'https://saucelabs.com/');
    });
  });
});
