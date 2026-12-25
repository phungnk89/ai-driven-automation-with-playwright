// spec: specs/context-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page Structure and Initial State', () => {
  test('No dialog fires on load or reload and the box is not keyboard-focusable', async ({
    page,
  }) => {
    // 1. Register a dialog listener, navigate to https://the-internet.herokuapp.com/context_menu, then reload the page and wait for load.
    const dialogs: string[] = [];
    page.on('dialog', async (dialog) => {
      dialogs.push(dialog.message());
      await dialog.dismiss();
    });

    await page.goto('/context_menu');
    await page.reload();

    // Give any unexpected dialog a chance to surface before asserting none occurred.
    // eslint-disable-next-line playwright/no-wait-for-timeout -- negative assertion: no dialog should fire
    await page.waitForTimeout(300);

    // expect: No dialog event is emitted during the initial load or during the reload.
    expect(dialogs).toHaveLength(0);

    // expect: Heading 'Context Menu' and div#hot-spot are visible after the reload.
    await expect(page.getByRole('heading', { level: 3, name: 'Context Menu' })).toBeVisible();
    const hotSpot = page.locator('div#hot-spot');
    await expect(hotSpot).toBeVisible();

    // expect: div#hot-spot has no tabindex attribute and is a plain div with no interactive role.
    await expect(hotSpot).not.toHaveAttribute('tabindex');
    await expect(hotSpot).not.toHaveAttribute('role');
    const info = await hotSpot.evaluate((el) => ({
      tag: el.tagName,
      tabIndex: el.getAttribute('tabindex'),
    }));
    expect(info.tag).toBe('DIV');
    expect(info.tabIndex).toBeNull();
  });
});
