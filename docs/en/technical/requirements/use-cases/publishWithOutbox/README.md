---
id: UC-002
name: publishWithOutbox
title: Publish with a stored outbox
actor: Developer
package: Persistence
status: draft
origin: code
sourceOfTruth: code
requirement: RF-002
layout: single
includes:
extends:
entryPoints: PrismaPublisherEventStore
interface:
---

# UC-002 Publish with a stored outbox

Goal: keep each event in the database until RabbitMQ confirms it.

| Field | Value |
| --- | --- |
| Actor | Developer |
| Level | User goal |
| Evidence | `src/publisher-store.ts:30`, `src/publisher-store.ts:80`, `src/publisher-store.ts:116` |

## Preconditions

- Publishers with different destinations use different namespaces.

## Postconditions

- Success: the row is `PUBLISHED`.
- Failure: the row is `PUBLICATION_ERROR` with its next attempt time.

## Main flow

| Step | Actor | System |
| --- | --- | --- |
| 1 | Passes `publisherOptions` to `ResilientEventPublisher` and calls `publish(event)` | Inserts the row, claims it and publishes |
| 2 | Runs a pending pass | Reads candidates, claims them one by one and publishes them |

## Alternative flows

| ID | Starts at step | Condition | Behaviour | Ends |
| --- | --- | --- | --- | --- |
| A1 | 1 | The payload is not JSON | Throws `TypeError` | Ends |
| A2 | 1 | The identity exists | Does not insert; claims it unless it is published or not due | Step 2 |
| A3 | 2 | The publication fails | Releases it with `nextAttemptAt` and the error | Step 2 |
| A4 | 2 | The token no longer matches | The transition returns `false` | Step 2 |

Rules: RN-001, RN-004, RN-005, RN-006.

## Specification

![Specification of publishWithOutbox](./specification.svg)

```plantuml specification
@startuml
!theme plain
hide empty description
top to bottom direction
state "publishWithOutbox" as publishWithOutbox {
  state "Developer turn" as ActorTurn
  state valid <<choice>>
  state "Stored" as Stored
  state outcome <<choice>>
  [*] -down[bold]-> ActorTurn
  ActorTurn -down[bold]-> valid : publish()
  valid -down[bold]-> Stored : [new or known] A2
  valid -right[dashed]-> [*] : error: [not JSON] A1
  Stored -down[bold]-> outcome : claim
  outcome -down[bold]-> [*] : PUBLISHED
  outcome -up[dashed]-> Stored : error: publication A3\nerror: token lost A4
}
@enduml
```

## Analysis

| Class | Stereotype | Handles | Flows |
| --- | --- | --- | --- |
| `PrismaPublisherEventStore` | boundary | The database | A2, A3, A4 |
| `serializeEvent` | control | JSON of the event | A1 |

## Design

![Sequence of publishWithOutbox](./sequence.svg)

```plantuml sequence
@startuml
!theme plain
skinparam maxMessageSize 170
skinparam wrapWidth 190
participant "ResilientEventPublisher" as P
participant "PrismaPublisherEventStore" as S
participant "Delegate" as D
[-> P : publish()
P -> S : saveEventIfNotExists() (A1)
S -> D : create
S --> P : true / false (A2)
P -> S : claimPublishEvent()
S -> D : updateMany
P -> P : publish and confirm
alt confirmed
  P -> S : completePublishedEvent()
  S --> P : true / false (A4)
else failure (A3)
  P -> S : releasePublishEvent()
end
@enduml
```

| Element | Kind | Code target | Flows |
| --- | --- | --- | --- |
| `saveEventIfNotExists()` | Method | `PrismaPublisherEventStore` | A1, A2 |
| `releasePublishEvent()` | Method | `PrismaPublisherEventStore` | A3 |
| `completePublishedEvent()` | Method | `PrismaPublisherEventStore` | A4 |

## Implementation

| Element | Location | Verified |
| --- | --- | --- |
| `saveEventIfNotExists` | `src/publisher-store.ts:30` | read |
| `claimPublishEvent` | `src/publisher-store.ts:80` | read |
| `claimPendingEvents` | `src/publisher-store.ts:116` | read |
| `completePublishedEvent` | `src/publisher-store.ts:137` | read |
| `releasePublishEvent` | `src/publisher-store.ts:156` | read |
| `serializeEvent` | `src/internal/serialization.ts:14` | read |

## Tests

| Test | Covers | Location | Result |
| --- | --- | --- | --- |
| TC-005 Unserializable values | A1 | `test/internal.test.ts:97` | passed |
| TC-006 Idempotent insert | A2 | `test/publisher-store.test.ts:8` | passed |
| TC-007 Retry deadline after a release | A3 | `test/publisher-store.test.ts:62` | passed |
| TC-008 Previous owner is fenced | A4 | `test/publisher-store.test.ts:31` | passed |
