import { type Locator, type Page } from '@playwright/test';

export class OrdersPage {
  readonly noOrdersMessage: Locator;

  constructor(private readonly page: Page) {
    this.noOrdersMessage = page.locator('[data-testid="no-orders"]');
  }

  async navigate(): Promise<void> {
    await this.page.goto('/orders');
  }

  orderRow(orderId: number): Locator {
    return this.page.locator(
      `tr[data-testid="order-row"][data-order-id="${orderId}"]`,
    );
  }

  orderStatus(orderId: number): Locator {
    return this.orderRow(orderId).locator('[data-testid="order-status"]');
  }

  async openOrder(orderId: number): Promise<void> {
    await this.orderRow(orderId)
      .locator(`a[href="/orders/${orderId}"]`)
      .click();
  }
}
