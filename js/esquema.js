// Esquema de la base de datos de LegalTrack.
// Los nombres de tablas y columnas son los del modelo de datos (docs/legaltrack-modelo-datos.md).
// Se ejecuta en cada inicio: "IF NOT EXISTS" evita pisar datos existentes.

export const ESQUEMA = `
CREATE TABLE IF NOT EXISTS cliente (
  id_cliente   INTEGER PRIMARY KEY AUTOINCREMENT,
  razon_social TEXT    NOT NULL,
  cuit         TEXT    NOT NULL UNIQUE,
  email        TEXT,
  telefono     TEXT,
  activo       INTEGER NOT NULL DEFAULT 1 CHECK (activo IN (0, 1))
);

CREATE TABLE IF NOT EXISTS abogado (
  id_abogado INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre     TEXT    NOT NULL,
  email      TEXT,
  activo     INTEGER NOT NULL DEFAULT 1 CHECK (activo IN (0, 1))
);

CREATE TABLE IF NOT EXISTS organismo (
  id_organismo INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre       TEXT NOT NULL,
  sigla        TEXT
);

-- Las reglas de "estado" de Obligación se definirán en su propio cambio,
-- por eso aquí no se restringen sus valores.
CREATE TABLE IF NOT EXISTS obligacion (
  id_obligacion      INTEGER PRIMARY KEY AUTOINCREMENT,
  id_cliente         INTEGER NOT NULL REFERENCES cliente (id_cliente),
  id_abogado         INTEGER NOT NULL REFERENCES abogado (id_abogado),
  id_organismo       INTEGER NOT NULL REFERENCES organismo (id_organismo),
  titulo             TEXT    NOT NULL,
  descripcion        TEXT,
  fecha_vencimiento  TEXT    NOT NULL,
  estado             TEXT    NOT NULL,
  fecha_cumplimiento TEXT
);
`;

/** Activa las claves foráneas (SQLite las trae apagadas) y crea las tablas si faltan. */
export function prepararBase(db) {
  db.run('PRAGMA foreign_keys = ON');
  db.exec(ESQUEMA);
}
