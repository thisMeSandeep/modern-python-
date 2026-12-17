import { defineConfig, devices } from '@playwright/test';

// Tests the built site. Run `pnpm build` first.
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 90_000,
  expect: { timeout: 45_000 },
  workers: 3,
  use: { baseURL: 'http://localhost:4329' },
  webServer: {
    // --ignore-lock keeps the server in the foreground, so Playwright can stop it.
    command: 'pnpm astro preview --port 4329 --ignore-lock',
    url: 'http://localhost:4329',
  },
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    { name: 'firefox', use: devices['Desktop Firefox'] },
    { name: 'webkit', use: devices['Desktop Safari'] },
  ],
});
