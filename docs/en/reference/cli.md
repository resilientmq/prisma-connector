---
title: Command line
summary: Commands and options of resilientmq-prisma.
order: 20
---

Run it with `node node_modules/@resilientmq/prisma-connector/dist/cli.js <command>`. The package also declares the `resilientmq-prisma` binary, which works on Windows and [not on Linux or macOS](page:guides/install-the-schema).

| Command | What it does | Exit code |
|---|---|---|
| `init` or `schema init` | Adds missing models and runs `prisma format` | 0, or 1 on error |
| `schema check` or `check` | Fails when models are missing or lack fields | 0 or 1 |
| `schema print` or `print` | Prints models. Changes nothing | 0 |
| `help`, `--help`, `-h`, no command | Help | 0 |

| Option | Description |
|---|---|
| `--schema <path>` | Schema file or directory |
| `--migrate` | After `init`, run `prisma migrate dev` |
| `--migration-name <name>` | Default `add_resilientmq_event_store` |
| `--provider <provider>` | For `schema print`: `postgresql`, `mysql`, `sqlite`. Without it, the models have no database types |
| `--metrics` | Include the metrics model |
| `--inbox-table <name>`, `--outbox-table <name>`, `--metrics-table <name>` | Table names. `--metrics-table` implies `--metrics` |

`init` and `schema check` take the provider from the schema, not from `--provider`.

## Which schema

1. `--schema`.
2. `prisma.schema` in `package.json`.
3. A literal `schema: '...'` in `prisma.config.ts`, `.js` or `.mjs`.
4. `prisma/schema.prisma`, then `schema.prisma`.
