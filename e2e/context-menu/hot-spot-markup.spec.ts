// spec: specs/context-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page Structure and Initial State', () => {
  test('Hot-spot box geometry, styling, and markup', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/context_menu and inspect div#hot-spot.
    await page.goto('/context_menu');
    const hotSpot = page.locator('div#hot-spot');

    // expect: div#hot-spot is visible and its bounding box is 250 wide by 150 high.
    await expect(hotSpot).toBeVisible();
    const box = await hotSpot.boundingBox();
    expect(box).not.toBeNull();
    expect(Math.round(box!.width)).toBe(250);
    expect(Math.round(box!.height)).toBe(150);

    // expect: Its inline style contains border-style: dashed, border-width: 5px, width: 250px, and height: 150px; computed box-sizing is border-box.
    const inlineStyle = await hotSpot.getAttribute('style');
    expect(inlineStyle).not.toBeNull();
    expect(inlineStyle!).toContain('border-style: dashed');
    expect(inlineStyle!).toContain('border-width: 5px');
    expect(inlineStyle!).toContain('width: 250px');
    expect(inlineStyle!).toContain('height: 150px');
    const boxSizing = await hotSpot.evaluate((el) => getComputedStyle(el).boxSizing);
    expect(boxSizing).toBe('border-box');

    // expect: The element has no child elements and its text content is whitespace only.
    const markup = await hotSpot.evaluate((el) => ({
      childCount: el.children.length,
      text: el.textContent ?? '',
    }));
    expect(markup.childCount).toBe(0);
    expect(markup.text.trim()).toBe('');

    // expect: The element has an oncontextmenu attribute calling displayMessage() and no tabindex or role attribute.
    const oncontextmenu = await hotSpot.getAttribute('oncontextmenu');
    expect(oncontextmenu).not.toBeNull();
    expect(oncontextmenu!).toContain('displayMessage()');
    await expect(hotSpot).not.toHaveAttribute('tabindex');
    await expect(hotSpot).not.toHaveAttribute('role');

    // expect: The box is positioned below the two instruction paragraphs.
    const paragraphs = page.locator('.example > p');
    const firstParagraphBox = await paragraphs.nth(0).boundingBox();
    const secondParagraphBox = await paragraphs.nth(1).boundingBox();
    expect(firstParagraphBox).not.toBeNull();
    expect(secondParagraphBox).not.toBeNull();
    expect(box!.y).toBeGreaterThan(firstParagraphBox!.y);
    expect(box!.y).toBeGreaterThan(secondParagraphBox!.y);
  });
});
