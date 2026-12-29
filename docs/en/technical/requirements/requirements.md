---
id: RQ
status: draft
origin: code
sourceOfTruth: code
---

# Requirements catalogue

## Functional

| ID | Requirement | Priority | Origin | Confirmed by | Use cases |
| --- | --- | --- | --- | --- | --- |
| RF-001 | Claim and record consumed events | Must | code | released code | consumeWithInbox |
| RF-002 | Store, claim and complete events to publish | Must | code | released code | publishWithOutbox |
| RF-003 | Add the models to a Prisma schema | Must | code | released code | installSchema |
| RF-004 | Check the models of a schema | Must | code | released code | checkSchema |
| RF-005 | Store metric events | Must | code | released code | storeMetrics |

## Non-functional

| ID | Quality attribute | Requirement | Measure | Priority |
| --- | --- | --- | --- | --- |
| RNF-001 | Reliability | Only the owner of the token changes a claimed row (RN-003, RN-004) | Unit tests of the stores | Must |
| RNF-002 | Portability | Node.js 20.19+, Prisma 6.19 - 7 | CI tests SQLite, PostgreSQL, MariaDB and Prisma 6 | Must |
