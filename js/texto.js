// Utilidades de texto, sin relación con la pantalla ni con la base de datos.

/** Quita espacios al inicio y al final. Un valor ausente se trata como texto vacío. */
export function recortar(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

/** "30-12345678-1" o "30 12345678 1" → "30123456781". Solo quita guiones y espacios. */
export function normalizarCuit(valor) {
  return recortar(valor).replace(/[\s-]/g, '');
}

/** "30123456781" → "30-12345678-1". Si no tiene 11 dígitos, lo devuelve sin cambios. */
export function formatearCuit(cuit) {
  return /^\d{11}$/.test(cuit) ? `${cuit.slice(0, 2)}-${cuit.slice(2, 10)}-${cuit.slice(10)}` : cuit;
}

/** Minúsculas y sin acentos, para comparar textos sin distinguir ni mayúsculas ni tildes. */
export function normalizarBusqueda(valor) {
  return recortar(valor)
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}
