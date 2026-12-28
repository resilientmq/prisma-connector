# Technical documentation

How `@resilientmq/prisma-connector` is built, for whoever changes it. It covers what the connector owns: the SQL stores, their leases and fencing tokens, the metrics table and the schema command. The rest belongs to `@resilientmq/core`, see its [technical documentation](https://github.com/resilientmq/core/blob/master/docs/en/technical/README.md).

## Parts

![Parts of the connector and what they use](./parts.svg)

| Part | Owns |
| --- | --- |
| `PrismaEventStoreFactory` | Delegates, namespace and the stores |
| `PrismaConsumerEventStore` | Inbox claims and transitions |
| `PrismaPublisherEventStore` | Outbox claims and transitions |
| `PrismaMetricsSink` | One row per metric event |
| `PrismaConnectorCli`, `PrismaSchemaManager` | Adding and checking the models |
| `Prisma8PostgresEventStoreFactory` | The same stores over the Prisma 8 collection API |

## What comes from outside

| Input | How it is checked |
| --- | --- |
| Options of the factory | A blank `namespace` or a missing delegate throws |
| Payload and properties | Turned into JSON; what cannot be throws `TypeError` |
| Rows read back | `messageId` and `payloadJson` are required |
| Errors to store | Name, message and stack are cut to 255, 8192 and 32768 characters |
| Schema file | Read as text: model names, main fields, table names and provider |

## Where to change each behavior

| Behavior | Source | Tests |
| --- | --- | --- |
| Inbox | `src/consumer-store.ts` | `test/consumer-store.test.ts`, `test/integration/` |
| Outbox | `src/publisher-store.ts` | `test/publisher-store.test.ts`, `test/integration/` |
| Serialization | `src/internal/serialization.ts` | `test/internal.test.ts` |
| Models | `src/schema/templates.ts`, `prisma/` | `test/schema.test.ts` |
| Schema command | `src/schema/update-schema.ts`, `src/cli.ts` | `test/schema.test.ts`, `test/cli.test.ts` |
| Prisma 8 | `src/v8/index.ts` | `test/v8.test.ts` |

## Sections

- [Domain model](./domain/README.md) and [glossary](./domain/glossary.md)
- [Requirements and use cases](./requirements/README.md)
- Decisions: [conditional updates](./quality/decisions/DEC-001-conditional-updates.md), [outbox batches](./quality/decisions/DEC-002-outbox-batches.md), [the schema of the application](./quality/decisions/DEC-003-application-owned-schema.md)
- [Open questions](./quality/open-questions.md)
