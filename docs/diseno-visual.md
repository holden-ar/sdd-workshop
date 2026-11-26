# LegalTrack – Guía de diseño visual

Resumen en texto del [Manual de identidad y diseño de interfaz v1.0](marca/legaltrack-manual-visual.pdf) (noviembre 2026), para que personas y agentes lo consulten sin abrir el PDF. **Ante cualquier diferencia, prevalece el PDF.**

> **Alcance del manual:** define la **dirección visual** (marca, color, tipografía, componentes, layout). Las pantallas del manual son **ilustrativas**: muestran entidades que LegalTrack no tiene (Expedientes, Seguimientos, persona física/jurídica, DNI) y paginación. **No se deducen requisitos funcionales de las imágenes**; la funcionalidad sale de los specs.

## 1. Marca

| Archivo | Uso |
|---|---|
| [`assets/brand/legaltrack-logo-light.png`](../assets/brand/legaltrack-logo-light.png) | Sobre fondos **claros** (texto "Legal" azul noche) |
| [`assets/brand/legaltrack-logo-dark.png`](../assets/brand/legaltrack-logo-dark.png) | Sobre fondos **oscuros** (texto "Legal" blanco) |

- **Concepto:** balanza + documento + check (justicia, registro y cumplimiento). Wordmark "LegalTrack" en una sola línea.
- **Aplicación:** "Legal" en azul noche (claro) o blanco (oscuro); "Track" y el check siempre en azul de marca.
- **Integridad:** no deformar, rotar, recolorear ni agregar efectos. Mantener proporciones y contraste.
- **Isotipo:** usar siempre la **balanza** aprobada. Los mockups del manual muestran un escudo: **no copiarlo**.
- **Pendiente:** los PNG pueden tener artefactos de transparencia; antes de producción conviene reconstruir un **SVG maestro** fiel al logo.

## 2. Color (tokens semánticos)

Se cambian los **valores** por tema, nunca la estructura ni la jerarquía.

| Token | Claro | Oscuro |
|---|---|---|
| `background` | `#F1F5F9` | `#0B142B` |
| `surface` | `#FFFFFF` | `#111D35` |
| `surface-muted` | `#E2E8F0` | `#1B2942` |
| `text` | `#0B142B` | `#F8FAFC` |
| `text-muted` | `#64748B` | `#A8B6CC` |
| `border` | `#CBD5E1` | `#33445F` |
| `primary` | `#087FFF` | `#087FFF` |
| `primary-action` | `#005BC5` | `#1768D8` |
| `focus-ring` | `#087FFF` | `#60A5FA` |

- `primary`: identidad y acentos. `primary-action`: **botones con texto blanco**.
- Los tokens oscuros y de acción son propuestas de implementación; verificar contraste en cada estado.

### Estados de obligación

Colores de apoyo (fondo suave + texto oscuro en claro; fondo oscuro + texto claro en oscuro): verde, ámbar, rojo y gris azulado. Son **propuestas**; los valores exactos se definen al implementar verificando contraste.

| Estado visual del manual | Término en los specs |
|---|---|
| Vigente | En plazo |
| Próximo a vencer | Por vencer |
| Vencido | Vencida |
| Completado | Cumplida |

> **Los términos de los specs prevalecen** sobre los del manual. Los umbrales y reglas de estado son los de [`spec-gestion-obligaciones.md`](spec-gestion-obligaciones.md).

## 3. Tipografía e iconografía

- Fuente: **Inter**.
- Iconos: **Lucide**, trazo uniforme de 1,75–2 px.
- Jerarquía: H1 (título de página), H2 (sección), cuerpo, label de campo (con `*` si es obligatorio) y caption de ayuda.

## 4. Componentes y espaciado

- **Inputs:** 40–44 px de alto, radio 8 px, padding 12–16 px.
- **Botones:** estados `hover`, `focus`, `disabled` y `loading`. **Una única acción primaria** por pantalla ("Guardar …") y una secundaria ("Cancelar").
- **Escala de espaciado:** 4, 8, 12, 16, 24, 32 y 48 px.
- **Bordes** de 1 px y **sombras discretas**.
- **Componentes compartidos a crear:** `AppShell`, `PageHeader`, `FormSection`, `DataTable`, `StatusBadge`, `EmptyState`. Evitar estilos específicos por pantalla.

## 5. Layout y navegación

- **Escritorio:** sidebar fijo de 240 px, topbar de 64 px, contenido con padding de 24–32 px.
- **Tablet / móvil:** sidebar colapsable y menú *drawer* en móvil; formularios de una columna; tablas con scroll horizontal o tarjetas.
- **Navegación:** ruta contextual (breadcrumb), módulo activo destacado, búsqueda y perfil. Mostrar contadores **solo cuando aporten acción**.
- **Tema oscuro:** sidebar y superficies diferenciados por borde/tono; preservar el orden de lectura.

## 6. Patrones de pantalla

- **Formularios de alta:** agrupar campos por secciones, validar **inline**, conservar los datos ante un error, mostrar confirmación al guardar.
- **Listados:** orden inicial por urgencia y fecha; filtros, búsqueda y acciones contextuales; mostrar **fecha exacta y estado en texto**.

## 7. Accesibilidad y estados de interfaz

- Objetivo **WCAG 2.2 AA**: contraste mínimo 4,5:1 en texto normal y 3:1 en texto grande y controles.
- **El color nunca es el único mecanismo** para comunicar información (usar también texto o ícono).
- Focus visible, navegación por teclado y labels asociados a cada campo.
- Estados: vacío con orientación, *skeleton* de carga, error con recuperación, éxito con confirmación. No ocultar acciones esenciales detrás de `hover`.

## 8. Criterios de aceptación visual

- Misma estructura en ambos temas.
- Contraste y focus verificados.
- Responsive sin recortes.
- Formularios con estados de error y de carga.
- Tablas legibles y acciones consistentes.

## 9. Diferencias entre el manual y el proyecto

| Tema | Manual | Proyecto LegalTrack |
|---|---|---|
| Stack | Tailwind CSS + shadcn/ui | **CSS plano** con variables CSS y sin build (ver `AGENTS.md`) |
| Módulos del menú | Inicio, Clientes, Expedientes, Seguimientos, Vencimientos, Reportes | **Clientes** y **Obligaciones** (más Abogados y Organismos cuando se especifiquen) |
| Alta de cliente | Persona física/jurídica, DNI | Solo razón social y CUIT (clientes nacionales, ver spec) |
| Listados | Paginación | Sin paginación (fuera de alcance) |
