# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.5] - 2026-12-28

### Fixed

- Return from `claimPublishEvent` the event as stored, so that publishing a
  pending identity again sends the content stored first. The direct publication
  now sends the stored JSON, as the pending pass does.

## [0.1.4] - 2026-12-28

### Fixed

- Claim pending events in the same order on every database: rows without
  `nextAttemptAt` come first, also on PostgreSQL, which placed them last.
- Run `prisma format` and `prisma migrate dev` when the application path has a
  space on Windows. `resilientmq-prisma` now starts the Prisma CLI of the
  application with Node.js, without a shell.

## [0.1.3] - 2026-12-28

### Fixed

- Run the `resilientmq-prisma` binary on Linux and macOS. Executed through the
  package manager link, it did nothing and exited with code 0.
- Read the database provider from the `datasource` block, so that a `generator`
  block declared first is no longer mistaken for it.
- Return stored strings unchanged. A string payload such as `"123"` came back as
  the number `123`.
- Reject a `namespace` that is not a string in the Prisma 8 entry point.

### Documentation

- Rewrite the documentation under `docs/`, in English and Spanish, and shorten the README.

## [0.1.2] - 2026-12-27

### Security

- Update the development dependencies with known vulnerabilities:
  `vite`, `vitest`, `cross-spawn`, `fast-uri`, `mariadb`, `mysql2`, `effect`,
  `source-map-js` and `semver`.
- No change in the published code or in its dependencies.

### Fixed

- Create a missing package version tag after successful default-branch CI and
  explicitly dispatch the OIDC release workflow from that tag.

## [0.1.1] - 2026-08-28

### Added

- Professional package and runtime badges, navigation, and a dynamic contributor
  gallery in the README.

### Fixed

- Store payloads and AMQP properties directly in native JSON columns instead of
  wrapping every value inside an artificial `{value: ...}` object.
- Omit absent AMQP properties so nullable JSON columns store database `NULL`
  rather than `{absent: true}`.
- Preserve read compatibility with rows written by the 0.1.0 envelope and the
  earlier JSON-string representation.

## [0.1.0] - 2026-08-27

### Added

- Prisma 6.19 and Prisma 7 inbox and outbox stores implementing the atomic
  lease and fencing contracts from `@resilientmq/core` 3.
- Idempotent schema installer for single-file and multi-file Prisma schemas.
- Explicit, opt-in development migration execution.
- Provider-neutral event serialization and namespace isolation.
- Concurrent claim, expired lease, stale owner, delayed retry, and packaging
  test coverage.
- Real integration coverage for SQLite, PostgreSQL, and MariaDB.
- Experimental Prisma 8 PostgreSQL collection bridge and contract models.
- Object-oriented factories for the stable and experimental stores, plus an
  object-oriented schema manager and injectable CLI.
- Unit coverage above 90% for statements, lines, and functions, with edge-case
  coverage for serialization, timestamps, schema discovery, and CLI execution.
- Clean-checkout type checking that generates and validates integration clients
  before checking database-specific test types.
- Datasource-driven native JSON models for PostgreSQL, MySQL/MariaDB, and SQLite.
- Optional persisted metric facts with a shared bounded buffer and ready-to-use
  consumer and publisher configuration bindings.
- Physical inbox, outbox, and metrics table mappings configurable during schema
  installation without renaming Prisma models or delegates.
- Persistence model and production schema rollout documentation.
- npm trusted publishing workflow using GitHub OIDC and provenance.

[Unreleased]: https://github.com/resilientmq/prisma-connector/compare/v0.1.1...HEAD
[0.1.1]: https://github.com/resilientmq/prisma-connector/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/resilientmq/prisma-connector/releases/tag/v0.1.0
