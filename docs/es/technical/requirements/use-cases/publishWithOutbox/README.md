---
id: UC-002
name: publishWithOutbox
title: Publicar con un outbox guardado
actor: Developer
package: Persistencia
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

# UC-002 Publicar con un outbox guardado

Objetivo: guardar cada evento en la base de datos hasta que RabbitMQ lo confirme.

| Campo | Valor |
| --- | --- |
| Actor | Desarrollador |
| Nivel | Objetivo de usuario |
| Evidencia | `src/publisher-store.ts:30`, `src/publisher-store.ts:80`, `src/publisher-store.ts:104` |

## Precondiciones

- Los publicadores con destinos distintos usan namespaces distintos.

## Postcondiciones

- Éxito: la fila está en `PUBLISHED`.
- Fallo: la fila está en `PUBLICATION_ERROR` con la hora del siguiente intento.

## Flujo principal

| Paso | Actor | Sistema |
| --- | --- | --- |
| 1 | Pasa `publisherOptions` a `ResilientEventPublisher` y llama a `publish(event)` | Inserta la fila, la reserva y publica |
| 2 | Ejecuta una pasada de pendientes | Lee candidatas, las reserva una a una y las publica |

## Flujos alternativos

| ID | Empieza en el paso | Condición | Comportamiento | Termina |
| --- | --- | --- | --- | --- |
| A1 | 1 | El contenido no es JSON | Lanza `TypeError` | Termina |
| A2 | 1 | La identidad ya existe | No inserta; la reserva salvo que esté publicada o no toque aún | Paso 2 |
| A3 | 2 | La publicación falla | La libera con `nextAttemptAt` y el error | Paso 2 |
| A4 | 2 | El token ya no coincide | El cambio de estado devuelve `false` | Paso 2 |

Reglas: RN-001, RN-004, RN-005, RN-006.

## Especificación

![Especificación de publishWithOutbox](./specification.svg)

```plantuml specification
@startuml
!theme plain
hide empty description
top to bottom direction
state "publishWithOutbox" as publishWithOutbox {
  state "Turno del desarrollador" as ActorTurn
  state valid <<choice>>
  state "Guardado" as Stored
  state outcome <<choice>>
  [*] -down[bold]-> ActorTurn
  ActorTurn -down[bold]-> valid : publish()
  valid -down[bold]-> Stored : [nuevo o conocido] A2
  valid -right[dashed]-> [*] : error: [no es JSON] A1
  Stored -down[bold]-> outcome : reserva
  outcome -down[bold]-> [*] : PUBLISHED
  outcome -up[dashed]-> Stored : error: publicación A3\nerror: token perdido A4
}
@enduml
```

## Análisis

| Clase | Estereotipo | Atiende | Flujos |
| --- | --- | --- | --- |
| `PrismaPublisherEventStore` | boundary | La base de datos | A2, A3, A4 |
| `serializeEvent` | control | JSON del evento | A1 |

## Diseño

![Secuencia de publishWithOutbox](./sequence.svg)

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
S --> P : true o false (A2)
P -> S : claimPublishEvent()
S -> D : updateMany
P -> P : publicar y confirmar
alt confirmado
  P -> S : completePublishedEvent()
  S --> P : true o false (A4)
else fallo (A3)
  P -> S : releasePublishEvent()
end
@enduml
```

| Elemento | Tipo | Código | Flujos |
| --- | --- | --- | --- |
| `saveEventIfNotExists()` | Método | `PrismaPublisherEventStore` | A1, A2 |
| `releasePublishEvent()` | Método | `PrismaPublisherEventStore` | A3 |
| `completePublishedEvent()` | Método | `PrismaPublisherEventStore` | A4 |

## Implementación

| Elemento | Ubicación | Verificado |
| --- | --- | --- |
| `saveEventIfNotExists` | `src/publisher-store.ts:30` | leído |
| `claimPublishEvent` | `src/publisher-store.ts:80` | leído |
| `claimPendingEvents` | `src/publisher-store.ts:104` | leído |
| `completePublishedEvent` | `src/publisher-store.ts:125` | leído |
| `releasePublishEvent` | `src/publisher-store.ts:144` | leído |
| `serializeEvent` | `src/internal/serialization.ts:14` | leído |

## Pruebas

| Prueba | Cubre | Ubicación | Resultado |
| --- | --- | --- | --- |
| TC-005 Valores no serializables | A1 | `test/internal.test.ts:97` | superada |
| TC-006 Inserción idempotente | A2 | `test/publisher-store.test.ts:8` | superada |
| TC-007 Hora de reintento tras liberar | A3 | `test/publisher-store.test.ts:62` | superada |
| TC-008 El dueño anterior queda fuera | A4 | `test/publisher-store.test.ts:31` | superada |
