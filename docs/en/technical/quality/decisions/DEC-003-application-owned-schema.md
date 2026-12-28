---
id: DEC-003
status: draft
origin: code
sourceOfTruth: code
---

# DEC-003 The models live in the schema of the application

## Context

Prisma generates one client from the schema of the application.

## Decision

A command appends the models to that schema. The connector takes the generated delegates and never connects or disconnects the client.

## Consequences

- Migrations are created and deployed by the application.
- The command only adds missing models. It does not change the fields of an existing one.
