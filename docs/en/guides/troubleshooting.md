---
title: Troubleshooting
summary: Error messages and symptoms, and what to do.
order: 100
---

## `Prisma datasource provider "prisma-client" is not supported by this release`

The command reads the first `provider` it finds in the schema file, which is the one of the `generator` block when that block comes first. Move the `datasource` block above the `generator` block. Or print the models and append them yourself:

```bash
node node_modules/@resilientmq/prisma-connector/dist/cli.js schema print --provider postgresql >> prisma/schema.prisma
```

On Windows PowerShell, `>>` can write UTF-16. Use Git Bash or paste the output by hand. Add `--metrics` for the metrics model.

The same order rule applies to `schema check` when a model is missing.

## The command prints nothing and exits with 0

On Linux and macOS, use `node node_modules/@resilientmq/prisma-connector/dist/cli.js`. See [Add the models](page:guides/install-the-schema).

## `Prisma client does not expose the required model delegate "resilientMqInboxEvent"`

The client was generated before the models were added, or the models have other names. Run `npx prisma generate`, or set [the names](page:guides/use-custom-model-names).

## `Prisma CLI is not installed in the application`

`init` needs `prisma` in the `node_modules` of the current folder.

## `Could not find a declaration file for module 'better-sqlite3'`

Install `@types/better-sqlite3`.

For consumer and publisher problems, see the [core troubleshooting](https://github.com/resilientmq/core/blob/master/docs/en/guides/troubleshooting.md).
