---
title: Compatibilidad
summary: Versiones admitidas y cómo se prueban.
order: 50
---

| Punto de entrada | Prisma | Estado | Bases de datos |
|---|---|---|---|
| Raíz del paquete | 6.19 a 7.x | Estable | PostgreSQL, MySQL, MariaDB, SQLite |
| `/v8` | 8 | Experimental | PostgreSQL |

| Qué | Versiones |
|---|---|
| Node.js | `>=20.19`. La integración continua ejecuta 20.19, 22 y 24 |
| `@resilientmq/core` | `^3.0.0` |
| `@prisma/client` | `>=6.19 <8`, dependencia par opcional |
| `@prisma/orm-postgres` | `>=8.0.0-0 <9`, dependencia par opcional |
| Formato de módulo | Módulos ES con declaraciones de TypeScript |

El repositorio prueba SQLite, PostgreSQL 17 y MariaDB 11.8, y tiene una prueba de compatibilidad con Prisma 6. MongoDB no está admitido: usa `@resilientmq/mongoose-connector`.
