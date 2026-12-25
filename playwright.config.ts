import { defineConfig, devices } from '@playwright/test';

const port = 4173;

export default defineConfig({
  testDir: 'e2e/specs',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'phone', use: { ...devices['Pixel 7'] } }],
  webServer: {
    command: 'go run ./cmd/undercover',
    env: { PORT: String(port), WEB_DIR: 'dist' },
    url: `http://localhost:${port}/healthz`,
    reuseExistingServer: false,
  },
});
