---
title: Add the models to your schema
summary: Install, check and deploy the models.
order: 20
---

The commands below run the file of the CLI with `node`. This works on every system.

> [!WARNING]
> On Linux and macOS, `npx resilientmq-prisma` does nothing and exits with code 0 in version 0.1.2. A check in CI would pass without checking. Use the `node` form.

## Add the models

```bash
node node_modules/@resilientmq/prisma-connector/dist/cli.js init --metrics
```

It adds the inbox and outbox models, and the metrics model with `--metrics`, then runs `prisma format`. Run it again safely. It never creates a migration unless you pass `--migrate`.

The models match your provider: `JSONB` on PostgreSQL, `TEXT` and `LONGTEXT` for errors on MySQL and MariaDB.

## Change the table names

```bash
node node_modules/@resilientmq/prisma-connector/dist/cli.js init --metrics --inbox-table app_event_inbox --outbox-table app_event_outbox --metrics-table app_resilience_metrics
```

The model names and the client delegates do not change.

## Migrate

1. Run `init` in development.
2. Create the migration with `npx prisma migrate dev --name add_resilientmq_event_store`, then run `npx prisma generate`.
3. Review and commit the schema and the migration.
4. Run the check in CI.

   ```bash
   node node_modules/@resilientmq/prisma-connector/dist/cli.js schema check --schema ./prisma/schema.prisma
   ```

5. Run `npx prisma migrate deploy` before you start code that uses the connector.

You do not need to delete the tables to roll back application code.

## What the check verifies

The models exist in the target file and have the main fields. It does not compare types, indexes or unique keys. Do not remove the unique keys: claims depend on them.

If only one of the inbox and outbox models exists, or an existing model lacks a field, the command stops and changes nothing.

## Multi-file schemas

With `--schema` set to a directory, the models go to `resilientmq.prisma` in it. Only that file is searched for existing models.

## From code

```ts
import {PrismaSchemaManager, getResilientMqPrismaModels} from '@resilientmq/prisma-connector/schema';

const manager = new PrismaSchemaManager({cwd: process.cwd()});
const path = manager.resolveSchemaPath('prisma/schema.prisma');
const update = manager.prepareUpdate(path, {metrics: true});

console.log(update.changed, update.addedModels);
console.log(getResilientMqPrismaModels({provider: 'postgresql', metrics: true}));
```
