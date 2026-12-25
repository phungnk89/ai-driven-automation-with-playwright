// spec: specs/challenging-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

test.describe('Table Action Links', () => {
  test('Edit links update the URL hash to #edit without reloading or changing generated values', async ({
    page,
  }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/challenging_dom and record the three button ids, labels, and the canvas inline script text.
    const dialogMessages: string[] = [];
    page.on('dialog', async (dialog) => {
      dialogMessages.push(dialog.message());
      await dialog.accept();
    });

    await page.goto('/challenging_dom');
    const buttons = page.locator('.large-2.columns a');
    const idsBefore = await buttons.evaluateAll((els) => els.map((el) => el.id));
    const labelsBefore = await buttons.evaluateAll((els) =>
      els.map((el) => (el.textContent ?? '').trim()),
    );
    const scriptBefore = (await page.locator('#content script').last().textContent()) ?? '';

    // expect: The three button ids are UUIDs and the URL has no fragment.
    for (const id of idsBefore) {
      expect(id).toMatch(UUID_PATTERN);
    }
    expect(page.url()).toBe(fullUrl('/challenging_dom'));

    // 2. Click the edit link in the first table row (`table tbody tr:nth-child(1) a[href="#edit"]`).
    await page.locator('table tbody tr:nth-child(1) a[href="#edit"]').click();

    // expect: The page URL becomes https://the-internet.herokuapp.com/challenging_dom#edit.
    await expect(page).toHaveURL('/challenging_dom#edit');

    // expect: No reload occurs: all three button ids, labels, and the canvas script text are identical to the recorded values.
    const idsAfter = await buttons.evaluateAll((els) => els.map((el) => el.id));
    const labelsAfter = await buttons.evaluateAll((els) =>
      els.map((el) => (el.textContent ?? '').trim()),
    );
    const scriptAfter = page.locator('#content script').last();
    expect(idsAfter).toEqual(idsBefore);
    expect(labelsAfter).toEqual(labelsBefore);
    await expect.poll(() => scriptAfter.textContent()).toBe(scriptBefore);

    // expect: No dialog appears and the table still has 10 rows.
    expect(dialogMessages).toHaveLength(0);
    await expect(page.locator('table tbody tr')).toHaveCount(10);

    // 3. Focus the edit link in row 5 and press Enter.
    await page.locator('table tbody tr:nth-child(5) a[href="#edit"]').focus();
    await page.keyboard.press('Enter');

    // expect: The URL still ends with '#edit' after keyboard activation.
    await expect.poll(() => page.url().endsWith('#edit')).toBe(true);

    // expect: Button ids, labels, and the canvas script text remain unchanged (fragment navigation only).
    const idsAfterKeyboard = await buttons.evaluateAll((els) => els.map((el) => el.id));
    const labelsAfterKeyboard = await buttons.evaluateAll((els) =>
      els.map((el) => (el.textContent ?? '').trim()),
    );
    const scriptAfterKeyboard = page.locator('#content script').last();
    expect(idsAfterKeyboard).toEqual(idsBefore);
    expect(labelsAfterKeyboard).toEqual(labelsBefore);
    await expect.poll(() => scriptAfterKeyboard.textContent()).toBe(scriptBefore);
  });
});
