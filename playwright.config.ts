import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: false,
  workers: 1,
  reporter: 'line',
  use: { baseURL: process.env.CF01_TEST_ORIGIN },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 950 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
});
