import type { APIRequestContext } from '@playwright/test';
import type {
  ApiError,
  ApiResult,
  ApiStatusResult,
  Book,
  NewBook,
} from './models';

export class BooksApi {
  constructor(private readonly request: APIRequestContext) {}

  async create(book: NewBook, token?: string): Promise<ApiResult<Book | ApiError>> {
    const headers: Record<string, string> = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    const response = await this.request.post('/api/books', { headers, data: book });
    return { status: response.status(), body: await response.json() as Book | ApiError };
  }

  async updateStock(
    bookId: number,
    stock: number,
    token: string,
  ): Promise<ApiResult<Book | ApiError>> {
    const response = await this.request.patch(`/api/books/${bookId}`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { stock },
    });
    return { status: response.status(), body: await response.json() as Book | ApiError };
  }

  async get(bookId: number): Promise<ApiResult<Book | ApiError>> {
    const response = await this.request.get(`/api/books/${bookId}`);
    return { status: response.status(), body: await response.json() as Book | ApiError };
  }

  async delete(bookId: number, token: string): Promise<ApiStatusResult> {
    const response = await this.request.delete(`/api/books/${bookId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return { status: response.status() };
  }
}
