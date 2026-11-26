// Pantalla #/clientes: listado con búsqueda, filtro de estado, edición, baja lógica y reactivación.

import { h, reemplazar } from '../dom.js';
import { leer, escribir } from '../db.js';
import {
  listarClientes,
  filtrarClientes,
  contarObligacionesPendientes,
  mensajeBajaBloqueada,
  darDeBaja,
  reactivar,
} from '../clientes.js';
import { formatearCuit } from '../texto.js';
import { icono } from '../iconos.js';
import {
  PageHeader,
  DataTable,
  EmptyState,
  StatusBadge,
  Boton,
  EnlaceBoton,
  confirmar,
  mostrarAviso,
} from '../componentes.js';

const ESTADOS = [
  { valor: 'activos', texto: 'Activos' },
  { valor: 'baja', texto: 'De baja' },
  { valor: 'todos', texto: 'Todos' },
];

export async function pantallaListado() {
  let clientes = await leer((db) => listarClientes(db));
  const filtros = { texto: '', estado: 'activos' };

  const contenedor = h('div', { class: 'pantalla' });
  const encabezado = h('div');
  const barraFiltros = h('div');
  const resultados = h('div', { class: 'resultados', tabindex: '-1' });
  contenedor.append(encabezado, barraFiltros, resultados);

  // --- Encabezado ---
  // Sin clientes, la acción "Crear cliente" vive en el estado vacío.
  function dibujarEncabezado() {
    reemplazar(
      encabezado,
      PageHeader({
        icono: 'users',
        titulo: 'Clientes',
        subtitulo: 'Empresas a las que asesora el estudio.',
        acciones: clientes.length > 0 ? [EnlaceBoton({ texto: 'Crear cliente', href: '#/clientes/nuevo', variante: 'primario', icono: 'plus' })] : [],
      }),
    );
  }

  // --- Filtros ---
  const buscador = h('input', {
    id: 'filtro-texto',
    class: 'input input-con-icono',
    type: 'search',
    placeholder: 'Razón social o CUIT',
    autocomplete: 'off',
    onInput: (e) => { filtros.texto = e.target.value; dibujarResultados(); },
  });
  const selectorEstado = h(
    'select',
    { id: 'filtro-estado', class: 'input', onChange: (e) => { filtros.estado = e.target.value; dibujarResultados(); } },
    ESTADOS.map((e) => h('option', { value: e.valor, selected: e.valor === filtros.estado }, e.texto)),
  );

  function limpiarFiltros() {
    filtros.texto = '';
    filtros.estado = 'activos';
    buscador.value = '';
    selectorEstado.value = 'activos';
    dibujarResultados();
    buscador.focus();
  }

  function dibujarFiltros() {
    reemplazar(
      barraFiltros,
      clientes.length === 0
        ? null
        : h(
            'div',
            { class: 'filtros card', role: 'search' },
            h(
              'div',
              { class: 'campo campo-busqueda' },
              h('label', { for: 'filtro-texto', class: 'campo-etiqueta' }, 'Buscar'),
              h('div', { class: 'input-envoltorio' }, icono('search', 18), buscador),
            ),
            h('div', { class: 'campo' }, h('label', { for: 'filtro-estado', class: 'campo-etiqueta' }, 'Estado'), selectorEstado),
            Boton({ texto: 'Limpiar filtros', variante: 'secundario', icono: 'filter-x', onClick: limpiarFiltros }),
          ),
    );
  }

  // --- Resultados ---
  function acciones(cliente) {
    return h(
      'div',
      { class: 'acciones-fila' },
      cliente.activo
        ? [
            EnlaceBoton({ texto: 'Editar', href: `#/clientes/${cliente.id_cliente}/editar`, variante: 'enlace', icono: 'pencil', 'aria-label': `Editar ${cliente.razon_social}` }),
            Boton({ texto: 'Dar de baja', variante: 'enlace', icono: 'user-x', 'aria-label': `Dar de baja a ${cliente.razon_social}`, onClick: () => bajar(cliente) }),
          ]
        : Boton({ texto: 'Reactivar', variante: 'enlace', icono: 'user-check', 'aria-label': `Reactivar a ${cliente.razon_social}`, onClick: () => reactivarCliente(cliente) }),
    );
  }

  function dibujarResultados() {
    if (clientes.length === 0) {
      reemplazar(
        resultados,
        h(
          'div',
          { class: 'card' },
          EmptyState({
            icono: 'users',
            titulo: 'Todavía no hay clientes',
            texto: 'Cree el primer cliente para empezar a registrar sus obligaciones.',
            acciones: [EnlaceBoton({ texto: 'Crear cliente', href: '#/clientes/nuevo', variante: 'primario', icono: 'plus' })],
          }),
        ),
      );
      return;
    }

    const visibles = filtrarClientes(clientes, filtros);
    if (visibles.length === 0) {
      reemplazar(
        resultados,
        h('p', { class: 'conteo', 'aria-live': 'polite' }, '0 clientes'),
        h(
          'div',
          { class: 'card' },
          EmptyState({
            icono: 'search',
            titulo: 'No se encontraron clientes',
            texto: 'Pruebe con otro texto o cambie el filtro de estado.',
            acciones: [Boton({ texto: 'Limpiar filtros', variante: 'secundario', icono: 'filter-x', onClick: limpiarFiltros })],
          }),
        ),
      );
      return;
    }

    reemplazar(
      resultados,
      h('p', { class: 'conteo', 'aria-live': 'polite' }, `${visibles.length} ${visibles.length === 1 ? 'cliente' : 'clientes'}`),
      h(
        'div',
        { class: 'card card-tabla' },
        DataTable({
          descripcion: 'Listado de clientes',
          filas: visibles,
          columnas: [
            { titulo: 'Razón social', render: (c) => h('strong', {}, c.razon_social) },
            { titulo: 'CUIT', clase: 'numerico', render: (c) => formatearCuit(c.cuit) },
            { titulo: 'Email', render: (c) => c.email ?? '—' },
            { titulo: 'Teléfono', render: (c) => c.telefono ?? '—' },
            { titulo: 'Estado', render: (c) => StatusBadge({ texto: c.activo ? 'Activo' : 'De baja', tono: c.activo ? 'ok' : 'neutro' }) },
            { titulo: 'Acciones', clase: 'col-acciones', render: acciones },
          ],
        }),
      ),
    );
  }

  async function refrescar() {
    clientes = await leer((db) => listarClientes(db));
    dibujarEncabezado();
    dibujarFiltros();
    dibujarResultados();
    resultados.focus({ preventScroll: true });
  }

  // --- Baja lógica y reactivación ---
  async function bajar(cliente) {
    const pendientes = await leer((db) => contarObligacionesPendientes(db, cliente.id_cliente));
    if (pendientes > 0) {
      await confirmar({ titulo: 'No se puede dar de baja', mensaje: mensajeBajaBloqueada(pendientes), soloAviso: true });
      return;
    }

    const confirmado = await confirmar({
      titulo: `¿Dar de baja a ${cliente.razon_social}?`,
      mensaje: 'El cliente dejará de estar disponible para nuevas obligaciones. Su historial se conserva y podrá reactivarlo cuando quiera.',
      textoConfirmar: 'Dar de baja',
      tono: 'peligro',
    });
    if (!confirmado) return;

    try {
      const resultado = await escribir((db) => darDeBaja(db, cliente.id_cliente));
      if (resultado.ok) mostrarAviso('Cliente dado de baja.');
      else if (resultado.motivo === 'pendientes') await confirmar({ titulo: 'No se puede dar de baja', mensaje: mensajeBajaBloqueada(resultado.pendientes), soloAviso: true });
      else mostrarAviso('No se encontró el cliente.', 'error');
    } catch (error) {
      console.error(error);
      mostrarAviso('No se pudo dar de baja al cliente. Intente de nuevo.', 'error');
    }
    await refrescar();
  }

  async function reactivarCliente(cliente) {
    const confirmado = await confirmar({
      titulo: `¿Reactivar a ${cliente.razon_social}?`,
      mensaje: 'El cliente volverá a estar disponible para nuevas obligaciones, con todo su historial.',
      textoConfirmar: 'Reactivar',
    });
    if (!confirmado) return;

    try {
      const resultado = await escribir((db) => reactivar(db, cliente.id_cliente));
      if (resultado.ok) mostrarAviso('Cliente reactivado.');
      else mostrarAviso('No se encontró el cliente.', 'error');
    } catch (error) {
      console.error(error);
      mostrarAviso('No se pudo reactivar al cliente. Intente de nuevo.', 'error');
    }
    await refrescar();
  }

  dibujarEncabezado();
  dibujarFiltros();
  dibujarResultados();

  return { nodo: contenedor, titulo: 'Clientes', migas: [{ texto: 'Clientes' }] };
}
