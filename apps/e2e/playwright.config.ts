import { defineConfig, devices } from '@playwright/test'

import { SITE_URL } from './support/config'

export default defineConfig({
	testDir: './tests',
	globalSetup: './support/global-setup.ts',
	globalTeardown: './support/global-teardown.ts',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	workers: 4,
	timeout: 60_000,
	reporter: [['list'], ['html', { open: 'never' }]],
	use: {
		baseURL: SITE_URL,
		channel: 'chrome',
		locale: 'en-US',
		actionTimeout: 10_000,
		screenshot: 'only-on-failure',
		trace: 'retain-on-failure',
		launchOptions: { args: ['--host-resolver-rules=MAP s3 127.0.0.1'] }
	},
	projects: [
		{
			name: 'desktop',
			use: {
				...devices['Desktop Chrome'],
				channel: 'chrome',
				viewport: { width: 1440, height: 900 }
			}
		},
		{
			name: 'mobile',
			testMatch: /(guest|comments)\.spec\.ts/,
			use: { ...devices['Pixel 7'], channel: 'chrome' }
		}
	]
})
