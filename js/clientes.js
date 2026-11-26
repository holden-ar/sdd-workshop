// Acceso a datos y reglas de negocio de Clientes.
// Cada función recibe la base (`db`, de sql.js) como primer parámetro y no toca la pantalla.
// Nunca se elimina un cliente: no existe ninguna función para hacerlo (baja lógica).

import { validarCliente, MENSAJES } from './validaciones.js';
import { normalizarBusqueda, normalizarCuit } from './texto.js';

/** Ejecuta una consulta parametrizada y devuelve las filas como objetos. */
function filas(db, sql, parametros = []) {
  const consulta = db.prepare(sql);
  try {
    consulta.bind(parametros);
    const resultado = [];
    while (consulta.step()) resultado.push(consulta.getAsObject());
    return resultado;
  } finally {
    consulta.free();
  }
}

const aCliente = (fila) => ({ ...fila, activo: fila.activo === 1 });

export function obtenerCliente(db, id) {
  const [fila] = filas(db, 'SELECT * FROM cliente WHERE id_cliente = ?', [id]);
  return fila ? aCliente(fila) : null;
}

export function buscarPorCuit(db, cuit) {
  const [fila] = filas(db, 'SELECT * FROM cliente WHERE cuit = ?', [cuit]);
  return fila ? aCliente(fila) : null;
}

/** Ordena por razón social de la A a la Z, sin distinguir mayúsculas ni acentos. */
export function ordenarClientes(clientes) {
  return [...clientes].sort((a, b) =>
    a.razon_social.localeCompare(b.razon_social, 'es', { sensitivity: 'base' }),
  );
}

export function listarClientes(db) {
  return ordenarClientes(filas(db, 'SELECT * FROM cliente').map(aCliente));
}

/** Clientes disponibles para asignar a una nueva obligación: solo los activos. */
export function listarClientesActivos(db) {
  return listarClientes(db).filter((c) => c.activo);
}

/**
 * Aplica búsqueda de texto y filtro de estado (se combinan).
 * texto: coincidencia parcial sobre razón social y CUIT (con o sin guiones), sin distinguir mayúsculas ni acentos.
 * estado: 'activos' | 'baja' | 'todos'.
 */
export function filtrarClientes(clientes, { texto = '', estado = 'activos' } = {}) {
  const buscado = normalizarBusqueda(texto);
  const cuitBuscado = normalizarCuit(texto);
  return clientes.filter((c) => {
    if (estado === 'activos' && !c.activo) return false;
    if (estado === 'baja' && c.activo) return false;
    if (buscado === '') return true;
    return (
      normalizarBusqueda(c.razon_social).includes(buscado) ||
      (cuitBuscado !== '' && c.cuit.includes(cuitBuscado))
    );
  });
}

/** Obligaciones del cliente que todavía no se cumplieron (sin fecha de cumplimiento). */
export function contarObligacionesPendientes(db, id) {
  const [fila] = filas(
    db,
    'SELECT COUNT(*) AS n FROM obligacion WHERE id_cliente = ? AND fecha_cumplimiento IS NULL',
    [id],
  );
  return fila.n;
}

function cuitDeOtroCliente(db, cuit, idPropio = null) {
  const existente = buscarPorCuit(db, cuit);
  return existente !== null && existente.id_cliente !== idPropio;
}

const esErrorDeCuitUnico = (error) => /UNIQUE.*cliente\.cuit/i.test(String(error?.message));

/**
 * Valida y crea un cliente (siempre activo).
 * Devuelve { ok: true, id } o { ok: false, errores: { campo: mensaje }, datos } con los datos normalizados.
 */
export function registrarCliente(db, entrada) {
  const { datos, errores } = validarCliente(entrada);
  if (!errores.cuit && cuitDeOtroCliente(db, datos.cuit)) errores.cuit = MENSAJES.cuitDuplicado;
  if (Object.keys(errores).length > 0) return { ok: false, errores, datos };

  try {
    db.run(
      'INSERT INTO cliente (razon_social, cuit, email, telefono, activo) VALUES (?, ?, ?, ?, 1)',
      [datos.razon_social, datos.cuit, datos.email || null, datos.telefono || null],
    );
  } catch (error) {
    if (!esErrorDeCuitUnico(error)) throw error;
    return { ok: false, errores: { cuit: MENSAJES.cuitDuplicado }, datos };
  }
  const [{ id }] = filas(db, 'SELECT last_insert_rowid() AS id');
  return { ok: true, id };
}

/**
 * Valida y actualiza un cliente activo.
 * Devuelve { ok: true } o { ok: false, motivo: 'no-existe' | 'de-baja' } o { ok: false, errores, datos }.
 */
export function modificarCliente(db, id, entrada) {
  const actual = obtenerCliente(db, id);
  if (!actual) return { ok: false, motivo: 'no-existe' };
  if (!actual.activo) return { ok: false, motivo: 'de-baja' };

  const { datos, errores } = validarCliente(entrada);
  if (!errores.cuit && cuitDeOtroCliente(db, datos.cuit, id)) errores.cuit = MENSAJES.cuitDuplicado;
  if (Object.keys(errores).length > 0) return { ok: false, errores, datos };

  try {
    db.run(
      'UPDATE cliente SET razon_social = ?, cuit = ?, email = ?, telefono = ? WHERE id_cliente = ?',
      [datos.razon_social, datos.cuit, datos.email || null, datos.telefono || null, id],
    );
  } catch (error) {
    if (!esErrorDeCuitUnico(error)) throw error;
    return { ok: false, errores: { cuit: MENSAJES.cuitDuplicado }, datos };
  }
  return { ok: true };
}

/**
 * Baja lógica: solo cambia el estado a "De baja"; el cliente y sus obligaciones se conservan.
 * Se bloquea si tiene obligaciones pendientes. Pedir la baja de quien ya está de baja no es un error.
 * Devuelve { ok: true } o { ok: false, motivo: 'no-existe' } o { ok: false, motivo: 'pendientes', pendientes: n }.
 */
export function darDeBaja(db, id) {
  const cliente = obtenerCliente(db, id);
  if (!cliente) return { ok: false, motivo: 'no-existe' };
  if (!cliente.activo) return { ok: true };

  const pendientes = contarObligacionesPendientes(db, id);
  if (pendientes > 0) return { ok: false, motivo: 'pendientes', pendientes };

  db.run('UPDATE cliente SET activo = 0 WHERE id_cliente = ?', [id]);
  return { ok: true };
}

/** Reactiva a un cliente dado de baja; recupera todo su historial. */
export function reactivar(db, id) {
  const cliente = obtenerCliente(db, id);
  if (!cliente) return { ok: false, motivo: 'no-existe' };
  db.run('UPDATE cliente SET activo = 1 WHERE id_cliente = ?', [id]);
  return { ok: true };
}

/** Mensaje de la baja bloqueada, con singular y plural. */
export function mensajeBajaBloqueada(pendientes) {
  return pendientes === 1
    ? 'El cliente tiene 1 obligación pendiente. Ciérrela o reasígnela antes de darlo de baja.'
    : `El cliente tiene ${pendientes} obligaciones pendientes. Ciérrelas o reasígnelas antes de darlo de baja.`;
}
