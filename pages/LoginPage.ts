import { Page, Locator, Response } from '@playwright/test';
import type { Credentials } from '../data/users';

export class LoginPage {
  readonly page: Page;
  readonly form: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly flash: Locator;

  constructor(page: Page) {
    this.page = page;
    this.form = page.locator('form#login');
    this.usernameInput = page.getByLabel('Username');
    this.passwordInput = page.getByLabel('Password');
    this.loginButton = this.form.getByRole('button', { name: 'Login' });
    this.flash = page.locator('#flash');
  }

  async goto(): Promise<Response | null> {
    return this.page.goto('/login');
  }

  async fillCredentials(credentials: Credentials) {
    await this.usernameInput.fill(credentials.username);
    await this.passwordInput.fill(credentials.password);
  }

  async submit() {
    await this.loginButton.click();
  }

  /** Fill the form and click Login. */
  async login(credentials: Credentials) {
    await this.fillCredentials(credentials);
    await this.submit();
  }

  /** Submit the already-filled form with Enter from the password field. */
  async submitWithKeyboard() {
    await this.passwordInput.focus();
    await this.passwordInput.press('Enter');
  }
}
