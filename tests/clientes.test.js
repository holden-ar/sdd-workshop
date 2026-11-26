// Pruebas del esquema y de las reglas de negocio de Clientes, usando SQLite real (sql.js) en memoria.

import { test, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { prepararBase } from '../js/esquema.js';
import {
  registrarCliente,
  modificarCliente,
  darDeBaja,
  reactivar,
  obtenerCliente,
  listarClientes,
  listarClientesActivos,
  filtrarClientes,
  contarObligacionesPendientes,
  mensajeBajaBloqueada,
} from '../js/clientes.js';
import { MENSAJES } from '../js/validaciones.js';

const require = createRequire(import.meta.url);
const initSqlJs = require('../vendor/sqljs/sql-wasm.js');
const carpetaWasm = fileURLToPath(new URL('../vendor/sqljs/', import.meta.url));

let SQL;
let db;

before(async () => {
  SQL = await initSqlJs({ locateFile: (archivo) => carpetaWasm + archivo });
});

beforeEach(() => {
  db = new SQL.Database();
  prepararBase(db);
});

const CUIT_A = '30-12345678-1';
const CUIT_B = '30-12345670-6';

function crear(razon_social, cuit = CUIT_A, extra = {}) {
  const r = registrarCliente(db, { razon_social, cuit, ...extra });
  assert.equal(r.ok, true, JSON.stringify(r));
  return r.id;
}

/** Inserta una obligación de prueba (todavía no hay pantallas de Obligaciones). */
function obligacion(id_cliente, fecha_cumplimiento = null) {
  db.run("INSERT OR IGNORE INTO abogado (id_abogado, nombre) VALUES (1, 'Abogado de prueba')");
  db.run("INSERT OR IGNORE INTO organismo (id_organismo, nombre) VALUES (1, 'Organismo de prueba')");
  db.run(
    `INSERT INTO obligacion (id_cliente, id_abogado, id_organismo, titulo, fecha_vencimiento, estado, fecha_cumplimiento)
     VALUES (?, 1, 1, 'Presentación de prueba', '2026-12-31', ?, ?)`,
    [id_cliente, fecha_cumplimiento ? 'Cumplida' : 'Pendiente', fecha_cumplimiento],
  );
}

// --- Esquema ---

test('Esquema: existen las cuatro tablas del modelo de datos', () => {
  const tablas = db
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")[0]
    .values.flat();
  assert.deepEqual(tablas, ['abogado', 'cliente', 'obligacion', 'organismo']);
});

test('Esquema: dos clientes con el mismo CUIT son rechazados por la base', () => {
  db.run("INSERT INTO cliente (razon_social, cuit) VALUES ('Uno', '30123456781')");
  assert.throws(() => db.run("INSERT INTO cliente (razon_social, cuit) VALUES ('Dos', '30123456781')"), /UNIQUE/);
});

test('Esquema: preparar la base dos veces no pierde datos', () => {
  crear('Estudio Sur');
  prepararBase(db);
  assert.equal(listarClientes(db).length, 1);
});

test('Esquema: la base no deja borrar un cliente que tiene obligaciones', () => {
  const id = crear('Estudio Sur');
  obligacion(id, '2026-01-10');
  assert.throws(() => db.run('DELETE FROM cliente WHERE id_cliente = ?', [id]), /FOREIGN KEY/);
});

// --- Alta ---

test('Alta: un cliente válido se guarda como activo, con el CUIT sin guiones', () => {
  const id = crear('  Estudio Sur S.A.  ', CUIT_A);
  assert.deepEqual(obtenerCliente(db, id), {
    id_cliente: id,
    razon_social: 'Estudio Sur S.A.',
    cuit: '30123456781',
    email: null,
    telefono: null,
    activo: true,
  });
});

test('Alta: con datos opcionales', () => {
  const id = crear('Estudio Sur', CUIT_A, { email: 'a@b.com', telefono: '11 4567-8900' });
  const c = obtenerCliente(db, id);
  assert.equal(c.email, 'a@b.com');
  assert.equal(c.telefono, '11 4567-8900');
});

test('Alta: campos obligatorios vacíos no guardan nada', () => {
  const r = registrarCliente(db, { razon_social: '', cuit: '' });
  assert.equal(r.ok, false);
  assert.equal(r.errores.razon_social, MENSAJES.razonSocialObligatoria);
  assert.equal(r.errores.cuit, MENSAJES.cuitObligatorio);
  assert.equal(listarClientes(db).length, 0);
});

test('Alta: CUIT duplicado de un cliente activo', () => {
  crear('Uno', CUIT_A);
  const r = registrarCliente(db, { razon_social: 'Dos', cuit: '30123456781' });
  assert.equal(r.ok, false);
  assert.equal(r.errores.cuit, MENSAJES.cuitDuplicado);
});

test('Alta: CUIT duplicado de un cliente dado de baja', () => {
  const id = crear('Uno', CUIT_A);
  darDeBaja(db, id);
  const r = registrarCliente(db, { razon_social: 'Dos', cuit: CUIT_A });
  assert.equal(r.errores.cuit, MENSAJES.cuitDuplicado);
});

test('Alta: los datos normalizados vuelven en el error para conservarlos en el formulario', () => {
  const r = registrarCliente(db, { razon_social: ' Sur ', cuit: '30-12345678-9' });
  assert.equal(r.errores.cuit, MENSAJES.cuitInvalido);
  assert.equal(r.datos.razon_social, 'Sur');
});

// --- Edición ---

test('Edición: datos válidos se reflejan', () => {
  const id = crear('Estudio Sur', CUIT_A);
  const r = modificarCliente(db, id, { razon_social: 'Estudio Norte', cuit: CUIT_A, email: 'x@y.com' });
  assert.equal(r.ok, true);
  assert.equal(obtenerCliente(db, id).razon_social, 'Estudio Norte');
  assert.equal(obtenerCliente(db, id).email, 'x@y.com');
});

test('Edición: conservar el propio CUIT no cuenta como duplicado', () => {
  const id = crear('Estudio Sur', CUIT_A);
  assert.equal(modificarCliente(db, id, { razon_social: 'Otro nombre', cuit: '30-12345678-1' }).ok, true);
});

test('Edición: el CUIT de otro cliente se rechaza', () => {
  const id = crear('Uno', CUIT_A);
  crear('Dos', CUIT_B);
  const r = modificarCliente(db, id, { razon_social: 'Uno', cuit: CUIT_B });
  assert.equal(r.ok, false);
  assert.equal(r.errores.cuit, MENSAJES.cuitDuplicado);
  assert.equal(obtenerCliente(db, id).cuit, '30123456781');
});

test('Edición: un cliente dado de baja no se puede editar', () => {
  const id = crear('Uno', CUIT_A);
  darDeBaja(db, id);
  const r = modificarCliente(db, id, { razon_social: 'Cambiado', cuit: CUIT_A });
  assert.deepEqual(r, { ok: false, motivo: 'de-baja' });
  assert.equal(obtenerCliente(db, id).razon_social, 'Uno');
});

test('Edición: no cambia el identificador ni el estado', () => {
  const id = crear('Uno', CUIT_A);
  modificarCliente(db, id, { razon_social: 'Uno B', cuit: CUIT_A });
  const c = obtenerCliente(db, id);
  assert.equal(c.id_cliente, id);
  assert.equal(c.activo, true);
});

// --- Baja lógica ---

test('Baja: sin obligaciones pendientes el cliente queda "De baja" y se conserva', () => {
  const id = crear('Uno');
  assert.deepEqual(darDeBaja(db, id), { ok: true });
  assert.equal(obtenerCliente(db, id).activo, false);
  assert.equal(listarClientes(db).length, 1);
});

test('Baja: con solo obligaciones cumplidas se permite y se conservan', () => {
  const id = crear('Uno');
  obligacion(id, '2026-01-10');
  obligacion(id, '2026-02-10');
  assert.equal(contarObligacionesPendientes(db, id), 0);
  assert.deepEqual(darDeBaja(db, id), { ok: true });
  assert.equal(db.exec('SELECT COUNT(*) FROM obligacion WHERE id_cliente = ' + id)[0].values[0][0], 2);
});

test('Baja: con obligaciones pendientes se bloquea y el cliente sigue activo', () => {
  const id = crear('Uno');
  obligacion(id);
  obligacion(id);
  obligacion(id, '2026-01-10');
  assert.equal(contarObligacionesPendientes(db, id), 2);
  assert.deepEqual(darDeBaja(db, id), { ok: false, motivo: 'pendientes', pendientes: 2 });
  assert.equal(obtenerCliente(db, id).activo, true);
});

test('Baja: las obligaciones de otros clientes no cuentan', () => {
  const uno = crear('Uno', CUIT_A);
  const dos = crear('Dos', CUIT_B);
  obligacion(dos);
  assert.equal(contarObligacionesPendientes(db, uno), 0);
  assert.equal(darDeBaja(db, uno).ok, true);
});

test('Baja: pedirla de nuevo para quien ya está de baja no es un error', () => {
  const id = crear('Uno');
  darDeBaja(db, id);
  assert.deepEqual(darDeBaja(db, id), { ok: true });
  assert.equal(obtenerCliente(db, id).activo, false);
});

test('Baja: mensajes con singular y plural', () => {
  assert.equal(
    mensajeBajaBloqueada(1),
    'El cliente tiene 1 obligación pendiente. Ciérrela o reasígnela antes de darlo de baja.',
  );
  assert.equal(
    mensajeBajaBloqueada(2),
    'El cliente tiene 2 obligaciones pendientes. Ciérrelas o reasígnelas antes de darlo de baja.',
  );
});

// --- Reactivación ---

test('Reactivar: vuelve a estar activo con su historial', () => {
  const id = crear('Uno');
  obligacion(id, '2026-01-10');
  darDeBaja(db, id);
  assert.equal(reactivar(db, id).ok, true);
  assert.equal(obtenerCliente(db, id).activo, true);
  assert.equal(db.exec('SELECT COUNT(*) FROM obligacion WHERE id_cliente = ' + id)[0].values[0][0], 1);
});

// --- Conservación y clientes activos ---

test('Los clientes dados de baja no se ofrecen como activos', () => {
  const uno = crear('Uno', CUIT_A);
  crear('Dos', CUIT_B);
  darDeBaja(db, uno);
  assert.deepEqual(listarClientesActivos(db).map((c) => c.razon_social), ['Dos']);
});

test('El módulo de clientes no ofrece ninguna operación para eliminar', async () => {
  const modulo = await import('../js/clientes.js');
  const nombres = Object.keys(modulo).filter((n) => /elimin|borr|delete|remove/i.test(n));
  assert.deepEqual(nombres, []);
});

// --- Listado y filtros ---

function cargarEjemplo() {
  crear('estudio Beta', '30-12345678-1');
  crear('Álamos S.R.L.', '30-12345670-6');
  const construccion = crear('Construcción Sur S.A.', '20-12345678-6');
  crear('Zeta Estudio Jurídico', '27-12345678-0');
  darDeBaja(db, construccion);
  return listarClientes(db);
}

test('Listado: orden A–Z sin distinguir mayúsculas ni acentos', () => {
  const nombres = cargarEjemplo().map((c) => c.razon_social);
  assert.deepEqual(nombres, ['Álamos S.R.L.', 'Construcción Sur S.A.', 'estudio Beta', 'Zeta Estudio Jurídico']);
});

test('Filtros: por defecto solo activos', () => {
  const todos = cargarEjemplo();
  assert.deepEqual(
    filtrarClientes(todos).map((c) => c.razon_social),
    ['Álamos S.R.L.', 'estudio Beta', 'Zeta Estudio Jurídico'],
  );
});

test('Filtros: texto parcial sobre la razón social', () => {
  const todos = cargarEjemplo();
  assert.deepEqual(
    filtrarClientes(todos, { texto: 'estudio' }).map((c) => c.razon_social),
    ['estudio Beta', 'Zeta Estudio Jurídico'],
  );
});

test('Filtros: sin distinguir mayúsculas ni acentos', () => {
  const todos = cargarEjemplo();
  const r = filtrarClientes(todos, { texto: 'CONSTRUCCION', estado: 'todos' });
  assert.deepEqual(r.map((c) => c.razon_social), ['Construcción Sur S.A.']);
  assert.equal(filtrarClientes(todos, { texto: 'alamos' }).length, 1);
});

test('Filtros: por CUIT con o sin guiones', () => {
  const todos = cargarEjemplo();
  assert.equal(filtrarClientes(todos, { texto: '30-1234' }).length, 2);
  assert.equal(filtrarClientes(todos, { texto: '301234' }).length, 2);
  assert.equal(filtrarClientes(todos, { texto: '30 12345678' }).length, 1);
});

test('Filtros: estado "De baja" y "Todos"', () => {
  const todos = cargarEjemplo();
  assert.deepEqual(filtrarClientes(todos, { estado: 'baja' }).map((c) => c.razon_social), ['Construcción Sur S.A.']);
  assert.equal(filtrarClientes(todos, { estado: 'todos' }).length, 4);
});

test('Filtros: texto y estado se combinan', () => {
  const todos = cargarEjemplo();
  assert.equal(filtrarClientes(todos, { texto: 'sur', estado: 'activos' }).length, 0);
  assert.equal(filtrarClientes(todos, { texto: 'sur', estado: 'baja' }).length, 1);
});

test('Filtros: sin coincidencias devuelve una lista vacía', () => {
  assert.deepEqual(filtrarClientes(cargarEjemplo(), { texto: 'zzzz' }), []);
});

test('Filtros: un texto de solo guiones no filtra por CUIT', () => {
  const todos = cargarEjemplo();
  assert.equal(filtrarClientes(todos, { texto: '--' }).length, 0);
});
