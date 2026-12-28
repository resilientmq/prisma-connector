---
id: ACT
status: draft
origin: code
sourceOfTruth: code
---

# Actores

| Actor | Tipo | Objetivo | Casos de uso relacionados |
| --- | --- | --- | --- |
| Developer | Primario | Guardar el inbox y el outbox de ResilientMQ en una base de datos SQL | consumeWithInbox, publishWithOutbox, installSchema, checkSchema, storeMetrics |
