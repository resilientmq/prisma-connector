---
id: VIS
status: draft
origin: code
sourceOfTruth: code
---

# Visión

## Problema

El core declara un store, pero no tiene base de datos.

## Usuarios

Desarrolladores de servicios Node.js que usan ResilientMQ y Prisma.

## Objetivos

- Un inbox y un outbox con leases atómicos y tokens de fencing.
- Modelos añadidos al esquema de la aplicación con un comando.
- Una tabla opcional de eventos de métricas.

## Fuera del alcance

- Entrega exactamente una vez.
- El ciclo de vida del cliente Prisma.
- Las migraciones de la base de datos.
- MongoDB.
