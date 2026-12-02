import { defineVitestConfig } from '@nuxt/test-utils/config'

export default defineVitestConfig({
  test: {
    environment: 'nuxt',
    passWithNoTests: true,
    hookTimeout: 60_000,
    testTimeout: 30_000,
  },
})
