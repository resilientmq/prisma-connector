---
title: Errors
summary: The errors that the connector throws.
order: 40
---

| Message | Cause |
|---|---|
| `Prisma event store namespace must not be empty` | Blank `namespace` |
| `Prisma event store namespace must be a string` | `/v8` |
| `Prisma client does not expose the required model delegate "…"` | Model missing from the client |
| `Event payload is not JSON serializable…` | `TypeError`. Also for `properties` |
| `Invalid Unix timestamp: …` | `RangeError` |
| `Prisma returned an invalid event row` / `Prisma returned an event row without messageId or payloadJson` | Unexpected row |
| `Prisma returned an invalid lease expiration` | Unexpected lease value |
| `Inbox claim could not stabilize after concurrent deletion` | The row was deleted over and over during a claim |
| `Prisma 8 client does not expose the "…" namespace` | `/v8` |
| `Prisma 8 contract does not expose the ResilientMQ models` | `/v8` |
| `Prisma 8 model does not expose field "…"` | `/v8` |

Unique key errors (`P2002` or `23505`) are handled: `saveEventIfNotExists` returns `false` and a claim goes on to the existing row. Other Prisma errors pass through.

## Command line

The CLI writes `resilientmq-prisma: <message>` to standard error and exits with 1. Messages include `Unknown command`, `Unknown option`, `… requires a value`, `Unsupported Prisma provider`, `No Prisma schema found; …`, `Prisma schema contains only part of the ResilientMQ models; …`, `Existing … model is incompatible; …`, `Existing ResilientMQ … model maps to "…", not "…"`, `MongoDB is not supported by prisma-connector; …`, `Prisma datasource provider "…" is not supported by this release` and `Prisma CLI is not installed in the application`.
