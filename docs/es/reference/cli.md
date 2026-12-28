---
title: Línea de comandos
summary: Comandos y opciones de resilientmq-prisma.
order: 20
---

Ejecútala con `node node_modules/@resilientmq/prisma-connector/dist/cli.js <comando>`. El paquete declara además el binario `resilientmq-prisma`, que funciona en Windows y [no en Linux ni macOS](page:guides/install-the-schema).

| Comando | Qué hace | Código de salida |
|---|---|---|
| `init` o `schema init` | Añade los modelos que falten y ejecuta `prisma format` | 0, o 1 si hay error |
| `schema check` o `check` | Falla cuando faltan modelos o les faltan campos | 0 o 1 |
| `schema print` o `print` | Imprime los modelos. No cambia nada | 0 |
| `help`, `--help`, `-h`, sin comando | Ayuda | 0 |

| Opción | Descripción |
|---|---|
| `--schema <path>` | Fichero o directorio del esquema |
| `--migrate` | Tras `init`, ejecuta `prisma migrate dev` |
| `--migration-name <name>` | Por defecto `add_resilientmq_event_store` |
| `--provider <provider>` | Para `schema print`: `postgresql`, `mysql`, `sqlite`. Sin él, los modelos no llevan tipos de base de datos |
| `--metrics` | Incluye el modelo de métricas |
| `--inbox-table <name>`, `--outbox-table <name>`, `--metrics-table <name>` | Nombres de tabla. `--metrics-table` implica `--metrics` |

`init` y `schema check` toman el proveedor del esquema, no de `--provider`.

## Qué esquema

1. `--schema`.
2. `prisma.schema` en `package.json`.
3. Un `schema: '...'` literal en `prisma.config.ts`, `.js` o `.mjs`.
4. `prisma/schema.prisma` y después `schema.prisma`.
