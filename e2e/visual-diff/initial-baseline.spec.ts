// spec: specs/visual-diff.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Variant controls and single-change variants', () => {
  test('Baseline page state and controls', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff (no query parameters).', async () => {
      await page.goto('/visual_diff');

      // expect: Page title is "The Internet".
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 "Visual Differences" is visible.
      await expect(
        page.getByRole('heading', { name: 'Visual Differences', level: 3 }),
      ).toBeVisible();

      // expect: The description paragraph mentions the baseline, that each parameter turns on one change, and that the same URL always looks the same.
      const description = page.locator('.example > p').first();
      await expect(description).toContainText('baseline');
      await expect(description).toContainText('Each parameter turns on one small change');
      await expect(description).toContainText('the same URL always looks the same');
    });

    await test.step('Inspect the variant list `#variants`.', async () => {
      // expect: It has exactly 6 links in order: "Baseline" (/visual_diff), "Button moved 10px" (/visual_diff?shift=10, code hint "?shift=0..50"), "Button colour changed" (/visual_diff?color=red, code hint "?color=green|red|blue"), "Larger text" (/visual_diff?font=large, code hint "?font=large"), "Logo missing" (/visual_diff?hide_logo=true, code hint "?hide_logo=true"), "Typo in the heading" (/visual_diff?typo=true, code hint "?typo=true").
      const variants = page.locator('#variants');
      await expect(variants.locator('li')).toHaveCount(6);
      await expect(variants.locator('a')).toHaveCount(6);
      const variantItems = await variants.locator('li').evaluateAll((items) =>
        items.map((item) => ({
          linkText: item.querySelector('a')?.textContent,
          href: (item.querySelector('a') as HTMLAnchorElement | null)?.href ?? null,
          code: item.querySelector('code')?.textContent ?? null,
        })),
      );
      expect(variantItems).toEqual([
        { linkText: 'Baseline', href: fullUrl('/visual_diff'), code: null },
        {
          linkText: 'Button moved 10px',
          href: fullUrl('/visual_diff?shift=10'),
          code: '?shift=0..50',
        },
        {
          linkText: 'Button colour changed',
          href: fullUrl('/visual_diff?color=red'),
          code: '?color=green|red|blue',
        },
        { linkText: 'Larger text', href: fullUrl('/visual_diff?font=large'), code: '?font=large' },
        {
          linkText: 'Logo missing',
          href: fullUrl('/visual_diff?hide_logo=true'),
          code: '?hide_logo=true',
        },
        {
          linkText: 'Typo in the heading',
          href: fullUrl('/visual_diff?typo=true'),
          code: '?typo=true',
        },
      ]);
    });

    await test.step('Inspect the baseline card `#card`.', async () => {
      const card = page.locator('#card');
      const logo = page.locator('#card-logo');
      const title = page.locator('#card-title');
      const text = page.locator('#card-text');
      const email = page.locator('#card-email');
      const button = page.locator('#card-button');

      // expect: `#card-logo` is visible with src "/img/avatar-blank.jpg", alt "Logo" and rendered size 64x64.
      await expect(logo).toBeVisible();
      await expect(logo).toHaveAttribute('src', '/img/avatar-blank.jpg');
      await expect(logo).toHaveAttribute('alt', 'Logo');
      const logoBox = await logo.boundingBox();
      expect(logoBox).not.toBeNull();
      expect(logoBox!.width).toBe(64);
      expect(logoBox!.height).toBe(64);
      expect(await logo.evaluate((el) => getComputedStyle(el).display)).toBe('block');

      // expect: `#card-title` is an H4 with text "Sign up for our newsletter" and computed font-size 23px.
      expect(await title.evaluate((el) => el.tagName)).toBe('H4');
      await expect(title).toHaveText('Sign up for our newsletter');
      expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeCloseTo(
        23,
        1,
      );

      // expect: `#card-text` has text "One email a month with new examples. No spam." and computed font-size 16px.
      await expect(text).toHaveText('One email a month with new examples. No spam.');
      expect(await text.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeCloseTo(
        16,
        1,
      );

      // expect: Label "Email" is associated with `#card-email`, which has type "email" and is empty and editable.
      const label = page.locator('label[for="card-email"]');
      await expect(label).toBeVisible();
      await expect(label).toHaveText('Email');
      await expect(email).toHaveAttribute('type', 'email');
      await expect(email).toHaveValue('');
      await expect(email).toBeEditable();
      await expect(page.getByLabel('Email')).toHaveAttribute('id', 'card-email');

      // expect: `#card-button` is a button with type "button" and text "Subscribe", inline style background-color "#043423", border-color "#043423" and left "0px"; computed background rgb(4, 52, 35), color rgb(240, 240, 236), computed left "0px".
      await expect(button).toBeVisible();
      await expect(button.getByText('Subscribe')).toBeVisible();
      await expect(button).toHaveText('Subscribe');
      await expect(button).toHaveAttribute('type', 'button');
      const styleAttr = (await button.getAttribute('style')) ?? '';
      expect(styleAttr).toContain('background-color: #043423');
      expect(styleAttr).toContain('border-color: #043423');
      expect(styleAttr).toContain('left: 0px');
      const buttonComputed = await button.evaluate((el) => {
        const style = getComputedStyle(el);
        return {
          backgroundColor: style.backgroundColor,
          color: style.color,
          left: style.left,
          inlineLeft: (el as HTMLElement).style.left,
        };
      });
      expect(buttonComputed.backgroundColor).toBe('rgb(4, 52, 35)');
      expect(buttonComputed.color).toBe('rgb(240, 240, 236)');
      expect(buttonComputed.left).toBe('0px');
      expect(buttonComputed.inlineLeft).toBe('0px');

      // expect: The card's computed width is 352px and the button's left edge is 25px from the card's left edge.
      const cardWidth = await card.evaluate((el) => parseFloat(getComputedStyle(el).width));
      expect(cardWidth).toBeCloseTo(352, 1);
      const cardBox = await card.boundingBox();
      const buttonBox = await button.boundingBox();
      expect(cardBox).not.toBeNull();
      expect(buttonBox).not.toBeNull();
      expect(buttonBox!.x - cardBox!.x).toBeCloseTo(25, 1);

      // expect: `#active-changes` text is exactly "Changes: none".
      await expect(page.locator('#active-changes')).toHaveText('Changes: none');
    });
  });
});
