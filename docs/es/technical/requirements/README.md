---
id: REQ
status: draft
origin: code
sourceOfTruth: code
---

# Requisitos

- [Visión](./vision.md)
- [Actores](./actors.md)
- [Catálogo de requisitos](./requirements.md)

## Casos de uso

<!-- use-cases:start -->

5 casos de uso, 1 actor.

| ID | Caso de uso | Actor | Paquete | Requisito | Análisis | Diseño | Implementación | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| UC-001 | [Consumir con un inbox guardado](./use-cases/consumeWithInbox/README.md) | Desarrollador | Persistencia | RF-001 | [análisis](./use-cases/consumeWithInbox/README.md#análisis) | [diseño](./use-cases/consumeWithInbox/README.md#diseño) | [implementación](./use-cases/consumeWithInbox/README.md#implementación) | borrador |
| UC-002 | [Publicar con un outbox guardado](./use-cases/publishWithOutbox/README.md) | Desarrollador | Persistencia | RF-002 | [análisis](./use-cases/publishWithOutbox/README.md#análisis) | [diseño](./use-cases/publishWithOutbox/README.md#diseño) | [implementación](./use-cases/publishWithOutbox/README.md#implementación) | borrador |
| UC-003 | [Añadir los modelos al esquema](./use-cases/installSchema/README.md) | Desarrollador | Esquema | RF-003 | [análisis](./use-cases/installSchema/README.md#análisis) | [diseño](./use-cases/installSchema/README.md#diseño) | [implementación](./use-cases/installSchema/README.md#implementación) | borrador |
| UC-004 | [Comprobar los modelos](./use-cases/checkSchema/README.md) | Desarrollador | Esquema | RF-004 | [análisis](./use-cases/checkSchema/README.md#análisis) | [diseño](./use-cases/checkSchema/README.md#diseño) | [implementación](./use-cases/checkSchema/README.md#implementación) | borrador |
| UC-005 | [Guardar eventos de métricas](./use-cases/storeMetrics/README.md) | Desarrollador | Persistencia | RF-005 | [análisis](./use-cases/storeMetrics/README.md#análisis) | [diseño](./use-cases/storeMetrics/README.md#diseño) | [implementación](./use-cases/storeMetrics/README.md#implementación) | borrador |

### Diagrama de casos de uso

![Casos de uso](./use-case-overview.svg)

<!-- use-cases:end -->
