---
id: VIS
status: draft
origin: code
sourceOfTruth: code
---

# Vision

## Problem

The core declares a store but has no database.

## Users

Developers of Node.js services that use ResilientMQ and Prisma.

## Goals

- An inbox and an outbox with atomic leases and fencing tokens.
- Models added to the schema of the application with a command.
- An optional table of metric events.

## Out of scope

- Exactly-once delivery.
- The life cycle of the Prisma client.
- Migrations of the database.
- MongoDB.
