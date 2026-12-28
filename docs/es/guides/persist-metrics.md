---
title: Guardar métricas
summary: Conservar en una tabla los eventos de métrica del consumidor y del publicador.
order: 30
---

Añade el modelo con `init --metrics` y activa `metrics` en la factoría.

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

`stores.consumerOptions` y `stores.publisherOptions` contienen entonces el almacén y un `BufferedMetricsSink` compartido. Expándelos en la configuración del consumidor y del publicador.

Las métricas se escriben en segundo plano. El búfer guarda hasta `bufferCapacity` eventos (10000 por defecto) y descarta el más antiguo cuando está lleno. Los errores de escritura se ignoran.

## Vaciar al parar

Vacía antes de desconectar el cliente.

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

Los contadores de `getMetrics()` van aparte. Activa `metricsEnabled` en el consumidor o el publicador cuando los necesites.
