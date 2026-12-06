import { defineConfig } from '@playwright/test';
import os from 'node:os';
import path from 'node:path';

const PORT = 4127;
const DB = path.join(os.tmpdir(), `time30-e2e-${Date.now()}.db`);

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  reporter: [['list'], ['json', { outputFile: '../docs/TIME-30/testing/results/playwright.json' }]],
  use: { baseURL: `http://127.0.0.1:${PORT}` },
  webServer: {
    command: 'node --no-warnings server.js',
    cwd: '../timetable-app',
    url: `http://127.0.0.1:${PORT}`,
    env: { PORT: String(PORT), DB_FILE: DB },
    reuseExistingServer: false,
  },
});
