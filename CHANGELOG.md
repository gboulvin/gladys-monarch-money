# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-16

### Added

- First version of the Monarch Money integration, created from the Gladys JavaScript template: a summary device (net worth, assets, liabilities, monthly income, expenses and savings) and one balance device per account, read from Monarch Money (cloud, read-only, session token).
- Scene triggers `balance_changed` and `net_worth_changed`, scene action `refresh_data`, dashboard widget `finance_overview`, and a "Test the connection" button.
- Descriptions and texts in English, French, German and Spanish, and a drawn cover image.

### Removed

- The template demo devices (weather station, plug, light, switch, motion sensor, camera), the Open-Meteo example and their manifest entries, tests and documentation.

### Changed

- `@gladysassistant/integration-sdk` checked: 0.16.1 is already the latest version.

[Unreleased]: https://github.com/gboulvin/gladys-monarch-money/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-monarch-money/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-monarch-money/releases/tag/v1.1.0
