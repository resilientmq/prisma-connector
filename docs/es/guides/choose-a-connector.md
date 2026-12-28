---
title: Elegir un conector
summary: Diferencias entre el conector Prisma y el conector Mongoose.
order: 10
---

Los dos implementan los mismos contratos de almacén de `@resilientmq/core` 3. Elige según la base de datos que ya usas.

| | Conector Prisma | Conector Mongoose |
|---|---|---|
| Bases de datos | PostgreSQL, MySQL, MariaDB, SQLite | MongoDB |
| Punto de entrada | Una factoría crea almacenes que pasas a las clases del núcleo | `MongooseConnector` crea el consumidor y el publicador |
| Conexión a la base de datos | Es de tu aplicación | La abre y la cierra el conector |
| Esquema | Modelos añadidos a `schema.prisma` y migrados | Modelos creados en ejecución, índices de Mongoose |
| Separación de aplicaciones | `namespace` (una columna) | `modelName` (colecciones) |
| Tu propia forma de guardar | Nombres de tabla y de delegado | `model` y `serializer` propios |
| Métricas guardadas | Tabla opcional | No |
| Tipos del payload | JSON: un `Date` vuelve como cadena | BSON conserva los `Date` |
| Versión | 0.1.x | 3.x |

Para usar otra base de datos, [escribe un almacén de eventos](https://github.com/resilientmq/core/blob/master/docs/es/guides/write-an-event-store.md).
