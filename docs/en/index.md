---
title: ResilientMQ Prisma connector
summary: What the connector does and where to start.
order: 1
---

`@resilientmq/prisma-connector` stores the inbox and the outbox of [`@resilientmq/core`](https://github.com/resilientmq/core) in your SQL database, through Prisma. It is part of ResilientMQ and has an MIT license.

It gives you:

- Inbox and outbox stores with atomic claims, leases and fencing tokens.
- A command that adds the models to your Prisma schema.
- An optional table of metric events.
- An experimental entry point for Prisma 8 on PostgreSQL.

Your application owns the Prisma client. The connector never connects or disconnects it.

Delivery is at least once. RabbitMQ and your database share no transaction, so make your handlers idempotent.

## Where to go

- [Installation](page:getting-started/installation) and [First use](page:getting-started/first-use).
- [How events are stored](page:concepts/persistence-model).
- [Choose a connector](page:guides/choose-a-connector).
- [Command line](page:reference/cli) and [API](page:reference/api).
