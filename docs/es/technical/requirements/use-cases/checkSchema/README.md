---
id: UC-004
name: checkSchema
title: Comprobar los modelos
actor: Developer
package: Esquema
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

# UC-004 Comprobar los modelos

Objetivo: saber, por ejemplo en la integración continua, que el esquema sigue teniendo los modelos.

| Campo | Valor |
| --- | --- |
| Actor | Desarrollador |
| Nivel | Objetivo de usuario |
| Evidencia | `src/cli.ts:131` |

## Precondiciones

- La aplicación tiene un esquema Prisma.

## Postcondiciones

- Éxito: el comando termina con 0.
- Fallo: el comando termina con 1.

## Flujo principal

| Paso | Actor | Sistema |
| --- | --- | --- |
| 1 | Ejecuta `resilientmq-prisma schema check` | Compara nombres, campos principales y tablas pedidas, sin escribir nada |

## Flujos alternativos

| ID | Empieza en el paso | Condición | Comportamiento | Termina |
| --- | --- | --- | --- | --- |
| A1 | 1 | Falta un modelo o un campo principal | Escribe el motivo y termina con 1 | Termina |

## Especificación

![Especificación de checkSchema](./specification.svg)

```plantuml specification
@startuml
!theme plain
hide empty description
top to bottom direction
state "checkSchema" as checkSchema {
  state "Turno del desarrollador" as ActorTurn
  state current <<choice>>
  state "Al día" as Current
  [*] -down[bold]-> ActorTurn
  ActorTurn -down[bold]-> current : comando schema check
  current -down[bold]-> Current : [presentes]
  current -right[dashed]-> [*] : error: [faltan] A1
  Current -down[bold]-> [*]
}
@enduml
```

## Análisis

| Clase | Estereotipo | Atiende | Flujos |
| --- | --- | --- | --- |
| `PrismaConnectorCli` | control | La comprobación | A1 |

## Diseño

| Elemento | Tipo | Código | Flujos |
| --- | --- | --- | --- |
| `checkSchema()` | Método privado | `PrismaConnectorCli` | A1 |

## Implementación

| Elemento | Ubicación | Verificado |
| --- | --- | --- |
| `checkSchema` | `src/cli.ts:131` | leído |
| `validateOwnedModels` | `src/schema/update-schema.ts:215` | leído |

## Pruebas

| Prueba | Cubre | Ubicación | Resultado |
| --- | --- | --- | --- |
| TC-011 La comprobación falla hasta que existen los dos modelos | A1 | `test/cli.test.ts:50` | superada |
