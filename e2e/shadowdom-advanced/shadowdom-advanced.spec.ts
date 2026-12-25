// spec: specs/shadowdom-advanced.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import type { StarRatingElement } from '../../utils/shadowdom';

// From closed-shadow-root.spec.ts
test.describe('closed-shadow-root', () => {
  test.describe('Closed shadow root', () => {
    test('@regression Closed shadow root is inaccessible', async ({ page }) => {
      await test.step('Navigate to /shadowdom_advanced and inspect closed-card#closed-card.', async () => {
        await page.goto('/shadowdom_advanced');
        const host = await page.evaluate(() => {
          const card = document.getElementById('closed-card');
          return {
            returnedHost: card !== null,
            shadowRootIsNull: card ? card.shadowRoot === null : false,
            innerHTML: card?.innerHTML ?? null,
            textContent: card?.textContent ?? null,
          };
        });

        // expect: closed-card.shadowRoot is null.
        expect(host.shadowRootIsNull).toBe(true);

        // expect: The host innerHTML and textContent are empty.
        expect(host.innerHTML).toBe('');
        expect(host.textContent).toBe('');

        // expect: The host element is attached to the DOM (document.getElementById('closed-card') returns it).
        expect(host.returnedHost).toBe(true);
      });

      await test.step('Try to reach the closed root content from the document and with Playwright locators.', async () => {
        // expect: document.querySelector('#closed-text') and document.querySelector('#closed-input') both return null.
        const found = await page.evaluate(() => ({
          text: document.querySelector('#closed-text') !== null,
          input: document.querySelector('#closed-input') !== null,
        }));
        expect(found.text).toBe(false);
        expect(found.input).toBe(false);

        // expect: getByPlaceholder('Closed input') matches 0 elements.
        await expect(page.getByPlaceholder('Closed input')).toHaveCount(0);

        // expect: The text 'This text is in a closed shadow root' is not visible anywhere on the page or in the accessibility snapshot.
        await expect(page.getByText('This text is in a closed shadow root')).toHaveCount(0);
        await expect(page.getByText('This text is in a closed shadow root')).toBeHidden();
        const aria = await page.locator('body').ariaSnapshot();
        expect(aria).not.toContain('This text is in a closed shadow root');
        expect(aria).not.toContain('Closed input');
      });
    });
  });
});

// From nested-shadow-button.spec.ts
test.describe('nested-shadow-button', () => {
  test.describe('Nested open shadow roots', () => {
    test('@regression Clicking the nested inner shadow button updates the result', async ({
      page,
    }) => {
      await test.step("Navigate to /shadowdom_advanced and click the 'Click me' button in the inner shadow root.", async () => {
        await page.goto('/shadowdom_advanced');
        const button = page.getByRole('button', { name: 'Click me' });
        await expect(button).toBeVisible();
        await button.click();

        // expect: #nested-result text becomes 'You clicked the button in the inner shadow root'.
        await expect(page.locator('#nested-result')).toHaveText(
          'You clicked the button in the inner shadow root',
        );

        // expect: The button text remains 'Click me'.
        await expect(button).toHaveText('Click me');

        // expect: document.querySelector('#inner-button') is still null at the document level, proving the button lives in a shadow tree.
        expect(await page.evaluate(() => document.querySelector('#inner-button'))).toBeNull();
      });

      await test.step('Traverse both open shadow roots explicitly.', async () => {
        const roots = await page.evaluate(() => {
          const outer = document.getElementById('outer-card');
          const outerRoot = outer?.shadowRoot ?? null;
          const inner = outerRoot?.querySelector('inner-card') ?? null;
          const innerRoot = inner?.shadowRoot ?? null;
          const innerButton = innerRoot?.querySelector('#inner-button') ?? null;
          return {
            outerRootExists: outerRoot !== null,
            innerButtonExists: innerButton !== null,
            innerButtonText: innerButton?.textContent?.trim() ?? null,
            outerText: outerRoot?.textContent ?? '',
            innerText: innerRoot?.textContent ?? '',
          };
        });

        // expect: document.getElementById('outer-card').shadowRoot is non-null.
        expect(roots.outerRootExists).toBe(true);

        // expect: outer-card.shadowRoot.querySelector('inner-card').shadowRoot.querySelector('#inner-button') is the clicked button.
        expect(roots.innerButtonExists).toBe(true);
        expect(roots.innerButtonText).toBe('Click me');

        // expect: The outer shadow root text contains 'Outer shadow root' and the inner root text contains 'Inner shadow root'.
        expect(roots.outerText).toContain('Outer shadow root');
        expect(roots.innerText).toContain('Inner shadow root');
      });
    });
  });
});

// From page-structure.spec.ts
test.describe('page-structure', () => {
  test.describe('Nested open shadow roots', () => {
    test('@regression Initial page structure and shadow host inventory', async ({ page }) => {
      await test.step('Navigate to /shadowdom_advanced.', async () => {
        await page.goto('/shadowdom_advanced');

        // expect: The page title is 'The Internet' and the URL is https://the-internet.herokuapp.com/shadowdom_advanced.
        await expect(page).toHaveTitle('The Internet');
        await expect(page).toHaveURL('/shadowdom_advanced');

        // expect: The content has an H3 'Advanced Shadow DOM' and four H4 headings: 'Nested open shadow roots', 'Closed shadow root', 'Slots' and 'Form-associated custom element'.
        await expect(
          page.getByRole('heading', { name: 'Advanced Shadow DOM', level: 3 }),
        ).toBeVisible();
        const headings = page.locator('h4');
        await expect(headings).toHaveCount(4);
        await expect(headings).toHaveText([
          'Nested open shadow roots',
          'Closed shadow root',
          'Slots',
          'Form-associated custom element',
        ]);
        for (let i = 0; i < 4; i++) {
          await expect(headings.nth(i)).toBeVisible();
        }

        // expect: There are no iframes on the page.
        await expect(page.locator('iframe')).toHaveCount(0);
      });

      await test.step('Inspect the custom element hosts.', async () => {
        // expect: outer-card#outer-card has an open shadow root.
        expect(
          await page.locator('#outer-card').evaluate((el) => el.shadowRoot?.mode ?? null),
        ).toBe('open');

        // expect: closed-card#closed-card has no accessible shadow root (shadowRoot is null).
        expect(await page.locator('#closed-card').evaluate((el) => el.shadowRoot)).toBeNull();

        // expect: slot-card#slot-card has an open shadow root.
        expect(await page.locator('#slot-card').evaluate((el) => el.shadowRoot?.mode ?? null)).toBe(
          'open',
        );

        // expect: star-rating#rating has an open shadow root.
        expect(await page.locator('#rating').evaluate((el) => el.shadowRoot?.mode ?? null)).toBe(
          'open',
        );

        // expect: #nested-result reads 'The button has not been clicked'.
        await expect(page.locator('#nested-result')).toHaveText('The button has not been clicked');
      });

      await test.step('Inspect the form controls.', async () => {
        const form = page.locator('#rating-form');

        // expect: #rating-form exists with the novalidate attribute.
        await expect(form).toHaveCount(1);
        expect(await form.evaluate((el) => el.hasAttribute('novalidate'))).toBe(true);

        // expect: label[for=name] has text 'Name' and input#name is empty.
        await expect(page.locator('label[for="name"]')).toHaveText('Name');
        await expect(page.locator('#name')).toHaveValue('');

        // expect: star-rating#rating has name 'rating' and value ''.
        await expect(page.locator('#rating')).toHaveAttribute('name', 'rating');
        expect(await page.locator('#rating').evaluate((el: StarRatingElement) => el.value)).toBe(
          '',
        );

        // expect: The submit button has text 'Submit' and #form-result is empty.
        const submit = form.locator('button[type="submit"]');
        await expect(submit).toBeVisible();
        await expect(submit).toHaveText('Submit');
        await expect(page.locator('#form-result')).toHaveText('');
      });
    });
  });
});

// From rating-initial-state.spec.ts
test.describe('rating-initial-state', () => {
  const FILLED = '★';
  const HOLLOW = '☆';

  test.describe('Form-associated star rating', () => {
    test('@regression Initial rating state and empty submit error', async ({ page }) => {
      await test.step('Navigate to /shadowdom_advanced and inspect star-rating#rating.', async () => {
        await page.goto('/shadowdom_advanced');
        const initial = await page.locator('#rating').evaluate((el: StarRatingElement) => {
          const form = document.getElementById('rating-form') as HTMLFormElement;
          const data = new FormData(form);
          return {
            value: el.value,
            valid: el.internals.checkValidity(),
            message: el.internals.validationMessage,
            buttons: Array.from(el.shadowRoot.querySelectorAll('button')).map((button) => ({
              label: button.getAttribute('aria-label'),
              glyph: button.textContent?.trim() ?? '',
            })),
            name: data.get('name'),
            rating: data.get('rating'),
          };
        });

        // expect: The rating value is '' and internals.checkValidity() is false.
        expect(initial.value).toBe('');
        expect(initial.valid).toBe(false);

        // expect: The validation message is 'Pick a rating'.
        expect(initial.message).toBe('Pick a rating');

        // expect: The shadow root has exactly five buttons with aria-labels '1 star', '2 stars', '3 stars', '4 stars' and '5 stars'.
        expect(initial.buttons).toEqual([
          { label: '1 star', glyph: HOLLOW },
          { label: '2 stars', glyph: HOLLOW },
          { label: '3 stars', glyph: HOLLOW },
          { label: '4 stars', glyph: HOLLOW },
          { label: '5 stars', glyph: HOLLOW },
        ]);

        // expect: All five buttons show the hollow star glyph and none shows a filled star.
        expect(initial.buttons.map((button) => button.glyph)).toEqual([
          HOLLOW,
          HOLLOW,
          HOLLOW,
          HOLLOW,
          HOLLOW,
        ]);
        expect(initial.buttons.some((button) => button.glyph === FILLED)).toBe(false);

        // expect: new FormData(#rating-form) contains name '' and rating ''.
        expect(initial.name).toBe('');
        expect(initial.rating).toBe('');
      });

      await test.step('Click Submit without choosing a rating.', async () => {
        await page.locator('#rating-form button[type="submit"]').click();

        // expect: #form-result text becomes 'Error: Pick a rating'.
        await expect(page.locator('#form-result')).toHaveText('Error: Pick a rating');

        // expect: The URL stays /shadowdom_advanced and no navigation occurs.
        await expect(page).toHaveURL('/shadowdom_advanced');

        // expect: The rating value is still '' and the form control is still invalid.
        const after = await page.locator('#rating').evaluate((el: StarRatingElement) => ({
          value: el.value,
          valid: el.internals.checkValidity(),
        }));
        expect(after.value).toBe('');
        expect(after.valid).toBe(false);
      });
    });
  });
});

// From rating-keyboard.spec.ts
test.describe('rating-keyboard', () => {
  const FILLED = '★';
  const HOLLOW = '☆';

  test.describe('Form-associated star rating', () => {
    test('@regression Keyboard activation selects a rating', async ({ page }) => {
      let ratingState: () => Promise<{
        value: string;
        glyphs: string[];
        formRating: FormDataEntryValue | null;
      }>;
      let state: { value: string; glyphs: string[]; formRating: FormDataEntryValue | null };

      await test.step("Navigate to /shadowdom_advanced and focus the '4 stars' button with getByRole('button', { name: '4 stars' }).focus().", async () => {
        await page.goto('/shadowdom_advanced');
        const fourStars = page.getByRole('button', { name: '4 stars' });
        await fourStars.focus();

        // expect: The '4 stars' button has focus inside the shadow root.
        expect(
          await page
            .locator('#rating')
            .evaluate(
              (el: StarRatingElement) =>
                el.shadowRoot.activeElement?.getAttribute('aria-label') ?? null,
            ),
        ).toBe('4 stars');

        // expect: The rating value is still ''.
        expect(await page.locator('#rating').evaluate((el: StarRatingElement) => el.value)).toBe(
          '',
        );

        ratingState = () =>
          page.locator('#rating').evaluate((el: StarRatingElement) => {
            const data = new FormData(document.getElementById('rating-form') as HTMLFormElement);
            return {
              value: el.value,
              glyphs: Array.from(el.shadowRoot.querySelectorAll('button')).map(
                (button) => button.textContent?.trim() ?? '',
              ),
              formRating: data.get('rating'),
            };
          });
      });

      await test.step('Press Enter.', async () => {
        await page.keyboard.press('Enter');

        // expect: The rating value becomes '4'.
        state = await ratingState();
        expect(state.value).toBe('4');

        // expect: The first four stars are filled and the fifth is hollow.
        expect(state.glyphs).toEqual([FILLED, FILLED, FILLED, FILLED, HOLLOW]);

        // expect: FormData rating is '4'.
        expect(state.formRating).toBe('4');
      });

      await test.step("Focus the '2 stars' button and press Space.", async () => {
        await page.getByRole('button', { name: '2 stars' }).focus();
        expect(
          await page
            .locator('#rating')
            .evaluate(
              (el: StarRatingElement) =>
                el.shadowRoot.activeElement?.getAttribute('aria-label') ?? null,
            ),
        ).toBe('2 stars');
        await page.keyboard.press('Space');

        // expect: The rating value becomes '2'.
        state = await ratingState();
        expect(state.value).toBe('2');

        // expect: The first two stars are filled and the last three are hollow.
        expect(state.glyphs).toEqual([FILLED, FILLED, HOLLOW, HOLLOW, HOLLOW]);
      });
    });
  });
});

// From rating-reset.spec.ts
test.describe('rating-reset', () => {
  const HOLLOW = '☆';

  test.describe('Form-associated star rating', () => {
    test('@regression Form reset clears rating and name', async ({ page }) => {
      await test.step("Navigate to /shadowdom_advanced, type 'Ada', select '4 stars', click Submit and then call form.reset().", async () => {
        await page.goto('/shadowdom_advanced');
        await page.locator('#name').fill('Ada');
        await page.getByRole('button', { name: '4 stars' }).click();
        await page.locator('#rating-form button[type="submit"]').click();

        // expect: Before reset, #form-result is 'Submitted name: Ada, rating: 4'.
        await expect(page.locator('#form-result')).toHaveText('Submitted name: Ada, rating: 4');
        await page.locator('#rating-form').evaluate((form: HTMLFormElement) => form.reset());

        // expect: After reset, the name input is empty.
        await expect(page.locator('#name')).toHaveValue('');

        // expect: After reset, the rating value is '' and internals.checkValidity() is false with message 'Pick a rating'.
        const resetState = await page.locator('#rating').evaluate((el: StarRatingElement) => ({
          value: el.value,
          valid: el.internals.checkValidity(),
          message: el.internals.validationMessage,
          glyphs: Array.from(el.shadowRoot.querySelectorAll('button')).map(
            (button) => button.textContent?.trim() ?? '',
          ),
        }));
        expect(resetState.value).toBe('');
        expect(resetState.valid).toBe(false);
        expect(resetState.message).toBe('Pick a rating');

        // expect: All five stars are hollow again.
        expect(resetState.glyphs).toEqual([HOLLOW, HOLLOW, HOLLOW, HOLLOW, HOLLOW]);

        // expect: #form-result keeps the previous 'Submitted name: Ada, rating: 4' text (reset does not clear it).
        await expect(page.locator('#form-result')).toHaveText('Submitted name: Ada, rating: 4');
      });

      await test.step('Click Submit after the reset.', async () => {
        await page.locator('#rating-form button[type="submit"]').click();

        // expect: #form-result becomes 'Error: Pick a rating'.
        await expect(page.locator('#form-result')).toHaveText('Error: Pick a rating');

        // expect: No navigation occurs.
        await expect(page).toHaveURL('/shadowdom_advanced');
      });
    });
  });
});

// From rating-selection.spec.ts
test.describe('rating-selection', () => {
  const FILLED = '★';
  const HOLLOW = '☆';

  test.describe('Form-associated star rating', () => {
    test('@regression Selecting and changing a rating updates value, stars, and FormData', async ({
      page,
    }) => {
      let ratingState: () => Promise<{
        value: string;
        valid: boolean;
        message: string;
        glyphs: string[];
        formRating: FormDataEntryValue | null;
      }>;
      let state: {
        value: string;
        valid: boolean;
        message: string;
        glyphs: string[];
        formRating: FormDataEntryValue | null;
      };

      await test.step("Navigate to /shadowdom_advanced and click the '3 stars' button.", async () => {
        await page.goto('/shadowdom_advanced');
        ratingState = () =>
          page.locator('#rating').evaluate((el: StarRatingElement) => {
            const data = new FormData(document.getElementById('rating-form') as HTMLFormElement);
            return {
              value: el.value,
              valid: el.internals.checkValidity(),
              message: el.internals.validationMessage,
              glyphs: Array.from(el.shadowRoot.querySelectorAll('button')).map(
                (button) => button.textContent?.trim() ?? '',
              ),
              formRating: data.get('rating'),
            };
          });

        await page.getByRole('button', { name: '3 stars' }).click();

        // expect: The rating value becomes '3'.
        state = await ratingState();
        expect(state.value).toBe('3');

        // expect: internals.checkValidity() becomes true and the validation message is empty.
        expect(state.valid).toBe(true);
        expect(state.message).toBe('');

        // expect: The first three buttons show filled stars and the last two show hollow stars.
        expect(state.glyphs).toEqual([FILLED, FILLED, FILLED, HOLLOW, HOLLOW]);

        // expect: FormData rating is '3'.
        expect(state.formRating).toBe('3');
      });

      await test.step("Click the '5 stars' button.", async () => {
        await page.getByRole('button', { name: '5 stars' }).click();

        // expect: The rating value becomes '5'.
        state = await ratingState();
        expect(state.value).toBe('5');

        // expect: All five buttons show filled stars.
        expect(state.glyphs).toEqual([FILLED, FILLED, FILLED, FILLED, FILLED]);

        // expect: FormData rating is '5'.
        expect(state.formRating).toBe('5');
      });

      await test.step("Click the '3 stars' button again.", async () => {
        await page.getByRole('button', { name: '3 stars' }).click();

        // expect: The rating value becomes '3' (clicking the current rating does not clear it).
        state = await ratingState();
        expect(state.value).toBe('3');

        // expect: The first three stars are filled and the last two are hollow.
        expect(state.glyphs).toEqual([FILLED, FILLED, FILLED, HOLLOW, HOLLOW]);

        // expect: FormData rating is '3'.
        expect(state.formRating).toBe('3');
      });
    });
  });
});

// From rating-valid-submit.spec.ts
test.describe('rating-valid-submit', () => {
  const FILLED = '★';
  const HOLLOW = '☆';

  test.describe('Form-associated star rating', () => {
    test('@regression Valid submit reports name and rating, including an empty name', async ({
      page,
    }) => {
      await test.step("Navigate to /shadowdom_advanced, type 'Ada' into the Name field, click '3 stars' and click Submit.", async () => {
        await page.goto('/shadowdom_advanced');
        await page.locator('#name').fill('Ada');
        await page.getByRole('button', { name: '3 stars' }).click();
        await page.locator('#rating-form button[type="submit"]').click();

        // expect: #form-result text becomes 'Submitted name: Ada, rating: 3'.
        await expect(page.locator('#form-result')).toHaveText('Submitted name: Ada, rating: 3');

        // expect: The URL stays /shadowdom_advanced and no navigation occurs.
        await expect(page).toHaveURL('/shadowdom_advanced');

        // expect: The name input still contains 'Ada' and the rating is still '3'.
        await expect(page.locator('#name')).toHaveValue('Ada');
        expect(await page.locator('#rating').evaluate((el: StarRatingElement) => el.value)).toBe(
          '3',
        );
      });

      await test.step("Clear the Name field, click '2 stars' and click Submit again.", async () => {
        await page.locator('#name').fill('');
        await page.getByRole('button', { name: '2 stars' }).click();
        await page.locator('#rating-form button[type="submit"]').click();

        // expect: #form-result text becomes 'Submitted name: , rating: 2' (an empty name is accepted).
        await expect(page.locator('#form-result')).toHaveText('Submitted name: , rating: 2');

        // expect: The rating value is '2' and two stars are filled.
        const state = await page.locator('#rating').evaluate((el: StarRatingElement) => ({
          value: el.value,
          valid: el.internals.checkValidity(),
          message: el.internals.validationMessage,
          glyphs: Array.from(el.shadowRoot.querySelectorAll('button')).map(
            (button) => button.textContent?.trim() ?? '',
          ),
        }));
        expect(state.value).toBe('2');
        expect(state.glyphs).toEqual([FILLED, FILLED, HOLLOW, HOLLOW, HOLLOW]);

        // expect: No validation error is shown.
        expect(state.valid).toBe(true);
        expect(state.message).toBe('');
        await expect(page.locator('#form-result')).not.toContainText('Error');
      });
    });
  });
});

// From reload-reset.spec.ts
test.describe('reload-reset', () => {
  const HOLLOW = '☆';

  test.describe('Form-associated star rating', () => {
    test('@regression Reload resets shadow DOM and form state', async ({ page }) => {
      await test.step("Navigate to /shadowdom_advanced, click the inner shadow button, select '3 stars', type 'Ada' and submit.", async () => {
        await page.goto('/shadowdom_advanced');
        await page.getByRole('button', { name: 'Click me' }).click();
        await page.getByRole('button', { name: '3 stars' }).click();
        await page.locator('#name').fill('Ada');
        await page.locator('#rating-form button[type="submit"]').click();

        // expect: #nested-result shows the clicked message and #form-result shows 'Submitted name: Ada, rating: 3'.
        await expect(page.locator('#nested-result')).toHaveText(
          'You clicked the button in the inner shadow root',
        );
        await expect(page.locator('#form-result')).toHaveText('Submitted name: Ada, rating: 3');
      });

      await test.step('Reload the page.', async () => {
        await page.reload();

        // expect: #nested-result is back to 'The button has not been clicked'.
        await expect(page.locator('#nested-result')).toHaveText('The button has not been clicked');

        // expect: The rating value is '', all stars are hollow and #form-result is empty.
        const rating = await page.locator('#rating').evaluate((el: StarRatingElement) => ({
          value: el.value,
          glyphs: Array.from(el.shadowRoot.querySelectorAll('button')).map(
            (button) => button.textContent?.trim() ?? '',
          ),
        }));
        expect(rating.value).toBe('');
        expect(rating.glyphs).toEqual([HOLLOW, HOLLOW, HOLLOW, HOLLOW, HOLLOW]);
        await expect(page.locator('#form-result')).toHaveText('');

        // expect: The name input is empty.
        await expect(page.locator('#name')).toHaveValue('');

        // expect: closed-card.shadowRoot is still null and outer-card.shadowRoot is still open.
        expect(await page.locator('#closed-card').evaluate((el) => el.shadowRoot)).toBeNull();
        expect(
          await page.locator('#outer-card').evaluate((el) => el.shadowRoot?.mode ?? null),
        ).toBe('open');
      });
    });
  });
});

// From slot-content.spec.ts
test.describe('slot-content', () => {
  test.describe('Slots', () => {
    test('@regression Slots render light DOM content and fallback content', async ({ page }) => {
      await test.step('Navigate to /shadowdom_advanced and inspect the slot-card shadow root.', async () => {
        await page.goto('/shadowdom_advanced');
        const slots = await page.locator('#slot-card').evaluate((el) => {
          const root = el.shadowRoot;
          if (!root) return [];
          return Array.from(root.querySelectorAll('slot')).map((slot) => ({
            name: slot.name,
            assignedCount: slot.assignedNodes().length,
            assignedText: slot
              .assignedNodes()
              .map((node: Node) => node.textContent?.trim() ?? '')
              .join(''),
            fallback: slot.textContent?.trim() ?? '',
          }));
        });

        // expect: The shadow root contains exactly three slot elements with names 'title', 'body' and 'footer'.
        expect(slots.map((slot) => slot.name)).toEqual(['title', 'body', 'footer']);

        // expect: The title slot has one assigned node with text 'Title from the light DOM' and fallback 'Default title'.
        expect(slots[0]).toEqual({
          name: 'title',
          assignedCount: 1,
          assignedText: 'Title from the light DOM',
          fallback: 'Default title',
        });

        // expect: The body slot has one assigned node with text 'Body from the light DOM' and fallback 'Default body'.
        expect(slots[1]).toEqual({
          name: 'body',
          assignedCount: 1,
          assignedText: 'Body from the light DOM',
          fallback: 'Default body',
        });

        // expect: The footer slot has no assigned nodes and fallback 'Default footer (nothing is slotted here)'.
        expect(slots[2]).toEqual({
          name: 'footer',
          assignedCount: 0,
          assignedText: '',
          fallback: 'Default footer (nothing is slotted here)',
        });
      });

      await test.step('Read the rendered text of the slot card.', async () => {
        const rendered = await page.locator('#slot-card').evaluate((el) => {
          const wrapper = el.shadowRoot?.querySelector('div');
          const lightText = (el as HTMLElement).innerText;
          const shadowText = wrapper ? (wrapper as HTMLElement).innerText : '';
          return `${lightText}\n${shadowText}`;
        });

        // expect: The rendered card shows 'Title from the light DOM', 'Body from the light DOM' and 'Default footer (nothing is slotted here)'.
        expect(rendered).toContain('Title from the light DOM');
        expect(rendered).toContain('Body from the light DOM');
        expect(rendered).toContain('Default footer (nothing is slotted here)');
        await expect(page.getByText('Title from the light DOM')).toBeVisible();
        await expect(page.getByText('Body from the light DOM')).toBeVisible();
        await expect(page.getByText('Default footer (nothing is slotted here)')).toBeVisible();

        // expect: The light-DOM spans with slot='title' and slot='body' are still present as children of slot-card.
        const lightChildren = await page.locator('#slot-card').evaluate((el) =>
          Array.from(el.children).map((child) => ({
            tag: child.tagName,
            slot: child.getAttribute('slot'),
            text: child.textContent?.trim(),
          })),
        );
        expect(lightChildren).toEqual([
          { tag: 'SPAN', slot: 'title', text: 'Title from the light DOM' },
          { tag: 'SPAN', slot: 'body', text: 'Body from the light DOM' },
        ]);

        // expect: No 'Default title' or 'Default body' fallback text is visible.
        expect(rendered).not.toContain('Default title');
        expect(rendered).not.toContain('Default body');
        await expect(page.getByText('Default title')).toBeHidden();
        await expect(page.getByText('Default body')).toBeHidden();
      });
    });
  });
});
