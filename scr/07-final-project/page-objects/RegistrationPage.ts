import { type Locator, type Page } from '@playwright/test';

export class RegistrationPage {
  readonly message: Locator;
  private readonly name: Locator;
  private readonly email: Locator;
  private readonly password: Locator;
  private readonly registerButton: Locator;

  constructor(private readonly page: Page) {
    this.message = page.locator('#message');
    this.name = page.locator('#register-form input[name="name"]');
    this.email = page.locator('#register-form input[name="email"]');
    this.password = page.locator('#register-form input[name="password"]');
    this.registerButton = page.locator('#register-form button[type="submit"]');
  }

  async navigate(): Promise<void> {
    await this.page.goto('/register');
  }

  async register(name: string, email: string, password: string): Promise<void> {
    await this.name.fill(name);
    await this.email.fill(email);
    await this.password.fill(password);
    await this.registerButton.click();
  }

  async submit(): Promise<void> {
    await this.registerButton.click();
  }
}
