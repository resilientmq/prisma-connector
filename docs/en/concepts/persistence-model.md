---
title: How events are stored
summary: Identities, state changes, leases, fencing and recovery.
order: 10
---

The connector uses conditional updates of the database as compare-and-swap operations. It does not use a lock in memory.

## Identity

| Store | Unique key | Owner of an active claim |
|---|---|---|
| Inbox | `namespace`, `serviceId`, `messageId` | `instanceId`, `fencingToken`, `leaseExpiresAt` |
| Outbox | `namespace`, `messageId` | `serviceId`, `instanceId`, `fencingToken`, `leaseExpiresAt` |

The core sends the store a hash of the configured `serviceId` and queue. `instanceId` and `fencingToken` change each time the owner changes.

Use the same `namespace` in all replicas of one deployment, and another one for each application that can reuse message ids.

## Inbox

A new event is inserted as `PROCESSING` with a lease. When the insert hits the unique key, one conditional update takes the row if it is `RECEIVED`, `RETRY`, or `PROCESSING` with an expired lease. A `DONE` or `ERROR` row returns `completed`. A live lease returns `busy`. Only the owner of the current fencing token can finish or release the row.

## Outbox

The first content saved under a namespace and `messageId` wins. Publishing it again while it is pending sends the stored event, also in the direct publication.

New events are `PENDING_PUBLICATION`. A publisher changes a ready row to `PUBLISHING` with a new lease and token. A pending pass reads up to 8 times the batch size of candidates, then claims them one at a time, so two replicas do not get the same row. Candidates are ordered by `nextAttemptAt` and `createdAt`; rows that never failed have no `nextAttemptAt` and come first on every database. A confirm moves the row to `PUBLISHED`. A failure moves it to `PUBLICATION_ERROR` with `nextAttemptAt`, and nothing claims it before that time.

> [!WARNING]
> The pending pass claims every pending row of the namespace. Publishers with different destinations need different namespaces.

## Recovery

An expired lease is taken only when something asks for it: a new delivery or a new pending pass. If you monitor old active rows, compare `leaseExpiresAt`.

## Database operations

The claim and transition methods use `create`, `findFirst`, `findMany`, `updateMany` and `deleteMany` of the model delegates. The connector does not use `$connect`, `$disconnect` or transactions.

## JSON

The payload and the AMQP properties are stored as JSON values, not as text and not inside a wrapper. Rows written by version 0.1.0 with `{value: ...}` can still be read.

The values must be serializable to JSON. A `Date` comes back as a string.

A string is returned as the same string, also when it holds JSON text such as `"123"`.

## Metric rows

The metrics table holds one row per metric event, without payloads and without error stacks. It is only for observation. A lost metric never changes how an event is handled.
