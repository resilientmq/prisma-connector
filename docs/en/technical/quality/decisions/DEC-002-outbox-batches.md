---
id: DEC-002
status: draft
origin: code
sourceOfTruth: code
---

# DEC-002 A batch is read, then claimed row by row

## Context

`updateMany` returns a count, not the rows it changed.

## Decision

A pass reads up to eight times the batch size of candidates, ordered by `nextAttemptAt` and `createdAt`, and claims each one with the single claim.

## Consequences

- A lost candidate is skipped.
- Where empty `nextAttemptAt` values sort depends on the database.
- The pass claims every ready row of the namespace: each destination needs its own.
- The claim of a known event returns the event passed to `publish()`, so that one is sent, not the stored row.
