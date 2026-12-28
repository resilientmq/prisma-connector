---
id: DEC-003
status: draft
origin: code
sourceOfTruth: code
---

# DEC-003 Los modelos viven en el esquema de la aplicación

## Contexto

Prisma genera un solo cliente a partir del esquema de la aplicación.

## Decisión

Un comando añade los modelos a ese esquema. El conector usa los delegates generados y nunca conecta ni desconecta el cliente.

## Consecuencias

- Las migraciones las crea y despliega la aplicación.
- El comando solo añade los modelos que faltan. No cambia los campos de uno que ya existe.
