---
title: Solución de problemas
summary: Mensajes de error y síntomas, y qué hacer.
order: 100
---

## `Prisma client does not expose the required model delegate "resilientMqInboxEvent"`

El cliente se generó antes de añadir los modelos, o los modelos tienen otros nombres. Ejecuta `npx prisma generate` o indica [los nombres](page:guides/use-custom-model-names).

## `Prisma CLI is not installed in the application`

`init` necesita `prisma` en el `node_modules` de la carpeta actual.

## `Could not find a declaration file for module 'better-sqlite3'`

Instala `@types/better-sqlite3`.

Para problemas del consumidor y del publicador, consulta la [solución de problemas del núcleo](https://github.com/resilientmq/core/blob/master/docs/es/guides/troubleshooting.md).
