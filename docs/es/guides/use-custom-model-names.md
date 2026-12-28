---
title: Usar otros nombres de modelo
summary: Indicar al conector los nombres de delegado cuando renombras los modelos.
order: 40
---

El conector espera los delegados `resilientMqInboxEvent`, `resilientMqOutboxEvent` y `resilientMqMetricEvent`. Si renombras los modelos en tu esquema, indica los nombres.

```ts
import {PrismaEventStoreFactory, type PrismaClientLike} from '@resilientmq/prisma-connector';

export function createFactory(client: PrismaClientLike): PrismaEventStoreFactory {
    return new PrismaEventStoreFactory({
        client,
        namespace: 'shop',
        models: {inbox: 'appInbox', outbox: 'appOutbox', metrics: 'appMetric'}
    });
}
```

Los nombres de tabla que pone la CLI solo cambian `@@map` y no necesitan ajuste. La CLI y `schema check` buscan los nombres de modelo originales, así que no reconocen modelos renombrados.
