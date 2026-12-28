---
title: API
summary: Every export of the three entry points.
order: 10
---

## `@resilientmq/prisma-connector`

| Export | What it is |
|---|---|
| `createPrismaEventStores(options)` | Returns `PrismaEventStores` |
| `PrismaEventStoreFactory` | `createConsumerStore()`, `createPublisherStore()`, `createMetricsSink()`, `createEventStores()`. Each store call returns a new store |
| `PrismaConsumerEventStore` | `new (delegate, namespace)` |
| `PrismaPublisherEventStore` | `new (delegate, namespace)` |
| `PrismaMetricsSink` | `new (delegate, namespace)`, a `MetricsSink` that writes one row per event |
| `OUTBOX_CLAIMED_STATUS` | `'PUBLISHING'` |

### `PrismaEventStoreOptions`

| Option | Default | Description |
|---|---|---|
| `client` | required | Your Prisma client. Typed as `PrismaClientLike` |
| `namespace` | required, not blank | Partition of the events |
| `models` | `resilientMqInboxEvent`, `resilientMqOutboxEvent`, `resilientMqMetricEvent` | `inbox`, `outbox`, `metrics` delegate names |
| `metrics` | `false` | `true`, or `{bufferCapacity, batchSize}` (10000 and 100) |

### `PrismaEventStores`

`consumer`, `publisher`, `metricsSink` (only with metrics), `consumerOptions` and `publisherOptions` (`{store, metricsSink?}`).

### Store methods

`PrismaConsumerEventStore` implements `ConsumerEventStore`. It also has `getEventsByStatus` and `batchUpdateEventStatus`. The methods without a claim (`saveEvent`, `getEvent`, `updateEventStatus`, `deleteEvent` and those two) only see rows with the service id `__legacy__`, not the rows of claims.

`PrismaPublisherEventStore` implements `DistributedPublisherEventStore`. It also has `getPendingEvents(status, limit = 100)`, `getEventsByStatus` (at most 100) and `batchUpdateEventStatus`.

### Types

`PrismaEventStoreOptions`, `PrismaEventStores`, `PrismaMetricsOptions`, `PrismaModelNames`, `PrismaModelDelegate`, `PrismaBatchPayload`, `PrismaClientLike`.

## `@resilientmq/prisma-connector/schema`

| Export | What it does |
|---|---|
| `PrismaSchemaManager` | `new ({cwd?})` with `resolveSchemaPath(schema?)`, `prepareUpdate(path, options?)` and `update(path, options?)` |
| `resolvePrismaSchemaPath({cwd?, schema?})` | Finds the schema |
| `preparePrismaSchemaUpdate(path, options?)` | Computes the change. Writes nothing |
| `updatePrismaSchema(path, options?)` | Writes the change |
| `getResilientMqPrismaModels(providerOrOptions?)` | The models as text |
| `getResilientMqPrismaModel(name, options?)` | One model |
| `RESILIENTMQ_MODEL_NAMES`, `RESILIENTMQ_METRICS_MODEL_NAME`, `RESILIENTMQ_PRISMA_MODELS` | Constants |

The install options are `metrics` and `tables` (`inbox`, `outbox`, `metrics`). The render options add `provider` (`postgresql`, `mysql` or `sqlite`). A `PrismaSchemaUpdate` has `path`, `before`, `after`, `changed` and `addedModels`.

Types: `PrismaSchemaUpdate`, `PrismaSchemaInstallOptions`, `ResolvePrismaSchemaOptions`, `ResilientMqPrismaSchemaOptions`, `ResilientMqPrismaTableNames`, `SupportedPrismaProvider`.

## `@resilientmq/prisma-connector/v8`

`createPrisma8PostgresEventStores(options)` and `Prisma8PostgresEventStoreFactory` (`createConsumerStore`, `createPublisherStore`, `createEventStores`). Options: `client`, `namespace`, `databaseNamespace` (`public`) and `operators` (`{and, or}`).

Types: `Prisma8EventStoreOptions`, `Prisma8ClientLike`, `Prisma8CollectionLike`, `Prisma8FieldAccessor`, `Prisma8LogicalOperators`, `Prisma8Expression`.
