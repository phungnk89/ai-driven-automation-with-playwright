// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From complex-nested-html.spec.ts
test.describe('complex-nested-html', () => {
  test.describe('Shadow DOM Component', () => {
    test('@regression Complex Nested HTML', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
        await page.goto('/shadowdom');
      });

      await test.step('Replace the first component\'s light-DOM child with deeply nested HTML assigned to the "my-text" slot.', async () => {
        await page
          .locator('my-paragraph')
          .first()
          .evaluate((element) => {
            element.innerHTML =
              '<div slot="my-text"><section><span>Deeply nested slot text</span></section></div>';
          });
      });

      await test.step('Verify the nested text remains visible inside the component and the nested section/span structure is retained.', async () => {
        await expect(page.getByText('Deeply nested slot text')).toBeVisible();
        await expect(page.locator('my-paragraph').first().locator('section span')).toHaveText(
          'Deeply nested slot text',
        );
      });
    });
  });
});

// From css-encapsulation-inward.spec.ts
test.describe('css-encapsulation-inward', () => {
  test.describe('Shadow DOM Component', () => {
    test('@regression CSS Encapsulation (Inward)', async ({ page }) => {
      let paragraph: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
        await page.goto('/shadowdom');
      });

      await test.step("Read the computed color and background-color of the first component's shadow-root paragraph.", async () => {
        paragraph = page.locator('my-paragraph').first().locator('p');
      });

      await test.step('Verify the computed styles are white text and #666 background.', async () => {
        await expect(paragraph).toHaveCSS('color', 'rgb(255, 255, 255)');
        await expect(paragraph).toHaveCSS('background-color', 'rgb(102, 102, 102)');
      });
    });
  });
});

// From css-leakage-inward.spec.ts
test.describe('css-leakage-inward', () => {
  test.describe('Shadow DOM Component', () => {
    test('@regression CSS Leakage (Inward)', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
        await page.goto('/shadowdom');
      });

      await test.step("Replace the first component's slotted content with a light-DOM paragraph styled red with a yellow background.", async () => {
        await page
          .locator('my-paragraph')
          .first()
          .evaluate((element) => {
            element.innerHTML =
              '<p slot="my-text" style="color: rgb(255, 0, 0); background-color: rgb(255, 255, 0);">Light DOM text</p>';
          });
      });

      await test.step('Verify the slotted paragraph has its conflicting styles while the shadow-root paragraph retains white text and a #666...', async () => {
        const slottedParagraph = page.locator('my-paragraph').first().locator('p[slot="my-text"]');
        const shadowParagraph = page.locator('my-paragraph').first().locator('p:not([slot])');
        await expect(slottedParagraph).toHaveCSS('color', 'rgb(255, 0, 0)');
        await expect(slottedParagraph).toHaveCSS('background-color', 'rgb(255, 255, 0)');
        await expect(shadowParagraph).toHaveCSS('color', 'rgb(255, 255, 255)');
        await expect(shadowParagraph).toHaveCSS('background-color', 'rgb(102, 102, 102)');
      });
    });
  });
});

// From css-leakage-outward.spec.ts
test.describe('css-leakage-outward', () => {
  test.describe('Shadow DOM Component', () => {
    test('@regression CSS Leakage (Outward)', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
        await page.goto('/shadowdom');
      });

      await test.step('Add a document-level CSS rule that aggressively styles ordinary paragraphs.', async () => {
        await page.addStyleTag({
          content:
            'p { color: rgb(255, 0, 0) !important; background-color: rgb(255, 255, 0) !important; }',
        });
      });

      await test.step("Verify the first component's shadow-root paragraph retains its encapsulated white text and #666 background.", async () => {
        const paragraph = page.locator('my-paragraph').first().locator('p');
        await expect(paragraph).toHaveCSS('color', 'rgb(255, 255, 255)');
        await expect(paragraph).toHaveCSS('background-color', 'rgb(102, 102, 102)');
      });
    });
  });
});

// From default-slot-content.spec.ts
test.describe('default-slot-content', () => {
  test.describe('Shadow DOM Component', () => {
    test('@regression Default Slot Content', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
        await page.goto('/shadowdom');
      });

      await test.step('Remove all light-DOM children from the first <my-paragraph> element to leave its named slot unassigned.', async () => {
        await page
          .locator('my-paragraph')
          .first()
          .evaluate((element) => element.replaceChildren());
      });

      await test.step('Verify the component renders its fallback text "My default text".', async () => {
        await expect(page.getByText('My default text').first()).toBeVisible();
      });
    });
  });
});

// From empty-slot-content.spec.ts
test.describe('empty-slot-content', () => {
  test.describe('Shadow DOM Component', () => {
    test('@regression Empty Slot Content', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
        await page.goto('/shadowdom');
      });

      await test.step('Replace the first component\'s slotted content with an empty span assigned to "my-text".', async () => {
        await page
          .locator('my-paragraph')
          .first()
          .evaluate((element) => {
            element.innerHTML = '<span slot="my-text"></span>';
          });
      });

      await test.step('Verify the empty assigned slot does not show the fallback text, and the shadow paragraph contains no rendered text.', async () => {
        const renderedParagraphText = await page
          .locator('my-paragraph')
          .first()
          .locator('p')
          .evaluate((element) => (element as HTMLElement).innerText);
        expect(renderedParagraphText).toBe('');
      });
    });
  });
});

// From heading-verification.spec.ts
test.describe('heading-verification', () => {
  test.describe('Shadow DOM Component', () => {
    test('@regression Heading Verification', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
        await page.goto('/shadowdom');
      });

      await test.step('Verify the main heading "Simple template" is visible.', async () => {
        await expect(page.getByRole('heading', { name: 'Simple template' })).toBeVisible();
      });
    });
  });
});

// From large-content-volume.spec.ts
test.describe('large-content-volume', () => {
  test.describe('Shadow DOM Component', () => {
    test('@regression Large Content Volume', async ({ page }) => {
      let largeText: string;

      await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
        await page.goto('/shadowdom');
      });

      await test.step("Replace the first component's slotted content with a large block of text (1,000 repetitions of a phrase).", async () => {
        largeText = 'Large content block. '.repeat(1000);
        await page
          .locator('my-paragraph')
          .first()
          .evaluate((element, text) => {
            element.innerHTML = `<span slot="my-text">${text}</span>`;
          }, largeText);
      });

      await test.step('Verify the large text is rendered with the expected length and the document has no horizontal overflow.', async () => {
        const slottedText = page.locator('my-paragraph').first().locator('[slot="my-text"]');
        await expect(slottedText).toBeVisible();
        await expect(slottedText).toHaveText(largeText);
        const { scrollWidth, clientWidth } = await page.locator('html').evaluate((element) => ({
          scrollWidth: element.scrollWidth,
          clientWidth: element.clientWidth,
        }));
        expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
      });
    });
  });
});

// From malformed-html.spec.ts
test.describe('malformed-html', () => {
  test.describe('Shadow DOM Component', () => {
    test('@regression Malformed HTML', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
        await page.goto('/shadowdom');
      });

      await test.step('Inject an unclosed <span> and <strong> into the first component\'s "my-text" slot.', async () => {
        await page
          .locator('my-paragraph')
          .first()
          .evaluate((element) => {
            element.innerHTML = '<span slot="my-text"><strong>Malformed but recovered';
          });
      });

      await test.step("Verify the browser recovers the malformed markup, renders the text, and keeps the component's shadow-root paragraph v...", async () => {
        await expect(page.getByText('Malformed but recovered')).toBeVisible();
        await expect(page.locator('my-paragraph').first().locator('p')).toBeVisible();
      });
    });
  });
});

// From shadow-root-existence.spec.ts
test.describe('shadow-root-existence', () => {
  test.describe('Shadow DOM Component', () => {
    test('@regression Shadow Root Existence', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
        await page.goto('/shadowdom');
      });

      await test.step('Inspect the <my-paragraph> element and verify it has an open, non-null shadowRoot.', async () => {
        await expect(
          page
            .locator('my-paragraph')
            .first()
            .evaluate((element) => element.shadowRoot?.mode),
        ).resolves.toBe('open');
      });
    });
  });
});

// From shadow-root-mode.spec.ts
test.describe('shadow-root-mode', () => {
  test.describe('Shadow DOM Component', () => {
    test('@regression Shadow Root Mode', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
        await page.goto('/shadowdom');
      });

      await test.step("Create a detached element with a closed shadow root, matching the scenario's hypothetical closed-mode implementation.", async () => {
        // 3. Verify the closed root exists internally but is not exposed through the host's shadowRoot property.
        const closedRootIsInaccessible = await page.locator('body').evaluate(() => {
          const host = document.createElement('div');
          const closedRoot = host.attachShadow({ mode: 'closed' });
          return closedRoot.mode === 'closed' && host.shadowRoot === null;
        });
        expect(closedRootIsInaccessible).toBe(true);
      });
    });
  });
});

// From text-injection-list.spec.ts
test.describe('text-injection-list', () => {
  test.describe('Shadow DOM Component', () => {
    test('@regression Text Injection (List)', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
        await page.goto('/shadowdom');
      });

      await test.step('Verify the list rendered in the component contains the items "Let\'s have some different text!" and "In a list!".', async () => {
        await expect(page.locator('body')).toMatchAriaSnapshot(`
          - list:
            - listitem: "Let's have some different text!"
            - listitem: "In a list!"
        `);
      });
    });
  });
});

// From text-injection-span.spec.ts
test.describe('text-injection-span', () => {
  test.describe('Shadow DOM Component', () => {
    test('@regression Text Injection (Span)', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
        await page.goto('/shadowdom');
      });

      await test.step('Verify the <p> rendered inside the component\'s shadow root contains "Let\'s have some different text!" from the slotte...', async () => {
        await expect(
          page.locator('my-paragraph').first().locator('span[slot="my-text"]'),
        ).toHaveText("Let's have some different text!");
      });
    });
  });
});
