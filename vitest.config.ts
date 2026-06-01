import { defineConfig } from 'vitest/config';

// Unit tests cover the pure logic only. The Playwright example specs under
// `examples/` are run separately by Playwright (`npm run example`), so we scope
// Vitest to `tests/` to keep the unit run fast and browser-free.
export default defineConfig({
    test: {
        include: ['tests/**/*.test.ts'],
    },
});
