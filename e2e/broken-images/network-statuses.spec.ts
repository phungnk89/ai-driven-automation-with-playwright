// spec: specs/broken-images.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

interface ImageResponse {
  status: number;
  method: string;
}

test.describe('Broken and Loaded Image Behavior', () => {
  test('Broken image requests return 404 and the valid images return 200', async ({ page }) => {
    const imageResponses = new Map<string, ImageResponse>();
    page.on('response', (response) => {
      const url = response.url();
      if (url.endsWith('.jpg') || url.endsWith('.svg')) {
        imageResponses.set(url, { status: response.status(), method: response.request().method() });
      }
    });

    // 1. Attach a response listener for image requests, then navigate to https://the-internet.herokuapp.com/broken_images and wait for the load event.
    await page.goto('/broken_images', { waitUntil: 'load' });

    // expect: A GET request for https://the-internet.herokuapp.com/asdf.jpg returns HTTP 404.
    await expect.poll(() => imageResponses.get(fullUrl('/asdf.jpg'))?.status).toBe(404);
    expect(imageResponses.get(fullUrl('/asdf.jpg'))?.method).toBe('GET');

    // expect: A GET request for https://the-internet.herokuapp.com/hjkl.jpg returns HTTP 404.
    await expect.poll(() => imageResponses.get(fullUrl('/hjkl.jpg'))?.status).toBe(404);
    expect(imageResponses.get(fullUrl('/hjkl.jpg'))?.method).toBe('GET');

    // expect: A GET request for https://the-internet.herokuapp.com/img/avatar-blank.jpg returns HTTP 200.
    await expect.poll(() => imageResponses.get(fullUrl('/img/avatar-blank.jpg'))?.status).toBe(200);
    expect(imageResponses.get(fullUrl('/img/avatar-blank.jpg'))?.method).toBe('GET');

    // expect: A GET request for https://the-internet.herokuapp.com/img/forkme_right_sauce.svg returns HTTP 200.
    await expect
      .poll(() => imageResponses.get(fullUrl('/img/forkme_right_sauce.svg'))?.status)
      .toBe(200);
    expect(imageResponses.get(fullUrl('/img/forkme_right_sauce.svg'))?.method).toBe('GET');
  });
});
