// spec: specs/canvas.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From backspace-and-ignored-keys.spec.ts
test.describe('backspace-and-ignored-keys', () => {
  test.describe('Keyboard Text Entry on the Canvas', () => {
    test('@regression Backspace edits the typed buffer and non-character keys are ignored', async ({
      page,
    }) => {
      let log: import('@playwright/test').Locator;

      await test.step("Navigate to https://the-internet.herokuapp.com/canvas, click the canvas, then press 'a', 'b', 'c', 'Backspace', 'Back...", async () => {
        await page.goto('/canvas');
        const canvas = page.locator('canvas#canvas');
        log = page.locator('#canvas-log');
        await canvas.click();

        await page.keyboard.press('a');
        await page.keyboard.press('b');
        await page.keyboard.press('c');
        await page.keyboard.press('Backspace');
        await page.keyboard.press('Backspace');
        await page.keyboard.press('Enter');

        // expect: #canvas-log text becomes 'Submitted: a' (c and b were removed, a remained).
        await expect(log).toHaveText('Submitted: a');
      });

      await test.step("Press 'Backspace' once (buffer already empty) and then 'Enter'.", async () => {
        await page.keyboard.press('Backspace');
        await page.keyboard.press('Enter');

        // expect: #canvas-log trimmed text is 'Submitted:' with nothing after the colon (backspace on an empty buffer does nothing).
        const emptyBufferText = await log.evaluate((el) => el.textContent?.trim());
        expect(emptyBufferText).toBe('Submitted:');
      });

      await test.step("Press '5', '!', 'Space', 'Shift', 'ArrowLeft', then 'Enter'.", async () => {
        await page.keyboard.press('5');
        await page.keyboard.press('!');
        await page.keyboard.press('Space');
        await page.keyboard.press('Shift');
        await page.keyboard.press('ArrowLeft');
        await page.keyboard.press('Enter');

        // expect: #canvas-log textContent is 'Submitted: 5! ' (digits, punctuation, and space are appended; Shift and ArrowLeft are ignored).
        await expect(log).toHaveText('Submitted: 5! ');

        // expect: The page did not scroll or perform any default action for the handled keys.
        const scrollY = await page.evaluate(() => window.scrollY);
        expect(scrollY).toBe(0);
      });
    });
  });
});

// From canvas-dimensions-and-cursor.spec.ts
test.describe('canvas-dimensions-and-cursor', () => {
  test.describe('Initial State and Keyboard Focus', () => {
    test('@regression Canvas dimensions, attributes, and initial drawing', async ({ page }) => {
      let canvas: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/canvas and inspect canvas#canvas.', async () => {
        await page.goto('/canvas');
        canvas = page.locator('canvas#canvas');
        await expect(canvas).toBeVisible();

        // expect: The canvas has width attribute 500 and height attribute 300.
        await expect(canvas).toHaveAttribute('width', '500');
        await expect(canvas).toHaveAttribute('height', '300');

        // expect: The canvas has tabindex '0' and computed cursor 'crosshair' with a 1px solid border.
        await expect(canvas).toHaveAttribute('tabindex', '0');
        const styles = await canvas.evaluate((el) => {
          const computed = getComputedStyle(el);
          return {
            cursor: computed.cursor,
            borderTopWidth: computed.borderTopWidth,
            borderTopStyle: computed.borderTopStyle,
          };
        });
        expect(styles.cursor).toBe('crosshair');
        expect(styles.borderTopWidth).toBe('1px');
        expect(styles.borderTopStyle).toBe('solid');

        // expect: The canvas bounding box is 502 wide and 302 high (1px border adds to the 500x300 surface).
        const box = await canvas.boundingBox();
        expect(box).not.toBeNull();
        expect(Math.round(box!.width)).toBe(502);
        expect(Math.round(box!.height)).toBe(302);

        // expect: canvas.getContext('2d') returns a non-null 2d context.
        const hasContext = await canvas.evaluate(
          (el) => (el as HTMLCanvasElement).getContext('2d') !== null,
        );
        expect(hasContext).toBe(true);
      });

      await test.step('Read canvas pixels immediately after load.', async () => {
        // expect: The pixel at (250, 150) is fully transparent ([0, 0, 0, 0]), so no dot has been drawn.
        const centerPixel = await canvas.evaluate((el) => {
          const ctx = (el as HTMLCanvasElement).getContext('2d')!;
          return Array.from(ctx.getImageData(250, 150, 1, 1).data);
        });
        expect(centerPixel).toEqual([0, 0, 0, 0]);

        // expect: Opaque black pixels exist in the cursor area near x=10..14, y=268..288, showing the initial '|' cursor was painted.
        const hasCursorPixels = await canvas.evaluate((el) => {
          const ctx = (el as HTMLCanvasElement).getContext('2d')!;
          const data = ctx.getImageData(8, 260, 12, 35).data;
          for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] === 255 && data[i] === 0 && data[i + 1] === 0 && data[i + 2] === 0) {
              return true;
            }
          }
          return false;
        });
        expect(hasCursorPixels).toBe(true);
      });
    });
  });
});

// From click-coordinate-offset.spec.ts
test.describe('click-coordinate-offset', () => {
  test.describe('Click Drawing Behavior', () => {
    test('@regression Clicked coordinates include the 1px border offset at the padding-box corners', async ({
      page,
    }) => {
      let canvas: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/canvas and click canvas#canvas with Playwright position { x: 0, y: 0 }.', async () => {
        await page.goto('/canvas');
        canvas = page.locator('canvas#canvas');

        await canvas.click({ position: { x: 0, y: 0 } });

        // expect: #canvas-log text becomes 'Clicked at 1, 1', because click coordinates are measured from the outer border-box in the page script and the 1px border shifts a padding-box click by 1.
        await expect(page.locator('#canvas-log')).toHaveText('Clicked at 1, 1');

        // expect: The pixel at (1, 1) is red ([226, 35, 26, 255]).
        const topLeftPixel = await canvas.evaluate((el) => {
          const ctx = (el as HTMLCanvasElement).getContext('2d')!;
          return Array.from(ctx.getImageData(1, 1, 1, 1).data);
        });
        expect(topLeftPixel).toEqual([226, 35, 26, 255]);
      });

      await test.step('Click canvas#canvas with position { x: 499, y: 299 } (bottom-right of the 500x300 padding box).', async () => {
        await canvas.click({ position: { x: 499, y: 299 } });

        // expect: #canvas-log text becomes 'Clicked at 500, 300'.
        await expect(page.locator('#canvas-log')).toHaveText('Clicked at 500, 300');

        // expect: The pixel at (499, 299) is red ([226, 35, 26, 255]).
        const bottomRightPixel = await canvas.evaluate((el) => {
          const ctx = (el as HTMLCanvasElement).getContext('2d')!;
          return Array.from(ctx.getImageData(499, 299, 1, 1).data);
        });
        expect(bottomRightPixel).toEqual([226, 35, 26, 255]);
      });
    });
  });
});

// From click-draws-dot.spec.ts
test.describe('click-draws-dot', () => {
  test.describe('Click Drawing Behavior', () => {
    test('@regression Clicking inside the canvas draws a red dot and logs coordinates', async ({
      page,
    }) => {
      let canvas: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/canvas, record canvas.toDataURL(), and click canvas#canvas at its cent...', async () => {
        await page.goto('/canvas');
        canvas = page.locator('canvas#canvas');
        const initialDataUrl = await canvas.evaluate((el) => (el as HTMLCanvasElement).toDataURL());

        await canvas.click();

        // expect: #canvas-log text becomes 'Clicked at 251, 151' (the center of the 502x302 border box including the 1px border).
        await expect(page.locator('#canvas-log')).toHaveText('Clicked at 251, 151');

        // expect: The canvas data URL changed from its initial value.
        const dataUrlAfterClick = await canvas.evaluate((el) =>
          (el as HTMLCanvasElement).toDataURL(),
        );
        expect(dataUrlAfterClick).not.toBe(initialDataUrl);

        // expect: The pixel at surface coordinate (251, 151) is red: RGBA [226, 35, 26, 255].
        const centerPixel = await canvas.evaluate((el) => {
          const ctx = (el as HTMLCanvasElement).getContext('2d')!;
          return Array.from(ctx.getImageData(251, 151, 1, 1).data);
        });
        expect(centerPixel).toEqual([226, 35, 26, 255]);
      });

      await test.step('Read pixels outside the dot area and check focus.', async () => {
        // expect: The pixel at surface coordinate (100, 100) is still transparent ([0, 0, 0, 0]).
        const awayPixel = await canvas.evaluate((el) => {
          const ctx = (el as HTMLCanvasElement).getContext('2d')!;
          return Array.from(ctx.getImageData(100, 100, 1, 1).data);
        });
        expect(awayPixel).toEqual([0, 0, 0, 0]);

        // expect: document.activeElement is the canvas (id 'canvas').
        const activeId = await page.evaluate(() => document.activeElement?.id);
        expect(activeId).toBe('canvas');
      });
    });
  });
});

// From enter-submits-text.spec.ts
test.describe('enter-submits-text', () => {
  test.describe('Keyboard Text Entry on the Canvas', () => {
    test('@regression Enter submits typed text and resets the buffer for the next entry', async ({
      page,
    }) => {
      let log: import('@playwright/test').Locator;

      await test.step("Navigate to https://the-internet.herokuapp.com/canvas, click the canvas, record canvas.toDataURL(), press 'H', 'i', t...", async () => {
        await page.goto('/canvas');
        const canvas = page.locator('canvas#canvas');
        log = page.locator('#canvas-log');
        await canvas.click();
        const dataUrlAfterClick = await canvas.evaluate((el) =>
          (el as HTMLCanvasElement).toDataURL(),
        );

        await page.keyboard.press('H');
        await page.keyboard.press('i');
        await page.keyboard.press('Enter');

        // expect: #canvas-log text becomes 'Submitted: Hi'.
        await expect(log).toHaveText('Submitted: Hi');

        // expect: After Enter the canvas data URL equals the data URL recorded right after the click, showing the typed text row was replaced by the cursor only.
        const dataUrlAfterEnter = await canvas.evaluate((el) =>
          (el as HTMLCanvasElement).toDataURL(),
        );
        expect(dataUrlAfterEnter).toBe(dataUrlAfterClick);
      });

      await test.step("Press 'B' and 'Enter', then press 'Enter' again with no typing.", async () => {
        await page.keyboard.press('B');
        await page.keyboard.press('Enter');

        // expect: After 'B' + Enter, #canvas-log reads 'Submitted: B' (previous text did not carry over).
        await expect(log).toHaveText('Submitted: B');

        await page.keyboard.press('Enter');

        // expect: After the final bare Enter, #canvas-log textContent (trimmed) is 'Submitted:' with no character after the colon (the buffer was reset to empty).
        const finalText = await log.evaluate((el) => el.textContent?.trim());
        expect(finalText).toBe('Submitted:');
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  const INSTRUCTIONS =
    'Click inside the canvas to draw a dot. Click it, then type to write text; press Enter to submit it. Everything is drawn on the canvas, so it is not in the DOM.';

  test.describe('Initial State and Keyboard Focus', () => {
    test('@regression Initial page state and instruction text', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/canvas.', async () => {
        await page.goto('/canvas');

        // expect: The page URL is https://the-internet.herokuapp.com/canvas and the page title is 'The Internet'.
        await expect(page).toHaveURL('/canvas');
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 'Canvas' is visible.
        await expect(page.getByRole('heading', { level: 3, name: 'Canvas' })).toBeVisible();

        // expect: The instruction paragraph reads exactly '...'.
        await expect(page.locator('.example > p').first()).toHaveText(INSTRUCTIONS);

        // expect: The status paragraph #canvas-log has the exact text 'Nothing yet'.
        await expect(page.locator('#canvas-log')).toHaveText('Nothing yet');

        // expect: The footer text 'Powered by Elemental Selenium and Sauce Labs' is visible.
        await expect(page.locator('#page-footer')).toContainText(
          'Powered by Elemental Selenium and Sauce Labs',
        );
      });

      await test.step('Verify that the page contains no form controls for text entry.', async () => {
        // expect: There are no input, textarea, select, or contenteditable elements on the page.
        await expect(page.locator('input, textarea, select')).toHaveCount(0);
        await expect(page.locator('[contenteditable]')).toHaveCount(0);

        // expect: The only interactive drawing surface is canvas#canvas with tabindex='0'.
        await expect(page.locator('canvas')).toHaveCount(1);
        const canvas = page.locator('canvas#canvas');
        await expect(canvas).toHaveCount(1);
        await expect(canvas).toHaveAttribute('tabindex', '0');
      });
    });
  });
});

// From keyboard-focus.spec.ts
test.describe('keyboard-focus', () => {
  test.describe('Initial State and Keyboard Focus', () => {
    test('@regression Keyboard input is ignored until the canvas is focused by a click', async ({
      page,
    }) => {
      let canvas: import('@playwright/test').Locator;
      let initialDataUrl: string;

      await test.step('Navigate to https://the-internet.herokuapp.com/canvas and record the initial canvas.toDataURL() and document.activeEl...', async () => {
        await page.goto('/canvas');
        canvas = page.locator('canvas#canvas');
        initialDataUrl = await canvas.evaluate((el) => (el as HTMLCanvasElement).toDataURL());

        // expect: document.activeElement is BODY, not the canvas.
        const initialActive = await page.evaluate(() => document.activeElement?.tagName);
        expect(initialActive).toBe('BODY');

        // expect: The status paragraph #canvas-log reads 'Nothing yet'.
        await expect(page.locator('#canvas-log')).toHaveText('Nothing yet');
      });

      await test.step("Press 'X' and then 'Enter' on the keyboard without clicking the canvas.", async () => {
        await page.keyboard.press('X');
        await page.keyboard.press('Enter');

        // expect: #canvas-log still reads 'Nothing yet' (no 'Submitted:' message).
        await expect(page.locator('#canvas-log')).toHaveText('Nothing yet');

        // expect: The canvas data URL is unchanged from the initial value.
        const dataUrlAfterTyping = await canvas.evaluate((el) =>
          (el as HTMLCanvasElement).toDataURL(),
        );
        expect(dataUrlAfterTyping).toBe(initialDataUrl);
      });

      await test.step("Click the canvas, check document.activeElement, then press 'A' and 'Enter'.", async () => {
        await canvas.click();

        // expect: After the click, document.activeElement is canvas#canvas (id 'canvas').
        const activeId = await page.evaluate(() => document.activeElement?.id);
        expect(activeId).toBe('canvas');

        await page.keyboard.press('A');
        await page.keyboard.press('Enter');

        // expect: After pressing 'A' and 'Enter', #canvas-log reads 'Submitted: A'.
        await expect(page.locator('#canvas-log')).toHaveText('Submitted: A');
      });
    });
  });
});

// From multiple-clicks.spec.ts
test.describe('multiple-clicks', () => {
  test.describe('Click Drawing Behavior', () => {
    test('@regression Multiple clicks draw multiple dots and update the log each time', async ({
      page,
    }) => {
      let canvas: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/canvas and click the canvas at three different positions: default cent...', async () => {
        await page.goto('/canvas');
        canvas = page.locator('canvas#canvas');
        const log = page.locator('#canvas-log');

        await canvas.click();

        // expect: After the first click, #canvas-log reads 'Clicked at 251, 151'.
        await expect(log).toHaveText('Clicked at 251, 151');

        await canvas.click({ position: { x: 50, y: 50 } });

        // expect: After the second click, #canvas-log reads 'Clicked at 51, 51'.
        await expect(log).toHaveText('Clicked at 51, 51');

        await canvas.click({ position: { x: 400, y: 200 } });

        // expect: After the final click, #canvas-log reads 'Clicked at 401, 201'.
        await expect(log).toHaveText('Clicked at 401, 201');
      });

      await test.step('Read pixels at the three clicked surface positions.', async () => {
        // expect: Pixels at (251, 151), (51, 51), and (401, 201) are all red ([226, 35, 26, 255]), showing earlier dots are not erased by later clicks.
        const pixels = await canvas.evaluate((el) => {
          const ctx = (el as HTMLCanvasElement).getContext('2d')!;
          const points: Array<[number, number]> = [
            [251, 151],
            [51, 51],
            [401, 201],
          ];
          return points.map(([x, y]) => Array.from(ctx.getImageData(x, y, 1, 1).data));
        });
        expect(pixels[0]).toEqual([226, 35, 26, 255]);
        expect(pixels[1]).toEqual([226, 35, 26, 255]);
        expect(pixels[2]).toEqual([226, 35, 26, 255]);

        // expect: A pixel far from all three dots, such as (10, 50), remains transparent.
        const emptyPixel = await canvas.evaluate((el) => {
          const ctx = (el as HTMLCanvasElement).getContext('2d')!;
          return Array.from(ctx.getImageData(10, 50, 1, 1).data);
        });
        expect(emptyPixel).toEqual([0, 0, 0, 0]);
      });
    });
  });
});

// From reload-reset.spec.ts
test.describe('reload-reset', () => {
  test.describe('Persistence and Reset', () => {
    test('@regression Reload clears canvas pixels and resets the log to its initial state', async ({
      page,
    }) => {
      let canvas: import('@playwright/test').Locator;
      let log: import('@playwright/test').Locator;
      let initialDataUrl: string;

      await test.step('Navigate to https://the-internet.herokuapp.com/canvas and record the initial canvas.toDataURL(). Then click the canva...', async () => {
        await page.goto('/canvas');
        canvas = page.locator('canvas#canvas');
        log = page.locator('#canvas-log');
        initialDataUrl = await canvas.evaluate((el) => (el as HTMLCanvasElement).toDataURL());

        await canvas.click();
        await page.keyboard.press('H');
        await page.keyboard.press('i');
        await page.keyboard.press('Enter');

        // expect: #canvas-log reads 'Submitted: Hi' and the canvas differs from its initial data URL.
        await expect(log).toHaveText('Submitted: Hi');
        const dataUrlAfterSubmit = await canvas.evaluate((el) =>
          (el as HTMLCanvasElement).toDataURL(),
        );
        expect(dataUrlAfterSubmit).not.toBe(initialDataUrl);
      });

      await test.step('Reload the page (page.reload()) and wait for load.', async () => {
        await page.reload();

        // expect: The page URL remains https://the-internet.herokuapp.com/canvas and heading 'Canvas' is visible.
        await expect(page).toHaveURL('/canvas');
        await expect(page.getByRole('heading', { level: 3, name: 'Canvas' })).toBeVisible();

        // expect: #canvas-log reads 'Nothing yet' again.
        await expect(log).toHaveText('Nothing yet');

        // expect: The canvas toDataURL() equals the data URL recorded on the fresh first load (only the initial cursor is painted).
        const dataUrlAfterReload = await canvas.evaluate((el) =>
          (el as HTMLCanvasElement).toDataURL(),
        );
        expect(dataUrlAfterReload).toBe(initialDataUrl);

        // expect: The pixel at (251, 151) is transparent again ([0, 0, 0, 0]).
        const centerPixel = await canvas.evaluate((el) => {
          const ctx = (el as HTMLCanvasElement).getContext('2d')!;
          return Array.from(ctx.getImageData(251, 151, 1, 1).data);
        });
        expect(centerPixel).toEqual([0, 0, 0, 0]);

        // expect: document.activeElement is BODY, so keyboard input is ignored until the canvas is clicked again.
        const activeTag = await page.evaluate(() => document.activeElement?.tagName);
        expect(activeTag).toBe('BODY');
      });
    });
  });
});

// From typing-draws-text.spec.ts
test.describe('typing-draws-text', () => {
  test.describe('Keyboard Text Entry on the Canvas', () => {
    test('@regression Typing after a click draws text on the canvas without changing the log', async ({
      page,
    }) => {
      let canvas: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/canvas, click the canvas at its center, record canvas.toDataURL(), the...', async () => {
        await page.goto('/canvas');
        canvas = page.locator('canvas#canvas');
        await canvas.click();
        const dataUrlAfterClick = await canvas.evaluate((el) =>
          (el as HTMLCanvasElement).toDataURL(),
        );

        await page.keyboard.press('H');
        await page.keyboard.press('i');

        // expect: #canvas-log still reads 'Clicked at 251, 151' (typing alone does not update the status text).
        await expect(page.locator('#canvas-log')).toHaveText('Clicked at 251, 151');

        // expect: The canvas data URL changed after typing, showing pixels were painted in the text row.
        const dataUrlAfterTyping = await canvas.evaluate((el) =>
          (el as HTMLCanvasElement).toDataURL(),
        );
        expect(dataUrlAfterTyping).not.toBe(dataUrlAfterClick);

        // expect: The typed text 'Hi' does not appear anywhere in the page DOM text (page body text does not contain 'Hi' and no input/textarea holds it).
        const bodyText = await page.locator('body').innerText();
        expect(bodyText).not.toContain('Hi');
        await expect(page.locator('input, textarea')).toHaveCount(0);
      });

      await test.step('Click the canvas at position { x: 50, y: 50 } after typing.', async () => {
        await canvas.click({ position: { x: 50, y: 50 } });

        // expect: #canvas-log updates to 'Clicked at 51, 51'.
        await expect(page.locator('#canvas-log')).toHaveText('Clicked at 51, 51');

        // expect: A red dot is drawn at (51, 51) while the previously typed text row remains on the canvas (no Enter was pressed).
        const state = await canvas.evaluate((el) => {
          const ctx = (el as HTMLCanvasElement).getContext('2d')!;
          const dot = Array.from(ctx.getImageData(51, 51, 1, 1).data);
          const textRow = ctx.getImageData(8, 260, 60, 35).data;
          let blackPixels = 0;
          for (let i = 0; i < textRow.length; i += 4) {
            if (
              textRow[i + 3] === 255 &&
              textRow[i] === 0 &&
              textRow[i + 1] === 0 &&
              textRow[i + 2] === 0
            ) {
              blackPixels += 1;
            }
          }
          return { dot, blackPixels };
        });
        expect(state.dot).toEqual([226, 35, 26, 255]);
        expect(state.blackPixels).toBeGreaterThan(0);
      });
    });
  });
});
