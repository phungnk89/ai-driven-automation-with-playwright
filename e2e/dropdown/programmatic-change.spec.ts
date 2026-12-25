// spec: specs/dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Keyboard and edge cases', () => {
  test('Programmatic value change with a change event updates the selected attribute', async ({
    page,
  }) => {
    // 1. Navigate to /dropdown and, in page.evaluate, set dropdown.value = '2' and dispatch new Event('change', { bubbles: true }) on #dropdown.
    await page.goto('/dropdown');
    await page.evaluate(() => {
      const dropdown = document.querySelector('#dropdown') as HTMLSelectElement;
      dropdown.value = '2';
      dropdown.dispatchEvent(new Event('change', { bubbles: true }));
    });

    // expect: #dropdown value is '2'.
    const dropdown = page.locator('#dropdown');
    await expect(dropdown).toHaveValue('2');

    // expect: The inline onchange handler ran: option[value='2'] has the selected attribute, and options with values '' and '1' do not.
    await expect(page.locator('#dropdown option[value="2"]')).toHaveAttribute(
      'selected',
      'selected',
    );
    await expect(page.locator('#dropdown option[value=""]')).not.toHaveAttribute(
      'selected',
      'selected',
    );
    await expect(page.locator('#dropdown option[value="1"]')).not.toHaveAttribute(
      'selected',
      'selected',
    );

    // expect: The page URL remains /dropdown.
    expect(page.url()).toBe(fullUrl('/dropdown'));
  });
});
