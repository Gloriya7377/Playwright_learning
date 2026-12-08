import { defineConfig, devices } from '@playwright/test';

const externalBaseURL = process.env.BASE_URL?.trim();
const baseURL = externalBaseURL || 'http://localhost:3003';
const webServer = externalBaseURL
  ? undefined
  : {
      command: 'node app/server.mjs',
      url: `${baseURL}/api/health`,
      reuseExistingServer: false,
    };

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'html',
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer,
  projects: [
    {
      name: 'chrome',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      testDir: './tests/ui',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: { baseURL },
    },
  ],
});
