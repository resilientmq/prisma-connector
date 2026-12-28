---
title: Errores
summary: Los errores que lanza el conector.
order: 40
---

| Mensaje | Causa |
|---|---|
| `Prisma event store namespace must not be empty` | `namespace` en blanco |
| `Prisma event store namespace must be a string` | `/v8` |
| `Prisma client does not expose the required model delegate "…"` | El cliente no tiene el modelo |
| `Event payload is not JSON serializable…` | `TypeError`. También para `properties` |
| `Invalid Unix timestamp: …` | `RangeError` |
| `Prisma returned an invalid event row` / `Prisma returned an event row without messageId or payloadJson` | Fila inesperada |
| `Prisma returned an invalid lease expiration` | Valor de lease inesperado |
| `Inbox claim could not stabilize after concurrent deletion` | La fila se borró una y otra vez durante una reclamación |
| `Prisma 8 client does not expose the "…" namespace` | `/v8` |
| `Prisma 8 contract does not expose the ResilientMQ models` | `/v8` |
| `Prisma 8 model does not expose field "…"` | `/v8` |

Los errores de clave única (`P2002` o `23505`) se gestionan: `saveEventIfNotExists` devuelve `false` y una reclamación continúa con la fila existente. Los demás errores de Prisma se propagan.

## Línea de comandos

La CLI escribe `resilientmq-prisma: <mensaje>` en la salida de error y termina con 1. Entre los mensajes están `Unknown command`, `Unknown option`, `… requires a value`, `Unsupported Prisma provider`, `No Prisma schema found; …`, `Prisma schema contains only part of the ResilientMQ models; …`, `Existing … model is incompatible; …`, `Existing ResilientMQ … model maps to "…", not "…"`, `MongoDB is not supported by prisma-connector; …`, `Prisma datasource provider "…" is not supported by this release` y `Prisma CLI is not installed in the application`.
