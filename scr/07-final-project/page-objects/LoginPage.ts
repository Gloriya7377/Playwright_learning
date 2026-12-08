import { type Locator, type Page } from '@playwright/test';

export class LoginPage {
  readonly message: Locator;
  private readonly email: Locator;
  private readonly password: Locator;
  private readonly loginButton: Locator;

  constructor(private readonly page: Page) {
    this.message = page.locator('#message');
    this.email = page.locator('#login-form input[name="email"]');
    this.password = page.locator('#login-form input[name="password"]');
    this.loginButton = page.locator('#login-form button[type="submit"]');
  }

  async navigate(returnTo?: string): Promise<void> {
    await this.page.goto(returnTo ? `/login?returnTo=${encodeURIComponent(returnTo)}` : '/login');
  }

  async login(email: string, password: string): Promise<void> {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.loginButton.click();
  }

  async submit(): Promise<void> {
    await this.loginButton.click();
  }
}
