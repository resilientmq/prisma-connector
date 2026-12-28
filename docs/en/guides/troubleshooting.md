---
title: Troubleshooting
summary: Error messages and symptoms, and what to do.
order: 100
---

## `Prisma client does not expose the required model delegate "resilientMqInboxEvent"`

The client was generated before the models were added, or the models have other names. Run `npx prisma generate`, or set [the names](page:guides/use-custom-model-names).

## `Prisma CLI is not installed in the application`

`init` needs `prisma` in the `node_modules` of the current folder.

## `Could not find a declaration file for module 'better-sqlite3'`

Install `@types/better-sqlite3`.

For consumer and publisher problems, see the [core troubleshooting](https://github.com/resilientmq/core/blob/master/docs/en/guides/troubleshooting.md).
