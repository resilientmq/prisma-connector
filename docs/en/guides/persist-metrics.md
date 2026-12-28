---
title: Store metrics
summary: Keep the metric events of the consumer and the publisher in a table.
order: 30
---

Add the model with `init --metrics` and set `metrics` on the factory.

```ts
import {createPrismaEventStores, type PrismaClientLike} from '@resilientmq/prisma-connector';

export function createStores(client: PrismaClientLike) {
    return createPrismaEventStores({
        client,
        namespace: 'shop',
        metrics: {bufferCapacity: 20_000, batchSize: 200}
    });
}
```

`stores.consumerOptions` and `stores.publisherOptions` then contain the store and one shared `BufferedMetricsSink`. Spread them into the configuration of the consumer and the publisher.

Metrics are written in the background. The buffer keeps up to `bufferCapacity` events (10000 by default) and drops the oldest when full. Write errors are ignored.

## Flush at shutdown

Flush before you disconnect the client.

```ts
import type {ResilientConsumer, ResilientEventPublisher} from '@resilientmq/core';
import type {PrismaEventStores} from '@resilientmq/prisma-connector';

export async function shutdown(
    consumer: ResilientConsumer,
    publisher: ResilientEventPublisher,
    stores: PrismaEventStores,
    prisma: {$disconnect(): Promise<void>}
): Promise<void> {
    await consumer.stop();
    await publisher.disconnect();
    await stores.metricsSink?.flush();
    await prisma.$disconnect();
}
```

The counters of `getMetrics()` are separate. Set `metricsEnabled` on the consumer or publisher when you need them.
