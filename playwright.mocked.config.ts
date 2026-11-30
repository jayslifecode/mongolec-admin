import { defineConfig, devices } from '@playwright/test'

/**
 * Browser tests that need no API or sign-in: every GraphQL request is answered by the test
 * (see e2e-mocked/mock-graphql.ts). Run against a production build:
 *   npx next build --turbopack && npx next start -p 3200
 *   ADMIN_BASE_URL=http://localhost:3200 npx playwright test -c playwright.mocked.config.ts
 */
export default defineConfig({
  testDir: './e2e-mocked',
  fullyParallel: true,
  retries: 0,
  timeout: 60_000,
  workers: 3,
  reporter: [['list']],
  preserveOutput: 'failures-only',
  use: {
    baseURL: process.env.ADMIN_BASE_URL ?? 'http://localhost:3200',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'light', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, colorScheme: 'light' } },
    {
      name: 'dark',
      testMatch: /smoke\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, colorScheme: 'dark' },
    },
    {
      name: 'mobile',
      testMatch: /smoke\.spec\.ts/,
      use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } },
    },
  ],
})
