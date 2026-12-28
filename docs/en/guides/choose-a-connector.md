---
title: Choose a connector
summary: Differences between the Prisma connector and the Mongoose connector.
order: 10
---

Both implement the same store contracts of `@resilientmq/core` 3. Choose by the database you already use.

| | Prisma connector | Mongoose connector |
|---|---|---|
| Databases | PostgreSQL, MySQL, MariaDB, SQLite | MongoDB |
| Entry point | A factory creates stores that you pass to the core classes | `MongooseConnector` creates the consumer and the publisher |
| Database connection | Owned by your application | Opened and closed by the connector |
| Schema | Models added to `schema.prisma` and migrated | Models built at run time, indexes by Mongoose |
| Separation of applications | `namespace` (a column) | `modelName` (collections) |
| Your own storage shape | Table names and delegate names | Custom `model` and `serializer` |
| Stored metrics | Optional table | No |
| Payload types | JSON: a `Date` comes back as a string | BSON keeps `Date` values |
| Version | 0.1.x | 3.x |

To use another database, [write an event store](https://github.com/resilientmq/core/blob/master/docs/en/guides/write-an-event-store.md).
