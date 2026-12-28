# Documentación técnica

Cómo está construido `@resilientmq/prisma-connector`, para quien lo modifica. Recoge lo que es del conector: los stores SQL, sus leases y tokens de fencing, la tabla de métricas y el comando del esquema. El resto es de `@resilientmq/core`, consulta su [documentación técnica](https://github.com/resilientmq/core/blob/master/docs/es/technical/README.md).

## Partes

![Partes del conector y lo que usan](./parts.svg)

| Parte | Se ocupa de |
| --- | --- |
| `PrismaEventStoreFactory` | Delegates, namespace y los stores |
| `PrismaConsumerEventStore` | Reservas y cambios del inbox |
| `PrismaPublisherEventStore` | Reservas y cambios del outbox |
| `PrismaMetricsSink` | Una fila por evento de métricas |
| `PrismaConnectorCli`, `PrismaSchemaManager` | Añadir y comprobar los modelos |
| `Prisma8PostgresEventStoreFactory` | Los mismos stores sobre la API de colecciones de Prisma 8 |

## Lo que llega de fuera

| Entrada | Cómo se comprueba |
| --- | --- |
| Opciones de la factoría | Un `namespace` en blanco o un delegate ausente lanzan un error |
| Contenido y propiedades | Se convierten a JSON; lo que no se puede lanza `TypeError` |
| Filas leídas | Se exigen `messageId` y `payloadJson` |
| Errores que se guardan | Nombre, mensaje y traza se recortan a 255, 8192 y 32768 caracteres |
| Fichero del esquema | Se lee como texto: nombres de los modelos, campos principales, nombres de tabla y proveedor |

## Dónde cambiar cada comportamiento

| Comportamiento | Código | Pruebas |
| --- | --- | --- |
| Inbox | `src/consumer-store.ts` | `test/consumer-store.test.ts`, `test/integration/` |
| Outbox | `src/publisher-store.ts` | `test/publisher-store.test.ts`, `test/integration/` |
| Serialización | `src/internal/serialization.ts` | `test/internal.test.ts` |
| Modelos | `src/schema/templates.ts`, `prisma/` | `test/schema.test.ts` |
| Comando del esquema | `src/schema/update-schema.ts`, `src/cli.ts` | `test/schema.test.ts`, `test/cli.test.ts` |
| Prisma 8 | `src/v8/index.ts` | `test/v8.test.ts` |

## Apartados

- [Modelo de dominio](./domain/README.md) y [glosario](./domain/glossary.md)
- [Requisitos y casos de uso](./requirements/README.md)
- Decisiones: [actualizaciones condicionales](./quality/decisions/DEC-001-conditional-updates.md), [lotes del outbox](./quality/decisions/DEC-002-outbox-batches.md), [el esquema de la aplicación](./quality/decisions/DEC-003-application-owned-schema.md)
- [Preguntas abiertas](./quality/open-questions.md)
