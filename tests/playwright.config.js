// @ts-check
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './specs',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:8000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { 
        channel: 'chromium',
        headless: true 
      },
    },
  ],
  webServer: {
    command: 'php -S localhost:8000 -t public',
    port: 8000,
    reuseExistingServer: true,
    timeout: 120000,
  },
});