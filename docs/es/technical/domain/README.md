---
id: DOM
status: draft
origin: code
sourceOfTruth: code
---

# Modelo de dominio

Lo que el conector añade al modelo del core: las filas que guarda. Los términos se definen en el [glosario](./glossary.md).

![Modelo de dominio](./domain-model.svg)

## Fila del inbox

![Estados de una fila del inbox](./entity-states/inbox.svg)

## Fila del outbox

![Estados de una fila del outbox](./entity-states/outbox.svg)

## Reglas de negocio

| ID | Regla | Entidades | Fuente |
| --- | --- | --- | --- |
| RN-001 | Una fila del inbox es única por `namespace`, `serviceId` y `messageId`; una del outbox, por `namespace` y `messageId` | ResilientMqInboxEvent, ResilientMqOutboxEvent | `src/schema/templates.ts:92` |
| RN-002 | La reserva de una fila existente es una actualización condicional que escribe un token nuevo | Lease | `src/consumer-store.ts:71` |
| RN-003 | Un cambio en el inbox solo se aplica a una fila `PROCESSING` con la misma identidad, `instanceId` y `fencingToken` | ResilientMqInboxEvent | `src/consumer-store.ts:132` |
| RN-004 | Un cambio en el outbox solo se aplica a una fila `PUBLISHING` con el mismo propietario y token | ResilientMqOutboxEvent | `src/publisher-store.ts:137` |
| RN-005 | Un error de clave única significa que la fila ya existe | ResilientMqInboxEvent, ResilientMqOutboxEvent | `src/internal/serialization.ts:60` |
| RN-006 | El contenido y las propiedades se guardan como JSON | ResilientMqInboxEvent, ResilientMqOutboxEvent | `src/internal/serialization.ts:14` |
