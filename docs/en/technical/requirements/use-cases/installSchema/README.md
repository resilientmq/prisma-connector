---
id: UC-003
name: installSchema
title: Add the models to the schema
actor: Developer
package: Schema
status: draft
origin: code
sourceOfTruth: code
requirement: RF-003
layout: single
includes:
extends:
entryPoints: resilientmq-prisma, help, print, schema/PrismaSchemaManager, schema/resolvePrismaSchemaPath, schema/preparePrismaSchemaUpdate, schema/updatePrismaSchema, schema/getResilientMqPrismaModels, schema/getResilientMqPrismaModel, schema/RESILIENTMQ_PRISMA_MODELS, schema/RESILIENTMQ_MODEL_NAMES
interface:
---

# UC-003 Add the models to the schema

Goal: have the models of the connector in the Prisma schema of the application.

| Field | Value |
| --- | --- |
| Actor | Developer |
| Level | User goal |
| Evidence | `src/cli.ts:95`, `src/schema/update-schema.ts:79` |

## Preconditions

- The application has a Prisma schema and the `prisma` CLI.

## Postconditions

- Success: the missing models are added and formatted.
- Failure: the command exits with 1.

## Main flow

| Step | Actor | System |
| --- | --- | --- |
| 1 | Runs `resilientmq-prisma init` | Finds the schema and adds the missing models for its provider |
| 2 | Waits | Runs `prisma format`, and `migrate dev` with `--migrate` |

## Alternative flows

| ID | Starts at step | Condition | Behaviour | Ends |
| --- | --- | --- | --- | --- |
| A1 | 1 | No schema, one event model only, an incompatible model, another table name or another provider | Writes nothing and exits with 1 | Ends |
| A2 | 2 | Prisma is not installed or fails | Exits with 1; the schema stays changed | Ends |

## Specification

![Specification of installSchema](./specification.svg)

```plantuml specification
@startuml
!theme plain
hide empty description
top to bottom direction
state "installSchema" as installSchema {
  state "Developer turn" as ActorTurn
  state schema <<choice>>
  state "Models added" as Added
  state prisma <<choice>>
  [*] -down[bold]-> ActorTurn
  ActorTurn -down[bold]-> schema : init
  schema -down[bold]-> Added : [usable]
  schema -right[dashed]-> [*] : error: [schema] A1
  Added -down[bold]-> prisma : prisma format
  prisma -down[bold]-> [*] : [done]
  prisma -right[dashed]-> [*] : error: [fails] A2
}
@enduml
```

## Analysis

| Class | Stereotype | Handles | Flows |
| --- | --- | --- | --- |
| `PrismaConnectorCli` | boundary | The command line | A2 |
| `PrismaSchemaManager` | control | The schema | A1 |

## Design

| Element | Kind | Code target | Flows |
| --- | --- | --- | --- |
| `preparePrismaSchemaUpdate()` | Function | `update-schema.ts` | A1 |
| `LocalPrismaCommandExecutor` | Class | `cli.ts` | A2 |

## Implementation

| Element | Location | Verified |
| --- | --- | --- |
| `run` | `src/cli.ts:95` | read |
| `resolvePrismaSchemaPath` | `src/schema/update-schema.ts:67` | read |
| `preparePrismaSchemaUpdate` | `src/schema/update-schema.ts:79` | read |
| `updatePrismaSchema` | `src/schema/update-schema.ts:124` | read |

## Tests

| Test | Covers | Location | Result |
| --- | --- | --- | --- |
| TC-009 A partial schema is refused | A1 | `test/schema.test.ts:32` | passed |
| TC-010 Command failures are reported | A2 | `test/cli.test.ts:135` | passed |
