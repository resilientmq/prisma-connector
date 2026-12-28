---
title: Use other model names
summary: Tell the connector the delegate names when you rename the models.
order: 40
---

The connector expects the delegates `resilientMqInboxEvent`, `resilientMqOutboxEvent` and `resilientMqMetricEvent`. If you rename the models in your schema, give the names.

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

The table names set by the CLI only change `@@map` and need no override. The CLI and `schema check` look for the original model names, so they do not recognize renamed models.
