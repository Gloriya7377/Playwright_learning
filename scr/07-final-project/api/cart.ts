import type { APIRequestContext } from '@playwright/test';
import type { ApiError, ApiResult, Cart } from './models';

export interface AddCartItem {
  bookId: number;
  quantity: number;
}

export class CartApi {
  constructor(private readonly request: APIRequestContext) {}

  async addItem(item: AddCartItem, token: string): Promise<ApiResult<Cart | ApiError>> {
    const response = await this.request.post('/api/cart/items', {
      headers: { Authorization: `Bearer ${token}` },
      data: item,
    });
    return { status: response.status(), body: await response.json() as Cart | ApiError };
  }
}
