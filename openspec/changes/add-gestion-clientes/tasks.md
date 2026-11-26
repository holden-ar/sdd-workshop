# Tasks

## 1. Base de la aplicación

- [ ] 1.1 Crear `index.html`, las carpetas `css/`, `js/`, `vendor/` y `tests/`, y la navegación por hash con las rutas `#/clientes`, `#/clientes/nuevo` y `#/clientes/<id>/editar`. Verificar: al abrir cada ruta con un servidor local se ve la pantalla correspondiente (vacía por ahora) sin errores en la consola.
- [ ] 1.2 Definir `css/tokens.css` con las variables semánticas de `docs/diseno-visual.md` (tema claro y oscuro según `prefers-color-scheme`) y `css/base.css` con tipografía Inter, escala de espaciado y foco visible. Cubre: *Accesibilidad y temas visuales*. Verificar: al cambiar la preferencia del sistema a oscuro, el fondo y el texto cambian de paleta.
- [ ] 1.3 Construir los componentes compartidos `AppShell` (sidebar de 240 px con logo claro/oscuro, topbar de 64 px y menú con "Clientes"), `PageHeader`, `FormSection`, `DataTable`, `StatusBadge` y `EmptyState`. Cubre: *Accesibilidad y temas visuales*. Verificar: una página de prueba con los seis componentes se ve igual de estructurada en ambos temas y el sidebar se colapsa en pantallas chicas.
- [ ] 1.4 Documentar en el `README` cómo ejecutar la aplicación con un servidor local (`python3 -m http.server`) y actualizar la suposición de `AGENTS.md` ("abrir el archivo en un navegador"). Verificar: seguir los pasos escritos desde cero abre la aplicación.

## 2. Base de datos

- [ ] 2.1 Incluir `sql.js` (JS y WASM) en `vendor/` y crear `js/db.js` que inicialice la base. Verificar: al cargar la página se ejecuta `SELECT sqlite_version()` sin errores.
- [ ] 2.2 Crear el esquema con las tablas `cliente`, `abogado`, `organismo` y `obligacion` del modelo de datos (`activo` con `CHECK (activo IN (0,1))`, `cuit` `UNIQUE`). Cubre: *Conservación del historial*. Verificar: la lista de tablas de la base contiene las cuatro y insertar dos clientes con el mismo CUIT falla.
- [ ] 2.3 Persistir la base en IndexedDB después de cada modificación y recargarla al iniciar. Verificar: insertar un cliente de prueba, recargar la página y comprobar que el cliente sigue ahí.

## 3. Validaciones (lógica pura)

- [ ] 3.1 Crear `js/validaciones.js` con la normalización de textos y del CUIT (quita guiones y espacios, recorta extremos) y la validación del CUIT (11 dígitos y dígito verificador módulo 11). Cubre: *Validación del CUIT*, *Alta de cliente*. Verificar: `node --test` pasa con `30-12345678-1` y `30-12345670-6` válidos, `30-12345678-9` inválido, y casos de menos de 11 dígitos y con espacios.
- [ ] 3.2 Agregar la validación de razón social, email y teléfono con los mensajes exactos del spec (incluido "El teléfono no puede superar los 30 caracteres"). Cubre: *Validación de razón social, email y teléfono*. Verificar: `node --test` cubre los límites de 2 y 150 caracteres, un email inválido, un teléfono con letras y uno de más de 30 caracteres.
- [ ] 3.3 Crear `js/clientes.js` (acceso a datos, con consultas parametrizadas): crear, actualizar, buscar por CUIT, listar, dar de baja, reactivar y contar obligaciones pendientes (`fecha_cumplimiento IS NULL`). Cubre: *Baja lógica de cliente*, *Conservación del historial*. Verificar: con filas de prueba, contar pendientes devuelve el número esperado y ninguna función elimina filas de `cliente`.

## 4. Alta de cliente

- [ ] 4.1 Construir la pantalla `#/clientes/nuevo` con `PageHeader`, `FormSection`, etiquetas asociadas, asterisco en campos obligatorios, "Cancelar" y "Guardar cliente" como única acción primaria. Cubre: *Alta de cliente*, *Accesibilidad y temas visuales*. Verificar: se puede completar y confirmar solo con el teclado, con foco siempre visible.
- [ ] 4.2 Conectar el formulario con las validaciones: errores junto a cada campo, datos conservados ante el error, comprobación de CUIT duplicado (incluye clientes de baja) y guardado como activo. Cubre: *Alta de cliente*, *Validación del CUIT*. Verificar: recorrer los escenarios de esos dos requisitos en el navegador y comprobar cada mensaje.
- [ ] 4.3 Deshabilitar "Guardar cliente" mientras se guarda. Cubre: *Registro único ante doble envío*. Verificar: un doble clic rápido crea un solo cliente.

## 5. Listado y filtros

- [ ] 5.1 Construir la pantalla `#/clientes` con `DataTable` (razón social, CUIT con formato `XX-XXXXXXXX-X`, email, teléfono, estado con `StatusBadge` en texto, acciones), orden A–Z y estado vacío con la acción "Crear cliente". Cubre: *Listado de clientes*. Verificar: con tres clientes de prueba (uno de baja) se muestran solo los activos, ordenados, y con la base vacía aparece el estado vacío.
- [ ] 5.2 Agregar la búsqueda de texto (sin distinguir mayúsculas ni acentos, sobre razón social y CUIT con o sin guiones), el filtro de estado (Activos por defecto, De baja, Todos), la combinación de ambos, el mensaje "No se encontraron clientes" y "Limpiar filtros". Cubre: *Filtros del listado de clientes*. Verificar: recorrer los ocho escenarios del requisito, incluido buscar "CONSTRUCCION" y encontrar "Construcción Sur S.A.".

## 6. Edición de cliente

- [ ] 6.1 Construir la pantalla `#/clientes/<id>/editar` con los datos actuales, mismas validaciones que el alta, CUIT propio no duplicado y "Cancelar" sin cambios. Cubre: *Edición de cliente activo*. Verificar: recorrer los cuatro escenarios del requisito.
- [ ] 6.2 Ocultar la acción de editar para clientes de baja y rechazar el acceso directo a la ruta de edición de un cliente de baja. Cubre: *Restricciones de un cliente dado de baja*. Verificar: en el listado "Todos" el cliente de baja no tiene "Editar" y abrir su URL de edición no permite modificarlo.

## 7. Baja lógica y reactivación

- [ ] 7.1 Crear el diálogo de confirmación (`<dialog>`) y la acción "Dar de baja" con el aviso de que el historial se conserva. Cubre: *Baja lógica de cliente*. Verificar: cancelar no cambia el estado y confirmar deja al cliente "De baja".
- [ ] 7.2 Bloquear la baja con obligaciones pendientes con el mensaje exacto (singular y plural). Cubre: *Baja lógica de cliente*. Verificar: con una fila de prueba pendiente aparece "El cliente tiene 1 obligación pendiente. Ciérrelas o reasígnelas antes de darlo de baja."; con dos, "2 obligaciones pendientes"; con solo cumplidas, la baja se permite.
- [ ] 7.3 Hacer idempotente la baja de un cliente que ya está de baja. Cubre: *Baja lógica de cliente*. Verificar: dar de baja dos veces desde dos pestañas no produce error.
- [ ] 7.4 Agregar "Reactivar" con confirmación para clientes de baja. Cubre: *Reactivación de cliente*. Verificar: reactivar devuelve el estado "Activo"; cancelar lo deja "De baja".
- [ ] 7.5 Exponer una consulta de clientes activos para el futuro selector de Obligaciones. Cubre: *Restricciones de un cliente dado de baja*. Verificar: la consulta no devuelve clientes de baja. La verificación de punta a punta queda para el cambio de Obligaciones.

## 8. Integración y cierre

- [ ] 8.1 Revisar contraste, foco y responsive en ambos temas (pantallas de listado, alta, edición y diálogos). Cubre: *Accesibilidad y temas visuales*. Verificar: contraste mínimo 4,5:1 en textos, sin recortes en pantalla angosta, y el estado nunca depende solo del color.
- [ ] 8.2 Recorrer todos los escenarios de `specs/gestion-clientes/spec.md` de punta a punta y anotar el resultado. Verificar: todos pasan, o los que no pasan quedan registrados.
- [ ] 8.3 Marcar `docs/spec-gestion-clientes.md` como borrador histórico, con una nota al inicio que apunte a `openspec/specs/gestion-clientes/spec.md`, y actualizar la sección "Estado" del `README`. Verificar: ambos archivos reflejan el cambio.
