---
title: Modelos y campos
summary: Campos, claves e índices de los tres modelos.
order: 30
---

| Modelo | Tabla por defecto |
|---|---|
| `ResilientMqInboxEvent` | `resilientmq_inbox_events` |
| `ResilientMqOutboxEvent` | `resilientmq_outbox_events` |
| `ResilientMqMetricEvent` (opcional) | `resilientmq_metric_events` |

Todos los modelos tienen `id` (`cuid()`) y `namespace`.

## Inbox

`serviceId`, `messageId`, `type?`, `payloadJson`, `routingKey?`, `propertiesJson?`, `status`, `attempt`, `instanceId?`, `fencingToken?`, `leaseExpiresAt?`, `lastAttemptAt?`, `completedAt?`, `errorName?`, `errorMessage?`, `errorStack?`, `createdAt`, `updatedAt`.

Única: `namespace, serviceId, messageId`. Índice: `namespace, status, leaseExpiresAt`.

## Outbox

`messageId`, `type?`, `payloadJson`, `routingKey?`, `propertiesJson?`, `status`, `attempt`, `serviceId?`, `instanceId?`, `fencingToken?`, `leaseExpiresAt?`, `nextAttemptAt?`, `lastAttemptAt?`, `publishedAt?`, `errorName?`, `errorMessage?`, `errorStack?`, `createdAt`, `updatedAt`.

Única: `namespace, messageId`. Índice: `namespace, status, nextAttemptAt, leaseExpiresAt`.

## Métricas

`name`, `timestamp`, `messageId?`, `serviceId?`, `instanceId?`, `attempt?`, `durationMs?`, `errorName?`, `createdAt`.

Índices: `namespace, timestamp` y `namespace, name, timestamp`.

## Según el proveedor

| Proveedor | Payload y propiedades | Campos de error |
|---|---|---|
| PostgreSQL | `Json @db.JsonB` | `String` |
| MySQL y MariaDB | `Json` | `errorMessage` `@db.Text`, `errorStack` `@db.LongText` |
| SQLite | `Json` | `String` |

Hay ficheros de referencia en la carpeta `prisma/` del paquete. MongoDB y otros proveedores se rechazan.

Los nombres de error se cortan a 255 caracteres, los mensajes a 8192 y las trazas a 32768.
