// spec: specs/dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dropdown selection', () => {
  test('Changing selection moves the selected attribute between options', async ({ page }) => {
    // 1. Navigate to /dropdown and select Option 1 (selectOption('#dropdown', '1')).
    await page.goto('/dropdown');
    const requests: string[] = [];
    let navigations = 0;
    page.on('request', (request) => requests.push(request.url()));
    page.on('framenavigated', (frame) => {
      if (frame === page.mainFrame()) navigations++;
    });
    await page.selectOption('#dropdown', '1');

    // expect: #dropdown value is '1' and only option[value='1'] has the selected attribute.
    const dropdown = page.locator('#dropdown');
    await expect(dropdown).toHaveValue('1');
    await expect(page.locator('#dropdown option[selected]')).toHaveCount(1);
    await expect(page.locator('#dropdown option[value="1"]')).toHaveAttribute(
      'selected',
      'selected',
    );

    // 2. Select Option 2 using its label (selectOption('#dropdown', { label: 'Option 2' })).
    await page.selectOption('#dropdown', { label: 'Option 2' });

    // expect: #dropdown value is '2' and selectedIndex is 2.
    await expect(dropdown).toHaveValue('2');
    expect(await dropdown.evaluate((el) => (el as HTMLSelectElement).selectedIndex)).toBe(2);

    // expect: Only option[value='2'] has the selected attribute; option[value='1'] lost it (attributes are moved, not duplicated).
    await expect(page.locator('#dropdown option[selected]')).toHaveCount(1);
    await expect(page.locator('#dropdown option[value="2"]')).toHaveAttribute(
      'selected',
      'selected',
    );
    await expect(page.locator('#dropdown option[value="1"]')).not.toHaveAttribute(
      'selected',
      'selected',
    );

    // 3. Select Option 1 again by value.
    await page.selectOption('#dropdown', '1');

    // expect: #dropdown value is '1' and displays 'Option 1'.
    await expect(dropdown).toHaveValue('1');
    expect(
      await dropdown.evaluate((el) =>
        (el as HTMLSelectElement).selectedOptions[0]?.textContent?.trim(),
      ),
    ).toBe('Option 1');

    // expect: Only option[value='1'] has the selected attribute; option[value='2'] and the placeholder have none.
    await expect(page.locator('#dropdown option[selected]')).toHaveCount(1);
    await expect(page.locator('#dropdown option[value="1"]')).toHaveAttribute(
      'selected',
      'selected',
    );
    await expect(page.locator('#dropdown option[value="2"]')).not.toHaveAttribute(
      'selected',
      'selected',
    );
    await expect(page.locator('#dropdown option[value=""]')).not.toHaveAttribute(
      'selected',
      'selected',
    );

    // expect: No request or navigation is triggered by changing the selection.
    expect(requests).toEqual([]);
    expect(navigations).toBe(0);
  });
});
