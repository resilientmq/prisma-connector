---
title: API
summary: Todo lo que exportan los tres puntos de entrada.
order: 10
---

## `@resilientmq/prisma-connector`

| Exportación | Qué es |
|---|---|
| `createPrismaEventStores(options)` | Devuelve `PrismaEventStores` |
| `PrismaEventStoreFactory` | `createConsumerStore()`, `createPublisherStore()`, `createMetricsSink()`, `createEventStores()`. Cada llamada de almacén devuelve uno nuevo |
| `PrismaConsumerEventStore` | `new (delegate, namespace)` |
| `PrismaPublisherEventStore` | `new (delegate, namespace)` |
| `PrismaMetricsSink` | `new (delegate, namespace)`, un `MetricsSink` que escribe una fila por evento |
| `OUTBOX_CLAIMED_STATUS` | `'PUBLISHING'` |

### `PrismaEventStoreOptions`

| Opción | Por defecto | Descripción |
|---|---|---|
| `client` | obligatoria | Tu cliente de Prisma. Tipado como `PrismaClientLike` |
| `namespace` | obligatoria, no vacía | Partición de los eventos |
| `models` | `resilientMqInboxEvent`, `resilientMqOutboxEvent`, `resilientMqMetricEvent` | Nombres de delegado `inbox`, `outbox`, `metrics` |
| `metrics` | `false` | `true`, o `{bufferCapacity, batchSize}` (10000 y 100) |

### `PrismaEventStores`

`consumer`, `publisher`, `metricsSink` (solo con métricas), `consumerOptions` y `publisherOptions` (`{store, metricsSink?}`).

### Métodos de los almacenes

`PrismaConsumerEventStore` implementa `ConsumerEventStore`. Tiene además `getEventsByStatus` y `batchUpdateEventStatus`. Los métodos sin reclamación (`saveEvent`, `getEvent`, `updateEventStatus`, `deleteEvent` y esos dos) solo ven las filas con el id de servicio `__legacy__`, no las de las reclamaciones.

`PrismaPublisherEventStore` implementa `DistributedPublisherEventStore`. Tiene además `getPendingEvents(status, limit = 100)`, `getEventsByStatus` (100 como máximo) y `batchUpdateEventStatus`.

### Tipos

`PrismaEventStoreOptions`, `PrismaEventStores`, `PrismaMetricsOptions`, `PrismaModelNames`, `PrismaModelDelegate`, `PrismaBatchPayload`, `PrismaClientLike`.

## `@resilientmq/prisma-connector/schema`

| Exportación | Qué hace |
|---|---|
| `PrismaSchemaManager` | `new ({cwd?})` con `resolveSchemaPath(schema?)`, `prepareUpdate(path, options?)` y `update(path, options?)` |
| `resolvePrismaSchemaPath({cwd?, schema?})` | Localiza el esquema |
| `preparePrismaSchemaUpdate(path, options?)` | Calcula el cambio. No escribe nada |
| `updatePrismaSchema(path, options?)` | Escribe el cambio |
| `getResilientMqPrismaModels(providerOrOptions?)` | Los modelos como texto |
| `getResilientMqPrismaModel(name, options?)` | Un modelo |
| `RESILIENTMQ_MODEL_NAMES`, `RESILIENTMQ_METRICS_MODEL_NAME`, `RESILIENTMQ_PRISMA_MODELS` | Constantes |

Las opciones de instalación son `metrics` y `tables` (`inbox`, `outbox`, `metrics`). Las de generación añaden `provider` (`postgresql`, `mysql` o `sqlite`). Un `PrismaSchemaUpdate` tiene `path`, `before`, `after`, `changed` y `addedModels`.

Tipos: `PrismaSchemaUpdate`, `PrismaSchemaInstallOptions`, `ResolvePrismaSchemaOptions`, `ResilientMqPrismaSchemaOptions`, `ResilientMqPrismaTableNames`, `SupportedPrismaProvider`.

## `@resilientmq/prisma-connector/v8`

`createPrisma8PostgresEventStores(options)` y `Prisma8PostgresEventStoreFactory` (`createConsumerStore`, `createPublisherStore`, `createEventStores`). Opciones: `client`, `namespace`, `databaseNamespace` (`public`) y `operators` (`{and, or}`).

Tipos: `Prisma8EventStoreOptions`, `Prisma8ClientLike`, `Prisma8CollectionLike`, `Prisma8FieldAccessor`, `Prisma8LogicalOperators`, `Prisma8Expression`.
