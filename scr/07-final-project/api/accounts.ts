import { randomBytes, randomUUID } from 'node:crypto';
import type { APIRequestContext } from '@playwright/test';
import type { ApiError, ApiResult, LoginResponse, NewAccount, PublicUser } from './models';

// BookNest's demo admin credentials, documented in the project README.
export const ADMIN_CREDENTIALS = {
  email: 'admin@booknest.test',
  password: 'Admin123!',
};

export function createAccountData(): NewAccount {
  const id = randomUUID();
  return {
    name: `Test Customer ${id.slice(0, 8)}`,
    email: `customer-${id}@example.test`,
    password: `${randomBytes(12).toString('hex')}A1!`,
  };
}

export class AuthApi {
  constructor(private readonly request: APIRequestContext) {}

  async register(account: NewAccount): Promise<ApiResult<PublicUser | ApiError>> {
    const response = await this.request.post('/api/auth/register', { data: account });
    return { status: response.status(), body: await response.json() as PublicUser | ApiError };
  }

  async login(email: string, password: string): Promise<ApiResult<LoginResponse | ApiError>> {
    const response = await this.request.post('/api/auth/login', {
      data: { email, password },
    });
    return { status: response.status(), body: await response.json() as LoginResponse | ApiError };
  }
}
