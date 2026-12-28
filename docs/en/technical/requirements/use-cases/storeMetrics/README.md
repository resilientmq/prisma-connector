---
id: UC-005
name: storeMetrics
title: Store metric events
actor: Developer
package: Persistence
status: draft
origin: code
sourceOfTruth: code
requirement: RF-005
layout: single
includes:
extends:
entryPoints: PrismaMetricsSink
interface:
---

# UC-005 Store metric events

Goal: keep the metric events of the consumer and the publisher in a table.

| Field | Value |
| --- | --- |
| Actor | Developer |
| Level | User goal |
| Evidence | `src/index.ts:14`, `src/metrics-sink.ts:13` |

## Preconditions

- The metrics model is in the client.

## Postconditions

- Success: one row per metric event.
- Failure: the metric is lost; messages are not affected.

## Main flow

| Step | Actor | System |
| --- | --- | --- |
| 1 | Sets `metrics` on the factory and spreads the options | Buffers each event and writes it in the background |
| 2 | Calls `metricsSink.flush()` before closing the client | Waits for the buffer |

## Alternative flows

| ID | Starts at step | Condition | Behaviour | Ends |
| --- | --- | --- | --- | --- |
| A1 | 1 | The delegate is missing | Throws an error | Ends |
| A2 | 1 | The write fails or the buffer is full | Drops the event | Step 2 |

## Specification

![Specification of storeMetrics](./specification.svg)

```plantuml specification
@startuml
!theme plain
hide empty description
top to bottom direction
state "storeMetrics" as storeMetrics {
  state "Developer turn" as ActorTurn
  state delegate <<choice>>
  state "Buffering" as Buffering
  [*] -down[bold]-> ActorTurn
  ActorTurn -down[bold]-> delegate : metrics: true
  delegate -down[bold]-> Buffering : [present]
  delegate -right[dashed]-> [*] : error: [missing] A1
  Buffering -right[dashed]-> Buffering : error: event dropped A2
  Buffering -down[bold]-> [*] : flush()
}
@enduml
```

## Analysis

| Class | Stereotype | Handles | Flows |
| --- | --- | --- | --- |
| `PrismaMetricsSink` | boundary | The database | A2 |
| `PrismaEventStoreFactory` | control | The buffered sink | A1 |

## Design

| Element | Kind | Code target | Flows |
| --- | --- | --- | --- |
| `BufferedMetricsSink` | Class of the core | `@resilientmq/core` | A2 |
| `resolveDelegate()` | Function | `internal/delegate.ts` | A1 |

## Implementation

| Element | Location | Verified |
| --- | --- | --- |
| `PrismaEventStoreFactory` | `src/index.ts:14` | read |
| `PrismaMetricsSink.emit` | `src/metrics-sink.ts:13` | read |

## Tests

| Test | Covers | Location | Result |
| --- | --- | --- | --- |
| TC-012 The delegate is required only with metrics | A1 | `test/factory.test.ts:74` | passed |
| TC-013 One buffered sink | A2 | `test/factory.test.ts:44` | passed |
