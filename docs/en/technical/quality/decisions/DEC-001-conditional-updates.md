---
id: DEC-001
status: draft
origin: code
sourceOfTruth: code
---

# DEC-001 Conditional updates instead of locks

## Context

The core asks for atomic claims, and the client belongs to the application.

## Decision

The store uses only `create`, `findFirst`, `findMany`, `updateMany` and `deleteMany`. An insert that hits the unique key, then an update with the claimable condition, decide who owns a row.

## Consequences

- Without the unique keys claims do not work, and `schema check` does not compare them.
- Transitions do not compare the lease time. An owner whose lease expired can still write until another claim replaces its token.
- A claim rewrites the stored payload with that of the delivery.
- No transaction joins the data of the application and the outbox row.
