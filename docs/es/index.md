---
title: Conector Prisma de ResilientMQ
summary: Qué hace el conector y por dónde empezar.
order: 1
---

`@resilientmq/prisma-connector` guarda el inbox y el outbox de [`@resilientmq/core`](https://github.com/resilientmq/core) en tu base de datos SQL, mediante Prisma. Forma parte de ResilientMQ y tiene licencia MIT.

Ofrece:

- Almacenes de inbox y outbox con reclamaciones atómicas, leases y tokens de fencing.
- Un comando que añade los modelos a tu esquema de Prisma.
- Una tabla opcional de eventos de métrica.
- Un punto de entrada experimental para Prisma 8 sobre PostgreSQL.

El cliente de Prisma es de tu aplicación. El conector nunca lo conecta ni lo desconecta.

La entrega es al menos una vez. RabbitMQ y tu base de datos no comparten transacción, así que haz tus manejadores idempotentes.

## Por dónde seguir

- [Instalación](page:getting-started/installation) y [Primer uso](page:getting-started/first-use).
- [Cómo se guardan los eventos](page:concepts/persistence-model).
- [Elegir un conector](page:guides/choose-a-connector).
- [Línea de comandos](page:reference/cli) y [API](page:reference/api).
