// spec: specs/visual-diff.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Variant controls and single-change variants', () => {
  test('Colour variants including green baseline edge case', async ({ page }) => {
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
      expect(await button.evaluate((el) => getComputedStyle(el).color)).toBe('rgb(240, 240, 236)');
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
