// spec: specs/visual-diff.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

// From colour-variants.spec.ts
test.describe('colour-variants', () => {
  test.describe('Variant controls and single-change variants', () => {
    test('@regression Colour variants including green baseline edge case', async ({ page }) => {
      const activeChanges = page.locator('#active-changes');
      const button = page.locator('#card-button');

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?color=red.', async () => {
        await page.goto('/visual_diff?color=red');

        // expect: `#active-changes` text is "Changes: color red".
        await expect(activeChanges).toHaveText('Changes: color red');

        // expect: `#card-button` inline style background-color and border-color are "#961001"; computed background-color is rgb(150, 16, 1).
        const redStyle = (await button.getAttribute('style')) ?? '';
        expect(redStyle).toContain('background-color: #961001');
        expect(redStyle).toContain('border-color: #961001');
        expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
          'rgb(150, 16, 1)',
        );

        // expect: Button text colour remains rgb(240, 240, 236) and inline left remains "0px".
        expect(await button.evaluate((el) => getComputedStyle(el).color)).toBe(
          'rgb(240, 240, 236)',
        );
        expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('0px');
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?color=blue.', async () => {
        await page.goto('/visual_diff?color=blue');

        // expect: `#active-changes` text is "Changes: color blue".
        await expect(activeChanges).toHaveText('Changes: color blue');

        // expect: `#card-button` inline background-color and border-color are "#334bc3"; computed background-color is rgb(51, 75, 195).
        const blueStyle = (await button.getAttribute('style')) ?? '';
        expect(blueStyle).toContain('background-color: #334bc3');
        expect(blueStyle).toContain('border-color: #334bc3');
        expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
          'rgb(51, 75, 195)',
        );
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?color=green.', async () => {
        await page.goto('/visual_diff?color=green');

        // expect: `#active-changes` text is "Changes: none" (green is the baseline button colour).
        await expect(activeChanges).toHaveText('Changes: none');

        // expect: Computed background-color is rgb(4, 52, 35) with inline background-color "#043423", identical to baseline.
        expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
          'rgb(4, 52, 35)',
        );
        const greenStyle = (await button.getAttribute('style')) ?? '';
        expect(greenStyle).toContain('background-color: #043423');
        expect(greenStyle).toContain('border-color: #043423');
      });

      await test.step('For each value in ["purple", "RED", "Red", "#ff0000", ""], navigate to `https://the-internet.herokuapp.com/visual_dif...', async () => {
        for (const value of ['purple', 'RED', 'Red', '#ff0000', '']) {
          await page.goto(`/visual_diff?color=${encodeURIComponent(value)}`);

          // expect: For each invalid value, `#active-changes` text is "Changes: none" and computed background-color remains rgb(4, 52, 35).
          await expect(activeChanges).toHaveText('Changes: none');
          expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
            'rgb(4, 52, 35)',
          );
        }
      });
    });
  });
});

// From combined-parameters.spec.ts
test.describe('combined-parameters', () => {
  test.describe('Combinations, navigation, and determinism', () => {
    test('@regression Multiple parameters combine and are reported in fixed order', async ({
      page,
    }) => {
      const activeChanges = page.locator('#active-changes');
      const card = page.locator('#card');
      const title = page.locator('#card-title');
      const logo = page.locator('#card-logo');
      const button = page.locator('#card-button');

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?shift=10&color=red.', async () => {
        await page.goto('/visual_diff?shift=10&color=red');

        // expect: `#active-changes` text is "Changes: shift 10px, color red".
        await expect(activeChanges).toHaveText('Changes: shift 10px, color red');

        // expect: `#card-button` inline left is "10px" and computed background is rgb(150, 16, 1).
        expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('10px');
        expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
          'rgb(150, 16, 1)',
        );
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?color=red&shift=10 (reversed query order).', async () => {
        await page.goto('/visual_diff?color=red&shift=10');

        // expect: `#active-changes` text is still "Changes: shift 10px, color red" (fixed canonical order: shift, color, font, logo, typo).
        await expect(activeChanges).toHaveText('Changes: shift 10px, color red');
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?hide_logo=true&typo=true&font=large&color=blue&shift=50.', async () => {
        await page.goto('/visual_diff?hide_logo=true&typo=true&font=large&color=blue&shift=50');

        // expect: `#active-changes` text is "Changes: shift 50px, color blue, large font, logo hidden, typo".
        await expect(activeChanges).toHaveText(
          'Changes: shift 50px, color blue, large font, logo hidden, typo',
        );

        // expect: `#card` inline font-size is "1.15em"; `#card-title` text is "Sign up for our newsleter"; `#card-logo` is hidden; `#card-button` background is rgb(51, 75, 195) and left is "50px".
        expect(await card.evaluate((el) => (el as HTMLElement).style.fontSize)).toBe('1.15em');
        await expect(title).toHaveText('Sign up for our newsleter');
        await expect(logo).toBeHidden();
        expect(await logo.evaluate((el) => (el as HTMLElement).style.visibility)).toBe('hidden');
        expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
          'rgb(51, 75, 195)',
        );
        expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('50px');
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?shift=abc&color=red.', async () => {
        await page.goto('/visual_diff?shift=abc&color=red');

        // expect: `#active-changes` text is "Changes: color red" with button left "0px" and background rgb(150, 16, 1).
        await expect(activeChanges).toHaveText('Changes: color red');
        expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('0px');
        expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
          'rgb(150, 16, 1)',
        );
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?shift=51&typo=true&color=purple.', async () => {
        await page.goto('/visual_diff?shift=51&typo=true&color=purple');

        // expect: `#active-changes` text is "Changes: shift 50px, typo" with button left "50px", background rgb(4, 52, 35) and title "Sign up for our newsleter".
        await expect(activeChanges).toHaveText('Changes: shift 50px, typo');
        expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('50px');
        expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
          'rgb(4, 52, 35)',
        );
        await expect(title).toHaveText('Sign up for our newsleter');
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?unknown=1.', async () => {
        await page.goto('/visual_diff?unknown=1');

        // expect: `#active-changes` text is "Changes: none" and the card matches baseline.
        await expect(activeChanges).toHaveText('Changes: none');
        await expect(logo).toBeVisible();
        await expect(title).toHaveText('Sign up for our newsletter');
        await expect(page.locator('#card-text')).toHaveText(
          'One email a month with new examples. No spam.',
        );
        expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('0px');
        expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
          'rgb(4, 52, 35)',
        );
        expect(await card.evaluate((el) => (el as HTMLElement).style.fontSize)).toBe('');
      });
    });
  });
});

// From determinism-and-inert-controls.spec.ts
test.describe('determinism-and-inert-controls', () => {
  test.describe('Combinations, navigation, and determinism', () => {
    test('@regression Same URL renders identically; duplicate parameters use the last value; card controls are inert', async ({
      page,
    }) => {
      const activeChanges = page.locator('#active-changes');
      const card = page.locator('#card');
      const button = page.locator('#card-button');
      const email = page.locator('#card-email');

      let capturedMarkup: string;

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?shift=10&color=red and capture `#card` innerHTML and `#act...', async () => {
        await page.goto('/visual_diff?shift=10&color=red');

        // expect: Captured text is "Changes: shift 10px, color red".
        await expect(activeChanges).toHaveText('Changes: shift 10px, color red');
        capturedMarkup = await card.evaluate((el) => el.innerHTML);
      });

      await test.step('Reload the same URL and compare.', async () => {
        await page.reload();

        // expect: `#card` innerHTML is identical to the captured markup.
        expect(await card.evaluate((el) => el.innerHTML)).toBe(capturedMarkup);

        // expect: `#active-changes` text is still "Changes: shift 10px, color red".
        await expect(activeChanges).toHaveText('Changes: shift 10px, color red');

        // expect: Computed button left is "10px" and background is rgb(150, 16, 1).
        expect(await button.evaluate((el) => getComputedStyle(el).left)).toBe('10px');
        expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
          'rgb(150, 16, 1)',
        );
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?shift=10&shift=20.', async () => {
        await page.goto('/visual_diff?shift=10&shift=20');

        // expect: `#active-changes` text is "Changes: shift 20px" and button left is "20px" (last duplicate wins).
        await expect(activeChanges).toHaveText('Changes: shift 20px');
        expect(await button.evaluate((el) => getComputedStyle(el).left)).toBe('20px');
        expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('20px');
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?color=red&color=blue.', async () => {
        await page.goto('/visual_diff?color=red&color=blue');

        // expect: `#active-changes` text is "Changes: color blue" and button background is rgb(51, 75, 195) (last duplicate wins).
        await expect(activeChanges).toHaveText('Changes: color blue');
        expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
          'rgb(51, 75, 195)',
        );
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff, fill `#card-email` with "test@example.com" and click `#ca...', async () => {
        await page.goto('/visual_diff');
        await email.fill('test@example.com');
        await button.click();

        // expect: URL remains https://the-internet.herokuapp.com/visual_diff (no navigation or form submission).
        await expect(page).toHaveURL('/visual_diff');

        // expect: `#card-email` still has value "test@example.com".
        await expect(email).toHaveValue('test@example.com');

        // expect: No `#flash` message appears.
        await expect(page.locator('#flash')).toHaveCount(0);
      });

      await test.step('Reload the page.', async () => {
        await page.reload();

        // expect: `#card-email` value is empty again (nothing is persisted).
        await expect(email).toHaveValue('');
      });
    });
  });
});

// From font-large.spec.ts
test.describe('font-large', () => {
  test.describe('Variant controls and single-change variants', () => {
    test('@regression Larger text variant and invalid font values', async ({ page }) => {
      const activeChanges = page.locator('#active-changes');
      const card = page.locator('#card');
      const title = page.locator('#card-title');
      const text = page.locator('#card-text');
      const button = page.locator('#card-button');

      let baselineCardWidth: number;

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff and record baseline title font-size (23px), paragraph font...', async () => {
        await page.goto('/visual_diff');

        // expect: `#active-changes` text is "Changes: none".
        await expect(activeChanges).toHaveText('Changes: none');

        const baselineTitleSize = await title.evaluate((el) =>
          parseFloat(getComputedStyle(el).fontSize),
        );
        const baselineTextSize = await text.evaluate((el) =>
          parseFloat(getComputedStyle(el).fontSize),
        );
        baselineCardWidth = await card.evaluate((el) => parseFloat(getComputedStyle(el).width));
        expect(baselineTitleSize).toBeCloseTo(23, 1);
        expect(baselineTextSize).toBeCloseTo(16, 1);
        expect(baselineCardWidth).toBeCloseTo(352, 1);
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?font=large.', async () => {
        await page.goto('/visual_diff?font=large');

        // expect: `#active-changes` text is "Changes: large font".
        await expect(activeChanges).toHaveText('Changes: large font');

        // expect: `#card` has inline style font-size "1.15em".
        expect(await card.evaluate((el) => (el as HTMLElement).style.fontSize)).toBe('1.15em');

        // expect: `#card-title` computed font-size is 26.45px and `#card-text` computed font-size is 18.4px.
        expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeCloseTo(
          26.45,
          2,
        );
        expect(await text.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeCloseTo(
          18.4,
          2,
        );

        // expect: The card's computed width is larger than baseline (~404.8px vs 352px).
        const largeCardWidth = await card.evaluate((el) => parseFloat(getComputedStyle(el).width));
        expect(largeCardWidth).toBeGreaterThan(baselineCardWidth);
        expect(largeCardWidth).toBeCloseTo(404.8, 1);

        // expect: Button colour remains rgb(4, 52, 35) and left remains "0px".
        expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
          'rgb(4, 52, 35)',
        );
        expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('0px');
      });

      await test.step('For each value in ["small", "LARGE", "huge", "true", ""], navigate to `https://the-internet.herokuapp.com/visual_diff...', async () => {
        for (const value of ['small', 'LARGE', 'huge', 'true', '']) {
          await page.goto(`/visual_diff?font=${encodeURIComponent(value)}`);

          // expect: For each, `#active-changes` text is "Changes: none".
          await expect(activeChanges).toHaveText('Changes: none');

          // expect: Title font-size is 23px, paragraph font-size is 16px, card width is 352px and `#card` has no inline font-size.
          expect(
            await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
          ).toBeCloseTo(23, 1);
          expect(
            await text.evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
          ).toBeCloseTo(16, 1);
          expect(await card.evaluate((el) => parseFloat(getComputedStyle(el).width))).toBeCloseTo(
            352,
            1,
          );
          expect(await card.evaluate((el) => (el as HTMLElement).style.fontSize)).toBe('');
        }
      });
    });
  });
});

// From initial-baseline.spec.ts
test.describe('initial-baseline', () => {
  test.describe('Variant controls and single-change variants', () => {
    test('@regression Baseline page state and controls', async ({ page }) => {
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
          {
            linkText: 'Larger text',
            href: fullUrl('/visual_diff?font=large'),
            code: '?font=large',
          },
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
});

// From logo-hidden.spec.ts
test.describe('logo-hidden', () => {
  test.describe('Variant controls and single-change variants', () => {
    test('@regression Logo hidden variant and invalid values', async ({ page }) => {
      const activeChanges = page.locator('#active-changes');
      const logo = page.locator('#card-logo');
      const title = page.locator('#card-title');
      const text = page.locator('#card-text');
      const email = page.locator('#card-email');
      const button = page.locator('#card-button');

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff.', async () => {
        await page.goto('/visual_diff');

        // expect: `#card-logo` is visible and `#active-changes` text is "Changes: none".
        await expect(logo).toBeVisible();
        await expect(activeChanges).toHaveText('Changes: none');
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?hide_logo=true.', async () => {
        await page.goto('/visual_diff?hide_logo=true');

        // expect: `#active-changes` text is "Changes: logo hidden".
        await expect(activeChanges).toHaveText('Changes: logo hidden');

        // expect: `#card-logo` is still present in the DOM (count 1) but has inline style visibility "hidden" and is not visible.
        await expect(logo).toHaveCount(1);
        expect(await logo.evaluate((el) => (el as HTMLElement).style.visibility)).toBe('hidden');
        await expect(logo).toBeHidden();

        // expect: `#card-title`, `#card-text`, `#card-email` and `#card-button` remain visible and unchanged.
        await expect(title).toBeVisible();
        await expect(title).toHaveText('Sign up for our newsletter');
        await expect(text).toBeVisible();
        await expect(text).toHaveText('One email a month with new examples. No spam.');
        await expect(email).toBeVisible();
        await expect(email).toHaveValue('');
        await expect(button).toBeVisible();
        await expect(button).toHaveText('Subscribe');
      });

      await test.step('For each value in ["false", "1", "yes", "TRUE"], navigate to `https://the-internet.herokuapp.com/visual_diff?hide_log...', async () => {
        for (const value of ['false', '1', 'yes', 'TRUE']) {
          await page.goto(`/visual_diff?hide_logo=${encodeURIComponent(value)}`);

          // expect: For each, `#active-changes` text is "Changes: none" and `#card-logo` is visible with no inline visibility hidden style.
          await expect(activeChanges).toHaveText('Changes: none');
          await expect(logo).toBeVisible();
          expect(await logo.evaluate((el) => (el as HTMLElement).style.visibility)).not.toBe(
            'hidden',
          );
        }
      });
    });
  });
});

// From shift-boundaries.spec.ts
test.describe('shift-boundaries', () => {
  test.describe('Variant controls and single-change variants', () => {
    test('@regression Shift boundaries, clamping, and invalid values', async ({ page }) => {
      const activeChanges = page.locator('#active-changes');
      const card = page.locator('#card');
      const button = page.locator('#card-button');

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?shift=1.', async () => {
        await page.goto('/visual_diff?shift=1');

        // expect: `#active-changes` text is "Changes: shift 1px" and `#card-button` left is "1px".
        await expect(activeChanges).toHaveText('Changes: shift 1px');
        expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('1px');
        expect(await button.evaluate((el) => getComputedStyle(el).left)).toBe('1px');
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?shift=50.', async () => {
        await page.goto('/visual_diff?shift=50');

        // expect: `#active-changes` text is "Changes: shift 50px" and `#card-button` left is "50px" (button left edge 75px from card edge).
        await expect(activeChanges).toHaveText('Changes: shift 50px');
        expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('50px');
        expect(await button.evaluate((el) => getComputedStyle(el).left)).toBe('50px');
        const cardBox = await card.boundingBox();
        const buttonBox = await button.boundingBox();
        expect(cardBox).not.toBeNull();
        expect(buttonBox).not.toBeNull();
        expect(buttonBox!.x - cardBox!.x).toBeCloseTo(75, 1);
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?shift=51 and then https://the-internet.herokuapp.com/visua...', async () => {
        for (const value of ['51', '100']) {
          await page.goto(`/visual_diff?shift=${value}`);

          // expect: For both values, `#active-changes` text is "Changes: shift 50px" and `#card-button` inline left is "50px" (values above 50 are clamped).
          await expect(activeChanges).toHaveText('Changes: shift 50px');
          expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('50px');
        }
      });

      await test.step('For each value in ["0", "-5", "abc", ""], navigate to `https://the-internet.herokuapp.com/visual_diff?shift=<value>`.', async () => {
        for (const value of ['0', '-5', 'abc', '']) {
          await page.goto(`/visual_diff?shift=${encodeURIComponent(value)}`);

          // expect: For each, `#active-changes` text is "Changes: none" and `#card-button` inline left is "0px".
          await expect(activeChanges).toHaveText('Changes: none');
          expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('0px');
        }
      });

      await test.step('Navigate to `?shift=10.5`, `?shift=010` and `?shift=1e1`.', async () => {
        for (const value of ['10.5', '010']) {
          await page.goto(`/visual_diff?shift=${value}`);

          // expect: `?shift=10.5` and `?shift=010` report "Changes: shift 10px" with left "10px".
          await expect(activeChanges).toHaveText('Changes: shift 10px');
          expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('10px');
        }

        await page.goto('/visual_diff?shift=1e1');

        // expect: `?shift=1e1` reports "Changes: shift 1px" with left "1px".
        await expect(activeChanges).toHaveText('Changes: shift 1px');
        expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('1px');
      });
    });
  });
});

// From shift-variant.spec.ts
test.describe('shift-variant', () => {
  test.describe('Variant controls and single-change variants', () => {
    test('@regression Shift variant moves the button horizontally by the requested pixels', async ({
      page,
    }) => {
      let card: import('@playwright/test').Locator;
      let button: import('@playwright/test').Locator;
      let baselineOffset: number;

      await test.step("Navigate to https://the-internet.herokuapp.com/visual_diff and record the button's left offset relative to `#card` (2...", async () => {
        await page.goto('/visual_diff');
        card = page.locator('#card');
        button = page.locator('#card-button');

        // expect: `#active-changes` text is "Changes: none" and button inline left is "0px".
        await expect(page.locator('#active-changes')).toHaveText('Changes: none');
        expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('0px');

        const cardBoxBaseline = await card.boundingBox();
        const buttonBoxBaseline = await button.boundingBox();
        expect(cardBoxBaseline).not.toBeNull();
        expect(buttonBoxBaseline).not.toBeNull();
        baselineOffset = buttonBoxBaseline!.x - cardBoxBaseline!.x;
        const baselineWidth = await card.evaluate((el) => parseFloat(getComputedStyle(el).width));
        expect(baselineOffset).toBeCloseTo(25, 1);
        expect(baselineWidth).toBeCloseTo(352, 1);
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?shift=10.', async () => {
        await page.goto('/visual_diff?shift=10');

        // expect: `#active-changes` text is "Changes: shift 10px".
        await expect(page.locator('#active-changes')).toHaveText('Changes: shift 10px');

        // expect: `#card-button` inline style left is "10px" and computed left is "10px".
        expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('10px');
        expect(await button.evaluate((el) => getComputedStyle(el).left)).toBe('10px');

        // expect: The button's left edge is 35px from the card's left edge (10px further right than baseline).
        const cardBox = await card.boundingBox();
        const buttonBox = await button.boundingBox();
        expect(cardBox).not.toBeNull();
        expect(buttonBox).not.toBeNull();
        expect(buttonBox!.x - cardBox!.x).toBeCloseTo(baselineOffset + 10, 1);
        expect(buttonBox!.x - cardBox!.x).toBeCloseTo(35, 1);

        // expect: The button's computed background is still rgb(4, 52, 35), card width is still 352px, title is "Sign up for our newsletter" and the logo is visible (only the shift changed).
        expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
          'rgb(4, 52, 35)',
        );
        expect(await card.evaluate((el) => parseFloat(getComputedStyle(el).width))).toBeCloseTo(
          352,
          1,
        );
        await expect(page.locator('#card-title')).toHaveText('Sign up for our newsletter');
        await expect(page.locator('#card-logo')).toBeVisible();
      });
    });
  });
});

// From typo-heading.spec.ts
test.describe('typo-heading', () => {
  test.describe('Variant controls and single-change variants', () => {
    test('@regression Typo in heading variant and invalid values', async ({ page }) => {
      const activeChanges = page.locator('#active-changes');
      const title = page.locator('#card-title');
      const text = page.locator('#card-text');

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff.', async () => {
        await page.goto('/visual_diff');

        // expect: `#card-title` text is "Sign up for our newsletter".
        await expect(title).toHaveText('Sign up for our newsletter');
      });

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?typo=true.', async () => {
        await page.goto('/visual_diff?typo=true');

        // expect: `#active-changes` text is "Changes: typo".
        await expect(activeChanges).toHaveText('Changes: typo');

        // expect: `#card-title` (still an H4) text is "Sign up for our newsleter" (missing the "t" in "newsletter").
        expect(await title.evaluate((el) => el.tagName)).toBe('H4');
        await expect(title).toHaveText('Sign up for our newsleter');

        // expect: Page heading level 3 remains "Visual Differences" (only the card heading is affected).
        await expect(
          page.getByRole('heading', { name: 'Visual Differences', level: 3 }),
        ).toBeVisible();

        // expect: `#card-text` remains "One email a month with new examples. No spam.".
        await expect(text).toHaveText('One email a month with new examples. No spam.');
      });

      await test.step('For each value in ["false", "1", "yes", "TRUE"], navigate to `https://the-internet.herokuapp.com/visual_diff?typo=<va...', async () => {
        for (const value of ['false', '1', 'yes', 'TRUE']) {
          await page.goto(`/visual_diff?typo=${encodeURIComponent(value)}`);

          // expect: For each, `#active-changes` text is "Changes: none" and `#card-title` text is "Sign up for our newsletter".
          await expect(activeChanges).toHaveText('Changes: none');
          await expect(title).toHaveText('Sign up for our newsletter');
        }
      });
    });
  });
});

// From variant-link-navigation.spec.ts
test.describe('variant-link-navigation', () => {
  test.describe('Combinations, navigation, and determinism', () => {
    test('@regression Variant links navigate and re-render the card', async ({ page }) => {
      const activeChanges = page.locator('#active-changes');
      const variants = page.locator('#variants');
      const button = page.locator('#card-button');
      const logo = page.locator('#card-logo');

      await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff.', async () => {
        await page.goto('/visual_diff');

        // expect: `#active-changes` text is "Changes: none".
        await expect(activeChanges).toHaveText('Changes: none');
      });

      await test.step('Click the "Button moved 10px" link in `#variants` and wait for navigation.', async () => {
        await variants.getByRole('link', { name: 'Button moved 10px' }).click();

        // expect: URL becomes https://the-internet.herokuapp.com/visual_diff?shift=10.
        await expect(page).toHaveURL('/visual_diff?shift=10');

        // expect: `#active-changes` text is "Changes: shift 10px" and `#card-button` inline left is "10px".
        await expect(activeChanges).toHaveText('Changes: shift 10px');
        expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('10px');
      });

      await test.step('Click the "Baseline" link in `#variants` and wait for navigation.', async () => {
        await variants.getByRole('link', { name: 'Baseline', exact: true }).click();

        // expect: URL becomes https://the-internet.herokuapp.com/visual_diff.
        await expect(page).toHaveURL('/visual_diff');

        // expect: `#active-changes` text is "Changes: none" and `#card-button` inline left is "0px".
        await expect(activeChanges).toHaveText('Changes: none');
        expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('0px');
      });

      await test.step('Click the "Logo missing" link and wait for navigation.', async () => {
        await variants.getByRole('link', { name: 'Logo missing' }).click();

        // expect: URL becomes https://the-internet.herokuapp.com/visual_diff?hide_logo=true.
        await expect(page).toHaveURL('/visual_diff?hide_logo=true');

        // expect: `#active-changes` text is "Changes: logo hidden" and `#card-logo` is hidden.
        await expect(activeChanges).toHaveText('Changes: logo hidden');
        await expect(logo).toBeHidden();
      });

      await test.step('Click the "Typo in the heading" link and wait for navigation.', async () => {
        await variants.getByRole('link', { name: 'Typo in the heading' }).click();

        // expect: URL becomes https://the-internet.herokuapp.com/visual_diff?typo=true.
        await expect(page).toHaveURL('/visual_diff?typo=true');

        // expect: `#active-changes` text is "Changes: typo" and `#card-title` text is "Sign up for our newsleter".
        await expect(activeChanges).toHaveText('Changes: typo');
        await expect(page.locator('#card-title')).toHaveText('Sign up for our newsleter');
      });
    });
  });
});
