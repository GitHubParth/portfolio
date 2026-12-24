import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  workers: 2,
  reporter: 'list',
  use: { baseURL: 'http://localhost:3210', launchOptions: { args: ['--enable-gpu', '--ignore-gpu-blocklist'] } },
  webServer: { command: 'npm run build && npx next start -p 3210', url: 'http://localhost:3210', reuseExistingServer: true, timeout: 180_000 },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
})
