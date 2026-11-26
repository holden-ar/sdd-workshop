# Spec – Gestión de Clientes

> ⚠️ **Borrador histórico.** Este documento fue el insumo del cambio de OpenSpec `add-gestion-clientes`. La fuente de verdad es ahora [`openspec/changes/add-gestion-clientes/specs/gestion-clientes/spec.md`](../openspec/changes/add-gestion-clientes/specs/gestion-clientes/spec.md) (y, al archivar el cambio, `openspec/specs/gestion-clientes/spec.md`). **No se edita más.**
> Diferencias con este borrador: se agregó el mensaje "El teléfono no puede superar los 30 caracteres" y la variante en singular del mensaje de baja bloqueada.

> Estado: **Aprobado** (supuestos S-1 a S-5 resueltos) · Basado en [`legaltrack-modelo-datos.md`](legaltrack-modelo-datos.md)

## 1. Propósito

Permitir al estudio mantener el registro de las empresas a las que asesora (**Clientes**), de modo que cada Obligación pueda asociarse a un cliente. Un cliente nunca se borra: se **da de baja lógicamente** para preservar el historial de sus obligaciones.

## 2. Alcance

**Incluye**
- Crear un cliente.
- Editar un cliente.
- Dar de baja (lógica) y reactivar un cliente.
- Listar clientes con filtros básicos.

**No incluye**
- Eliminación física de clientes.
- Importación/exportación masiva.
- Gestión de usuarios, roles o permisos (se asume que todos los usuarios pueden operar).
- Clientes extranjeros o sin CUIT (solo se gestionan clientes nacionales).
- Pantalla de detalle con historial de obligaciones (se resuelve en la spec de Obligaciones).

## 3. Entidad involucrada

**Cliente** (definida en el modelo de datos)

| Campo | Tipo | Obligatorio | Reglas |
|---|---|---|---|
| id_cliente | entero | Sí (autogenerado) | PK. No editable. |
| razon_social | texto | Sí | 2 a 150 caracteres, sin espacios sobrantes en los extremos. |
| cuit | texto | Sí | 11 dígitos, dígito verificador válido, **único**. Se guarda sin guiones. |
| email | texto | No | Formato de email válido si se informa. |
| telefono | texto | No | Hasta 30 caracteres; admite dígitos, espacios, `+`, `-`, `()`. |
| activo | booleano | Sí | `true` al crear. `false` = dado de baja. |

## 4. Reglas de negocio

| ID | Regla |
|---|---|
| RN-01 | El CUIT es único entre **todos** los clientes, activos o dados de baja. |
| RN-02 | El CUIT se ingresa con o sin guiones (`30-12345678-9` o `30123456789`) y se almacena sin guiones. |
| RN-03 | El CUIT debe tener un dígito verificador válido (algoritmo módulo 11). |
| RN-04 | Un cliente nuevo se crea siempre con `activo = true`. |
| RN-05 | **Nunca se elimina físicamente un cliente.** La baja solo cambia `activo` a `false`. |
| RN-06 | Las obligaciones de un cliente dado de baja se conservan y siguen siendo consultables. |
| RN-07 | **No se puede dar de baja un cliente con obligaciones pendientes** (aquellas sin `fecha_cumplimiento`). Debe cerrarlas o reasignarlas primero. |
| RN-08 | Un cliente dado de baja **no puede seleccionarse** al crear una nueva obligación. |
| RN-09 | Un cliente dado de baja puede **reactivarse**; recupera todo su historial. |
| RN-10 | Un cliente dado de baja **no se puede editar** hasta reactivarlo. |
| RN-11 | Los textos se guardan sin espacios al inicio ni al final. |

## 5. Funcionalidades

### 5.1 Crear cliente

**Entrada:** razón social, CUIT, email (opcional), teléfono (opcional).

**Flujo**
1. El usuario abre el formulario de alta.
2. Completa los datos y confirma.
3. El sistema valida (sección 6).
4. Si es válido, guarda el cliente con `activo = true` y muestra confirmación.
5. Si no, muestra los errores junto a cada campo y no guarda nada.

**Criterios de aceptación**
- **CA-01** Dado un formulario válido, cuando confirmo, entonces el cliente aparece en el listado como *Activo*.
- **CA-02** Dado un CUIT ya registrado (activo o de baja), cuando confirmo, entonces se rechaza con el mensaje "Ya existe un cliente con ese CUIT".
- **CA-03** Dado un CUIT con dígito verificador inválido, entonces se rechaza con "CUIT inválido".
- **CA-04** Dados campos obligatorios vacíos, entonces se rechaza indicando cuáles faltan.
- **CA-05** Dado un CUIT ingresado con guiones, entonces se guarda sin guiones.

### 5.2 Editar cliente

**Campos editables:** razón social, CUIT, email, teléfono. `id_cliente` y `activo` no se editan desde este formulario.

**Flujo**
1. El usuario elige un cliente **activo** del listado.
2. El formulario se abre con los datos actuales.
3. Modifica y confirma; el sistema aplica las mismas validaciones que en el alta.

**Criterios de aceptación**
- **CA-06** Dado un cliente activo, cuando cambio datos válidos y confirmo, entonces los cambios se reflejan en el listado.
- **CA-07** Dado que conservo mi propio CUIT sin cambios, entonces no se considera duplicado.
- **CA-08** Dado que cambio el CUIT por el de **otro** cliente, entonces se rechaza (RN-01).
- **CA-09** Dado un cliente dado de baja, entonces la opción de editar no está disponible (RN-10).
- **CA-10** Si cancelo, no se guarda ningún cambio.

### 5.3 Baja lógica y reactivación

**Flujo de baja**
1. El usuario selecciona "Dar de baja" sobre un cliente activo.
2. El sistema pide confirmación explícita, indicando que el historial se conserva.
3. Si el cliente tiene obligaciones pendientes, se bloquea la baja (RN-07).
4. Si no, se marca `activo = false`.

**Flujo de reactivación:** sobre un cliente de baja, "Reactivar" cambia `activo = true` (con confirmación).

**Criterios de aceptación**
- **CA-11** Dado un cliente activo sin obligaciones pendientes, cuando confirmo la baja, entonces queda como *De baja* y deja de aparecer en el filtro por defecto.
- **CA-12** Dado un cliente con obligaciones pendientes, cuando intento la baja, entonces se bloquea con el mensaje "El cliente tiene N obligaciones pendientes. Ciérrelas o reasígnelas antes de darlo de baja."
- **CA-13** Tras la baja, todas las obligaciones históricas del cliente siguen existiendo y consultables (RN-06).
- **CA-14** Tras la baja, el cliente no aparece como opción al crear una obligación (RN-08).
- **CA-15** Dado un cliente de baja, cuando lo reactivo, entonces vuelve a *Activo* y a estar disponible para nuevas obligaciones.
- **CA-16** Si cancelo la confirmación, el estado no cambia.
- **CA-17** No existe ninguna acción que elimine físicamente un cliente.

### 5.4 Listado con filtros básicos

**Columnas:** razón social, CUIT (con formato `XX-XXXXXXXX-X`), email, teléfono, estado (Activo / De baja), acciones.

**Filtros**

| Filtro | Comportamiento |
|---|---|
| Búsqueda de texto | Coincidencia parcial, sin distinguir mayúsculas/acentos, sobre razón social **y** CUIT (con o sin guiones). |
| Estado | `Activos` (**valor por defecto**), `De baja`, `Todos`. |

**Orden:** por razón social ascendente (A–Z). *Los filtros se combinan (AND).*

**Criterios de aceptación**
- **CA-18** Al abrir el listado, se muestran solo clientes **activos**, ordenados A–Z.
- **CA-19** Dado el texto "estudio", entonces se listan clientes cuya razón social contenga "estudio" en cualquier posición.
- **CA-20** Dado el texto "30-1234", entonces coincide con CUITs que contengan `301234`.
- **CA-21** Dado el filtro *De baja*, entonces solo se muestran clientes con `activo = false`.
- **CA-22** Dado el filtro *Todos*, se muestran ambos, distinguiendo visualmente el estado.
- **CA-23** Dados texto y estado a la vez, se aplican ambos.
- **CA-24** Sin resultados, se muestra "No se encontraron clientes" y una acción para limpiar filtros.
- **CA-25** Un botón "Limpiar filtros" restablece búsqueda vacía y estado *Activos*.

## 6. Validaciones y mensajes

| Campo | Condición | Mensaje |
|---|---|---|
| razon_social | vacío | "La razón social es obligatoria" |
| razon_social | < 2 o > 150 caracteres | "La razón social debe tener entre 2 y 150 caracteres" |
| cuit | vacío | "El CUIT es obligatorio" |
| cuit | no son 11 dígitos | "El CUIT debe tener 11 dígitos" |
| cuit | dígito verificador inválido | "CUIT inválido" |
| cuit | duplicado | "Ya existe un cliente con ese CUIT" |
| email | formato inválido | "El email no tiene un formato válido" |
| telefono | caracteres no permitidos | "El teléfono contiene caracteres no válidos" |

Las validaciones se muestran **junto al campo** y se ejecutan siempre antes de guardar.

## 7. Casos límite

- CUIT con espacios o guiones mezclados: se normaliza antes de validar.
- Razón social con espacios múltiples internos: se conservan tal cual; solo se recortan extremos.
- Doble clic en "Guardar": se crea **un solo** registro.
- Baja de un cliente que ya está de baja (p. ej. desde otra pestaña): no genera error, queda en `De baja`.
- Listado vacío (sin clientes cargados): se muestra un estado vacío con la acción "Crear cliente".

## 8. Fuera de alcance / futuras mejoras

- Paginación del listado (con pocos clientes no es necesaria).
- Filtros adicionales (por email, por cantidad de obligaciones).
- Registro de auditoría (quién y cuándo dio de baja).
- Motivo de baja.

## 9. Supuestos y decisiones

| # | Supuesto / decisión | Estado |
|---|---|---|
| S-1 | El CUIT es el identificador de negocio y se valida con módulo 11. Solo se admiten clientes **nacionales**; no se contemplan extranjeros sin CUIT. | ✅ Resuelto |
| S-2 | RN-07: "pendiente" = obligación sin `fecha_cumplimiento`. Formalizado en [`spec-gestion-obligaciones.md`](spec-gestion-obligaciones.md) (sección 4.1). | ✅ Resuelto |
| S-3 | RN-07 **bloquea** la baja (en lugar de solo advertir), para evitar vencimientos huérfanos. | ✅ Resuelto (Opción A) |
| S-4 | Email y teléfono son opcionales; no se exige un medio de contacto. Sin necesidad de más rigor por ser un proyecto académico. | ✅ Resuelto |
| S-5 | Todos los usuarios pueden dar de baja y reactivar; no hay roles ni permisos. | ✅ Resuelto |
