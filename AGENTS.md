# AGENTS.md – Guía para agentes de IA

Este archivo describe el stack tecnológico y las convenciones de **LegalTrack**. Léelo antes de escribir código o hacer commits.

## Contexto

LegalTrack es una aplicación web minimalista para seguir vencimientos de obligaciones de cumplimiento normativo en un estudio de abogados **ficticio**. Es un proyecto académico de *Programación para No Programadores* (UAI) basado en **SDD (Spec-Driven Development)**.

Los usuarios de este repositorio **no son programadores**: explica lo que haces en lenguaje claro y evita jerga innecesaria.

## Fuente de verdad

Las especificaciones mandan sobre el código. Si el código y el spec difieren, se corrige el código, o se actualiza el spec **antes** de cambiar el comportamiento.

### Specs con OpenSpec

Las especificaciones se desarrollan con [OpenSpec](https://github.com/Fission-AI/OpenSpec) (CLI `openspec`, configurado en `openspec/config.yaml`).

```
openspec/
├── config.yaml        # contexto y reglas del proyecto
├── specs/             # specs vigentes, una carpeta por capacidad (spec.md)
└── changes/           # cambios en curso: proposal, design, tasks y specs delta
    └── archive/       # cambios terminados
```

**Flujo:** proponer un cambio → implementarlo → archivarlo (al archivar, sus specs delta se integran en `openspec/specs/`).

| Comando | Para qué |
|---|---|
| `/opsx:explore` | Pensar o investigar una idea antes de comprometerse |
| `/opsx:propose "<idea>"` | Crear un cambio con propuesta, specs, diseño y tareas |
| `/opsx:apply` | Implementar las tareas de un cambio |
| `/opsx:verify` | Verificar que lo implementado cumple el spec |
| `/opsx:archive` | Archivar el cambio y actualizar las specs vigentes |

Por terminal: `openspec list`, `openspec list --specs`, `openspec validate`, `openspec show <nombre>`.

**Formato de spec** (los encabezados y `SHALL`/`MUST` van en inglés; el resto en español):

```markdown
### Requirement: <nombre>
El sistema SHALL <comportamiento obligatorio>.

#### Scenario: <nombre>
- **WHEN** <condición>
- **THEN** <resultado esperado>
```

- Todo requisito (`Requirement`) debe tener **al menos un escenario**, con exactamente cuatro `#`.
- `proposal`, `specs`, `design` y `tasks` solo planifican: **no se implementa** hasta pedirlo explícitamente (`/opsx:apply`).
- Una rama `feature/*` de Gitflow corresponde a un cambio de OpenSpec.
- Los documentos en `docs/spec-*.md` son los borradores iniciales y se migrarán a `openspec/`.

| Documento | Contenido |
|---|---|
| [`README.md`](README.md) | Visión general del proyecto |
| [`docs/legaltrack-modelo-datos.md`](docs/legaltrack-modelo-datos.md) | Entidades, campos y relaciones |
| [`docs/spec-gestion-clientes.md`](docs/spec-gestion-clientes.md) | Alta, edición, baja lógica y listado de clientes |
| [`docs/spec-gestion-obligaciones.md`](docs/spec-gestion-obligaciones.md) | Alta, edición, cumplimiento y listado de obligaciones |
| [`docs/diseno-visual.md`](docs/diseno-visual.md) | Resumen de la identidad visual (colores, tipografía, componentes, layout) |
| [`docs/marca/legaltrack-manual-visual.pdf`](docs/marca/legaltrack-manual-visual.pdf) | Manual de marca original (prevalece ante diferencias) |

Reglas para trabajar con specs:
- Implementa solo lo que está en el spec. No agregues funcionalidades no pedidas.
- Cada criterio de aceptación (`CA-xx`) y regla de negocio (`RN-xx`) debe poder verificarse en la aplicación.
- Si encuentras una ambigüedad o contradicción, **pregunta** en lugar de asumir.

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Estructura | **HTML5** |
| Estilos | **CSS3** (sin preprocesadores) |
| Lógica | **JavaScript** vanilla (ES modules), necesario para conectar la interfaz con la base |
| Base de datos | **SQLite** en el navegador, compilado a WebAssembly |
| Backend | **Ninguno**: todo corre en el cliente |

### Identidad visual

Sigue [`docs/diseno-visual.md`](docs/diseno-visual.md) (resumen del manual de marca). Reglas clave:

- **Logos:** en `assets/brand/`. `legaltrack-logo-light.png` sobre fondos claros, `legaltrack-logo-dark.png` sobre oscuros. No deformarlos, recolorearlos ni agregarles efectos. Usar siempre la **balanza** (no el escudo de los mockups).
- **Colores:** definidos como **variables CSS semánticas** (`--background`, `--surface`, `--text`, `--primary`, `--primary-action`, etc.) con valores para tema **claro y oscuro**. Nunca escribas colores fijos (hex) en los componentes.
- **Tipografía e iconos:** Inter y Lucide.
- **Accesibilidad:** WCAG 2.2 AA; el color nunca es el único indicador.
- **Los mockups del manual son ilustrativos:** no deduzcas funcionalidad de las imágenes (Expedientes, Seguimientos, DNI, paginación no existen en LegalTrack). La funcionalidad sale solo de los specs.
- El manual sugiere Tailwind + shadcn/ui; en este proyecto se usa **CSS plano** (ver Restricciones). Se adoptan sus tokens, componentes y criterios, no sus herramientas.

### Restricciones

- **Sin instalaciones para el alumno:** no requiere instalar motores ni servidores de base de datos ni dependencias. Se abre desde un servidor local de una línea (`python3 -m http.server`), porque los navegadores bloquean los módulos JavaScript y el WebAssembly si se abre `index.html` con doble clic (`file://`). Ver "Cómo ejecutar" en el `README`.
- **Sin frameworks ni paso de build** (React, Vue, Tailwind, bundlers, etc.), salvo decisión explícita registrada en este archivo.
- **Dependencias mínimas:** las esperadas son la librería SQLite/WASM, la fuente Inter y los iconos Lucide (que el manual de marca exige). Toda dependencia nueva debe justificarse y documentarse aquí.
- **Accesibilidad básica:** HTML semántico, etiquetas en formularios, y la información nunca depende solo del color (ver CA-26 de Obligaciones).
- **Datos ficticios:** nunca incluyas datos reales de personas, empresas o CUITs.

### Convenciones de código

- **Idioma de la interfaz y los mensajes al usuario:** español (usa los textos exactos de las tablas de validación de los specs).
- **Nombres de tablas y columnas:** exactamente como en el modelo de datos (`snake_case`, en español: `id_cliente`, `razon_social`, `fecha_vencimiento`).
- **Fechas:** formato `AAAA-MM-DD` (ISO 8601) en la base de datos.
- **Consultas SQL:** siempre parametrizadas; nunca concatenar texto del usuario en una consulta.
- **Sin borrado físico** de clientes ni obligaciones (RN-05 de Clientes, RN-08 de Obligaciones).
- Archivos pequeños y con una sola responsabilidad; nombres descriptivos.

## Control de versiones

### Versionado semántico (SemVer)

Formato `MAJOR.MINOR.PATCH` ([semver.org](https://semver.org/lang/es/)):

| Cambio | Incrementa | Ejemplo |
|---|---|---|
| Cambio incompatible (p. ej. modificación del esquema que rompe datos) | **MAJOR** | `1.4.2` → `2.0.0` |
| Funcionalidad nueva compatible | **MINOR** | `1.4.2` → `1.5.0` |
| Corrección de error compatible | **PATCH** | `1.4.2` → `1.4.3` |

- Mientras el proyecto esté en desarrollo inicial se usa `0.y.z`. La versión `1.0.0` marca la primera versión completa según los specs.
- Los tags de versión llevan prefijo `v`: `v0.1.0`.

### Gitflow

| Rama | Propósito | Nace de | Se integra en |
|---|---|---|---|
| `main` | Código publicado. Cada commit es una versión con tag. | — | — |
| `develop` | Integración del trabajo en curso. | `main` | — |
| `feature/<nombre>` | Una funcionalidad o spec. | `develop` | `develop` |
| `release/<version>` | Preparación de una versión. | `develop` | `main` y `develop` |
| `hotfix/<nombre>` | Corrección urgente sobre lo publicado. | `main` | `main` y `develop` |

- **Nunca** hagas commit directo en `main` ni en `develop`; trabaja en una rama `feature/*` (por ejemplo `feature/gestion-clientes`).
- Los merges a `main` llevan tag SemVer.
- Un commit o rama por **un solo** cambio lógico.

### Commits convencionales

Todos los commits siguen [Conventional Commits 1.0.0](https://www.conventionalcommits.org/es/v1.0.0/): una especificación que da significado a los mensajes para que sean legibles tanto para personas como para máquinas.

```
<tipo>[ámbito opcional][!]: <descripción>

[cuerpo opcional]

[pie(s) opcional(es)]
```

**Reglas**
- **Los mensajes de commit van siempre en inglés.**
- Descripción en imperativo, minúscula inicial, sin punto final, idealmente ≤ 72 caracteres.
- Referencia issues al final con `(#N)` cuando corresponda.
- Cambios incompatibles: agrega `!` tras el tipo/ámbito **y/o** un pie `BREAKING CHANGE: <explicación>`.

**Tipos**

| Tipo | Uso | SemVer |
|---|---|---|
| `feat` | Funcionalidad nueva | MINOR |
| `fix` | Corrección de error | PATCH |
| `docs` | Solo documentación o specs | — |
| `style` | Formato/CSS sin cambio de lógica | — |
| `refactor` | Reestructura sin cambiar comportamiento | — |
| `test` | Agregar o corregir pruebas | — |
| `chore` | Tareas de mantenimiento | — |
| `build` | Cambios en dependencias o empaquetado | — |
| `perf` | Mejora de rendimiento | — |
| `ci` | Integración continua | — |
| *cualquiera* con `!` o `BREAKING CHANGE` | Cambio incompatible | MAJOR |

**Ámbitos sugeridos:** `clientes`, `obligaciones`, `abogados`, `organismos`, `db`, `ui`, `specs`.

**Ejemplos**

```
docs(specs): add client management spec
feat(clientes): add logical deactivation with pending-obligations check
fix(obligaciones): treat due-today items as "por vencer", not overdue
refactor(db): extract query helpers into a single module
feat(db)!: rename estado values to Pendiente and Cumplida

BREAKING CHANGE: existing databases must be recreated with the new schema.
```

## Cómo debe trabajar un agente

1. **Lee** el spec y el modelo de datos correspondientes.
2. **Plantea** qué vas a hacer antes de cambiar archivos, sobre todo si afecta varios.
3. **Implementa** solo lo pedido, siguiendo estas convenciones.
4. **Verifica** contra los criterios de aceptación del spec y reporta qué cumpliste y qué no.
5. **No hagas commit ni push** a menos que se te pida explícitamente; cuando se pida, sigue Conventional Commits en inglés y trabaja en una rama `feature/*`.

## Decisiones técnicas tomadas

Detalle y alternativas en `openspec/changes/add-gestion-clientes/design.md`.

- **SQLite en el navegador:** `sql.js`, con copia local en `vendor/sqljs/`.
- **Persistencia:** el archivo de la base se guarda en IndexedDB después de cada modificación y se vuelve a leer antes de cada operación (para que varias pestañas no se pisen). Acceso siempre a través de `js/db.js` (`leer` / `escribir`).
- **Estructura:** `index.html`, `css/` (tokens, base, componentes), `js/` (datos, validaciones, pantallas) y `vendor/` (dependencias con su licencia).
- **Validaciones y reglas de negocio:** funciones puras en `js/validaciones.js` y `js/clientes.js`, probadas con `npm test` (`node --test`). Toda regla nueva se agrega con su prueba.
- **Colores:** solo variables de `css/tokens.css`. El token `--text-secundario` existe porque `--text-muted` no cumple el contraste mínimo sobre el fondo de la página.
- **Repositorio:** Git inicializado con `main` y `develop` (Gitflow); remoto en GitHub.
