import { Page, Locator } from '@playwright/test';

export class PermissionsPage {
  readonly page: Page;
  readonly geolocationRow: Locator;
  readonly notificationsRow: Locator;
  readonly cameraRow: Locator;
  readonly microphoneRow: Locator;
  readonly clipboardReadRow: Locator;

  readonly askNotificationsButton: Locator;
  readonly copyButton: Locator;
  readonly pasteButton: Locator;
  readonly turnOnCameraButton: Locator;
  readonly turnOffCameraButton: Locator;

  constructor(page: Page) {
    this.page = page;
    // Rows in the table
    this.geolocationRow = page.locator('tr').filter({ hasText: 'geolocation' });
    this.notificationsRow = page.locator('tr').filter({ hasText: 'notifications' });
    this.cameraRow = page.locator('tr').filter({ hasText: 'camera' });
    this.microphoneRow = page.locator('tr').filter({ hasText: 'microphone' });
    this.clipboardReadRow = page.locator('tr').filter({ hasText: 'clipboard-read' });

    // Action buttons
    this.askNotificationsButton = page.getByRole('button', { name: 'Ask to show notifications' });
    this.copyButton = page.getByRole('button', { name: 'Copy' });
    this.pasteButton = page.getByRole('button', { name: 'Paste' });
    this.turnOnCameraButton = page.getByRole('button', { name: 'Turn on the camera' });
    this.turnOffCameraButton = page.getByRole('button', { name: 'Turn it off' });
  }

  async goto() {
    await this.page.goto('/permissions');
  }

  rowFor(permissionName: string): Locator {
    return this.page.locator('tr').filter({ hasText: permissionName });
  }

  async getPermissionState(permissionName: string): Promise<string | null> {
    return this.rowFor(permissionName).locator('td').nth(1).textContent();
  }

  async askNotifications() {
    await this.askNotificationsButton.click();
  }

  async copy() {
    await this.copyButton.click();
  }

  async paste() {
    await this.pasteButton.click();
  }

  async turnOnCamera() {
    await this.turnOnCameraButton.click();
  }

  async turnOffCamera() {
    await this.turnOffCameraButton.click();
  }
}
