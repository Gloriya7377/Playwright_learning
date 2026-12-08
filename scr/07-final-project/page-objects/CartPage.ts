import { type Locator, type Page } from '@playwright/test';

export class CartPage {
  readonly emptyMessage: Locator;
  readonly subtotal: Locator;
  readonly shipping: Locator;
  readonly total: Locator;

  constructor(private readonly page: Page) {
    this.emptyMessage = page.locator('[data-testid="empty-cart"]');
    this.subtotal = page.locator('[data-testid="subtotal"]');
    this.shipping = page.locator('[data-testid="shipping"]');
    this.total = page.locator('[data-testid="total"]');
  }

  async navigate(): Promise<void> {
    await this.page.goto('/cart');
  }

  cartRow(bookId: number): Locator {
    return this.page.locator(`tr[data-testid="cart-row"][data-book-id="${bookId}"]`);
  }

  lineTotal(bookId: number): Locator {
    return this.cartRow(bookId).locator('[data-testid="line-total"]');
  }

  async changeQuantity(bookId: number, quantity: number): Promise<void> {
    const quantityInput = this.cartRow(bookId).locator(`input[data-qty="${bookId}"]`);
    await quantityInput.fill(String(quantity));
    // The cart listens for change, which fires when the input loses focus.
    await quantityInput.press('Tab');
  }

  async removeBook(bookId: number): Promise<void> {
    await this.cartRow(bookId).locator(`button[data-remove="${bookId}"]`).click();
  }

  async proceedToCheckout(): Promise<void> {
    await this.page.locator('a[href="/checkout"]').click();
  }
}
