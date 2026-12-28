---
id: UC-005
name: storeMetrics
title: Guardar eventos de métricas
actor: Developer
package: Persistencia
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

# UC-005 Guardar eventos de métricas

Objetivo: conservar en una tabla los eventos de métricas del consumidor y el publicador.

| Campo | Valor |
| --- | --- |
| Actor | Desarrollador |
| Nivel | Objetivo de usuario |
| Evidencia | `src/index.ts:14`, `src/metrics-sink.ts:13` |

## Precondiciones

- El modelo de métricas está en el cliente.

## Postcondiciones

- Éxito: una fila por evento de métricas.
- Fallo: la métrica se pierde; los mensajes no se ven afectados.

## Flujo principal

| Paso | Actor | Sistema |
| --- | --- | --- |
| 1 | Activa `metrics` en la factoría y expande las opciones | Guarda cada evento en un búfer y lo escribe en segundo plano |
| 2 | Llama a `metricsSink.flush()` antes de cerrar el cliente | Espera a que se vacíe el búfer |

## Flujos alternativos

| ID | Empieza en el paso | Condición | Comportamiento | Termina |
| --- | --- | --- | --- | --- |
| A1 | 1 | Falta el delegate | Lanza un error | Termina |
| A2 | 1 | Falla la escritura o el búfer está lleno | Descarta el evento | Paso 2 |

## Especificación

![Especificación de storeMetrics](./specification.svg)

```plantuml specification
@startuml
!theme plain
hide empty description
top to bottom direction
state "storeMetrics" as storeMetrics {
  state "Turno del desarrollador" as ActorTurn
  state delegate <<choice>>
  state "Acumulando" as Buffering
  [*] -down[bold]-> ActorTurn
  ActorTurn -down[bold]-> delegate : opción metrics: true
  delegate -down[bold]-> Buffering : [presente]
  delegate -right[dashed]-> [*] : error: [falta] A1
  Buffering -right[dashed]-> Buffering : error: evento descartado A2
  Buffering -down[bold]-> [*] : flush()
}
@enduml
```

## Análisis

| Clase | Estereotipo | Atiende | Flujos |
| --- | --- | --- | --- |
| `PrismaMetricsSink` | boundary | La base de datos | A2 |
| `PrismaEventStoreFactory` | control | El sink con búfer | A1 |

## Diseño

| Elemento | Tipo | Código | Flujos |
| --- | --- | --- | --- |
| `BufferedMetricsSink` | Clase del core | `@resilientmq/core` | A2 |
| `resolveDelegate()` | Función | `internal/delegate.ts` | A1 |

## Implementación

| Elemento | Ubicación | Verificado |
| --- | --- | --- |
| `PrismaEventStoreFactory` | `src/index.ts:14` | leído |
| `PrismaMetricsSink.emit` | `src/metrics-sink.ts:13` | leído |

## Pruebas

| Prueba | Cubre | Ubicación | Resultado |
| --- | --- | --- | --- |
| TC-012 El delegate solo se exige con métricas | A1 | `test/factory.test.ts:74` | superada |
| TC-013 Un solo sink con búfer | A2 | `test/factory.test.ts:44` | superada |
