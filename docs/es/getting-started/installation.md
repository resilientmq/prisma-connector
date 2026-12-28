---
title: Instalación
summary: Qué necesita tu aplicación y cómo instalar, actualizar y quitar el conector.
order: 10
---

## Requisitos

| Qué | Notas |
|---|---|
| Node.js 20.19 o posterior | |
| `@resilientmq/core` 3.x | Dependencia par |
| `@prisma/client` 6.19 a 7.x | Dependencia par de la raíz del paquete. Prisma 8 es solo para el [punto de entrada experimental](page:guides/use-prisma-8) |
| CLI `prisma` | La misma versión mayor que el cliente |
| Base de datos | PostgreSQL, MySQL, MariaDB o SQLite |

Prisma 7 necesita un adaptador de controlador para tu base de datos. El paquete es solo un módulo ES. Usa `import`.

## Instalar

```bash
npm install @resilientmq/core @resilientmq/prisma-connector @prisma/client@7
npm install -D prisma@7
```

Añade el adaptador de tu base de datos, por ejemplo `@prisma/adapter-pg` o `@prisma/adapter-better-sqlite3`.

> [!IMPORTANT]
> Indica la versión mayor de Prisma. La publicación más reciente de `prisma` es la 8, que la raíz del paquete no admite.

**Resultado esperado:** `import {createPrismaEventStores} from '@resilientmq/prisma-connector'` se resuelve.

## Actualizar

```bash
npm install @resilientmq/prisma-connector@latest
```

Lee el [registro de cambios](https://github.com/resilientmq/prisma-connector/blob/main/CHANGELOG.md) y ejecuta [la comprobación del esquema](page:guides/install-the-schema).

## Quitar

```bash
npm uninstall @resilientmq/prisma-connector
```

Los modelos siguen en tu esquema y las tablas en tu base de datos. Eliminarlos es una migración aparte y destructiva. Hazla solo cuando ninguna aplicación use el conector.
