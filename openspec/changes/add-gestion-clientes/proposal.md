# Proposal

## Why

El estudio necesita un registro confiable de los clientes a los que asesora, porque cada obligación con fecha de vencimiento pertenece a un cliente. Hoy no existe ninguna aplicación: los datos viven en planillas personales de cada abogado.

Los clientes no pueden borrarse, porque se perdería el historial de sus obligaciones y, con él, la trazabilidad frente a multas o reclamos. Por eso la baja debe ser **lógica**: el cliente deja de estar disponible, pero su historia se conserva.

Este es el primer cambio del proyecto, y deja armada la base sobre la que se construirán las obligaciones.

## What Changes

- Alta de clientes con razón social y CUIT (validado y único), y email y teléfono opcionales.
- Edición de clientes activos.
- **Baja lógica** de clientes (nunca se borran) y **reactivación**. La baja se bloquea si el cliente tiene obligaciones pendientes.
- Listado de clientes con búsqueda de texto y filtro por estado (Activos por defecto).
- Base de la aplicación necesaria para lo anterior: pantalla principal con navegación, identidad visual de LegalTrack (tema claro y oscuro) y base de datos SQLite en el navegador con el esquema completo del modelo de datos.

## Capabilities

### New Capabilities
- `gestion-clientes`: alta, edición, baja lógica, reactivación y listado con filtros de clientes, con sus validaciones y reglas de negocio.

### Modified Capabilities
<!-- Ninguna: el proyecto todavía no tiene specs vigentes. -->

## Non-goals

- **Eliminar clientes físicamente.** No existirá esa acción.
- **Pantallas de Obligaciones, Abogados y Organismos.** Este cambio solo crea sus tablas vacías, para no tener que migrar la base más adelante. Sus funcionalidades llegan en cambios posteriores.
- **Clientes extranjeros o sin CUIT.** Solo se gestionan clientes nacionales.
- **Usuarios, roles y permisos.** Cualquier usuario puede hacer cualquier operación.
- **Paginación, importación/exportación masiva y registro de auditoría** (quién dio de baja y cuándo, motivo de baja).
- **Detalle de cliente con su historial de obligaciones.** Se resuelve junto con Obligaciones.
- **Selector de tema claro/oscuro.** La aplicación sigue la preferencia del sistema.

## Impact

- **Código nuevo:** todo el proyecto (no hay aplicación previa): página principal, estilos con la identidad de marca, acceso a la base de datos y pantallas de clientes.
- **Dependencias nuevas:** la librería SQLite compilada a WebAssembly, la fuente Inter y los iconos Lucide (ver `AGENTS.md`).
- **Documentación:** `docs/spec-gestion-clientes.md` pasa a ser un borrador histórico; la fuente de verdad será `openspec/specs/gestion-clientes/spec.md` al archivar este cambio.
- **Cambios futuros que dependen de este:** Obligaciones usará la tabla de clientes, y solo ofrecerá clientes activos.
