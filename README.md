<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/legaltrack-logo-dark.png">
    <img src="assets/brand/legaltrack-logo-light.png" alt="LegalTrack" width="360">
  </picture>
</p>

# LegalTrack

> Proyecto académico — Microcredencial en **Programación para No Programadores**
> **Universidad Abierta Interamericana (UAI)**

## ¿De qué se trata?

LegalTrack es una aplicación web simple y minimalista para el seguimiento de vencimientos de obligaciones de cumplimiento normativo en un **estudio de abogados ficticio**.

El estudio asesora a empresas que tienen obligaciones con fecha de vencimiento: presentaciones ante organismos de control, renovaciones de habilitaciones e informes periódicos. Hoy cada abogado los sigue con planillas y calendarios propios, sin una vista común. Un vencimiento que se pasa significa multas para el cliente y un problema de responsabilidad y reputación para el estudio.

La herramienta debe mostrar **qué vence, cuándo, y qué requiere atención antes de que sea tarde**.

## Propósito académico

Este proyecto es un laboratorio práctico para personas **sin formación previa en programación**. Su objetivo principal es **modelar el problema siguiendo SDD (Spec-Driven Development, desarrollo guiado por especificaciones)**: primero se define qué debe hacer el sistema (entidades, reglas y comportamiento esperado) y recién después se construye la aplicación a partir de esa especificación.

Objetivos específicos:

- Partir de un caso de negocio y llegar a una especificación clara: entidades, relaciones y reglas.
- Usar la especificación como fuente de verdad para construir la aplicación, apoyándose en herramientas de IA.
- Ver cómo una idea de negocio se convierte en una aplicación que funciona.
- Trabajar con una base de datos **sin instalar ningún motor ni servidor**.

> Los datos, clientes y casos son **ficticios**. No debe usarse para gestionar obligaciones legales reales.

## Enfoque técnico

- Especificaciones con **[OpenSpec](https://github.com/Fission-AI/OpenSpec)**: cada funcionalidad se propone, se implementa y se archiva como un *cambio*.
- Aplicación web con HTML y JavaScript.
- Base de datos **SQLite en el navegador** (WebAssembly), para que los alumnos no tengan que instalar ni configurar una base de datos.
- Sin backend: todo corre en el cliente.

## Modelo de datos

Cuatro entidades: **Cliente**, **Abogado**, **Organismo** y **Obligación**, que es la entidad central y se relaciona con las otras tres (relaciones 1:N).

![Diagrama de entidades](docs/legaltrack-modelo-datos.png)

Detalle de campos y relaciones en [`docs/legaltrack-modelo-datos.md`](docs/legaltrack-modelo-datos.md).

## Estructura del proyecto

```
sdd-lab/
├── README.md
├── AGENTS.md                         # stack y convenciones para agentes de IA
├── openspec/                         # specs y cambios con OpenSpec
│   ├── config.yaml
│   ├── specs/
│   └── changes/
├── .claude/                          # comandos /opsx:* y skills de OpenSpec
├── index.html                        # página principal de la aplicación
├── css/                              # estilos: tokens de marca (claro/oscuro), base y componentes
├── js/                               # lógica: base de datos, validaciones, clientes y pantallas
├── vendor/                           # sql.js (SQLite/WASM), fuente Inter e iconos Lucide
├── tests/                            # pruebas de las validaciones y de las reglas de clientes
├── package.json                      # solo para correr las pruebas (npm test)
├── assets/
│   └── brand/
│       ├── legaltrack-logo-light.png # para fondos claros
│       └── legaltrack-logo-dark.png  # para fondos oscuros
└── docs/
    ├── legaltrack-modelo-datos.md
    ├── legaltrack-modelo-datos.png
    ├── spec-gestion-clientes.md
    ├── spec-gestion-obligaciones.md
    ├── diseno-visual.md              # resumen del manual de marca
    └── marca/
        └── legaltrack-manual-visual.pdf
```

## Cómo ejecutar la aplicación

No hace falta instalar nada. La aplicación se abre desde un servidor local simple, porque los navegadores no permiten cargar la base de datos (WebAssembly) si se abre `index.html` con doble clic.

1. Abrir una terminal en la carpeta del proyecto.
2. Ejecutar (necesita Python 3, que ya viene en macOS y en la mayoría de Linux):

   ```
   python3 -m http.server 8000
   ```

   *Alternativa:* en VS Code, instalar la extensión **Live Server** y elegir "Open with Live Server" sobre `index.html`.
3. Abrir <http://localhost:8000/> en el navegador.
4. Para detener el servidor, `Ctrl + C` en la terminal.

Los datos se guardan en el propio navegador (IndexedDB). Cada navegador tiene su propia base, y borrar los datos del sitio la borra.

**Pruebas** (requiere Node.js): `npm test` ejecuta las pruebas de las validaciones y de las reglas de negocio de clientes.

## Estado

- **Gestión de Clientes:** implementada (alta, edición, baja lógica, reactivación y listado con filtros), con tema claro y oscuro. Spec vigente en `openspec/changes/add-gestion-clientes/` (se integra en `openspec/specs/` al archivar el cambio).
- **Obligaciones, Abogados y Organismos:** pendientes. Sus tablas ya existen en la base, pero todavía no tienen pantallas. El borrador del spec de Obligaciones está en `docs/spec-gestion-obligaciones.md`.

## Contexto institucional

Trabajo desarrollado en el marco de la microcredencial *Programación para No Programadores* de la Universidad Abierta Interamericana.
