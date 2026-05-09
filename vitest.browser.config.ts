import { defineConfig, mergeConfig, type UserConfig } from 'vitest/config'

import baseConfig from './vitest.config'

export default mergeConfig(
  baseConfig as UserConfig,
  defineConfig({
    test: {
      browser: {
        enabled: true,
        provider: 'playwright',
        name: 'chromium',
        headless: true,
      },
      // Only run browser-specific tests; exclude node-only conformance tests
      // that use node:fs. No .browser.test.ts files exist yet, so this suite
      // passes trivially until browser-specific tests are authored.
      include: ['test/**/*.browser.test.ts'],
      exclude: ['test/conformance/**', 'test/fixtures/**'],
    },
  })
)
