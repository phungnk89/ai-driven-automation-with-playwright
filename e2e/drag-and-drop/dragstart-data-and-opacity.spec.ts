// spec: specs/drag-and-drop.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Drag events and visual feedback', () => {
  test('Dragstart dims the source and stores its HTML in dataTransfer', async ({ page }) => {
    await page.goto('/drag_and_drop');

    await test.step("Navigate to /drag_and_drop and, in page.evaluate, create a new DataTransfer() and dispatch a 'dragstart' DragEvent (b...", async () => {
      const dragstartResult = await page.evaluate(() => {
        const dt = new DataTransfer();
        const a = document.querySelector('#column-a') as HTMLElement;
        a.dispatchEvent(
          new DragEvent('dragstart', {
            bubbles: true,
            cancelable: true,
            dataTransfer: dt,
          }),
        );
        return {
          opacity: a.style.opacity,
          types: Array.from(dt.types),
          data: dt.getData('text/html'),
        };
      });

      // expect: #column-a inline style opacity becomes '0.4'.
      expect(dragstartResult.opacity).toBe('0.4');

      // expect: dt.types contains 'text/html'.
      expect(dragstartResult.types).toContain('text/html');

      // expect: dt.getData('text/html') equals '<header>A</header>'.
      expect(dragstartResult.data).toBe('<header>A</header>');
    });

    await test.step("Dispatch a 'dragend' DragEvent on #column-a.", async () => {
      const dragendResult = await page.evaluate(() => {
        const dt = new DataTransfer();
        const a = document.querySelector('#column-a') as HTMLElement;
        a.dispatchEvent(
          new DragEvent('dragend', {
            bubbles: true,
            cancelable: true,
            dataTransfer: dt,
          }),
        );
        return {
          opacity: a.style.opacity,
          aText: (document.querySelector('#column-a header')?.textContent ?? '').trim(),
          bText: (document.querySelector('#column-b header')?.textContent ?? '').trim(),
        };
      });

      // expect: #column-a inline opacity returns to '1'.
      expect(dragendResult.opacity).toBe('1');

      // expect: The letters are unchanged (column-a 'A', column-b 'B').
      expect(dragendResult.aText).toBe('A');
      expect(dragendResult.bText).toBe('B');
    });
  });
});
