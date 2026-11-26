# Spec – Gestión de Obligaciones

> Estado: **Borrador** · Basado en [`legaltrack-modelo-datos.md`](legaltrack-modelo-datos.md) · Depende de [`spec-gestion-clientes.md`](spec-gestion-clientes.md)

## 1. Propósito

Registrar y seguir las obligaciones de cumplimiento normativo de los clientes del estudio, para ver **qué vence, cuándo y qué requiere atención antes de que sea tarde**. La Obligación es la entidad central de LegalTrack.

## 2. Alcance

**Incluye**
- Crear una obligación.
- Editar una obligación pendiente.
- Marcar una obligación como cumplida (y reabrirla).
- Listar obligaciones con filtros y alertas visuales de vencimiento.

**No incluye**
- Eliminación de obligaciones (no se borran).
- Obligaciones recurrentes o generación automática de la siguiente.
- Notificaciones por email o push (solo alertas visuales en la aplicación).
- Adjuntos, comentarios o historial de cambios.
- Gestión de Abogados y Organismos (se asumen cargados; sus altas quedan para otra spec).

## 3. Entidad involucrada

**Obligación**

| Campo | Tipo | Obligatorio | Reglas |
|---|---|---|---|
| id_obligacion | entero | Sí (autogenerado) | PK. No editable. |
| id_cliente | entero | Sí | FK → Cliente. Debe estar **activo** al crear. |
| id_abogado | entero | Sí | FK → Abogado. Debe estar **activo** al crear/reasignar. |
| id_organismo | entero | Sí | FK → Organismo. |
| titulo | texto | Sí | 3 a 120 caracteres. |
| descripcion | texto | No | Hasta 1000 caracteres. |
| fecha_vencimiento | fecha | Sí | Formato `AAAA-MM-DD`. |
| estado | texto | Sí | `Pendiente` o `Cumplida`. |
| fecha_cumplimiento | fecha | Solo si Cumplida | Vacía mientras esté Pendiente. |

## 4. Estados y urgencia

### 4.1 Estado (se guarda)

| Estado | Significado | `fecha_cumplimiento` |
|---|---|---|
| **Pendiente** | Todavía no se cumplió. | vacía |
| **Cumplida** | Ya se cumplió. | con fecha |

Transiciones permitidas: `Pendiente → Cumplida` y `Cumplida → Pendiente` (reapertura, por error de carga).

Esto formaliza S-2 de la spec de Clientes: **pendiente = sin fecha de cumplimiento**.

### 4.2 Urgencia (se calcula, no se guarda)

Solo aplica a obligaciones **Pendientes**. Se calcula comparando `fecha_vencimiento` con la fecha de hoy:

| Urgencia | Condición | Indicador |
|---|---|---|
| **Vencida** | `fecha_vencimiento` < hoy | 🔴 Rojo |
| **Por vencer** | hoy ≤ `fecha_vencimiento` ≤ hoy + 7 días | 🟠 Naranja |
| **En plazo** | `fecha_vencimiento` > hoy + 7 días | 🟢 Verde |
| *(sin urgencia)* | estado Cumplida | ⚪ Gris |

> Una obligación que vence **hoy** se considera *Por vencer*, no vencida.
> No se guarda "Vencida" como estado: se deriva de la fecha, así nunca queda desactualizada.

## 5. Reglas de negocio

| ID | Regla |
|---|---|
| RN-01 | Toda obligación pertenece a exactamente un cliente, un abogado y un organismo. |
| RN-02 | Solo se puede asignar un **cliente activo** (coherente con RN-08 de Clientes). |
| RN-03 | Solo se puede asignar un **abogado activo**. |
| RN-04 | Una obligación nueva se crea siempre `Pendiente`, sin `fecha_cumplimiento`. |
| RN-05 | `estado = Cumplida` ⇔ `fecha_cumplimiento` informada. Nunca una sin la otra. |
| RN-06 | `fecha_cumplimiento` no puede ser posterior a hoy. Puede ser anterior al vencimiento, igual o posterior (cumplimiento tardío). |
| RN-07 | Se permite crear obligaciones con `fecha_vencimiento` pasada (carga de un atraso real); nacen como *Vencida*. |
| RN-08 | **Nunca se elimina físicamente una obligación.** |
| RN-09 | Una obligación **Cumplida** no se edita (salvo reabrirla). |
| RN-10 | Una obligación de un cliente dado de baja sigue siendo consultable (coherente con RN-06 de Clientes). |
| RN-11 | Una obligación Pendiente puede **reasignarse** a otro abogado activo; es la vía para poder dar de baja un cliente o abogado con obligaciones pendientes. |
| RN-12 | Los textos se guardan sin espacios al inicio ni al final. |

## 6. Funcionalidades

### 6.1 Crear obligación

**Entrada:** cliente, abogado, organismo, título, descripción (opcional), fecha de vencimiento.

**Flujo**
1. El usuario abre el formulario de alta.
2. Elige cliente, abogado y organismo de listas desplegables (solo clientes y abogados activos).
3. Completa título y fecha, y confirma.
4. El sistema valida y guarda la obligación como `Pendiente`.

**Criterios de aceptación**
- **CA-01** Dado un formulario válido, cuando confirmo, entonces la obligación aparece en el listado como *Pendiente* con su urgencia calculada.
- **CA-02** Las listas de cliente y abogado solo muestran registros **activos**.
- **CA-03** Dados campos obligatorios vacíos, se rechaza indicando cuáles faltan.
- **CA-04** Dada una fecha de vencimiento pasada, se guarda y aparece como *Vencida* (RN-07).
- **CA-05** Dada una fecha con formato inválido, se rechaza con "Fecha inválida".
- **CA-06** No existe forma de crear una obligación ya `Cumplida` desde el alta.

### 6.2 Editar obligación

**Editables (solo si está Pendiente):** cliente, abogado, organismo, título, descripción, fecha de vencimiento.

**Criterios de aceptación**
- **CA-07** Dada una obligación Pendiente, cuando cambio datos válidos y confirmo, los cambios se reflejan y la urgencia se recalcula.
- **CA-08** Dada una obligación Cumplida, la opción de editar no está disponible (RN-09).
- **CA-09** Dado que la obligación ya tiene un abogado o cliente que luego fue dado de baja, puedo editarla **sin** cambiar ese campo; si lo cambio, el nuevo valor debe ser activo.
- **CA-10** Dado un cambio de abogado, entonces la obligación queda reasignada (RN-11).
- **CA-11** Si cancelo, no se guarda ningún cambio.

### 6.3 Marcar como cumplida / reabrir

**Flujo de cumplimiento**
1. El usuario elige "Marcar como cumplida" sobre una obligación Pendiente.
2. El sistema propone la fecha de hoy como `fecha_cumplimiento`, editable.
3. Al confirmar, `estado = Cumplida`.

**Flujo de reapertura:** sobre una Cumplida, "Reabrir" pasa a `Pendiente` y **borra** `fecha_cumplimiento`, con confirmación.

**Criterios de aceptación**
- **CA-12** Dada una Pendiente, cuando la marco cumplida con fecha válida, queda *Cumplida* con esa fecha y sin indicador de urgencia.
- **CA-13** Dada una fecha de cumplimiento futura, se rechaza con "La fecha de cumplimiento no puede ser futura" (RN-06).
- **CA-14** Dada una obligación *Vencida* que se cumple tarde, se acepta y se conserva la fecha real.
- **CA-15** Dada una Cumplida, cuando la reabro, vuelve a *Pendiente*, sin fecha de cumplimiento, y su urgencia se calcula nuevamente.
- **CA-16** Si cancelo la confirmación, el estado no cambia.
- **CA-17** No existe ninguna acción que elimine una obligación (RN-08).

### 6.4 Listado con filtros

**Columnas:** título, cliente, organismo (sigla), abogado, vencimiento, urgencia (con color y texto, no solo color), estado, acciones.

**Filtros**

| Filtro | Valores |
|---|---|
| Estado | `Pendientes` (**por defecto**), `Cumplidas`, `Todas` |
| Urgencia | Todas, Vencidas, Por vencer, En plazo (solo aplica a Pendientes) |
| Cliente | Todos / uno específico |
| Abogado | Todos / uno específico |
| Organismo | Todos / uno específico |
| Búsqueda de texto | Coincidencia parcial en título, sin distinguir mayúsculas/acentos |

**Orden por defecto:** `fecha_vencimiento` ascendente (lo más urgente primero). Las Cumplidas, cuando se muestran, van después de las Pendientes.

**Resumen superior:** contadores de Pendientes *Vencidas*, *Por vencer* y *En plazo*, calculados sobre **todas** las obligaciones pendientes (no cambian con los filtros).

**Criterios de aceptación**
- **CA-18** Al abrir el listado se muestran solo Pendientes, de más próxima a más lejana.
- **CA-19** El resumen superior muestra la cantidad de Vencidas, Por vencer y En plazo.
- **CA-20** Dado el filtro Urgencia = Vencidas, solo aparecen Pendientes con vencimiento anterior a hoy.
- **CA-21** Dado el filtro por abogado, solo aparecen sus obligaciones, de modo que cada abogado ve su carga.
- **CA-22** Dado el filtro por cliente, aparecen sus obligaciones aunque el cliente esté dado de baja (RN-10).
- **CA-23** Los filtros se combinan (AND).
- **CA-24** Sin resultados, se muestra "No se encontraron obligaciones" y una acción para limpiar filtros.
- **CA-25** "Limpiar filtros" restablece Estado = Pendientes y el resto en "Todos".
- **CA-26** La urgencia se comunica con color **y** texto/ícono.

## 7. Validaciones y mensajes

| Campo | Condición | Mensaje |
|---|---|---|
| id_cliente | vacío | "Seleccione un cliente" |
| id_abogado | vacío | "Seleccione un abogado" |
| id_organismo | vacío | "Seleccione un organismo" |
| titulo | vacío | "El título es obligatorio" |
| titulo | < 3 o > 120 caracteres | "El título debe tener entre 3 y 120 caracteres" |
| descripcion | > 1000 caracteres | "La descripción no puede superar los 1000 caracteres" |
| fecha_vencimiento | vacía | "La fecha de vencimiento es obligatoria" |
| fecha_vencimiento / fecha_cumplimiento | formato inválido | "Fecha inválida" |
| fecha_cumplimiento | posterior a hoy | "La fecha de cumplimiento no puede ser futura" |

Las validaciones se muestran junto al campo y se ejecutan siempre antes de guardar.

## 8. Casos límite

- Vence **hoy**: *Por vencer*, no vencida.
- Vence en exactamente 7 días: *Por vencer*; en 8 días: *En plazo*.
- Fechas inexistentes (ej. 31 de febrero): se rechazan.
- Doble clic en "Guardar" o "Marcar como cumplida": se registra una sola vez.
- Cambio de día con la aplicación abierta: la urgencia se recalcula al recargar el listado.
- Una obligación Vencida que se reabre mantiene su fecha original y vuelve a verse *Vencida*.

## 9. Impacto en otras specs

| Spec | Cambio |
|---|---|
| Clientes, RN-07 / S-2 | "Pendiente" queda definido formalmente en 4.1 de este documento. |
| Clientes | La baja de un cliente exige cerrar o reasignar sus obligaciones Pendientes (RN-11). |

## 10. Fuera de alcance / futuras mejoras

- Obligaciones recurrentes (mensuales, anuales).
- Notificaciones por email.
- Umbral de "Por vencer" configurable (hoy fijo en 7 días).
- Historial de cambios y adjuntos.
- Estado adicional "En curso" o "Presentada".

## 11. Supuestos y preguntas abiertas

| # | Supuesto | A confirmar |
|---|---|---|
| S-1 | Dos estados guardados (`Pendiente`, `Cumplida`); "Vencida" se calcula. | ¿Se necesita un estado intermedio (ej. "En curso")? |
| S-2 | "Por vencer" = dentro de los próximos **7 días**. | ¿Es el umbral correcto? |
| S-3 | Se puede cargar una obligación con vencimiento ya pasado. | ¿O debería exigirse fecha futura? |
| S-4 | Una Cumplida no se edita, solo se reabre. | ¿Se prefiere permitir editarla? |
| S-5 | "Reasignar" cliente de una obligación Pendiente está permitido. | ¿O solo se reasigna el abogado? |
| S-6 | Altas de Abogados y Organismos quedan en otra spec. | ¿Los siguientes en la lista? |
