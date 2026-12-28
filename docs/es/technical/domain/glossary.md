---
id: GLO
status: draft
origin: code
sourceOfTruth: code
---

# Glosario

Solo los términos del conector. Evento, reserva, lease, token de fencing y los demás están en el [glosario del core](https://github.com/resilientmq/core/blob/master/docs/es/technical/domain/glossary.md).

| Término | Significado | Evitar |
| --- | --- | --- |
| Namespace | Columna que separa los eventos de aplicaciones que comparten las tablas |  |
| Delegate | El objeto del cliente Prisma para un modelo |  |
| Namespace de base de datos | Con Prisma 8, el esquema que contiene los modelos; no es la columna `namespace` |  |
| Filas heredadas | Filas del inbox con el id de servicio `__legacy__`, escritas por los métodos sin reserva |  |
