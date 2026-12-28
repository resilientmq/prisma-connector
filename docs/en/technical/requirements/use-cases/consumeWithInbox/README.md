---
id: UC-001
name: consumeWithInbox
title: Consume with a stored inbox
actor: Developer
package: Persistence
status: draft
origin: code
sourceOfTruth: code
requirement: RF-001
layout: single
includes:
extends:
entryPoints: createPrismaEventStores, PrismaEventStoreFactory, PrismaConsumerEventStore, v8/createPrisma8PostgresEventStores, v8/Prisma8PostgresEventStoreFactory
interface:
---

# UC-001 Consume with a stored inbox

Goal: consume events while completed duplicates are remembered in the database.

| Field | Value |
| --- | --- |
| Actor | Developer |
| Level | User goal |
| Evidence | `src/index.ts:59`, `src/consumer-store.ts:71`, `src/consumer-store.ts:132` |

## Preconditions

- The models and their unique keys are in the database.
- The application owns a connected Prisma client.

## Postconditions

- Success: the handler ran and the row is `DONE`.
- Failure: the row is `RETRY` or `ERROR`, or stays `PROCESSING` until its lease expires.

## Main flow

| Step | Actor | System |
| --- | --- | --- |
| 1 | Creates the stores with the client and a namespace | Checks the namespace and the delegates |
| 2 | Passes `consumerOptions` to `ResilientConsumer` and starts it | Claims each event, and writes the result |

## Alternative flows

| ID | Starts at step | Condition | Behaviour | Ends |
| --- | --- | --- | --- | --- |
| A1 | 1 | Blank namespace or missing delegate | Throws an error | Ends |
| A2 | 2 | The row is `DONE` or `ERROR` | Returns `completed` | Step 2 |
| A3 | 2 | Another owner has a live lease | Returns `busy` | Step 2 |
| A4 | 2 | The token no longer matches | The transition returns `false` | Step 2 |

Rules: RN-001, RN-002, RN-003, RN-005.

## Specification

![Specification of consumeWithInbox](./specification.svg)

```plantuml specification
@startuml
!theme plain
hide empty description
top to bottom direction
state "consumeWithInbox" as consumeWithInbox {
  state "Developer turn" as ActorTurn
  state configured <<choice>>
  state "Consuming" as Consuming
  state claim <<choice>>
  [*] -down[bold]-> ActorTurn
  ActorTurn -down[bold]-> configured : createPrismaEventStores()
  configured -down[bold]-> Consuming : [valid]
  configured -right[dashed]-> [*] : error: [bad input] A1
  Consuming -down[bold]-> claim : delivery
  claim -up[bold]-> Consuming : acquired
  claim -up[dashed]-> Consuming : completed A2\nbusy A3\nerror: token lost A4
  Consuming -down[bold]-> [*] : stop()
}
@enduml
```

## Analysis

| Class | Stereotype | Handles | Flows |
| --- | --- | --- | --- |
| `PrismaEventStoreFactory` | control | Configuration | A1 |
| `PrismaConsumerEventStore` | boundary | The database | A2, A3, A4 |

## Design

![Sequence of consumeWithInbox](./sequence.svg)

```plantuml sequence
@startuml
!theme plain
skinparam maxMessageSize 170
skinparam wrapWidth 190
participant "ResilientConsumer" as C
participant "PrismaConsumerEventStore" as S
participant "Delegate" as D
[-> C : start() (A1: factory)
C -> S : claimConsumeEvent()
S -> D : create
alt new row
  S --> C : acquired
else unique key error
  S -> D : updateMany
  S --> C : acquired / completed (A2) / busy (A3)
end
C -> S : transitionConsumeEvent()
S -> D : updateMany with token
S --> C : true / false (A4)
@enduml
```

| Element | Kind | Code target | Flows |
| --- | --- | --- | --- |
| `resolveStoreOptions()` | Function | `internal/delegate.ts` | A1 |
| `claimConsumeEvent()` | Method | `PrismaConsumerEventStore` | A2, A3 |
| `transitionConsumeEvent()` | Method | `PrismaConsumerEventStore` | A4 |

## Implementation

| Element | Location | Verified |
| --- | --- | --- |
| `createPrismaEventStores` | `src/index.ts:59` | read |
| `resolveStoreOptions` | `src/internal/delegate.ts:21` | read |
| `claimConsumeEvent` | `src/consumer-store.ts:71` | read |
| `transitionConsumeEvent` | `src/consumer-store.ts:132` | read |
| `Prisma8PostgresEventStoreFactory` | `src/v8/index.ts:87` | read |

## Tests

| Test | Covers | Location | Result |
| --- | --- | --- | --- |
| TC-001 Empty namespace or missing delegate | A1 | `test/factory.test.ts:20` | passed |
| TC-002 Terminal events are completed | A2 | `test/consumer-store.test.ts:53` | passed |
| TC-003 One owner under concurrent claims | A3 | `test/consumer-store.test.ts:8` | passed |
| TC-004 A stale token is rejected | A4 | `test/consumer-store.test.ts:23` | passed |
