// Base de datos SQLite en el navegador (sql.js) con persistencia en IndexedDB.
//
// sql.js trabaja en memoria. Para no perder los datos, después de cada modificación se guarda el archivo
// completo de la base en IndexedDB, y se vuelve a leer antes de cada operación. Así, dos pestañas abiertas
// a la vez ven siempre los datos más recientes en lugar de pisarse entre sí.

import { prepararBase } from './esquema.js';

const NOMBRE_ALMACEN = 'legaltrack';
const TABLA_ALMACEN = 'bd';
const CLAVE = 'sqlite';

let SQL = null;
let db = null;
let almacenDisponible = true;
let cola = Promise.resolve(); // las operaciones se ejecutan de a una

// --- IndexedDB ---

function abrirAlmacen() {
  return new Promise((resolver, rechazar) => {
    const pedido = indexedDB.open(NOMBRE_ALMACEN, 1);
    pedido.onupgradeneeded = () => pedido.result.createObjectStore(TABLA_ALMACEN);
    pedido.onsuccess = () => resolver(pedido.result);
    pedido.onerror = () => rechazar(pedido.error);
  });
}

async function leerAlmacen() {
  if (!almacenDisponible) return null;
  try {
    const almacen = await abrirAlmacen();
    return await new Promise((resolver, rechazar) => {
      const pedido = almacen.transaction(TABLA_ALMACEN).objectStore(TABLA_ALMACEN).get(CLAVE);
      pedido.onsuccess = () => resolver(pedido.result ?? null);
      pedido.onerror = () => rechazar(pedido.error);
    }).finally(() => almacen.close());
  } catch {
    almacenDisponible = false;
    return null;
  }
}

async function escribirAlmacen(bytes) {
  if (!almacenDisponible) return;
  try {
    const almacen = await abrirAlmacen();
    await new Promise((resolver, rechazar) => {
      const transaccion = almacen.transaction(TABLA_ALMACEN, 'readwrite');
      transaccion.objectStore(TABLA_ALMACEN).put(bytes, CLAVE);
      transaccion.oncomplete = resolver;
      transaccion.onerror = () => rechazar(transaccion.error);
    }).finally(() => almacen.close());
  } catch {
    almacenDisponible = false;
  }
}

// --- Base de datos ---

async function cargar() {
  const bytes = await leerAlmacen();
  if (db) db.close();
  db = bytes ? new SQL.Database(bytes) : new SQL.Database();
  prepararBase(db);
}

/** Inicia sql.js (WebAssembly) y abre la base guardada, o crea una nueva. */
export async function iniciarBase() {
  if (typeof initSqlJs !== 'function') throw new Error('No se pudo cargar la librería de base de datos (sql.js).');
  SQL = await initSqlJs({ locateFile: (archivo) => `vendor/sqljs/${archivo}` });
  await cargar();
}

/** false si el navegador no permite guardar (por ejemplo, navegación privada): los datos se pierden al cerrar. */
export const persistenciaDisponible = () => almacenDisponible;

function encolar(tarea) {
  const resultado = cola.then(tarea);
  cola = resultado.catch(() => {});
  return resultado;
}

/** Lee con los datos más recientes. `fn` recibe la base y no debe modificarla. */
export function leer(fn) {
  return encolar(async () => {
    await cargar();
    return fn(db);
  });
}

/** Modifica la base y guarda el resultado. `fn` recibe la base y devuelve lo que se quiera retornar. */
export function escribir(fn) {
  return encolar(async () => {
    await cargar();
    const resultado = fn(db);
    const bytes = db.export();
    prepararBase(db); // exportar reinicia las opciones de SQLite (claves foráneas): se vuelven a activar
    await escribirAlmacen(bytes);
    return resultado;
  });
}
