---
id: DEC-002
status: draft
origin: code
sourceOfTruth: code
---

# DEC-002 Un lote se lee y después se reserva fila a fila

## Contexto

`updateMany` devuelve una cuenta, no las filas que ha cambiado.

## Decisión

Una pasada lee hasta ocho veces el tamaño del lote en candidatas, ordenadas por `nextAttemptAt` y `createdAt`, y reserva cada una con la reserva individual.

## Consecuencias

- Una candidata perdida se salta.
- La posición de los `nextAttemptAt` vacíos al ordenar depende de la base de datos.
- La pasada reserva todas las filas listas del namespace: cada destino necesita el suyo.
- La reserva de un evento conocido devuelve el evento pasado a `publish()`, así que se envía ese y no la fila guardada.
