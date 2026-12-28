---
title: Primer uso
summary: Un proyecto con SQLite que consume y publica un mensaje con inbox y outbox guardados.
order: 20
---

Necesitas RabbitMQ, por ejemplo `docker run -d -p 5672:5672 rabbitmq:4-management-alpine`.

1. Crea el proyecto.

   ```bash
   npm init -y
   npm pkg set type=module
   npm install @resilientmq/core @resilientmq/prisma-connector @prisma/client@7 @prisma/adapter-better-sqlite3@7
   npm install -D prisma@7 typescript@6 @types/node @types/better-sqlite3
   ```

2. Crea `prisma/schema.prisma`. Deja el bloque `datasource` en primer lugar (ver [Solución de problemas](page:guides/troubleshooting)).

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

3. Crea `prisma.config.ts`.

   ```ts
   import {defineConfig} from 'prisma/config';

   export default defineConfig({
       schema: 'prisma/schema.prisma',
       datasource: {url: process.env.DATABASE_URL ?? 'file:./dev.db'}
   });
   ```

4. Añade los modelos, crea las tablas y genera el cliente.

   ```bash
   node node_modules/@resilientmq/prisma-connector/dist/cli.js init --metrics
   npx prisma migrate dev --name add_resilientmq_event_store
   npx prisma generate
   ```

5. Guarda esto como `app.ts`.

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

6. Compílalo y ejecútalo.

   ```bash
   npx tsc --target es2022 --module nodenext --strict --types node --rootDir . --outDir out app.ts
   node out/app.js
   ```

**Resultado esperado:** el programa imprime `order { orderId: 'order-1' }` y termina.

El publicador guardó el evento en `resilientmq_outbox_events`, lo reclamó, lo publicó y lo marcó `PUBLISHED`. El consumidor lo reclamó en `resilientmq_inbox_events` y lo marcó `DONE`. Los eventos de métrica están en `resilientmq_metric_events`.
