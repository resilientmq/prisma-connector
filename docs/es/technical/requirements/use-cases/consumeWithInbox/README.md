---
id: UC-001
name: consumeWithInbox
title: Consumir con un inbox guardado
actor: Developer
package: Persistencia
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

# UC-001 Consumir con un inbox guardado

Objetivo: consumir eventos recordando en la base de datos los duplicados ya completados.

| Campo | Valor |
| --- | --- |
| Actor | Desarrollador |
| Nivel | Objetivo de usuario |
| Evidencia | `src/index.ts:59`, `src/consumer-store.ts:71`, `src/consumer-store.ts:132` |

## Precondiciones

- Los modelos y sus claves únicas están en la base de datos.
- La aplicación tiene un cliente Prisma conectado.

## Postcondiciones

- Éxito: el handler se ha ejecutado y la fila está en `DONE`.
- Fallo: la fila queda en `RETRY` o `ERROR`, o sigue en `PROCESSING` hasta que caduca su lease.

## Flujo principal

| Paso | Actor | Sistema |
| --- | --- | --- |
| 1 | Crea los stores con el cliente y un namespace | Comprueba el namespace y los delegates |
| 2 | Pasa `consumerOptions` a `ResilientConsumer` y lo arranca | Reserva cada evento y escribe el resultado |

## Flujos alternativos

| ID | Empieza en el paso | Condición | Comportamiento | Termina |
| --- | --- | --- | --- | --- |
| A1 | 1 | Namespace en blanco o delegate ausente | Lanza un error | Termina |
| A2 | 2 | La fila está en `DONE` o `ERROR` | Devuelve `completed` | Paso 2 |
| A3 | 2 | Otro propietario tiene un lease vigente | Devuelve `busy` | Paso 2 |
| A4 | 2 | El token ya no coincide | El cambio de estado devuelve `false` | Paso 2 |

Reglas: RN-001, RN-002, RN-003, RN-005.

## Especificación

![Especificación de consumeWithInbox](./specification.svg)

```plantuml specification
@startuml
!theme plain
hide empty description
top to bottom direction
state "consumeWithInbox" as consumeWithInbox {
  state "Turno del desarrollador" as ActorTurn
  state configured <<choice>>
  state "Consumiendo" as Consuming
  state claim <<choice>>
  [*] -down[bold]-> ActorTurn
  ActorTurn -down[bold]-> configured : createPrismaEventStores()
  configured -down[bold]-> Consuming : [válido]
  configured -right[dashed]-> [*] : error: [erróneo] A1
  Consuming -down[bold]-> claim : entrega
  claim -up[bold]-> Consuming : acquired
  claim -up[dashed]-> Consuming : completed A2\nbusy A3\nerror: token perdido A4
  Consuming -down[bold]-> [*] : stop()
}
@enduml
```

## Análisis

| Clase | Estereotipo | Atiende | Flujos |
| --- | --- | --- | --- |
| `PrismaEventStoreFactory` | control | Configuración | A1 |
| `PrismaConsumerEventStore` | boundary | La base de datos | A2, A3, A4 |

## Diseño

![Secuencia de consumeWithInbox](./sequence.svg)

```plantuml sequence
@startuml
!theme plain
skinparam maxMessageSize 170
skinparam wrapWidth 190
participant "ResilientConsumer" as C
participant "PrismaConsumerEventStore" as S
participant "Delegate" as D
[-> C : start() (A1: factoría)
C -> S : claimConsumeEvent()
S -> D : create
alt fila nueva
  S --> C : acquired
else error de clave única
  S -> D : updateMany
  S --> C : acquired o completed (A2) o busy (A3)
end
C -> S : transitionConsumeEvent()
S -> D : updateMany con token
S --> C : true o false (A4)
@enduml
```

| Elemento | Tipo | Código | Flujos |
| --- | --- | --- | --- |
| `resolveStoreOptions()` | Función | `internal/delegate.ts` | A1 |
| `claimConsumeEvent()` | Método | `PrismaConsumerEventStore` | A2, A3 |
| `transitionConsumeEvent()` | Método | `PrismaConsumerEventStore` | A4 |

## Implementación

| Elemento | Ubicación | Verificado |
| --- | --- | --- |
| `createPrismaEventStores` | `src/index.ts:59` | leído |
| `resolveStoreOptions` | `src/internal/delegate.ts:21` | leído |
| `claimConsumeEvent` | `src/consumer-store.ts:71` | leído |
| `transitionConsumeEvent` | `src/consumer-store.ts:132` | leído |
| `Prisma8PostgresEventStoreFactory` | `src/v8/index.ts:87` | leído |

## Pruebas

| Prueba | Cubre | Ubicación | Resultado |
| --- | --- | --- | --- |
| TC-001 Namespace vacío o delegate ausente | A1 | `test/factory.test.ts:20` | superada |
| TC-002 Los eventos terminados dan completed | A2 | `test/consumer-store.test.ts:53` | superada |
| TC-003 Un solo dueño con reservas simultáneas | A3 | `test/consumer-store.test.ts:8` | superada |
| TC-004 Se rechaza un token antiguo | A4 | `test/consumer-store.test.ts:23` | superada |
