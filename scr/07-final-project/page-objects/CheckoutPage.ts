import { type Locator, type Page } from '@playwright/test';

export class CheckoutPage {
  readonly message: Locator;
  readonly discount: Locator;
  readonly shipping: Locator;
  readonly total: Locator;
  private readonly promoInput: Locator;
  private readonly applyPromoButton: Locator;

  constructor(private readonly page: Page) {
    this.message = page.locator('#message');
    this.discount = page.locator('#summary [data-testid="discount"]');
    this.shipping = page.locator('#summary [data-testid="shipping"]');
    this.total = page.locator('#summary [data-testid="total"]');
    this.promoInput = page.locator('#promo-form input[name="promo"]');
    this.applyPromoButton = page.locator('#promo-form button[type="submit"]');
  }

  async navigate(): Promise<void> {
    await this.page.goto('/checkout');
  }

  async applyPromo(code: string): Promise<void> {
    await this.promoInput.fill(code);
    await this.applyPromoButton.click();
  }
}
