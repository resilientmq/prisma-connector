---
id: UC-004
name: checkSchema
title: Check the models
actor: Developer
package: Schema
status: draft
origin: code
sourceOfTruth: code
requirement: RF-004
layout: single
includes:
extends:
entryPoints: check
interface:
---

# UC-004 Check the models

Goal: know, for instance in CI, that the schema still has the models.

| Field | Value |
| --- | --- |
| Actor | Developer |
| Level | User goal |
| Evidence | `src/cli.ts:131` |

## Preconditions

- The application has a Prisma schema.

## Postconditions

- Success: the command exits with 0.
- Failure: the command exits with 1.

## Main flow

| Step | Actor | System |
| --- | --- | --- |
| 1 | Runs `resilientmq-prisma schema check` | Compares names, main fields and requested table names, and writes nothing |

## Alternative flows

| ID | Starts at step | Condition | Behaviour | Ends |
| --- | --- | --- | --- | --- |
| A1 | 1 | A model or a main field is missing | Writes the reason and exits with 1 | Ends |

## Specification

![Specification of checkSchema](./specification.svg)

```plantuml specification
@startuml
!theme plain
hide empty description
top to bottom direction
state "checkSchema" as checkSchema {
  state "Developer turn" as ActorTurn
  state current <<choice>>
  state "Current" as Current
  [*] -down[bold]-> ActorTurn
  ActorTurn -down[bold]-> current : schema check
  current -down[bold]-> Current : [present]
  current -right[dashed]-> [*] : error: [missing] A1
  Current -down[bold]-> [*]
}
@enduml
```

## Analysis

| Class | Stereotype | Handles | Flows |
| --- | --- | --- | --- |
| `PrismaConnectorCli` | control | The check | A1 |

## Design

| Element | Kind | Code target | Flows |
| --- | --- | --- | --- |
| `checkSchema()` | Private method | `PrismaConnectorCli` | A1 |

## Implementation

| Element | Location | Verified |
| --- | --- | --- |
| `checkSchema` | `src/cli.ts:131` | read |
| `validateOwnedModels` | `src/schema/update-schema.ts:215` | read |

## Tests

| Test | Covers | Location | Result |
| --- | --- | --- | --- |
| TC-011 The check fails until both models exist | A1 | `test/cli.test.ts:50` | passed |
