import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MENSAJES,
  digitoVerificadorCuitValido,
  validarCuit,
  validarRazonSocial,
  validarEmail,
  validarTelefono,
  validarCliente,
  normalizarCliente,
} from '../js/validaciones.js';
import { normalizarCuit, formatearCuit, normalizarBusqueda } from '../js/texto.js';

// --- CUIT ---

test('CUIT: dígito verificador (módulo 11)', () => {
  assert.equal(digitoVerificadorCuitValido('30123456781'), true);
  assert.equal(digitoVerificadorCuitValido('30123456706'), true);
  assert.equal(digitoVerificadorCuitValido('30123456789'), false);
  // Caso en que el cálculo da 10: ningún dígito sirve.
  assert.equal(digitoVerificadorCuitValido('30123456791'), false);
});

test('CUIT: se normaliza quitando guiones y espacios', () => {
  assert.equal(normalizarCuit('30-12345678-1'), '30123456781');
  assert.equal(normalizarCuit(' 30 12345678 1 '), '30123456781');
  assert.equal(normalizarCuit('30-12345678 - 1'), '30123456781');
});

test('CUIT: mensajes de validación', () => {
  assert.equal(validarCuit(''), MENSAJES.cuitObligatorio);
  assert.equal(validarCuit('3012345678'), MENSAJES.cuitLongitud); // 10 dígitos
  assert.equal(validarCuit('301234567812'), MENSAJES.cuitLongitud); // 12 dígitos
  assert.equal(validarCuit('3012345678a'), MENSAJES.cuitLongitud); // con letra
  assert.equal(validarCuit('30123456789'), MENSAJES.cuitInvalido);
  assert.equal(validarCuit('30123456781'), null);
});

test('CUIT: se muestra con formato XX-XXXXXXXX-X', () => {
  assert.equal(formatearCuit('30123456781'), '30-12345678-1');
  assert.equal(formatearCuit('123'), '123');
});

// --- Razón social ---

test('Razón social: obligatoria y entre 2 y 150 caracteres', () => {
  assert.equal(validarRazonSocial(''), MENSAJES.razonSocialObligatoria);
  assert.equal(validarRazonSocial('A'), MENSAJES.razonSocialRango);
  assert.equal(validarRazonSocial('AB'), null);
  assert.equal(validarRazonSocial('A'.repeat(150)), null);
  assert.equal(validarRazonSocial('A'.repeat(151)), MENSAJES.razonSocialRango);
});

// --- Email ---

test('Email: opcional, pero con formato válido si se informa', () => {
  assert.equal(validarEmail(''), null);
  assert.equal(validarEmail('contacto@estudio.com'), null);
  assert.equal(validarEmail('sin-arroba.com'), MENSAJES.emailInvalido);
  assert.equal(validarEmail('a@b'), MENSAJES.emailInvalido);
  assert.equal(validarEmail('con espacio@x.com'), MENSAJES.emailInvalido);
});

// --- Teléfono ---

test('Teléfono: opcional, caracteres permitidos y máximo 30', () => {
  assert.equal(validarTelefono(''), null);
  assert.equal(validarTelefono('+54 9 (11) 4567-8900'), null);
  assert.equal(validarTelefono('11-abcd'), MENSAJES.telefonoCaracteres);
  assert.equal(validarTelefono('1'.repeat(30)), null);
  assert.equal(validarTelefono('1'.repeat(31)), MENSAJES.telefonoLargo);
});

// --- Conjunto ---

test('Cliente: los textos se guardan sin espacios en los extremos', () => {
  const datos = normalizarCliente({
    razon_social: '  Estudio Sur S.A.  ',
    cuit: ' 30-12345678-1 ',
    email: ' a@b.com ',
    telefono: ' 11 4567 ',
  });
  assert.deepEqual(datos, {
    razon_social: 'Estudio Sur S.A.',
    cuit: '30123456781',
    email: 'a@b.com',
    telefono: '11 4567',
  });
});

test('Cliente: campos obligatorios vacíos devuelven un error por campo', () => {
  const { errores } = validarCliente({});
  assert.deepEqual(errores, {
    razon_social: MENSAJES.razonSocialObligatoria,
    cuit: MENSAJES.cuitObligatorio,
  });
});

test('Cliente: datos válidos sin opcionales no tienen errores', () => {
  const { errores } = validarCliente({ razon_social: 'Estudio Sur', cuit: '30-12345678-1' });
  assert.deepEqual(errores, {});
});

// --- Búsqueda ---

test('Búsqueda: ignora mayúsculas y acentos', () => {
  assert.equal(normalizarBusqueda('  CONSTRUCCIÓN Sur '), 'construccion sur');
  assert.equal(normalizarBusqueda('Peña'), 'pena');
});
