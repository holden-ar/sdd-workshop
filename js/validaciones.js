// Reglas de validación de un cliente. Son funciones puras: no tocan la pantalla ni la base de datos.
// Los mensajes son exactamente los del spec (openspec/specs/gestion-clientes).

import { recortar, normalizarCuit } from './texto.js';

export const MENSAJES = {
  razonSocialObligatoria: 'La razón social es obligatoria',
  razonSocialRango: 'La razón social debe tener entre 2 y 150 caracteres',
  cuitObligatorio: 'El CUIT es obligatorio',
  cuitLongitud: 'El CUIT debe tener 11 dígitos',
  cuitInvalido: 'CUIT inválido',
  cuitDuplicado: 'Ya existe un cliente con ese CUIT',
  emailInvalido: 'El email no tiene un formato válido',
  telefonoCaracteres: 'El teléfono contiene caracteres no válidos',
  telefonoLargo: 'El teléfono no puede superar los 30 caracteres',
};

const PESOS_CUIT = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];

/** Módulo 11: true si el último dígito es el verificador correcto de los 10 primeros. */
export function digitoVerificadorCuitValido(cuit) {
  const suma = PESOS_CUIT.reduce((acc, peso, i) => acc + peso * Number(cuit[i]), 0);
  const resto = suma % 11;
  const esperado = resto === 0 ? 0 : 11 - resto;
  // Si da 10, ningún dígito sirve: el CUIT es inválido.
  return esperado !== 10 && esperado === Number(cuit[10]);
}

// Cada validador recibe el valor ya recortado/normalizado y devuelve un mensaje, o null si está bien.

export function validarRazonSocial(razonSocial) {
  if (razonSocial === '') return MENSAJES.razonSocialObligatoria;
  if (razonSocial.length < 2 || razonSocial.length > 150) return MENSAJES.razonSocialRango;
  return null;
}

export function validarCuit(cuit) {
  if (cuit === '') return MENSAJES.cuitObligatorio;
  if (!/^\d{11}$/.test(cuit)) return MENSAJES.cuitLongitud;
  if (!digitoVerificadorCuitValido(cuit)) return MENSAJES.cuitInvalido;
  return null;
}

export function validarEmail(email) {
  if (email === '') return null; // opcional
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? null : MENSAJES.emailInvalido;
}

export function validarTelefono(telefono) {
  if (telefono === '') return null; // opcional
  if (!/^[0-9\s+\-()]+$/.test(telefono)) return MENSAJES.telefonoCaracteres;
  if (telefono.length > 30) return MENSAJES.telefonoLargo;
  return null;
}

const VALIDADORES = {
  razon_social: validarRazonSocial,
  cuit: validarCuit,
  email: validarEmail,
  telefono: validarTelefono,
};

/** Deja los datos listos para guardar: textos recortados y CUIT sin separadores. */
export function normalizarCliente(entrada = {}) {
  return {
    razon_social: recortar(entrada.razon_social),
    cuit: normalizarCuit(entrada.cuit),
    email: recortar(entrada.email),
    telefono: recortar(entrada.telefono),
  };
}

/** Valida un solo campo (para mostrar el error apenas el usuario termina de escribirlo). */
export function validarCampo(campo, valor) {
  const normalizado = normalizarCliente({ [campo]: valor })[campo];
  return VALIDADORES[campo](normalizado);
}

/**
 * Valida todos los datos de un cliente.
 * Devuelve { datos, errores }: los datos normalizados y un objeto { campo: mensaje } (vacío si todo está bien).
 */
export function validarCliente(entrada) {
  const datos = normalizarCliente(entrada);
  const errores = {};
  for (const [campo, validar] of Object.entries(VALIDADORES)) {
    const mensaje = validar(datos[campo]);
    if (mensaje) errores[campo] = mensaje;
  }
  return { datos, errores };
}
