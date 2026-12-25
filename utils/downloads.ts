import type { Page } from '@playwright/test';
import { fullUrl } from '../data/urls';

/**
 * The shared /download_secure list is dynamic and files in it can be rotated or
 * overwritten (sample.txt was observed at 0 bytes). Prefer sample.txt when it is
 * present and non-empty, otherwise fall back to another listed non-empty text file.
 */
export async function pickNonEmptyTextFile(page: Page): Promise<string> {
  const labels = (await page.locator('#content a').allTextContents()).map((text) => text.trim());
  const preferred = ['sample.txt', 'textfile.txt', 'notes.txt', 'demo.txt'];
  const candidates = [
    ...preferred.filter((name) => labels.includes(name)),
    ...labels.filter((name) => name.toLowerCase().endsWith('.txt') && !preferred.includes(name)),
  ];
  for (const name of candidates) {
    const response = await page.request.get(
      fullUrl(`/download_secure/${encodeURIComponent(name)}`),
    );
    if (response.status() === 200 && (await response.body()).length > 0) {
      return name;
    }
  }
  throw new Error('No non-empty listed text file was found on /download_secure');
}
