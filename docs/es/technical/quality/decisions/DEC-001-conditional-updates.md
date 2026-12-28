---
id: DEC-001
status: draft
origin: code
sourceOfTruth: code
---

# DEC-001 Actualizaciones condicionales en lugar de bloqueos

## Contexto

El core pide reservas atómicas y el cliente es de la aplicación.

## Decisión

El store solo usa `create`, `findFirst`, `findMany`, `updateMany` y `deleteMany`. Una inserción que choca con la clave única y después una actualización con la condición de reserva deciden quién es dueño de una fila.

## Consecuencias

- Sin las claves únicas las reservas no funcionan, y `schema check` no las compara.
- Los cambios de estado no comparan la hora del lease. Un propietario con el lease caducado todavía puede escribir hasta que otra reserva sustituye su token.
- Una reserva reescribe el contenido guardado con el de la entrega.
- Ninguna transacción une los datos de la aplicación y la fila del outbox.
