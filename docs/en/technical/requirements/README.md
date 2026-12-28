---
id: REQ
status: draft
origin: code
sourceOfTruth: code
---

# Requirements

- [Vision](./vision.md)
- [Actors](./actors.md)
- [Requirements catalogue](./requirements.md)

## Use cases

<!-- use-cases:start -->

5 use cases, 1 actor.

| ID | Use case | Actor | Package | Requirement | Analysis | Design | Implementation | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| UC-001 | [Consume with a stored inbox](./use-cases/consumeWithInbox/README.md) | Developer | Persistence | RF-001 | [analysis](./use-cases/consumeWithInbox/README.md#analysis) | [design](./use-cases/consumeWithInbox/README.md#design) | [implementation](./use-cases/consumeWithInbox/README.md#implementation) | draft |
| UC-002 | [Publish with a stored outbox](./use-cases/publishWithOutbox/README.md) | Developer | Persistence | RF-002 | [analysis](./use-cases/publishWithOutbox/README.md#analysis) | [design](./use-cases/publishWithOutbox/README.md#design) | [implementation](./use-cases/publishWithOutbox/README.md#implementation) | draft |
| UC-003 | [Add the models to the schema](./use-cases/installSchema/README.md) | Developer | Schema | RF-003 | [analysis](./use-cases/installSchema/README.md#analysis) | [design](./use-cases/installSchema/README.md#design) | [implementation](./use-cases/installSchema/README.md#implementation) | draft |
| UC-004 | [Check the models](./use-cases/checkSchema/README.md) | Developer | Schema | RF-004 | [analysis](./use-cases/checkSchema/README.md#analysis) | [design](./use-cases/checkSchema/README.md#design) | [implementation](./use-cases/checkSchema/README.md#implementation) | draft |
| UC-005 | [Store metric events](./use-cases/storeMetrics/README.md) | Developer | Persistence | RF-005 | [analysis](./use-cases/storeMetrics/README.md#analysis) | [design](./use-cases/storeMetrics/README.md#design) | [implementation](./use-cases/storeMetrics/README.md#implementation) | draft |

### Use-case diagram

![Use cases](./use-case-overview.svg)

<!-- use-cases:end -->
