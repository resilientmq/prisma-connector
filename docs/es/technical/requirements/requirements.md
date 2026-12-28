---
id: RQ
status: draft
origin: code
sourceOfTruth: code
---

# Catálogo de requisitos

## Funcionales

| ID | Requisito | Prioridad | Origen | Confirmado por | Casos de uso |
| --- | --- | --- | --- | --- | --- |
| RF-001 | Reservar y registrar los eventos consumidos | Obligatorio | código | observado | consumeWithInbox |
| RF-002 | Guardar, reservar y cerrar los eventos a publicar | Obligatorio | código | observado | publishWithOutbox |
| RF-003 | Añadir los modelos a un esquema Prisma | Obligatorio | código | observado | installSchema |
| RF-004 | Comprobar los modelos de un esquema | Obligatorio | código | observado | checkSchema |
| RF-005 | Guardar eventos de métricas | Obligatorio | código | observado | storeMetrics |

## No funcionales

| ID | Atributo de calidad | Requisito | Medida | Prioridad |
| --- | --- | --- | --- | --- |
| RNF-001 | Fiabilidad | Solo el dueño del token cambia una fila reservada (RN-003, RN-004) | Pruebas unitarias de los stores | Obligatorio |
| RNF-002 | Portabilidad | Node.js 20.19+, Prisma 6.19 - 7 | La integración continua prueba SQLite, PostgreSQL, MariaDB y Prisma 6 | Obligatorio |
