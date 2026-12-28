---
title: Installation
summary: What your application needs and how to install, update and remove the connector.
order: 10
---

## Requirements

| What | Notes |
|---|---|
| Node.js 20.19 or later | |
| `@resilientmq/core` 3.x | Peer dependency |
| `@prisma/client` 6.19 to 7.x | Peer dependency of the package root. Prisma 8 is only for the [experimental entry point](page:guides/use-prisma-8) |
| `prisma` CLI | The same major as the client |
| Database | PostgreSQL, MySQL, MariaDB or SQLite |

Prisma 7 needs a driver adapter for your database. The package is an ES module only. Use `import`.

## Install

```bash
npm install @resilientmq/core @resilientmq/prisma-connector @prisma/client@7
npm install -D prisma@7
```

Add the driver adapter of your database, for example `@prisma/adapter-pg` or `@prisma/adapter-better-sqlite3`.

> [!IMPORTANT]
> Give the major version of Prisma. The newest `prisma` release is 8, which the package root does not support.

**Expected result:** `import {createPrismaEventStores} from '@resilientmq/prisma-connector'` resolves.

## Update

```bash
npm install @resilientmq/prisma-connector@latest
```

Read the [changelog](https://github.com/resilientmq/prisma-connector/blob/main/CHANGELOG.md), then run [the schema check](page:guides/install-the-schema).

## Remove

```bash
npm uninstall @resilientmq/prisma-connector
```

The models stay in your schema and the tables in your database. Removing them is a separate, destructive migration. Do it only after no application uses the connector.
