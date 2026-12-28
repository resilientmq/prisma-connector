---
title: Use Prisma 8 (experimental)
summary: The separate entry point for the Prisma 8 ORM on PostgreSQL.
order: 50
---

The entry point `@resilientmq/prisma-connector/v8` is experimental. It works on PostgreSQL only, uses the collection API of `@prisma/orm-postgres` and has no metrics table.

1. Add the models of `node_modules/@resilientmq/prisma-connector/prisma/v8/resilientmq.prisma` to your Prisma 8 contract and emit it.
2. Create the stores with your client.

```ts
import {ResilientConsumer} from '@resilientmq/core';
import {createPrisma8PostgresEventStores, type Prisma8ClientLike} from '@resilientmq/prisma-connector/v8';
import {and, or} from '@prisma/orm-postgres/orm-client';

export function createConsumer(db: Prisma8ClientLike): ResilientConsumer {
    const stores = createPrisma8PostgresEventStores({
        client: db,
        namespace: 'shop',
        operators: {and, or}
    });
    return new ResilientConsumer({
        connection: 'amqp://localhost',
        consumeQueue: {queue: 'orders'},
        eventsToProcess: [{type: 'order.created', handler: async () => {}}],
        ...stores.consumerOptions
    });
}
```

`databaseNamespace` is the schema of the models, `public` by default. The `namespace` value must be a string. Unlike the stable entry point, this one accepts a blank value, so do not pass one.

The package accepts `@prisma/orm-postgres` `>=8.0.0-0 <9`. Its tests use a stand-in for the Prisma 8 client, so test it with your database and pin exact versions.
