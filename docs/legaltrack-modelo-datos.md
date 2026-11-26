# LegalTrack – Modelo de datos

Diagrama: ![Diagrama de entidades](legaltrack-modelo-datos.png)

## Entidades

### Cliente
| Campo | Nota |
|---|---|
| id_cliente | PK |
| razon_social | |
| cuit | |
| email | |
| telefono | |
| activo | |

### Abogado
| Campo | Nota |
|---|---|
| id_abogado | PK |
| nombre | |
| email | |
| activo | |

### Organismo
| Campo | Nota |
|---|---|
| id_organismo | PK |
| nombre | |
| sigla | |

### Obligación
| Campo | Nota |
|---|---|
| id_obligacion | PK |
| id_cliente | FK → Cliente |
| id_abogado | FK → Abogado |
| id_organismo | FK → Organismo |
| titulo | |
| descripcion | |
| fecha_vencimiento | |
| estado | |
| fecha_cumplimiento | |

## Relaciones
- Cliente 1 ── N Obligación
- Abogado 1 ── N Obligación
- Organismo 1 ── N Obligación
