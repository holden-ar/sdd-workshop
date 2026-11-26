# Design

## Context

No existe código: este es el primer cambio y también arma la base de la aplicación. Condiciones que vienen del proyecto (ver `AGENTS.md`):

- Solo HTML, CSS plano y JavaScript, sin backend, sin frameworks y sin paso de build.
- Base de datos SQLite que corre en el navegador (WebAssembly).
- Los nombres de tablas y columnas son los de `docs/legaltrack-modelo-datos.md`.
- Identidad visual y tema claro/oscuro según `docs/diseno-visual.md`.

Motivación y alcance: ver `proposal.md`. Requisitos: ver `specs/gestion-clientes/spec.md`.

## Goals / Non-Goals

**Goals**
- Que la validación de datos sea código simple, aislado de la pantalla y probable por sí solo.
- Dejar una base reutilizable (estilos, componentes, base de datos) para el cambio de Obligaciones.

**Non-Goals**
- Optimizar para grandes volúmenes: el estudio es ficticio y maneja pocos clientes.
- Soportar varios usuarios a la vez ni sincronizar datos entre dispositivos.

## Decisions

### D1. Librería SQLite: `sql.js`
SQLite compilado a WebAssembly, con una API simple y sin servidor. Se incluye una copia local en `vendor/` (no desde internet) para que la app funcione sin conexión y con una versión fija.
- *Alternativas:* `wa-sqlite` y el SQLite WASM oficial (más potentes pero más complejos de integrar; no hacen falta aquí).

### D2. Persistencia: IndexedDB guardando el archivo de la base
`sql.js` trabaja en memoria. Después de cada operación que modifica datos, se guarda el archivo completo de la base en IndexedDB, y al abrir la app se recarga desde ahí.
- *Alternativas:* `localStorage` (límite de unos 5 MB y requiere codificar el archivo); exportar/importar a mano (el usuario perdería datos si se olvida); OPFS (soporte menos uniforme).
- *Consecuencia:* los datos viven en el navegador del usuario. Borrar los datos del sitio borra la base.
- **Varias pestañas:** cada pestaña tiene su propia copia en memoria, así que antes de cada lectura o escritura se vuelve a leer la base desde IndexedDB. Sin esto, una pestaña con datos viejos pisaría los cambios de otra. Las operaciones se ejecutan de a una (cola) para que no se mezclen.
- Si el navegador no permite IndexedDB (por ejemplo, navegación privada), la app sigue funcionando en memoria y avisa que los datos se perderán al cerrar.

### D3. Esquema completo desde el inicio
Se crean las cuatro tablas del modelo de datos (`cliente`, `abogado`, `organismo`, `obligacion`), aunque solo `cliente` tenga pantallas. Así la regla "no dar de baja con obligaciones pendientes" se puede verificar y no hace falta migrar la base cuando llegue Obligaciones.
- `cliente.activo` es `INTEGER` 0/1 con `CHECK (activo IN (0, 1))`; `cuit` es `TEXT NOT NULL UNIQUE` (11 dígitos sin guiones).
- La unicidad se valida primero en la aplicación (para mostrar el mensaje correcto) y la restricción `UNIQUE` actúa como red de seguridad.
- Consultas siempre parametrizadas.

### D4. Validación como funciones puras
Las reglas (CUIT, razón social, email, teléfono, normalización de textos) viven en un módulo sin acceso a la pantalla ni a la base. Entrada: los datos del formulario; salida: la lista de errores por campo con el mensaje exacto del spec. Esto permite probarlas con `node --test` (que ya viene con Node) sin instalar nada.

**CUIT, algoritmo módulo 11:** se multiplican los primeros 10 dígitos por `5,4,3,2,7,6,5,4,3,2` y se suman. Con `r = suma mod 11`, el dígito verificador es `0` si `r = 0`, y `11 - r` en otro caso. Si da `10`, el CUIT se considera inválido (no se emiten con ese resultado).
Ejemplos para las pruebas: `30-12345678-1` y `30-12345670-6` son válidos; `30-12345678-9` es inválido.

### D5. Búsqueda y orden en la aplicación, no en SQL
Se leen todos los clientes y se filtran y ordenan en JavaScript. El motivo: el `LIKE` de SQLite no ignora acentos, y el spec lo exige. Se normaliza el texto (minúsculas y sin acentos) y se ordena con `localeCompare('es')`. Con pocos clientes el costo es irrelevante.

### D6. Control de obligaciones pendientes
Se cuentan las obligaciones del cliente con `fecha_cumplimiento IS NULL`. Es la definición de "pendiente" acordada, que luego formalizará el spec de Obligaciones.

### D7. Estructura de la aplicación
Una sola página con navegación por *hash* (`#/clientes`, `#/clientes/nuevo`, `#/clientes/<id>/editar`), sin recargas.

```
index.html
css/        tokens.css (variables claro/oscuro), base.css, componentes.css
js/         db.js, validaciones.js, clientes.js (acceso a datos), pantallas y componentes
vendor/     sql.js (JS + WASM), fuente Inter, iconos Lucide
tests/      pruebas de validaciones.js
```

Componentes compartidos según el manual de marca: `AppShell`, `PageHeader`, `FormSection`, `DataTable`, `StatusBadge`, `EmptyState`. Los colores son variables CSS semánticas; el tema se elige con `prefers-color-scheme`.

### D8. Confirmaciones con diálogo propio
Baja y reactivación usan un cuadro de diálogo de la página (`<dialog>`), no `window.confirm`, para poder darle estilo, hacerlo accesible y verificarlo.

### D9. Doble envío
El botón "Guardar cliente" se deshabilita (estado *loading*) mientras se guarda.

## Risks / Trade-offs

- **[La app no abre con doble clic en `index.html`]** Los navegadores bloquean módulos JavaScript y la carga del archivo WASM desde `file://`. → Se usa un servidor local de una línea (`python3 -m http.server`, o *Live Server* de VS Code) y queda documentado en el README. Esto corrige la suposición de `AGENTS.md` de que bastaba abrir el archivo.
- **[Pérdida de datos si se borran los datos del navegador]** → Aceptado por ser un proyecto académico con datos ficticios; D2 lo deja documentado.
- **[Datos distintos entre navegadores o perfiles]** Cada navegador tiene su propia base. → Aceptado; no hay sincronización.
- **[El peso de `sql.js` (~1 MB)]** → Irrelevante en uso local.
- **[Las reglas dependen de Obligaciones, que aún no tiene pantallas]** → Se verifican con filas de prueba insertadas directamente en la base; la verificación de punta a punta se completa en el cambio de Obligaciones (ver tareas).

## Assumptions

Surgieron al migrar el spec de `docs/`:

- **Teléfono de más de 30 caracteres:** el borrador fijaba el máximo pero no definía su mensaje. Se agregó "El teléfono no puede superar los 30 caracteres". *Confirmar.*
- **Singular del mensaje de baja:** con una sola obligación pendiente el mensaje concuerda en singular: "El cliente tiene 1 obligación pendiente. Ciérrela o reasígnela antes de darlo de baja." (agregado como escenario en el spec).
- **`obligacion.estado` sin restricción en la base:** sus valores se definen en el cambio de Obligaciones; por eso el esquema no los limita todavía.
- **"Pendiente" = sin `fecha_cumplimiento`:** se revisará al especificar Obligaciones (el spec de Obligaciones lo define así en su borrador).

### D10. Detalles resueltos durante la implementación

- **Dependencias en `vendor/`** (cada una con su licencia): `sqljs/` (JS y WASM), `inter/` (fuente variable, subconjuntos latin y latin-ext) y `lucide/` (SVG de los iconos usados). Los iconos se incrustan en `js/iconos.js`, generado a partir de esos SVG.
- **Pruebas:** `package.json` existe solo para `npm test` (`node --test`); la aplicación no tiene dependencias ni build. `vendor/sqljs/package.json` marca esa carpeta como CommonJS para que Node pueda cargar `sql.js` en las pruebas de la base.
- **Contraste:** el token `text-muted` del manual (`#64748B`) da 4,34:1 sobre el fondo de la página, menos que el mínimo de 4,5:1. Se agregó `--text-secundario` (derivado, más oscuro en el tema claro) para el subtítulo de página y el conteo, que van sobre ese fondo. `text-muted` queda solo para textos sobre superficies blancas.
- **Avisos** de confirmación en la esquina inferior derecha para no tapar acciones del encabezado ni los filtros.

## Open Questions

Ninguna pendiente.
