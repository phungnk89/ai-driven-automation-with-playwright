// spec: specs/canvas.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Persistence and Reset', () => {
  test('Reload clears canvas pixels and resets the log to its initial state', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/canvas and record the initial canvas.toDataURL(). Then click the canvas, press 'H', 'i', 'Enter'.
    await page.goto('/canvas');
    const canvas = page.locator('canvas#canvas');
    const log = page.locator('#canvas-log');
    const initialDataUrl = await canvas.evaluate((el) => (el as HTMLCanvasElement).toDataURL());

    await canvas.click();
    await page.keyboard.press('H');
    await page.keyboard.press('i');
    await page.keyboard.press('Enter');

    // expect: #canvas-log reads 'Submitted: Hi' and the canvas differs from its initial data URL.
    await expect(log).toHaveText('Submitted: Hi');
    const dataUrlAfterSubmit = await canvas.evaluate((el) => (el as HTMLCanvasElement).toDataURL());
    expect(dataUrlAfterSubmit).not.toBe(initialDataUrl);

    // 2. Reload the page (page.reload()) and wait for load.
    await page.reload();

    // expect: The page URL remains https://the-internet.herokuapp.com/canvas and heading 'Canvas' is visible.
    await expect(page).toHaveURL('/canvas');
    await expect(page.getByRole('heading', { level: 3, name: 'Canvas' })).toBeVisible();

    // expect: #canvas-log reads 'Nothing yet' again.
    await expect(log).toHaveText('Nothing yet');

    // expect: The canvas toDataURL() equals the data URL recorded on the fresh first load (only the initial cursor is painted).
    const dataUrlAfterReload = await canvas.evaluate((el) => (el as HTMLCanvasElement).toDataURL());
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
