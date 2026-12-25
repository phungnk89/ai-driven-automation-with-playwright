// spec: specs/pointer-events.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.use({
  hasTouch: true,
  isMobile: true,
  viewport: { width: 390, height: 844 },
});

test.describe('Touch support', () => {
  test('Touch gestures via CDP drive swipe and long-press with pointerType touch', async ({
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
