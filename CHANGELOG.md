# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned
- Request assertions for `mockNetwork`
- `retry` as a Playwright fixture

## [0.1.0] - 2026-06-01

### Added
- `mockNetwork` — declarative, first-match-wins request mocking (glob or RegExp)
- `retry` / `computeBackoff` — exponential-backoff retry for flaky async steps
- `assertAccessible` / `getAccessibilityViolations` — axe-core accessibility assertions
- `formatViolations` — readable accessibility failure reports
- `screenshotName` — deterministic, filesystem-safe baseline names
- Vitest unit tests for all pure logic and a runnable Playwright example suite
- GitHub Actions CI

[Unreleased]: https://github.com/fkhb90/playwright-test-utils/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/fkhb90/playwright-test-utils/releases/tag/v0.1.0
