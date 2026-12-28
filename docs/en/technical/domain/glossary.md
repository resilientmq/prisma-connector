---
id: GLO
status: draft
origin: code
sourceOfTruth: code
---

# Glossary

Only the terms of the connector. Event, claim, lease, fencing token and the others are in the [glossary of the core](https://github.com/resilientmq/core/blob/master/docs/en/technical/domain/glossary.md).

| Term | Meaning | Avoid |
| --- | --- | --- |
| Namespace | Column that separates the events of applications that share the tables |  |
| Delegate | The object of the Prisma client for one model |  |
| Database namespace | With Prisma 8, the schema that holds the models; not the `namespace` column |  |
| Legacy rows | Inbox rows with service id `__legacy__`, written by the methods without a claim |  |
