// Componentes compartidos de la interfaz (ver docs/diseno-visual.md):
// AppShell, PageHeader, FormSection, DataTable, StatusBadge, EmptyState, Campo, Dialogo y Avisos.
// Los colores salen de las variables de css/tokens.css; aquí solo se arma la estructura.

import { h, reemplazar } from './dom.js';
import { icono } from './iconos.js';

let contador = 0;
const nuevoId = (prefijo) => `${prefijo}-${++contador}`;

// ---------------------------------------------------------------------------
// AppShell: barra lateral, barra superior con la ruta, y el área de contenido
// ---------------------------------------------------------------------------

/**
 * menu: [{ ruta: '#/clientes', texto: 'Clientes', icono: 'users' }]
 * Devuelve { raiz, contenido, actualizar({ ruta, migas }) } (`ruta` marca el módulo activo).
 */
export function crearAppShell({ menu }) {
  const enlaces = menu.map((item) =>
    h('li', {}, h('a', { class: 'nav-item', href: item.ruta, 'data-ruta': item.ruta }, icono(item.icono), item.texto)),
  );

  const sidebar = h(
    'aside',
    { class: 'sidebar', id: 'sidebar' },
    h(
      'div',
      { class: 'sidebar-marca' },
      // La barra lateral es oscura en los dos temas: se usa siempre el logo para fondos oscuros.
      h('img', { src: 'assets/brand/legaltrack-logo-dark.png', alt: 'LegalTrack', width: 776, height: 183 }),
    ),
    h('nav', { 'aria-label': 'Principal' }, h('ul', { class: 'nav-lista' }, enlaces)),
  );

  const fondo = h('div', { class: 'sidebar-fondo' });
  const botonMenu = h(
    'button',
    { class: 'boton-menu', type: 'button', 'aria-label': 'Abrir menú', 'aria-controls': 'sidebar', 'aria-expanded': 'false' },
    icono('menu', 22),
  );
  const migas = h('nav', { class: 'migas', 'aria-label': 'Ruta de navegación' });
  const contenido = h('main', { id: 'contenido', class: 'contenido', tabindex: '-1' });
  const avisos = h('div', { class: 'avisos', id: 'avisos', role: 'status', 'aria-live': 'polite' });

  const saltar = h('a', { class: 'saltar', href: '#contenido', onClick: (e) => { e.preventDefault(); contenido.focus(); } }, 'Saltar al contenido');

  const raiz = h(
    'div',
    { class: 'app' },
    saltar,
    sidebar,
    fondo,
    h('div', { class: 'principal' }, h('header', { class: 'topbar' }, botonMenu, migas), contenido),
    avisos,
  );

  function alternarMenu(abierto) {
    raiz.classList.toggle('menu-abierto', abierto);
    botonMenu.setAttribute('aria-expanded', String(abierto));
    botonMenu.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
  }
  botonMenu.addEventListener('click', () => alternarMenu(!raiz.classList.contains('menu-abierto')));
  fondo.addEventListener('click', () => alternarMenu(false));
  sidebar.addEventListener('click', (e) => { if (e.target.closest('a')) alternarMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') alternarMenu(false); });

  function actualizar({ ruta, migas: items }) {
    for (const enlace of sidebar.querySelectorAll('.nav-item')) {
      if (enlace.dataset.ruta === ruta) enlace.setAttribute('aria-current', 'page');
      else enlace.removeAttribute('aria-current');
    }
    reemplazar(
      migas,
      h(
        'ol',
        {},
        items.map((m, i) =>
          h(
            'li',
            {},
            i < items.length - 1 && m.href
              ? h('a', { href: m.href }, m.texto)
              : h('span', { 'aria-current': i === items.length - 1 ? 'page' : false }, m.texto),
          ),
        ),
      ),
    );
    alternarMenu(false);
  }

  return { raiz, contenido, actualizar };
}

// ---------------------------------------------------------------------------
// PageHeader / FormSection / EmptyState / StatusBadge / DataTable
// ---------------------------------------------------------------------------

export function PageHeader({ icono: nombreIcono, titulo, subtitulo, acciones = [] }) {
  return h(
    'div',
    { class: 'page-header' },
    nombreIcono ? h('div', { class: 'page-header-icono' }, icono(nombreIcono, 24)) : null,
    h('div', { class: 'page-header-texto' }, h('h1', {}, titulo), subtitulo ? h('p', { class: 'page-header-sub' }, subtitulo) : null),
    acciones.length > 0 ? h('div', { class: 'page-header-acciones' }, acciones) : null,
  );
}

export function FormSection({ titulo, icono: nombreIcono }, ...hijos) {
  const id = nuevoId('seccion');
  return h(
    'section',
    { class: 'card seccion-form', 'aria-labelledby': id },
    h('h2', { id, class: 'seccion-form-titulo' }, nombreIcono ? icono(nombreIcono, 18) : null, titulo),
    h('div', { class: 'seccion-form-cuerpo' }, hijos),
  );
}

export function EmptyState({ icono: nombreIcono = 'info', titulo, texto, acciones = [] }) {
  return h(
    'div',
    { class: 'estado-vacio' },
    h('div', { class: 'estado-vacio-icono' }, icono(nombreIcono, 28)),
    h('h2', { class: 'estado-vacio-titulo' }, titulo),
    texto ? h('p', { class: 'estado-vacio-texto' }, texto) : null,
    acciones.length > 0 ? h('div', { class: 'estado-vacio-acciones' }, acciones) : null,
  );
}

/** tono: 'ok' | 'aviso' | 'peligro' | 'neutro'. El estado siempre se comunica con texto, no solo con color. */
export function StatusBadge({ texto, tono = 'neutro' }) {
  return h('span', { class: `badge badge-${tono}` }, texto);
}

/** columnas: [{ titulo, render: (fila) => Node|texto, clase? }]. `descripcion` es el título accesible de la tabla. */
export function DataTable({ columnas, filas, descripcion }) {
  return h(
    'div',
    { class: 'tabla-scroll' },
    h(
      'table',
      { class: 'tabla' },
      h('caption', { class: 'solo-lectores' }, descripcion),
      h('thead', {}, h('tr', {}, columnas.map((c) => h('th', { scope: 'col', class: c.clase }, c.titulo)))),
      h('tbody', {}, filas.map((fila) => h('tr', {}, columnas.map((c) => h('td', { class: c.clase }, c.render(fila)))))),
    ),
  );
}

/** Marcador de carga mientras se leen los datos. */
export function Cargando() {
  return h(
    'div',
    { class: 'cargando', 'aria-busy': 'true' },
    h('span', { class: 'solo-lectores' }, 'Cargando…'),
    h('div', { class: 'skeleton skeleton-titulo' }),
    h('div', { class: 'skeleton skeleton-bloque' }),
  );
}

// ---------------------------------------------------------------------------
// Botones y enlaces con aspecto de botón
// ---------------------------------------------------------------------------

/** variante: 'primario' | 'secundario' | 'peligro' | 'enlace'. */
export function Boton({ texto, variante = 'secundario', icono: nombreIcono, tipo = 'button', onClick, ...resto }) {
  return h('button', { class: `boton boton-${variante}`, type: tipo, onClick, ...resto }, nombreIcono ? icono(nombreIcono, 18) : null, texto);
}

export function EnlaceBoton({ texto, href, variante = 'secundario', icono: nombreIcono, ...resto }) {
  return h('a', { class: `boton boton-${variante}`, href, ...resto }, nombreIcono ? icono(nombreIcono, 18) : null, texto);
}

// ---------------------------------------------------------------------------
// Campo de formulario con etiqueta, ayuda y mensaje de error asociados
// ---------------------------------------------------------------------------

export function Campo({ nombre, etiqueta, obligatorio = false, ayuda, tipo = 'text', valor = '', ancho = false, ...atributos }) {
  const id = `campo-${nombre}`;
  const idAyuda = `${id}-ayuda`;
  const idError = `${id}-error`;

  const input = h('input', { id, name: nombre, type: tipo, value: valor, class: 'input', 'aria-describedby': ayuda ? `${idAyuda} ${idError}` : idError, ...atributos });
  const error = h('p', { id: idError, class: 'campo-error', hidden: true });

  const elemento = h(
    'div',
    { class: `campo${ancho ? ' campo-ancho' : ''}` },
    h(
      'label',
      { for: id, class: 'campo-etiqueta' },
      etiqueta,
      obligatorio ? [h('span', { class: 'obligatorio', 'aria-hidden': 'true' }, ' *'), h('span', { class: 'solo-lectores' }, ' (obligatorio)')] : null,
    ),
    input,
    ayuda ? h('p', { id: idAyuda, class: 'campo-ayuda' }, ayuda) : null,
    error,
  );

  return {
    elemento,
    input,
    /** Muestra u oculta el mensaje de error junto al campo. */
    marcarError(mensaje) {
      if (mensaje) {
        error.textContent = mensaje;
        error.hidden = false;
        input.setAttribute('aria-invalid', 'true');
        elemento.classList.add('campo-con-error');
      } else {
        error.textContent = '';
        error.hidden = true;
        input.removeAttribute('aria-invalid');
        elemento.classList.remove('campo-con-error');
      }
    },
  };
}

// ---------------------------------------------------------------------------
// Diálogo de confirmación (usa <dialog>, no window.confirm)
// ---------------------------------------------------------------------------

/**
 * Devuelve una promesa: true si el usuario confirma, false si cancela (botón, tecla Esc).
 * Con `soloAviso`, muestra un único botón "Entendido" (para mensajes que bloquean una acción).
 * tono: 'primario' | 'peligro'.
 */
export function confirmar({ titulo, mensaje, textoConfirmar = 'Confirmar', textoCancelar = 'Cancelar', tono = 'primario', soloAviso = false }) {
  return new Promise((resolver) => {
    const idTitulo = nuevoId('dialogo-titulo');
    const idTexto = nuevoId('dialogo-texto');
    const dialogo = h(
      'dialog',
      { class: 'dialogo', 'aria-labelledby': idTitulo, 'aria-describedby': idTexto },
      h(
        'form',
        { method: 'dialog' },
        h('h2', { id: idTitulo, class: 'dialogo-titulo' }, soloAviso ? icono('triangle-alert', 20) : null, titulo),
        h('p', { id: idTexto, class: 'dialogo-texto' }, mensaje),
        h(
          'div',
          { class: 'dialogo-acciones' },
          soloAviso
            ? h('button', { class: 'boton boton-primario', value: 'cancel', autofocus: true }, 'Entendido')
            : [
                h('button', { class: 'boton boton-secundario', value: 'cancel', autofocus: true }, textoCancelar),
                h('button', { class: `boton boton-${tono}`, value: 'ok' }, textoConfirmar),
              ],
        ),
      ),
    );
    dialogo.addEventListener('close', () => {
      resolver(dialogo.returnValue === 'ok');
      dialogo.remove();
    });
    document.body.append(dialogo);
    dialogo.showModal();
  });
}

// ---------------------------------------------------------------------------
// Avisos (confirmación de éxito, errores)
// ---------------------------------------------------------------------------

/** tipo: 'exito' | 'error' | 'info'. Los de éxito se cierran solos; los de error quedan hasta cerrarlos. */
export function mostrarAviso(texto, tipo = 'exito') {
  const contenedor = document.getElementById('avisos');
  const aviso = h(
    'div',
    { class: `aviso aviso-${tipo}`, role: tipo === 'error' ? 'alert' : false },
    icono(tipo === 'error' ? 'triangle-alert' : tipo === 'info' ? 'info' : 'check', 18),
    h('span', { class: 'aviso-texto' }, texto),
    h('button', { class: 'aviso-cerrar', type: 'button', 'aria-label': 'Cerrar aviso', onClick: () => aviso.remove() }, icono('x', 16)),
  );
  contenedor.append(aviso);
  if (tipo !== 'error') setTimeout(() => aviso.remove(), 6000);
}
