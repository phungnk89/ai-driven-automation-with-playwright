// spec: specs/upload.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('File upload behavior', () => {
  test('Initial page layout, form and dropzone', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/upload.', async () => {
      await page.goto('/upload');

      // expect: Page title is 'The Internet' and heading 'File Uploader' is visible.
      await expect(page).toHaveTitle('The Internet');
      await expect(page.getByRole('heading', { level: 3, name: 'File Uploader' })).toBeVisible();

      // expect: Instruction paragraph 'Choose a file on your system and then click upload. Or, drag and drop a file into the area below.' is visible.
      await expect(
        page.getByText(
          'Choose a file on your system and then click upload. Or, drag and drop a file into the area below.',
        ),
      ).toBeVisible();

      // expect: Header home link and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
      await expect(page.getByRole('link', { name: 'The Internet: home' })).toHaveAttribute(
        'href',
        '/',
      );
      await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
    });

    await test.step('Inspect the upload form and file input.', async () => {
      const form = page.locator('form').first();

      // expect: Form has method 'POST' and enctype 'multipart/form-data' and no action attribute.
      await expect(form).toHaveAttribute('method', /^post$/i);
      await expect(form).toHaveAttribute('enctype', 'multipart/form-data');
      expect(await form.getAttribute('action')).toBeNull();

      // expect: #file-upload is a visible input[type=file] with name 'file', no accept attribute, and multiple=false.
      const fileInput = page.locator('#file-upload');
      await expect(fileInput).toBeVisible();
      await expect(fileInput).toHaveAttribute('type', 'file');
      await expect(fileInput).toHaveAttribute('name', 'file');
      expect(await fileInput.getAttribute('accept')).toBeNull();
      expect(await fileInput.evaluate((el) => (el as HTMLInputElement).multiple)).toBe(false);

      // expect: #file-submit is an input[type=submit] with value 'Upload' and is visible.
      const submit = page.locator('#file-submit');
      await expect(submit).toBeVisible();
      await expect(submit).toHaveAttribute('type', 'submit');
      await expect(submit).toHaveAttribute('value', 'Upload');
    });

    await test.step('Inspect the drag-and-drop area.', async () => {
      const dropzone = page.locator('#drag-drop-upload');

      // expect: #drag-drop-upload is visible, 400x400 px, with a 5px dashed red border and class including 'dz-clickable'.
      await expect(dropzone).toBeVisible();
      await expect(dropzone).toHaveClass(/\bdz-clickable\b/);
      const dzStyle = await dropzone.evaluate((el) => {
        const cs = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        return {
          width: Math.round(rect.width),
          height: Math.round(rect.height),
          borderStyle: cs.borderStyle,
          borderWidth: cs.borderWidth,
          borderColor: cs.borderColor,
        };
      });
      expect(dzStyle.width).toBe(400);
      expect(dzStyle.height).toBe(400);
      expect(dzStyle.borderWidth).toBe('5px');
      expect(dzStyle.borderStyle).toBe('dashed');
      // red border
      const rgb = dzStyle.borderColor.match(/\d+/g)!.map(Number);
      expect(rgb[0]).toBeGreaterThan(150);
      expect(rgb[1]).toBeLessThan(100);
      expect(rgb[2]).toBeLessThan(100);

      // expect: A hidden multiple input .dz-hidden-input exists.
      const hiddenInput = page.locator('.dz-hidden-input');
      await expect(hiddenInput).toHaveCount(1);
      expect(await hiddenInput.evaluate((el) => (el as HTMLInputElement).multiple)).toBe(true);

      // expect: Hidden #preview-template contains the .dz-filename span and .dz-success-mark markup.
      await expect(page.locator('#preview-template .dz-filename span[data-dz-name]')).toHaveCount(
        1,
      );
      await expect(page.locator('#preview-template .dz-success-mark')).toHaveCount(1);
    });
  });
});
