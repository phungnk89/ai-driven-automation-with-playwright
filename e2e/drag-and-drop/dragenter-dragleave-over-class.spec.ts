// spec: specs/drag-and-drop.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Drag events and visual feedback', () => {
  test('Dragenter adds and dragleave removes the over highlight', async ({ page }) => {
    await page.goto('/drag_and_drop');

    await test.step("Navigate to /drag_and_drop, create a DataTransfer and dispatch 'dragstart' on #column-a.", async () => {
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
        (window as unknown as { __dragDataTransfer?: DataTransfer }).__dragDataTransfer = dt;
        return {
          opacity: a.style.opacity,
          data: dt.getData('text/html'),
        };
      });

      // expect: #column-a opacity is '0.4' and dt contains '<header>A</header>' as 'text/html'.
      expect(dragstartResult.opacity).toBe('0.4');
      expect(dragstartResult.data).toBe('<header>A</header>');
    });

    await test.step("Dispatch 'dragenter' on #column-b.", async () => {
      const afterDragenter = await page.evaluate(() => {
        const dt = (window as unknown as { __dragDataTransfer: DataTransfer }).__dragDataTransfer;
        const a = document.querySelector('#column-a') as HTMLElement;
        const b = document.querySelector('#column-b') as HTMLElement;
        b.dispatchEvent(
          new DragEvent('dragenter', {
            bubbles: true,
            cancelable: true,
            dataTransfer: dt,
          }),
        );
        return { bClass: b.className, aClass: a.className };
      });

      // expect: #column-b has class 'column over' (added highlight).
      expect(afterDragenter.bClass).toBe('column over');

      // expect: #column-a does not have class 'over'.
      expect(afterDragenter.aClass.split(/\s+/)).not.toContain('over');
    });

    await test.step("Dispatch 'dragleave' on #column-b.", async () => {
      const afterDragleave = await page.evaluate(() => {
        const dt = (window as unknown as { __dragDataTransfer: DataTransfer }).__dragDataTransfer;
        const b = document.querySelector('#column-b') as HTMLElement;
        b.dispatchEvent(
          new DragEvent('dragleave', {
            bubbles: true,
            cancelable: true,
            dataTransfer: dt,
          }),
        );
        return {
          bClass: b.className,
          aText: (document.querySelector('#column-a header')?.textContent ?? '').trim(),
          bText: (document.querySelector('#column-b header')?.textContent ?? '').trim(),
        };
      });

      // expect: #column-b class is back to 'column' (over removed).
      expect(afterDragleave.bClass).toBe('column');

      // expect: No swap has occurred: column-a is still 'A' and column-b is still 'B'.
      expect(afterDragleave.aText).toBe('A');
      expect(afterDragleave.bText).toBe('B');
    });

    await test.step("Dispatch 'dragenter' then 'drop' on #column-b, then 'dragend' on #column-a.", async () => {
      const afterDrop = await page.evaluate(() => {
        const dt = (window as unknown as { __dragDataTransfer: DataTransfer }).__dragDataTransfer;
        const b = document.querySelector('#column-b') as HTMLElement;
        b.dispatchEvent(
          new DragEvent('dragenter', {
            bubbles: true,
            cancelable: true,
            dataTransfer: dt,
          }),
        );
        b.dispatchEvent(
          new DragEvent('drop', {
            bubbles: true,
            cancelable: true,
            dataTransfer: dt,
          }),
        );
        return {
          aText: (document.querySelector('#column-a header')?.textContent ?? '').trim(),
          bText: (document.querySelector('#column-b header')?.textContent ?? '').trim(),
        };
      });

      // expect: After drop, the letters are swapped: column-a shows 'B' and column-b shows 'A'.
      expect(afterDrop.aText).toBe('B');
      expect(afterDrop.bText).toBe('A');

      const afterDragend = await page.evaluate(() => {
        const dt = (window as unknown as { __dragDataTransfer: DataTransfer }).__dragDataTransfer;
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
          overCount: document.querySelectorAll('.over').length,
        };
      });

      // expect: After dragend, #column-a opacity is '1' and no tile has the 'over' class (dragend removes 'over' from all columns).
      expect(afterDragend.opacity).toBe('1');
      expect(afterDragend.overCount).toBe(0);
    });
  });
});
