---
title: Solución de problemas
summary: Mensajes de error y síntomas, y qué hacer.
order: 100
---

## `Prisma datasource provider "prisma-client" is not supported by this release`

El comando lee el primer `provider` que encuentra en el fichero del esquema, que es el del bloque `generator` cuando ese bloque va primero. Pon el bloque `datasource` por encima del bloque `generator`. O imprime los modelos y añádelos tú:

```bash
node node_modules/@resilientmq/prisma-connector/dist/cli.js schema print --provider postgresql >> prisma/schema.prisma
```

En PowerShell de Windows, `>>` puede escribir en UTF-16. Usa Git Bash o pega la salida a mano. Añade `--metrics` para el modelo de métricas.

La misma regla de orden vale para `schema check` cuando falta un modelo.

## El comando no imprime nada y termina con 0

En Linux y macOS, usa `node node_modules/@resilientmq/prisma-connector/dist/cli.js`. Consulta [Añadir los modelos](page:guides/install-the-schema).

## `Prisma client does not expose the required model delegate "resilientMqInboxEvent"`

El cliente se generó antes de añadir los modelos, o los modelos tienen otros nombres. Ejecuta `npx prisma generate` o indica [los nombres](page:guides/use-custom-model-names).

## `Prisma CLI is not installed in the application`

`init` necesita `prisma` en el `node_modules` de la carpeta actual.

## `Could not find a declaration file for module 'better-sqlite3'`

Instala `@types/better-sqlite3`.

Para problemas del consumidor y del publicador, consulta la [solución de problemas del núcleo](https://github.com/resilientmq/core/blob/master/docs/es/guides/troubleshooting.md).
