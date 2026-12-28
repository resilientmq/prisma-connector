---
title: Cómo se guardan los eventos
summary: Identidades, cambios de estado, leases, fencing y recuperación.
order: 10
---

El conector usa actualizaciones condicionales de la base de datos como operaciones de comparar y asignar. No usa un bloqueo en memoria.

## Identidad

| Almacén | Clave única | Propietario de una reclamación activa |
|---|---|---|
| Inbox | `namespace`, `serviceId`, `messageId` | `instanceId`, `fencingToken`, `leaseExpiresAt` |
| Outbox | `namespace`, `messageId` | `serviceId`, `instanceId`, `fencingToken`, `leaseExpiresAt` |

El núcleo entrega al almacén un hash del `serviceId` configurado y de la cola. `instanceId` y `fencingToken` cambian cada vez que cambia el propietario.

Usa el mismo `namespace` en todas las réplicas de un despliegue, y otro distinto para cada aplicación que pueda reutilizar identificadores de mensaje.

## Inbox

Un evento nuevo se inserta como `PROCESSING` con un lease. Cuando la inserción choca con la clave única, una actualización condicional toma la fila si está `RECEIVED`, `RETRY` o `PROCESSING` con el lease vencido. Una fila `DONE` o `ERROR` devuelve `completed`. Un lease vivo devuelve `busy`. Solo el propietario del token de fencing vigente puede terminar o liberar la fila.

## Outbox

Gana el primer contenido guardado con un namespace y un `messageId`. Si lo publicas otra vez mientras está pendiente, se envía el evento guardado, también en la publicación directa.

Los eventos nuevos están en `PENDING_PUBLICATION`. Un publicador cambia una fila lista a `PUBLISHING` con un lease y un token nuevos. Una pasada de pendientes lee hasta 8 veces el tamaño del lote en candidatos y los reclama de uno en uno, para que dos réplicas no reciban la misma fila. Los candidatos se ordenan por `nextAttemptAt` y `createdAt`; las filas que nunca fallaron no tienen `nextAttemptAt` y van primero en todas las bases de datos. Una confirmación pasa la fila a `PUBLISHED`. Un fallo la pasa a `PUBLICATION_ERROR` con `nextAttemptAt`, y nada la reclama antes de esa hora.

> [!WARNING]
> La pasada de pendientes reclama todas las filas pendientes del namespace. Los publicadores con destinos distintos necesitan namespaces distintos.

## Recuperación

Un lease vencido solo se toma cuando algo lo pide: una entrega nueva o una pasada de pendientes. Si vigilas filas activas antiguas, compara `leaseExpiresAt`.

## Operaciones de base de datos

Los métodos de reclamación y transición usan `create`, `findFirst`, `findMany`, `updateMany` y `deleteMany` de los delegados de modelo. El conector no usa `$connect`, `$disconnect` ni transacciones.

## JSON

El payload y las propiedades AMQP se guardan como valores JSON, no como texto ni dentro de un envoltorio. Las filas escritas por la versión 0.1.0 con `{value: ...}` todavía se pueden leer.

Los valores deben poder serializarse a JSON. Un `Date` vuelve como cadena.

Una cadena vuelve como la misma cadena, también cuando contiene texto JSON como `"123"`.

## Filas de métricas

La tabla de métricas guarda una fila por evento de métrica, sin payloads ni trazas de error. Es solo para observación. Una métrica perdida nunca cambia cómo se trata un evento.
