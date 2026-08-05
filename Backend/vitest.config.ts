import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    // Dummy-but-valid values so config/env.ts's startup validation
    // passes without requiring a real .env file — nothing in the test
    // suite touches a real database or issues real tokens anyone
    // could use, since every test either exercises pure logic or runs
    // through in-memory fake repositories (see tests/buildTestApp.ts).
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: 'mysql://test:test@localhost:3306/test',
      JWT_SECRET: 'test_jwt_secret_not_for_real_use_00000',
      JWT_REFRESH_SECRET: 'test_refresh_secret_not_for_real_use_11111',
      JWT_EXPIRES_IN: '15m',
      JWT_REFRESH_EXPIRES_IN: '7d',
      COOKIE_SECRET: 'test_cookie_secret_not_for_real_use_22222',
      CLIENT_URL: 'http://localhost:5173',
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      exclude: ['generated/**', 'dist/**', 'prisma/**', '**/*.test.ts'],
    },
  },
})
