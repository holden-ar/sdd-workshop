// Pantallas #/clientes/nuevo y #/clientes/<id>/editar: formulario de alta y de edición.

import { h } from '../dom.js';
import { leer, escribir } from '../db.js';
import { obtenerCliente, registrarCliente, modificarCliente } from '../clientes.js';
import { validarCampo } from '../validaciones.js';
import { formatearCuit } from '../texto.js';
import {
  PageHeader,
  FormSection,
  EmptyState,
  Campo,
  Boton,
  EnlaceBoton,
  mostrarAviso,
} from '../componentes.js';

const VOLVER = { texto: 'Volver al listado', href: '#/clientes' };

function pantallaMensaje({ titulo, tituloPagina, texto, migas }) {
  return {
    titulo: tituloPagina,
    migas,
    nodo: h(
      'div',
      { class: 'pantalla' },
      h('div', { class: 'card' }, EmptyState({ icono: 'info', titulo, texto, acciones: [EnlaceBoton({ ...VOLVER, variante: 'primario' })] })),
    ),
  };
}

/** `id` ausente → alta; con `id` → edición de ese cliente. */
export async function pantallaFormulario({ id } = {}) {
  const esEdicion = id !== undefined;
  const nombrePantalla = esEdicion ? 'Editar cliente' : 'Crear cliente';
  const migas = [{ texto: 'Clientes', href: '#/clientes' }, { texto: nombrePantalla }];

  let cliente = null;
  if (esEdicion) {
    cliente = await leer((db) => obtenerCliente(db, id));
    if (!cliente) {
      return pantallaMensaje({
        titulo: 'No se encontró el cliente',
        tituloPagina: nombrePantalla,
        texto: 'Puede que el enlace sea incorrecto.',
        migas,
      });
    }
    if (!cliente.activo) {
      return pantallaMensaje({
        titulo: 'Este cliente está dado de baja',
        tituloPagina: nombrePantalla,
        texto: 'Un cliente dado de baja no se puede editar. Reactívelo desde el listado para modificarlo.',
        migas,
      });
    }
  }

  // --- Campos ---
  const campos = {
    razon_social: Campo({
      nombre: 'razon_social',
      etiqueta: 'Razón social',
      obligatorio: true,
      ancho: true,
      valor: cliente?.razon_social ?? '',
      autocomplete: 'off',
    }),
    cuit: Campo({
      nombre: 'cuit',
      etiqueta: 'CUIT',
      obligatorio: true,
      ayuda: 'Con o sin guiones. Ejemplo: 30-12345678-1',
      valor: cliente ? formatearCuit(cliente.cuit) : '',
      inputmode: 'numeric',
      autocomplete: 'off',
    }),
    email: Campo({ nombre: 'email', etiqueta: 'Email', tipo: 'email', valor: cliente?.email ?? '', autocomplete: 'off' }),
    telefono: Campo({ nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel', valor: cliente?.telefono ?? '', autocomplete: 'off' }),
  };

  // Validación al terminar de escribir cada campo (las reglas de formato; el CUIT repetido se comprueba al guardar).
  for (const [nombre, campo] of Object.entries(campos)) {
    campo.input.addEventListener('blur', () => campo.marcarError(validarCampo(nombre, campo.input.value)));
    campo.input.addEventListener('input', () => {
      if (campo.elemento.classList.contains('campo-con-error')) campo.marcarError(validarCampo(nombre, campo.input.value));
    });
  }

  // --- Envío ---
  const botonGuardar = Boton({ texto: 'Guardar cliente', variante: 'primario', tipo: 'submit' });
  let guardando = false;

  function mostrarErrores(errores) {
    let primero = null;
    for (const [nombre, campo] of Object.entries(campos)) {
      campo.marcarError(errores[nombre] ?? null);
      if (errores[nombre] && !primero) primero = campo;
    }
    primero?.input.focus();
  }

  async function guardar(evento) {
    evento.preventDefault();
    if (guardando) return; // un doble clic no registra dos veces
    guardando = true;
    botonGuardar.disabled = true;
    botonGuardar.setAttribute('aria-busy', 'true');
    botonGuardar.classList.add('boton-cargando');

    try {
      const entrada = Object.fromEntries(Object.entries(campos).map(([nombre, campo]) => [nombre, campo.input.value]));
      const resultado = await escribir((db) => (esEdicion ? modificarCliente(db, id, entrada) : registrarCliente(db, entrada)));

      if (resultado.ok) {
        mostrarAviso(esEdicion ? 'Cambios guardados.' : 'Cliente creado.');
        location.hash = '#/clientes';
      } else if (resultado.errores) {
        mostrarErrores(resultado.errores); // los datos escritos se conservan
      } else {
        mostrarAviso(
          resultado.motivo === 'de-baja' ? 'El cliente fue dado de baja y ya no se puede editar.' : 'No se encontró el cliente.',
          'error',
        );
        location.hash = '#/clientes';
      }
    } catch (error) {
      console.error(error);
      mostrarAviso('No se pudo guardar el cliente. Intente de nuevo.', 'error');
    } finally {
      guardando = false;
      botonGuardar.disabled = false;
      botonGuardar.removeAttribute('aria-busy');
      botonGuardar.classList.remove('boton-cargando');
    }
  }

  const formulario = h(
    'form',
    { class: 'formulario', novalidate: true, onSubmit: guardar },
    FormSection(
      { titulo: 'Identificación', icono: 'building-2' },
      h('div', { class: 'campos-grilla' }, campos.razon_social.elemento, campos.cuit.elemento),
    ),
    FormSection(
      { titulo: 'Contacto', icono: 'users' },
      h('div', { class: 'campos-grilla' }, campos.email.elemento, campos.telefono.elemento),
    ),
    h('div', { class: 'formulario-pie' }, EnlaceBoton({ texto: 'Cancelar', href: '#/clientes', variante: 'secundario' }), botonGuardar),
  );

  return {
    titulo: nombrePantalla,
    migas,
    nodo: h(
      'div',
      { class: 'pantalla' },
      PageHeader({
        icono: 'users',
        titulo: nombrePantalla,
        subtitulo: esEdicion ? 'Modifique los datos del cliente.' : 'Registre un nuevo cliente para poder cargar sus obligaciones.',
      }),
      formulario,
    ),
  };
}
