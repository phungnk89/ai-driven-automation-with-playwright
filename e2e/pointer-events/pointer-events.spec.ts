// spec: specs/pointer-events.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From click-without-moving.spec.ts
test.describe('click-without-moving', () => {
  test.describe('Sortable list', () => {
    test('@regression Clicking an item without moving leaves the order unchanged', async ({
      page,
    }) => {
      await test.step('Navigate to /pointer_events and scroll #sortable into view.', async () => {
        await page.goto('/pointer_events');
        await page.locator('#sortable').scrollIntoViewIfNeeded();

        // expect: #order is Order: First, Second, Third, Fourth.
        await expect(page.locator('#order')).toHaveText('Order: First, Second, Third, Fourth');
      });

      await test.step('Click the Second item (#sortable li[data-id="2"]) with a normal click (press and release at the same point, no move b...', async () => {
        await page.locator('#sortable li[data-id="2"]').click();

        // expect: #order remains Order: First, Second, Third, Fourth.
        await expect(page.locator('#order')).toHaveText('Order: First, Second, Third, Fourth');

        // expect: List item texts remain First, Second, Third, Fourth.
        await expect(page.locator('#sortable > li')).toHaveText([
          'First',
          'Second',
          'Third',
          'Fourth',
        ]);

        // expect: No list item retains the dragging class.
        expect(
          await page
            .locator('#sortable > li')
            .evaluateAll((els) => els.some((el) => el.classList.contains('dragging'))),
        ).toBe(false);
      });
    });
  });
});

// From drag-first-to-bottom.spec.ts
test.describe('drag-first-to-bottom', () => {
  test.describe('Sortable list', () => {
    test('@regression Dragging First below the list moves it to the end and reports only on drop', async ({
      page,
    }) => {
      let first: import('@playwright/test').Locator;
      let firstBox: { x: number; y: number; width: number; height: number };
      let fourthBox: { x: number; y: number; width: number; height: number };
      let listBox: { x: number; y: number; width: number; height: number };

      await test.step('Navigate to /pointer_events, scroll #sortable into view, and read the bounding boxes of the First and Fourth items.', async () => {
        await page.goto('/pointer_events');
        const sortable = page.locator('#sortable');
        await sortable.scrollIntoViewIfNeeded();
        first = page.locator('#sortable li[data-id="1"]');
        const fourth = page.locator('#sortable li[data-id="4"]');
        firstBox = (await first.boundingBox()!)!;
        fourthBox = (await fourth.boundingBox()!)!;
        listBox = (await sortable.boundingBox()!)!;
        if (!firstBox || !fourthBox || !listBox) throw new Error('Sortable list is not visible');

        // expect: #order is Order: First, Second, Third, Fourth.
        await expect(page.locator('#order')).toHaveText('Order: First, Second, Third, Fourth');
      });

      await test.step('Move the mouse to the center of First, press and hold, and move down 8px.', async () => {
        const startX = firstBox.x + firstBox.width / 2;
        const startY = firstBox.y + firstBox.height / 2;
        await page.mouse.move(startX, startY);
        await page.mouse.down();
        await page.mouse.move(startX, startY + 8, { steps: 2 });

        // expect: The First list item has class dragging.
        await expect(first).toHaveClass(/\bdragging\b/);
      });

      await test.step('Move the mouse in steps to the horizontal center of the list at y = fourthBox.y + fourthBox.height + 40 (below the la...', async () => {
        const targetX = listBox.x + listBox.width / 2;
        const targetY = fourthBox.y + fourthBox.height + 40;
        await page.mouse.move(targetX, targetY, { steps: 10 });

        // expect: While the pointer is still down, #order still shows Order: First, Second, Third, Fourth (not updated during the drag).
        await expect(page.locator('#order')).toHaveText('Order: First, Second, Third, Fourth');

        // expect: The First item still has class dragging.
        await expect(first).toHaveClass(/\bdragging\b/);
      });

      await test.step('Release the mouse button.', async () => {
        await page.mouse.up();

        // expect: #order becomes Order: Second, Third, Fourth, First.
        await expect(page.locator('#order')).toHaveText('Order: Second, Third, Fourth, First');

        // expect: The list item texts are Second, Third, Fourth, First in DOM order.
        await expect(page.locator('#sortable > li')).toHaveText([
          'Second',
          'Third',
          'Fourth',
          'First',
        ]);

        // expect: The First item no longer has the dragging class.
        await expect(first).not.toHaveClass(/\bdragging\b/);
      });

      await test.step('Reload the page.', async () => {
        await page.reload();

        // expect: #order resets to Order: First, Second, Third, Fourth with items First, Second, Third, Fourth.
        await expect(page.locator('#order')).toHaveText('Order: First, Second, Third, Fourth');
        await expect(page.locator('#sortable > li')).toHaveText([
          'First',
          'Second',
          'Third',
          'Fourth',
        ]);

        // expect: #swipe-result resets to No swipe yet and #press-result resets to Not pressed yet.
        await expect(page.locator('#swipe-result')).toHaveText('No swipe yet');
        await expect(page.locator('#press-result')).toHaveText('Not pressed yet');
      });
    });
  });
});

// From drag-fourth-to-top.spec.ts
test.describe('drag-fourth-to-top', () => {
  test.describe('Sortable list', () => {
    test('@regression Dragging Fourth to the top places it before First', async ({ page }) => {
      let fourth: import('@playwright/test').Locator;
      let fourthBox: { x: number; y: number; width: number; height: number };
      let firstBox: { x: number; y: number; width: number; height: number };
      let listBox: { x: number; y: number; width: number; height: number };

      await test.step('Navigate to /pointer_events, scroll #sortable into view, and read the boxes of Fourth and First.', async () => {
        await page.goto('/pointer_events');
        const sortable = page.locator('#sortable');
        await sortable.scrollIntoViewIfNeeded();
        fourth = page.locator('#sortable li[data-id="4"]');
        const first = page.locator('#sortable li[data-id="1"]');
        fourthBox = (await fourth.boundingBox()!)!;
        firstBox = (await first.boundingBox()!)!;
        listBox = (await sortable.boundingBox()!)!;
        if (!fourthBox || !firstBox || !listBox) throw new Error('Sortable list is not visible');

        // expect: #order is Order: First, Second, Third, Fourth.
        await expect(page.locator('#order')).toHaveText('Order: First, Second, Third, Fourth');
      });

      await test.step('Press on the center of Fourth, move in steps up to the horizontal center of the list at y = firstBox.y + 2, and release.', async () => {
        await page.mouse.move(
          fourthBox.x + fourthBox.width / 2,
          fourthBox.y + fourthBox.height / 2,
        );
        await page.mouse.down();
        await page.mouse.move(listBox.x + listBox.width / 2, firstBox.y + 2, { steps: 10 });

        // expect: During the drag Fourth has class dragging.
        await expect(fourth).toHaveClass(/\bdragging\b/);

        await page.mouse.up();

        // expect: After release #order is Order: Fourth, First, Second, Third.
        await expect(page.locator('#order')).toHaveText('Order: Fourth, First, Second, Third');

        // expect: The list item texts are Fourth, First, Second, Third.
        await expect(page.locator('#sortable > li')).toHaveText([
          'Fourth',
          'First',
          'Second',
          'Third',
        ]);

        // expect: Fourth no longer has the dragging class.
        await expect(fourth).not.toHaveClass(/\bdragging\b/);
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Sortable list', () => {
    test('@regression Initial state of all pointer widgets', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/pointer_events.', async () => {
        const response = await page.goto('/pointer_events');

        // expect: The response status is 200 and the document title is "The Internet".
        expect(response?.status()).toBe(200);
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 "Pointer Events" is visible.
        await expect(page.getByRole('heading', { name: 'Pointer Events', level: 3 })).toBeVisible();

        // expect: Level-4 headings are "Sortable list", "Swipe", and "Long press".
        await expect(page.locator('h4')).toHaveText(['Sortable list', 'Swipe', 'Long press']);
      });

      await test.step('Inspect the sortable list.', async () => {
        const items = page.locator('#sortable > li');

        // expect: #sortable has exactly four <li> children with texts First, Second, Third, Fourth and data-id values 1, 2, 3, 4 in that order.
        await expect(items).toHaveCount(4);
        expect(
          await items.evaluateAll((els) =>
            els.map((el) => ({
              text: el.textContent?.trim(),
              dataId: el.getAttribute('data-id'),
            })),
          ),
        ).toEqual([
          { text: 'First', dataId: '1' },
          { text: 'Second', dataId: '2' },
          { text: 'Third', dataId: '3' },
          { text: 'Fourth', dataId: '4' },
        ]);

        // expect: None of the list items has a draggable attribute.
        expect(
          await items.evaluateAll((els) => els.some((el) => el.hasAttribute('draggable'))),
        ).toBe(false);

        // expect: No list item has the dragging class.
        expect(
          await items.evaluateAll((els) => els.some((el) => el.classList.contains('dragging'))),
        ).toBe(false);

        // expect: #order text is Order: First, Second, Third, Fourth.
        await expect(page.locator('#order')).toHaveText('Order: First, Second, Third, Fourth');

        // expect: The computed touch-action of #sortable is none.
        expect(
          await page.locator('#sortable').evaluate((el) => getComputedStyle(el).touchAction),
        ).toBe('none');
      });

      await test.step('Inspect the swipe area.', async () => {
        const swipeArea = page.locator('#swipe-area');

        // expect: #swipe-area is visible with text "Swipe left or right here" and computed touch-action: none.
        await expect(swipeArea).toBeVisible();
        await expect(swipeArea).toHaveText('Swipe left or right here');
        expect(await swipeArea.evaluate((el) => getComputedStyle(el).touchAction)).toBe('none');

        // expect: #swipe-result text is No swipe yet.
        await expect(page.locator('#swipe-result')).toHaveText('No swipe yet');
      });

      await test.step('Inspect the long-press control.', async () => {
        const longPress = page.locator('#long-press');

        // expect: #long-press is a <button> with type="button", text "Press and hold", and computed touch-action: none.
        expect(await longPress.evaluate((el) => el.tagName)).toBe('BUTTON');
        await expect(longPress).toHaveAttribute('type', 'button');
        await expect(longPress).toHaveText('Press and hold');
        expect(await longPress.evaluate((el) => getComputedStyle(el).touchAction)).toBe('none');

        // expect: #press-result text is Not pressed yet.
        await expect(page.locator('#press-result')).toHaveText('Not pressed yet');
      });
    });
  });
});

// From long-press-cancel-and-keyboard.spec.ts
test.describe('long-press-cancel-and-keyboard', () => {
  test.describe('Long press', () => {
    test('@regression Leaving the button early cancels long press; keyboard does not trigger it', async ({
      page,
    }) => {
      let button: import('@playwright/test').Locator;
      let cx: number;
      let cy: number;
      let result: import('@playwright/test').Locator;

      await test.step('Navigate to /pointer_events, scroll #long-press into view, and read its box.', async () => {
        await page.goto('/pointer_events');
        button = page.locator('#long-press');
        await button.scrollIntoViewIfNeeded();
        const box = await button.boundingBox();
        if (!box) throw new Error('Long press button has no bounding box');
        cx = box.x + box.width / 2;
        cy = box.y + box.height / 2;

        // expect: #press-result is Not pressed yet.
        result = page.locator('#press-result');
        await expect(result).toHaveText('Not pressed yet');
      });

      await test.step('Press at the button center, wait ~250 ms, then move the mouse ~120px below the button (leaving it) and wait ~900 ms.', async () => {
        await page.mouse.move(cx, cy);
        await page.mouse.down();
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing contract: long-press threshold test
        await page.waitForTimeout(250);
        await page.mouse.move(cx, cy + 120, { steps: 5 });
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing contract: long-press threshold test
        await page.waitForTimeout(900);

        // expect: #press-result remains Not pressed yet (timer cancelled by pointerleave).
        await expect(result).toHaveText('Not pressed yet');

        await page.mouse.up();

        // expect: Release the mouse; #press-result is still Not pressed yet.
        await expect(result).toHaveText('Not pressed yet');
      });

      await test.step('Press and release the button with a short ~100 ms click.', async () => {
        await page.mouse.move(cx, cy);
        await page.mouse.down();
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing contract: long-press threshold test
        await page.waitForTimeout(100);
        await page.mouse.up();

        // expect: #press-result is Short press (hold for 800 ms).
        await expect(result).toHaveText('Short press (hold for 800 ms)');
      });

      await test.step('Reload the page to get a fresh state, focus #long-press, and press Space; then hold Space for ~1000 ms and release.', async () => {
        await page.reload();
        await expect(result).toHaveText('Not pressed yet');
        await button.focus();
        await page.keyboard.press('Space');

        // expect: #press-result remains Not pressed yet after the short Space press.
        await expect(result).toHaveText('Not pressed yet');

        await page.keyboard.down('Space');
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing contract: long-press threshold test
        await page.waitForTimeout(1000);

        // expect: #press-result remains Not pressed yet while Space is held and after release (keyboard activation is not wired to the pointer handlers).
        await expect(result).toHaveText('Not pressed yet');
        await page.keyboard.up('Space');
        await expect(result).toHaveText('Not pressed yet');
      });
    });
  });
});

// From long-press-timing.spec.ts
test.describe('long-press-timing', () => {
  test.describe('Long press', () => {
    test('@regression Short press and long hold produce distinct results', async ({ page }) => {
      let cx: number;
      let cy: number;
      let result: import('@playwright/test').Locator;

      await test.step('Navigate to /pointer_events, scroll #long-press into view, and re-read its bounding box.', async () => {
        await page.goto('/pointer_events');
        const button = page.locator('#long-press');
        await button.scrollIntoViewIfNeeded();
        const box = await button.boundingBox();
        if (!box) throw new Error('Long press button has no bounding box');
        cx = box.x + box.width / 2;
        cy = box.y + box.height / 2;

        // expect: #press-result is Not pressed yet.
        result = page.locator('#press-result');
        await expect(result).toHaveText('Not pressed yet');
      });

      await test.step('Press at the button center, wait ~200 ms while still held, then release.', async () => {
        await page.mouse.move(cx, cy);
        await page.mouse.down();
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing contract: long-press threshold test
        await page.waitForTimeout(200);

        // expect: While held at ~200 ms, #press-result is still Not pressed yet.
        await expect(result).toHaveText('Not pressed yet');

        await page.mouse.up();

        // expect: After release, #press-result is Short press (hold for 800 ms).
        await expect(result).toHaveText('Short press (hold for 800 ms)');
      });

      await test.step('Press and hold again; wait ~900 ms while still held.', async () => {
        await page.mouse.move(cx, cy);
        await page.mouse.down();
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing contract: long-press threshold test
        await page.waitForTimeout(900);

        // expect: While still held, #press-result becomes Long press.
        await expect(result).toHaveText('Long press');

        await page.mouse.up();

        // expect: Release the mouse; #press-result remains Long press.
        await expect(result).toHaveText('Long press');
      });

      await test.step('Press again, wait ~100 ms, and release.', async () => {
        await page.mouse.move(cx, cy);
        await page.mouse.down();
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing contract: long-press threshold test
        await page.waitForTimeout(100);
        await page.mouse.up();

        // expect: #press-result becomes Short press (hold for 800 ms) again.
        await expect(result).toHaveText('Short press (hold for 800 ms)');
      });
    });
  });
});

// From swipe-edge-cases.spec.ts
test.describe('swipe-edge-cases', () => {
  test.describe('Swipe', () => {
    test('@regression Swipe edge cases: start location, vertical movement and release outside', async ({
      page,
    }) => {
      let box: { x: number; y: number; width: number; height: number };
      let result: import('@playwright/test').Locator;
      let centerX: number;
      let centerY: number;

      await test.step('Navigate to /pointer_events and scroll #swipe-area into view; read its box.', async () => {
        await page.goto('/pointer_events');
        const area = page.locator('#swipe-area');
        await area.scrollIntoViewIfNeeded();
        box = (await area.boundingBox())!;
        if (!box) throw new Error('Swipe area has no bounding box');

        // expect: #swipe-result is No swipe yet.
        result = page.locator('#swipe-result');
        await expect(result).toHaveText('No swipe yet');

        centerX = Math.round(box.x + box.width / 2);
        centerY = Math.round(box.y + box.height / 2);
      });

      await test.step('Press the mouse at (swipeBox.x - 30, centerY) (outside the area), drag into the area by moving 100px right, and release.', async () => {
        const outsideStartX = Math.round(box.x - 30);
        await page.mouse.move(outsideStartX, centerY);
        await page.mouse.down();
        await page.mouse.move(outsideStartX + 100, centerY, { steps: 10 });
        await page.mouse.up();

        // expect: #swipe-result remains No swipe yet because the pointerdown did not occur on the swipe area.
        await expect(result).toHaveText('No swipe yet');
      });

      await test.step('Press inside the area at (centerX, centerY), move straight down 40px at the same x, and release.', async () => {
        await page.mouse.move(centerX, centerY);
        await page.mouse.down();
        await page.mouse.move(centerX, centerY + 40, { steps: 10 });
        await page.mouse.up();

        // expect: #swipe-result is Too short to be a swipe (zero horizontal distance).
        await expect(result).toHaveText('Too short to be a swipe');
      });

      await test.step('Press inside near the left edge at (swipeBox.x + 80, centerY), move 120px left to outside the area, and release.', async () => {
        const nearLeftX = Math.round(box.x + 80);
        await page.mouse.move(nearLeftX, centerY);
        await page.mouse.down();
        await page.mouse.move(nearLeftX - 120, centerY, { steps: 10 });
        await page.mouse.up();

        // expect: #swipe-result is Swiped left (mouse) (pointer capture keeps the gesture).
        await expect(result).toHaveText('Swiped left (mouse)');
      });

      await test.step('Move the mouse elsewhere and release without pressing.', async () => {
        await page.mouse.move(centerX + 10, centerY + 60);
        await page.mouse.up();

        // expect: #swipe-result stays Swiped left (mouse).
        await expect(result).toHaveText('Swiped left (mouse)');
      });
    });
  });
});

// From swipe-mouse-directions.spec.ts
test.describe('swipe-mouse-directions', () => {
  test.describe('Swipe', () => {
    test('@regression Mouse swipes right and left report direction and pointer type', async ({
      page,
    }) => {
      let centerY: number;
      let centerX: number;

      await test.step('Navigate to /pointer_events, scroll #swipe-area into view, and re-read its bounding box.', async () => {
        await page.goto('/pointer_events');
        const area = page.locator('#swipe-area');
        await area.scrollIntoViewIfNeeded();
        const box = await area.boundingBox();
        if (!box) throw new Error('Swipe area has no bounding box');

        // expect: #swipe-result is No swipe yet.
        await expect(page.locator('#swipe-result')).toHaveText('No swipe yet');

        centerY = Math.round(box.y + box.height / 2);
        centerX = Math.round(box.x + box.width / 2);
      });

      await test.step('Press at (centerX - 50, centerY), move to (centerX + 50, centerY) in 10 steps, and release.', async () => {
        await page.mouse.move(centerX - 50, centerY);
        await page.mouse.down();
        await page.mouse.move(centerX + 50, centerY, { steps: 10 });
        await page.mouse.up();

        // expect: #swipe-result is Swiped right (mouse).
        await expect(page.locator('#swipe-result')).toHaveText('Swiped right (mouse)');
      });

      await test.step('Press at (centerX + 60, centerY), move to (centerX - 60, centerY) in 10 steps, and release.', async () => {
        await page.mouse.move(centerX + 60, centerY);
        await page.mouse.down();
        await page.mouse.move(centerX - 60, centerY, { steps: 10 });
        await page.mouse.up();

        // expect: #swipe-result is Swiped left (mouse).
        await expect(page.locator('#swipe-result')).toHaveText('Swiped left (mouse)');
      });
    });
  });
});

// From swipe-threshold.spec.ts
test.describe('swipe-threshold', () => {
  test.describe('Swipe', () => {
    test('@regression Swipe threshold boundary at 49 versus 50 pixels', async ({ page }) => {
      let centerX: number;
      let y: number;
      let result: import('@playwright/test').Locator;
      async function swipe(startX: number, endX: number) {
        await page.mouse.move(startX, y);
        await page.mouse.down();
        await page.mouse.move(endX, y, { steps: 10 });
        await page.mouse.up();
      }

      await test.step('Navigate to /pointer_events, scroll #swipe-area into view, and re-read its box.', async () => {
        await page.goto('/pointer_events');
        const area = page.locator('#swipe-area');
        await area.scrollIntoViewIfNeeded();
        const box = await area.boundingBox();
        if (!box) throw new Error('Swipe area has no bounding box');

        // expect: #swipe-result is No swipe yet.
        await expect(page.locator('#swipe-result')).toHaveText('No swipe yet');

        y = Math.round(box.y + box.height / 2);
        centerX = Math.round(box.x + box.width / 2);
        result = page.locator('#swipe-result');
      });

      await test.step('Perform a 30px right mouse swipe (press, move 30px right, release).', async () => {
        await swipe(centerX - 15, centerX + 15);

        // expect: #swipe-result is Too short to be a swipe.
        await expect(result).toHaveText('Too short to be a swipe');
      });

      await test.step('Perform a 49px right mouse swipe.', async () => {
        await swipe(centerX - 25, centerX + 24);

        // expect: #swipe-result remains Too short to be a swipe.
        await expect(result).toHaveText('Too short to be a swipe');
      });

      await test.step('Perform a 50px right mouse swipe.', async () => {
        await swipe(centerX - 25, centerX + 25);

        // expect: #swipe-result is Swiped right (mouse) (50px is inclusive).
        await expect(result).toHaveText('Swiped right (mouse)');
      });

      await test.step('Perform a 49px left mouse swipe, then a 50px left mouse swipe.', async () => {
        await swipe(centerX + 25, centerX - 24);

        // expect: After the 49px swipe #swipe-result is Too short to be a swipe.
        await expect(result).toHaveText('Too short to be a swipe');

        await swipe(centerX + 25, centerX - 25);

        // expect: After the 50px left swipe #swipe-result is Swiped left (mouse).
        await expect(result).toHaveText('Swiped left (mouse)');
      });
    });
  });
});

// From touch-gestures-cdp.spec.ts
test.describe('touch-gestures-cdp', () => {
  test.describe('Touch support', () => {
    test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

    test('@regression Touch gestures via CDP drive swipe and long-press with pointerType touch', async ({
      page,
      context,
    }) => {
      let swipeResult: import('@playwright/test').Locator;
      let client: import('@playwright/test').CDPSession;
      let areaCenterX: number;
      let areaCenterY: number;
      let buttonX: number;
      let buttonY: number;
      let pressResult: import('@playwright/test').Locator;
      async function touchSwipe(startX: number, endX: number, y: number) {
        await client.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: [{ x: startX, y }],
        });
        const steps = 10;
        for (let i = 1; i <= steps; i++) {
          const x = startX + ((endX - startX) * i) / steps;
          await client.send('Input.dispatchTouchEvent', {
            type: 'touchMove',
            touchPoints: [{ x, y }],
          });
        }
        await client.send('Input.dispatchTouchEvent', {
          type: 'touchEnd',
          touchPoints: [],
        });
      }

      await test.step('Create a context with hasTouch: true and isMobile: true (e.g. viewport 390x844), navigate to /pointer_events, and scr...', async () => {
        await page.goto('/pointer_events');
        const area = page.locator('#swipe-area');
        await area.scrollIntoViewIfNeeded();

        // expect: #swipe-result is No swipe yet.
        swipeResult = page.locator('#swipe-result');
        await expect(swipeResult).toHaveText('No swipe yet');

        // API-only guidance: obtain a CDP session with context.newCDPSession(page) and dispatch Input.dispatchTouchEvent (touchStart/touchMove/touchEnd).
        client = await context.newCDPSession(page);

        const areaBox = await area.boundingBox();
        if (!areaBox) throw new Error('Swipe area has no bounding box');
        areaCenterX = Math.round(areaBox.x + areaBox.width / 2);
        areaCenterY = Math.round(areaBox.y + areaBox.height / 2);
      });

      await test.step('Dispatch a touch swipe right by 120px across the center of #swipe-area.', async () => {
        await touchSwipe(areaCenterX - 60, areaCenterX + 60, areaCenterY);

        // expect: #swipe-result is Swiped right (touch).
        await expect(swipeResult).toHaveText('Swiped right (touch)');
      });

      await test.step('Dispatch a touch swipe left by 120px, then a 30px touch swipe.', async () => {
        await touchSwipe(areaCenterX + 60, areaCenterX - 60, areaCenterY);

        // expect: After the left swipe #swipe-result is Swiped left (touch).
        await expect(swipeResult).toHaveText('Swiped left (touch)');

        await touchSwipe(areaCenterX - 15, areaCenterX + 15, areaCenterY);

        // expect: After the 30px swipe #swipe-result is Too short to be a swipe.
        await expect(swipeResult).toHaveText('Too short to be a swipe');
      });

      await test.step('Scroll #long-press into view, dispatch touchStart at its center, wait ~900 ms, read the result, then dispatch touchEnd.', async () => {
        const button = page.locator('#long-press');
        await button.scrollIntoViewIfNeeded();
        const buttonBox = await button.boundingBox();
        if (!buttonBox) throw new Error('Long press button has no bounding box');
        buttonX = Math.round(buttonBox.x + buttonBox.width / 2);
        buttonY = Math.round(buttonBox.y + buttonBox.height / 2);
        pressResult = page.locator('#press-result');

        await client.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: [{ x: buttonX, y: buttonY }],
        });
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing contract: long-press threshold test
        await page.waitForTimeout(950);

        // expect: While held, #press-result is Long press.
        await expect(pressResult).toHaveText('Long press');

        await client.send('Input.dispatchTouchEvent', {
          type: 'touchEnd',
          touchPoints: [],
        });

        // expect: After touchEnd, #press-result remains Long press.
        await expect(pressResult).toHaveText('Long press');
      });

      await test.step('Dispatch another touchStart at the button center, wait ~150 ms, and dispatch touchEnd.', async () => {
        await client.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: [{ x: buttonX, y: buttonY }],
        });
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing contract: long-press threshold test
        await page.waitForTimeout(150);
        await client.send('Input.dispatchTouchEvent', {
          type: 'touchEnd',
          touchPoints: [],
        });

        // expect: #press-result becomes Short press (hold for 800 ms).
        await expect(pressResult).toHaveText('Short press (hold for 800 ms)');

        // expect: Reloading the page restores #order to Order: First, Second, Third, Fourth, #swipe-result to No swipe yet, and #press-result to Not pressed yet.
        await page.reload();
        await expect(page.locator('#order')).toHaveText('Order: First, Second, Third, Fourth');
        await expect(swipeResult).toHaveText('No swipe yet');
        await expect(pressResult).toHaveText('Not pressed yet');
      });
    });
  });
});
