---
title: Añadir los modelos a tu esquema
summary: Instalar, comprobar y desplegar los modelos.
order: 20
---

Los comandos de abajo ejecutan el fichero de la CLI con `node`. Funciona en todos los sistemas.

> [!WARNING]
> En Linux y macOS, `npx resilientmq-prisma` no hace nada y termina con código 0 en la versión 0.1.2. Una comprobación en integración continua pasaría sin comprobar nada. Usa la forma con `node`.

## Añadir los modelos

```bash
node node_modules/@resilientmq/prisma-connector/dist/cli.js init --metrics
```

Añade los modelos de inbox y outbox, y el de métricas con `--metrics`, y después ejecuta `prisma format`. Se puede repetir sin riesgo. Nunca crea una migración salvo que pases `--migrate`.

Los modelos se ajustan a tu proveedor: `JSONB` en PostgreSQL, `TEXT` y `LONGTEXT` para los errores en MySQL y MariaDB.

## Cambiar los nombres de tabla

```bash
node node_modules/@resilientmq/prisma-connector/dist/cli.js init --metrics --inbox-table app_event_inbox --outbox-table app_event_outbox --metrics-table app_resilience_metrics
```

Los nombres de modelo y los delegados del cliente no cambian.

## Migrar

1. Ejecuta `init` en desarrollo.
2. Crea la migración con `npx prisma migrate dev --name add_resilientmq_event_store` y ejecuta `npx prisma generate`.
3. Revisa y confirma en el control de versiones el esquema y la migración.
4. Ejecuta la comprobación en integración continua.

   ```bash
   node node_modules/@resilientmq/prisma-connector/dist/cli.js schema check --schema ./prisma/schema.prisma
   ```

5. Ejecuta `npx prisma migrate deploy` antes de arrancar código que use el conector.

No hace falta borrar las tablas para volver a una versión anterior del código.

## Qué verifica la comprobación

Que los modelos existen en el fichero de destino y tienen los campos principales. No compara tipos, índices ni claves únicas. No quites las claves únicas: las reclamaciones dependen de ellas.

Si solo existe uno de los modelos de inbox y outbox, o a un modelo existente le falta un campo, el comando se detiene y no cambia nada.

## Esquemas en varios ficheros

Con `--schema` apuntando a un directorio, los modelos van a `resilientmq.prisma` dentro de él. Solo se buscan modelos existentes en ese fichero.

## Desde código

```ts
import {PrismaSchemaManager, getResilientMqPrismaModels} from '@resilientmq/prisma-connector/schema';

const manager = new PrismaSchemaManager({cwd: process.cwd()});
const path = manager.resolveSchemaPath('prisma/schema.prisma');
const update = manager.prepareUpdate(path, {metrics: true});

console.log(update.changed, update.addedModels);
console.log(getResilientMqPrismaModels({provider: 'postgresql', metrics: true}));
```
