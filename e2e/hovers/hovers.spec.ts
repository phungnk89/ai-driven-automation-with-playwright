// spec: specs/hovers.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

// From hover-boundary-leave.spec.ts
test.describe('hover-boundary-leave', () => {
  test.describe('Figure hover interactions', () => {
    test('@regression Pointer inside the figure keeps the caption open and leaving hides it', async ({
      page,
    }) => {
      let firstFigure: import('@playwright/test').Locator;
      let captions: import('@playwright/test').Locator;

      await test.step('Navigate to /hovers and hover the first figure.', async () => {
        await page.goto('/hovers');
        firstFigure = page.locator('.figure').nth(0);
        captions = page.locator('.figcaption');
        await firstFigure.hover();

        // expect: The first caption is visible.
        await expect(captions.nth(0)).toBeVisible();
      });

      await test.step("Move the pointer onto the caption area (e.g. center of `.figure` nth 0 `.figcaption`) and then onto its 'View profile...", async () => {
        const captionBox = await captions.nth(0).boundingBox();
        if (!captionBox) throw new Error('First caption has no bounding box');
        await page.mouse.move(
          captionBox.x + captionBox.width / 2,
          captionBox.y + captionBox.height / 2,
        );

        // expect: The first caption remains visible while the pointer is over the caption.
        await expect(captions.nth(0)).toBeVisible();

        const link = firstFigure.getByRole('link', { name: 'View profile' });
        const linkBox = await link.boundingBox();
        if (!linkBox) throw new Error('View profile link has no bounding box');
        await page.mouse.move(linkBox.x + linkBox.width / 2, linkBox.y + linkBox.height / 2);

        // expect: The first caption remains visible while the pointer is over the 'View profile' link (the link stays hovered/clickable).
        await expect(captions.nth(0)).toBeVisible();
        await expect(link).toBeVisible();
      });

      await test.step('Move the pointer to a neutral point outside all figures (e.g. `page.mouse.move(900, 500)`).', async () => {
        await page.mouse.move(900, 500);

        // expect: All three captions are hidden again.
        for (let i = 0; i < 3; i++) {
          await expect(captions.nth(i)).toBeHidden();
        }
        // expect: `getByRole('link', { name: 'View profile' })` matches 0 elements.
        await expect(page.getByRole('link', { name: 'View profile' })).toHaveCount(0);
      });

      await test.step('Move the pointer to the right-hand padding inside a figure box but outside the image (e.g. figure box x + width - 2,...', async () => {
        const figureBox = await firstFigure.boundingBox();
        if (!figureBox) throw new Error('First figure has no bounding box');
        await page.mouse.move(
          figureBox.x + figureBox.width - 2,
          figureBox.y + figureBox.height - 2,
        );

        // expect: That figure's caption becomes visible again (the `:hover` applies to the whole `.figure` box, not only the image).
        await expect(captions.nth(0)).toBeVisible();
      });
    });
  });
});

// From hover-each-figure.spec.ts
test.describe('hover-each-figure', () => {
  test.describe('Figure hover interactions', () => {
    test('@regression Hovering each figure reveals only the matching caption', async ({ page }) => {
      let figures: import('@playwright/test').Locator;
      let captions: import('@playwright/test').Locator;

      await test.step('Navigate to /hovers and hover `.figure` nth 0.', async () => {
        await page.goto('/hovers');
        figures = page.locator('.figure');
        captions = page.locator('.figcaption');
        await figures.nth(0).hover();

        // expect: Only the first caption is visible and shows 'name: user1' with link '/users/1'.
        await expect(captions.nth(0)).toBeVisible();
        await expect(captions.nth(1)).toBeHidden();
        await expect(captions.nth(2)).toBeHidden();
        await expect(captions.nth(0).locator('h5')).toHaveText('name: user1');
        await expect(captions.nth(0).locator('a')).toHaveAttribute('href', '/users/1');
      });

      await test.step('Hover `.figure` nth 1.', async () => {
        await figures.nth(1).hover();

        // expect: Only the second caption is visible and shows 'name: user2' with link '/users/2'.
        await expect(captions.nth(1)).toBeVisible();
        await expect(captions.nth(1).locator('h5')).toHaveText('name: user2');
        await expect(captions.nth(1).locator('a')).toHaveAttribute('href', '/users/2');
        // expect: The first caption is hidden again.
        await expect(captions.nth(0)).toBeHidden();
        // expect: The third caption is hidden.
        await expect(captions.nth(2)).toBeHidden();
      });

      await test.step('Hover `.figure` nth 2.', async () => {
        await figures.nth(2).hover();

        // expect: Only the third caption is visible and shows 'name: user3' with link '/users/3'.
        await expect(captions.nth(2)).toBeVisible();
        await expect(captions.nth(2).locator('h5')).toHaveText('name: user3');
        await expect(captions.nth(2).locator('a')).toHaveAttribute('href', '/users/3');
        // expect: The first and second captions are hidden.
        await expect(captions.nth(0)).toBeHidden();
        await expect(captions.nth(1)).toBeHidden();
        // expect: Exactly one 'View profile' link is visible.
        await expect(page.getByRole('link', { name: 'View profile' })).toHaveCount(1);
      });
    });
  });
});

// From hover-keyboard-not-revealed.spec.ts
test.describe('hover-keyboard-not-revealed', () => {
  test.describe('Figure hover interactions', () => {
    test('@regression Captions are not revealed by keyboard focus and hidden links are not in the accessibility tree', async ({
      page,
    }) => {
      let captions: import('@playwright/test').Locator;

      await test.step('Navigate to /hovers.', async () => {
        await page.goto('/hovers');
        captions = page.locator('.figcaption');

        // expect: All captions are hidden and no 'View profile' link is present in the accessibility tree (`getByRole('link', { name: 'View profile' })` count is 0).
        for (let i = 0; i < 3; i++) {
          await expect(captions.nth(i)).toBeHidden();
        }
        await expect(page.getByRole('link', { name: 'View profile' })).toHaveCount(0);
      });

      await test.step("Press Tab repeatedly through the page's focusable elements (at least 6 times).", async () => {
        for (let i = 0; i < 7; i++) {
          await page.keyboard.press('Tab');
          // expect: No caption becomes visible at any point.
          for (let j = 0; j < 3; j++) {
            await expect(captions.nth(j)).toBeHidden();
          }
          // expect: The focused element is never a 'View profile' link.
          const focusedHref = await page.evaluate(
            () => document.activeElement?.getAttribute('href') ?? null,
          );
          expect(focusedHref === null || !focusedHref.startsWith('/users/')).toBe(true);
        }
      });

      await test.step("Programmatically focus the first figure's hidden 'View profile' link (`locator.focus()`).", async () => {
        await page.locator('.figure').nth(0).locator('.figcaption a').focus();

        // expect: The first caption remains hidden (CSS `:hover` does not respond to focus).
        await expect(captions.nth(0)).toBeHidden();
        // expect: No caption is visible and `getByRole('link', { name: 'View profile' })` still matches 0 elements.
        for (let i = 0; i < 3; i++) {
          await expect(captions.nth(i)).toBeHidden();
        }
        await expect(page.getByRole('link', { name: 'View profile' })).toHaveCount(0);
      });

      await test.step('Hover the first figure, then move the pointer away.', async () => {
        await page.locator('.figure').nth(0).hover();

        // expect: After hover the 'View profile' link is exposed (count 1 while visible); after pointer leave it is hidden and count returns to 0.
        await expect(page.getByRole('link', { name: 'View profile' })).toHaveCount(1);
        await page.mouse.move(900, 500);
        await expect(captions.nth(0)).toBeHidden();
        await expect(page.getByRole('link', { name: 'View profile' })).toHaveCount(0);
      });
    });
  });
});

// From hover-reveals-caption.spec.ts
test.describe('hover-reveals-caption', () => {
  test.describe('Figure hover interactions', () => {
    test('@regression Hovering a figure reveals its caption and profile link', async ({ page }) => {
      let figures: import('@playwright/test').Locator;
      let captions: import('@playwright/test').Locator;

      await test.step('Navigate to /hovers.', async () => {
        await page.goto('/hovers');
        figures = page.locator('.figure');
        captions = page.locator('.figcaption');

        // expect: The three figures are visible and all captions are hidden.
        await expect(figures).toHaveCount(3);
        for (let i = 0; i < 3; i++) {
          await expect(figures.nth(i)).toBeVisible();
          await expect(captions.nth(i)).toBeHidden();
        }
      });

      await test.step('Hover the first figure (`.figure` nth 0) or its image.', async () => {
        await figures.nth(0).hover();

        // expect: The first figure's `.figcaption` becomes visible (computed display 'block').
        await expect(captions.nth(0)).toBeVisible();
        await expect(captions.nth(0)).toHaveCSS('display', 'block');

        // expect: Heading level 5 'name: user1' inside the first caption is visible.
        await expect(page.getByRole('heading', { level: 5, name: 'name: user1' })).toBeVisible();

        // expect: The first figure's link 'View profile' (href '/users/1') is visible.
        const link = figures.nth(0).locator('.figcaption a');
        await expect(link).toBeVisible();
        await expect(link).toHaveText('View profile');
        await expect(link).toHaveAttribute('href', '/users/1');

        // expect: `getByRole('link', { name: 'View profile' })` now matches exactly 1 visible link with text 'View profile'.
        const visibleProfileLinks = page.getByRole('link', { name: 'View profile' });
        await expect(visibleProfileLinks).toHaveCount(1);
        await expect(visibleProfileLinks).toHaveText('View profile');

        // expect: The second and third figures' captions remain hidden.
        await expect(captions.nth(1)).toBeHidden();
        await expect(captions.nth(2)).toBeHidden();
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Figure hover interactions', () => {
    test('@regression Initial page state and figure structure', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/hovers (baseURL + /hovers).', async () => {
        await page.goto('/hovers');

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 'Hovers' is visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Hovers' })).toBeVisible();

        // expect: The paragraph 'Hover over the image for additional information' is visible.
        await expect(
          page.getByText('Hover over the image for additional information'),
        ).toBeVisible();

        // expect: Header 'Skip to content' (#content), home link 'The Internet: home' ('/') and footer links 'Elemental Selenium' and 'Sauce Labs' are present.
        await expect(page.getByRole('link', { name: 'Skip to content' })).toBeAttached();
        await expect(page.locator('a[aria-label="The Internet: home"]')).toHaveAttribute(
          'href',
          '/',
        );
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeAttached();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeAttached();
      });

      await test.step('Inspect the three `.figure` elements.', async () => {
        const figures = page.locator('.figure');
        // expect: Exactly three `.figure` elements are visible.
        await expect(figures).toHaveCount(3);
        for (let i = 0; i < 3; i++) {
          await expect(figures.nth(i)).toBeVisible();
          // expect: Each figure contains an `img` with alt 'User Avatar' and src '/img/avatar-blank.jpg'.
          const img = figures.nth(i).locator('img');
          await expect(img).toHaveAttribute('alt', 'User Avatar');
          await expect(img).toHaveAttribute('src', '/img/avatar-blank.jpg');
          // expect: Each figure contains one `.figcaption` with an `h5` ('name: user1', 'name: user2', 'name: user3' in order) and one link 'View profile' with href '/users/1', '/users/2', '/users/3' respectively.
          await expect(figures.nth(i).locator('.figcaption')).toHaveCount(1);
          await expect(figures.nth(i).locator('.figcaption h5')).toHaveText(`name: user${i + 1}`);
          const link = figures.nth(i).locator('.figcaption a');
          await expect(link).toHaveCount(1);
          await expect(link).toHaveText('View profile');
          await expect(link).toHaveAttribute('href', `/users/${i + 1}`);
        }
      });

      await test.step('Check caption visibility before any hover.', async () => {
        const captions = page.locator('.figcaption');
        // expect: All three `.figcaption` elements are hidden (computed display 'none').
        for (let i = 0; i < 3; i++) {
          await expect(captions.nth(i)).toBeHidden();
          await expect(captions.nth(i)).toHaveCSS('display', 'none');
        }

        // expect: No 'name: userN' heading is visible.
        for (let i = 1; i <= 3; i++) {
          await expect(
            page.locator('.figcaption h5').filter({ hasText: `name: user${i}` }),
          ).toBeHidden();
        }

        // expect: `getByRole('link', { name: 'View profile' })` matches 0 elements.
        await expect(page.getByRole('link', { name: 'View profile' })).toHaveCount(0);

        // expect: Only the header/footer links ('Skip to content', home link, 'Elemental Selenium', 'Sauce Labs') are visible.
        await expect(page.getByRole('link', { name: 'Skip to content' })).toBeVisible();
        await expect(page.locator('a[aria-label="The Internet: home"]')).toBeVisible();
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
      });
    });
  });
});

// From profile-urls-404.spec.ts
test.describe('profile-urls-404', () => {
  test.describe('Profile links and state reset', () => {
    test('@regression Direct navigation to profile URLs returns 404', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/users/1.', async () => {
        const response1 = await page.goto('/users/1');

        // expect: Response status is 404.
        expect(response1?.status()).toBe(404);

        // expect: Heading level 1 'Not Found' is visible.
        await expect(page.getByRole('heading', { level: 1, name: 'Not Found' })).toBeVisible();

        // expect: Document title is empty and the page body text is 'Not Found'.
        await expect(page).toHaveTitle('');
        await expect(page.locator('body')).toHaveText('Not Found');
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/users/2 and then https://the-internet.herokuapp.com/users/3.', async () => {
        for (const id of [2, 3]) {
          const response = await page.goto(`/users/${id}`);
          // expect: Each navigation returns HTTP 404.
          expect(response?.status()).toBe(404);
          // expect: Each page shows heading level 1 'Not Found' and no caption/user profile content.
          await expect(page.getByRole('heading', { level: 1, name: 'Not Found' })).toBeVisible();
          await expect(page.locator('.figcaption')).toHaveCount(0);
          await expect(page.locator('.figure')).toHaveCount(0);
        }

        // expect: Navigating back to /hovers restores the three figures with all captions hidden.
        await page.goto('/hovers');
        await expect(page.locator('.figure')).toHaveCount(3);
        for (let i = 0; i < 3; i++) {
          await expect(page.locator('.figure').nth(i)).toBeVisible();
          await expect(page.locator('.figcaption').nth(i)).toBeHidden();
        }
      });
    });
  });
});

// From reload-resets-hover.spec.ts
test.describe('reload-resets-hover', () => {
  test.describe('Profile links and state reset', () => {
    test('@regression Reload clears hover state', async ({ page }) => {
      await test.step('Navigate to /hovers and hover the second figure.', async () => {
        await page.goto('/hovers');
        await page.locator('.figure').nth(1).hover();

        // expect: The second caption 'name: user2' is visible.
        await expect(page.locator('.figcaption').nth(1)).toBeVisible();
        await expect(page.locator('.figcaption').nth(1).locator('h5')).toHaveText('name: user2');
      });

      await test.step('Reload the page (`page.reload()`).', async () => {
        await page.reload();

        // expect: Heading 'Hovers' and all three figures are visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Hovers' })).toBeVisible();
        const figures = page.locator('.figure');
        await expect(figures).toHaveCount(3);
        for (let i = 0; i < 3; i++) {
          await expect(figures.nth(i)).toBeVisible();
        }

        // expect: All three captions are hidden again.
        for (let i = 0; i < 3; i++) {
          await expect(page.locator('.figcaption').nth(i)).toBeHidden();
        }

        // expect: `getByRole('link', { name: 'View profile' })` matches 0 elements.
        await expect(page.getByRole('link', { name: 'View profile' })).toHaveCount(0);
      });
    });
  });
});

// From view-profile-navigates-404.spec.ts
test.describe('view-profile-navigates-404', () => {
  test.describe('Profile links and state reset', () => {
    test('@regression Clicking View profile navigates to the 404 Not Found page', async ({
      page,
    }) => {
      let profileLink: import('@playwright/test').Locator;

      await test.step('Navigate to /hovers.', async () => {
        await page.goto('/hovers');

        // expect: All captions are hidden.
        const captions = page.locator('.figcaption');
        for (let i = 0; i < 3; i++) {
          await expect(captions.nth(i)).toBeHidden();
        }
      });

      await test.step('Hover the second figure (`.figure` nth 1).', async () => {
        const secondFigure = page.locator('.figure').nth(1);
        await secondFigure.hover();

        // expect: Caption 'name: user2' and link 'View profile' (href '/users/2') are visible.
        await expect(secondFigure.locator('.figcaption')).toBeVisible();
        await expect(
          secondFigure.getByRole('heading', { level: 5, name: 'name: user2' }),
        ).toBeVisible();
        profileLink = secondFigure.getByRole('link', { name: 'View profile' });
        await expect(profileLink).toBeVisible();
        await expect(profileLink).toHaveAttribute('href', '/users/2');
      });

      await test.step("Click the visible 'View profile' link and wait for navigation.", async () => {
        const [response] = await Promise.all([
          page.waitForResponse((res) => res.url() === fullUrl('/users/2')),
          profileLink.click(),
        ]);

        // expect: The navigation response status is 404.
        expect(response.status()).toBe(404);

        // expect: Page URL becomes https://the-internet.herokuapp.com/users/2.
        await expect(page).toHaveURL('/users/2');

        // expect: Heading level 1 'Not Found' is visible.
        await expect(page.getByRole('heading', { level: 1, name: 'Not Found' })).toBeVisible();

        // expect: The page body contains only the 'Not Found' message (not the Hovers content).
        await expect(page.locator('body')).toHaveText('Not Found');
        await expect(page.getByRole('heading', { level: 3, name: 'Hovers' })).toHaveCount(0);
      });
    });
  });
});
