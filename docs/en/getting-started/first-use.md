---
title: First use
summary: A SQLite project that consumes and publishes one message with a stored inbox and outbox.
order: 20
---

You need RabbitMQ, for example `docker run -d -p 5672:5672 rabbitmq:4-management-alpine`.

1. Create the project.

   ```bash
   npm init -y
   npm pkg set type=module
   npm install @resilientmq/core @resilientmq/prisma-connector @prisma/client@7 @prisma/adapter-better-sqlite3@7
   npm install -D prisma@7 typescript@6 @types/node @types/better-sqlite3
   ```

2. Create `prisma/schema.prisma`. Keep the `datasource` block first (see [Troubleshooting](page:guides/troubleshooting)).

   ```prisma
   datasource db {
     provider = "sqlite"
   }

   generator client {
     provider = "prisma-client"
     output   = "../generated/prisma"
     importFileExtension = "js"
   }
   ```

3. Create `prisma.config.ts`.

   ```ts
   import {defineConfig} from 'prisma/config';

   export default defineConfig({
       schema: 'prisma/schema.prisma',
       datasource: {url: process.env.DATABASE_URL ?? 'file:./dev.db'}
   });
   ```

4. Add the models, create the tables and generate the client.

   ```bash
   node node_modules/@resilientmq/prisma-connector/dist/cli.js init --metrics
   npx prisma migrate dev --name add_resilientmq_event_store
   npx prisma generate
   ```

5. Save this as `app.ts`.

```ts
import {randomUUID} from 'node:crypto';
import {ResilientConsumer, ResilientEventPublisher} from '@resilientmq/core';
import {PrismaEventStoreFactory} from '@resilientmq/prisma-connector';
import {PrismaBetterSqlite3} from '@prisma/adapter-better-sqlite3';
import {PrismaClient} from './generated/prisma/client.js';

const amqp = process.env.AMQP_URL ?? 'amqp://guest:guest@localhost:5672';
const adapter = new PrismaBetterSqlite3({url: process.env.DATABASE_URL ?? 'file:./dev.db'});
const prisma = new PrismaClient({adapter});

const stores = new PrismaEventStoreFactory({client: prisma, namespace: 'shop', metrics: true}).createEventStores();

let finished = (): void => {};
const done = new Promise<void>(resolve => { finished = resolve; });

const consumer = new ResilientConsumer({
    connection: amqp,
    serviceId: 'billing',
    consumeQueue: {queue: 'prisma.orders', options: {durable: true}},
    retryQueue: {queue: 'prisma.orders.retry', ttlMs: 1_000, maxAttempts: 3, options: {durable: true}},
    deadLetterQueue: {queue: 'prisma.orders.dead', options: {durable: true}},
    events: {onSuccess: () => finished()},
    eventsToProcess: [{
        type: 'order.created',
        handler: async event => { console.log('order', event.payload); }
    }],
    ...stores.consumerOptions
});

const publisher = new ResilientEventPublisher({
    connection: amqp,
    serviceId: 'checkout',
    queue: 'prisma.orders',
    ...stores.publisherOptions
});

await consumer.start();
await publisher.publish({messageId: randomUUID(), type: 'order.created', payload: {orderId: 'order-1'}});
await done;

await consumer.stop();
await publisher.disconnect();
await stores.metricsSink?.flush();
await prisma.$disconnect();
```

6. Build and run it.

   ```bash
   npx tsc --target es2022 --module nodenext --strict --types node --rootDir . --outDir out app.ts
   node out/app.js
   ```

**Expected result:** the program prints `order { orderId: 'order-1' }` and exits.

The publisher saved the event in `resilientmq_outbox_events`, claimed it, published it and marked it `PUBLISHED`. The consumer claimed it in `resilientmq_inbox_events` and marked it `DONE`. The metric events are in `resilientmq_metric_events`.
