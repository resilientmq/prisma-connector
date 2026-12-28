---
id: UC-003
name: installSchema
title: Añadir los modelos al esquema
actor: Developer
package: Esquema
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

# UC-003 Añadir los modelos al esquema

Objetivo: tener los modelos del conector en el esquema Prisma de la aplicación.

| Campo | Valor |
| --- | --- |
| Actor | Desarrollador |
| Nivel | Objetivo de usuario |
| Evidencia | `src/cli.ts:86`, `src/schema/update-schema.ts:79` |

## Precondiciones

- La aplicación tiene un esquema Prisma y el CLI `prisma`.

## Postcondiciones

- Éxito: los modelos que faltaban se añaden y formatean.
- Fallo: el comando termina con 1.

## Flujo principal

| Paso | Actor | Sistema |
| --- | --- | --- |
| 1 | Ejecuta `resilientmq-prisma init` | Localiza el esquema y añade los modelos que faltan para su proveedor |
| 2 | Espera | Ejecuta `prisma format`, y `migrate dev` con `--migrate` |

## Flujos alternativos

| ID | Empieza en el paso | Condición | Comportamiento | Termina |
| --- | --- | --- | --- | --- |
| A1 | 1 | Sin esquema, solo un modelo de eventos, un modelo incompatible, otra tabla u otro proveedor | No escribe nada y termina con 1 | Termina |
| A2 | 2 | Prisma no está instalado o falla | Termina con 1; el esquema queda modificado | Termina |

## Especificación

![Especificación de installSchema](./specification.svg)

```plantuml specification
@startuml
!theme plain
hide empty description
top to bottom direction
state "installSchema" as installSchema {
  state "Turno del desarrollador" as ActorTurn
  state schema <<choice>>
  state "Modelos añadidos" as Added
  state prisma <<choice>>
  [*] -down[bold]-> ActorTurn
  ActorTurn -down[bold]-> schema : init
  schema -down[bold]-> Added : [válido]
  schema -right[dashed]-> [*] : error: [esquema] A1
  Added -down[bold]-> prisma : prisma format
  prisma -down[bold]-> [*] : [hecho]
  prisma -right[dashed]-> [*] : error: [falla] A2
}
@enduml
```

## Análisis

| Clase | Estereotipo | Atiende | Flujos |
| --- | --- | --- | --- |
| `PrismaConnectorCli` | boundary | La línea de comandos | A2 |
| `PrismaSchemaManager` | control | El esquema | A1 |

## Diseño

| Elemento | Tipo | Código | Flujos |
| --- | --- | --- | --- |
| `preparePrismaSchemaUpdate()` | Función | `update-schema.ts` | A1 |
| `LocalPrismaCommandExecutor` | Clase | `cli.ts` | A2 |

## Implementación

| Elemento | Ubicación | Verificado |
| --- | --- | --- |
| `run` | `src/cli.ts:86` | leído |
| `resolvePrismaSchemaPath` | `src/schema/update-schema.ts:67` | leído |
| `preparePrismaSchemaUpdate` | `src/schema/update-schema.ts:79` | leído |
| `updatePrismaSchema` | `src/schema/update-schema.ts:124` | leído |

## Pruebas

| Prueba | Cubre | Ubicación | Resultado |
| --- | --- | --- | --- |
| TC-009 Se rechaza un esquema parcial | A1 | `test/schema.test.ts:32` | superada |
| TC-010 Se informa de los fallos del comando | A2 | `test/cli.test.ts:104` | superada |
