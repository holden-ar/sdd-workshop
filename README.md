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

## Estado

En etapa de especificación (SDD). El modelo de datos está definido; las reglas y la aplicación todavía no están implementadas.

## Contexto institucional

Trabajo desarrollado en el marco de la microcredencial *Programación para No Programadores* de la Universidad Abierta Interamericana.
