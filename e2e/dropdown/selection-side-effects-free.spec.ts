// spec: specs/dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Page structure and state', () => {
  test('Selecting an option does not submit or navigate', async ({ page }) => {
    let dropdown: import('@playwright/test').Locator;

    await test.step("Navigate to /dropdown, start recording document requests (page.on('request')) after load, then select Option 2.", async () => {
      await page.goto('/dropdown');
      const documentRequests: string[] = [];
      let navigations = 0;
      page.on('request', (request) => {
        if (request.resourceType() === 'document') documentRequests.push(request.url());
      });
      page.on('framenavigated', (frame) => {
        if (frame === page.mainFrame()) navigations++;
      });
      await page.selectOption('#dropdown', '2');

      // expect: #dropdown value is '2' and the option shows 'Option 2'.
      dropdown = page.locator('#dropdown');
      await expect(dropdown).toHaveValue('2');
      expect(
        await dropdown.evaluate((el) =>
          (el as HTMLSelectElement).selectedOptions[0]?.textContent?.trim(),
        ),
      ).toBe('Option 2');

      // expect: No document navigation request is issued after the selection.
      expect(documentRequests).toEqual([]);
      expect(navigations).toBe(0);

      // expect: The page URL remains https://the-internet.herokuapp.com/dropdown.
      expect(page.url()).toBe(fullUrl('/dropdown'));
    });

    await test.step('Inspect the page structure and flash message region after selecting.', async () => {
      // expect: The #flash-messages region is still empty (no message is displayed).
      const flash = page.locator('#flash-messages');
      await expect(flash).toHaveText('');

      // expect: The select is not inside a <form> element (select.form is null), so nothing is submitted.
      expect(await dropdown.evaluate((el) => (el as HTMLSelectElement).form)).toBeNull();

      // expect: The heading 'Dropdown List' remains visible and the select remains enabled.
      await expect(page.getByRole('heading', { name: 'Dropdown List', level: 3 })).toBeVisible();
      await expect(dropdown).toBeEnabled();
    });
  });
});
