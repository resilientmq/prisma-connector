---
title: Models and fields
summary: Fields, keys and indexes of the three models.
order: 30
---

| Model | Default table |
|---|---|
| `ResilientMqInboxEvent` | `resilientmq_inbox_events` |
| `ResilientMqOutboxEvent` | `resilientmq_outbox_events` |
| `ResilientMqMetricEvent` (optional) | `resilientmq_metric_events` |

Every model has `id` (`cuid()`) and `namespace`.

## Inbox

`serviceId`, `messageId`, `type?`, `payloadJson`, `routingKey?`, `propertiesJson?`, `status`, `attempt`, `instanceId?`, `fencingToken?`, `leaseExpiresAt?`, `lastAttemptAt?`, `completedAt?`, `errorName?`, `errorMessage?`, `errorStack?`, `createdAt`, `updatedAt`.

Unique: `namespace, serviceId, messageId`. Index: `namespace, status, leaseExpiresAt`.

## Outbox

`messageId`, `type?`, `payloadJson`, `routingKey?`, `propertiesJson?`, `status`, `attempt`, `serviceId?`, `instanceId?`, `fencingToken?`, `leaseExpiresAt?`, `nextAttemptAt?`, `lastAttemptAt?`, `publishedAt?`, `errorName?`, `errorMessage?`, `errorStack?`, `createdAt`, `updatedAt`.

Unique: `namespace, messageId`. Index: `namespace, status, nextAttemptAt, leaseExpiresAt`.

## Metrics

`name`, `timestamp`, `messageId?`, `serviceId?`, `instanceId?`, `attempt?`, `durationMs?`, `errorName?`, `createdAt`.

Indexes: `namespace, timestamp` and `namespace, name, timestamp`.

## By provider

| Provider | Payload and properties | Error fields |
|---|---|---|
| PostgreSQL | `Json @db.JsonB` | `String` |
| MySQL and MariaDB | `Json` | `errorMessage` `@db.Text`, `errorStack` `@db.LongText` |
| SQLite | `Json` | `String` |

Reference files are in the `prisma/` folder of the package. MongoDB and other providers are refused.

Error names are cut at 255 characters, messages at 8192 and stacks at 32768.
