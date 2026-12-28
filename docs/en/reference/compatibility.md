---
title: Compatibility
summary: Supported versions and how they are tested.
order: 50
---

| Entry point | Prisma | Status | Databases |
|---|---|---|---|
| Package root | 6.19 to 7.x | Stable | PostgreSQL, MySQL, MariaDB, SQLite |
| `/v8` | 8 | Experimental | PostgreSQL |

| What | Versions |
|---|---|
| Node.js | `>=20.19`. CI runs 20.19, 22 and 24 |
| `@resilientmq/core` | `^3.0.0` |
| `@prisma/client` | `>=6.19 <8`, optional peer |
| `@prisma/orm-postgres` | `>=8.0.0-0 <9`, optional peer |
| Module format | ES modules with TypeScript declarations |

The repository tests SQLite, PostgreSQL 17 and MariaDB 11.8, and a compatibility test for Prisma 6. MongoDB is not supported: use `@resilientmq/mongoose-connector`.
