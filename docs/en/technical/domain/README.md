---
id: DOM
status: draft
origin: code
sourceOfTruth: code
---

# Domain model

What the connector adds to the model of the core: the rows it keeps. Terms are defined in the [glossary](./glossary.md).

![Domain model](./domain-model.svg)

## Inbox row

![States of an inbox row](./entity-states/inbox.svg)

## Outbox row

![States of an outbox row](./entity-states/outbox.svg)

## Business rules

| ID | Rule | Entities | Source |
| --- | --- | --- | --- |
| RN-001 | An inbox row is unique by `namespace`, `serviceId` and `messageId`; an outbox row by `namespace` and `messageId` | ResilientMqInboxEvent, ResilientMqOutboxEvent | `src/schema/templates.ts:92` |
| RN-002 | A claim of an existing row is one conditional update that writes a new token | Lease | `src/consumer-store.ts:71` |
| RN-003 | An inbox transition applies only to a `PROCESSING` row with the same identity, `instanceId` and `fencingToken` | ResilientMqInboxEvent | `src/consumer-store.ts:132` |
| RN-004 | An outbox transition applies only to a `PUBLISHING` row with the same owner and token | ResilientMqOutboxEvent | `src/publisher-store.ts:128` |
| RN-005 | A unique key error means that the row already exists | ResilientMqInboxEvent, ResilientMqOutboxEvent | `src/internal/serialization.ts:60` |
| RN-006 | Payload and properties are stored as JSON | ResilientMqInboxEvent, ResilientMqOutboxEvent | `src/internal/serialization.ts:14` |
