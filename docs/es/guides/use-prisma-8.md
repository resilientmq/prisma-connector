---
title: Usar Prisma 8 (experimental)
summary: El punto de entrada separado para el ORM de Prisma 8 sobre PostgreSQL.
order: 50
---

El punto de entrada `@resilientmq/prisma-connector/v8` es experimental. Solo funciona con PostgreSQL, usa la API de colecciones de `@prisma/orm-postgres` y no tiene tabla de métricas.

1. Añade a tu contrato de Prisma 8 los modelos de `node_modules/@resilientmq/prisma-connector/prisma/v8/resilientmq.prisma` y emítelo.
2. Crea los almacenes con tu cliente.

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

`databaseNamespace` es el esquema de los modelos, `public` por defecto. El valor de `namespace` debe ser una cadena. A diferencia del punto de entrada estable, este acepta un valor en blanco, así que no lo pases.

El paquete admite `@prisma/orm-postgres` `>=8.0.0-0 <9`. Sus pruebas usan un sustituto del cliente de Prisma 8, así que pruébalo con tu base de datos y fija versiones exactas.
