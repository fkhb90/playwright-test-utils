# Contributing to playwright-test-utils

Thanks for helping out! This is a small library with a clear split between pure
logic and browser glue — which makes it pleasant to contribute to.

## Development setup

```bash
git clone https://github.com/fkhb90/playwright-test-utils.git
cd playwright-test-utils
npm install
```

## Common tasks

| Command                       | What it does                                         |
| ----------------------------- | ---------------------------------------------------- |
| `npm test`                    | Run the Vitest unit suite (pure logic, no browser)   |
| `npm run test:watch`          | Re-run unit tests on change                          |
| `npm run typecheck`           | Type-check without emitting                          |
| `npm run build`               | Compile TypeScript to `dist/`                        |
| `npx playwright install`      | Install browsers (needed once for the examples)      |
| `npm run example`             | Run the Playwright example specs in a real browser   |

## Architecture convention

Keep **pure logic** (matching, timing, formatting, naming) in its own modules
with no Playwright import, so it stays unit-testable. Browser-facing helpers
should be thin wrappers that use `import type` for Playwright types where
possible. New pure logic **must** come with Vitest tests.

## Conventions

- TypeScript strict mode, 4-space indent, single quotes, semicolons.
- [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, `test:`, `chore:`.
- Never swallow errors — surface them.

## Pull requests

1. Branch: `git checkout -b feat/my-change`
2. Add/update tests; run `npm test` and `npm run typecheck`.
3. Update `CHANGELOG.md` under `[Unreleased]`.
4. Open a PR explaining what changed and why.
