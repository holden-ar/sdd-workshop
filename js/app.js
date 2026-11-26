// Punto de entrada: arma la estructura de la aplicación, abre la base y navega según el hash de la URL.

import { h, reemplazar } from './dom.js';
import { iniciarBase, persistenciaDisponible } from './db.js';
import { crearAppShell, Cargando, EmptyState, Boton, mostrarAviso } from './componentes.js';
import { pantallaListado } from './pantallas/clientes-listado.js';
import { pantallaFormulario } from './pantallas/clientes-formulario.js';

const NOMBRE_APP = 'LegalTrack';
const RUTA_INICIAL = '#/clientes';

// Cada ruta: expresión que reconoce el hash y la función que devuelve { nodo, titulo, migas }.
const RUTAS = [
  { patron: /^#\/clientes$/, pantalla: () => pantallaListado() },
  { patron: /^#\/clientes\/nuevo$/, pantalla: () => pantallaFormulario() },
  { patron: /^#\/clientes\/(\d+)\/editar$/, pantalla: ([, id]) => pantallaFormulario({ id: Number(id) }) },
];

const shell = crearAppShell({ menu: [{ ruta: RUTA_INICIAL, texto: 'Clientes', icono: 'users' }] });
let navegacionVigente = 0;
let primeraPantalla = true;

function pantallaDeError(mensaje, reintentar) {
  return h(
    'div',
    { class: 'pantalla' },
    h('div', { class: 'card' }, EmptyState({
      icono: 'triangle-alert',
      titulo: mensaje,
      texto: 'Puede intentarlo de nuevo. Si el problema sigue, recargue la página.',
      acciones: [Boton({ texto: 'Reintentar', variante: 'primario', onClick: reintentar })],
    })),
  );
}

async function navegar() {
  const hash = location.hash || RUTA_INICIAL;
  const ruta = RUTAS.map((r) => ({ r, coincidencia: hash.match(r.patron) })).find((x) => x.coincidencia);
  if (!ruta) {
    location.replace(RUTA_INICIAL); // ruta desconocida: vuelve al listado
    return;
  }

  const numero = ++navegacionVigente;
  reemplazar(shell.contenido, Cargando());
  try {
    const pantalla = await ruta.r.pantalla(ruta.coincidencia);
    if (numero !== navegacionVigente) return; // el usuario ya fue a otra pantalla
    reemplazar(shell.contenido, pantalla.nodo);
    shell.actualizar({ ruta: RUTA_INICIAL, migas: pantalla.migas });
    document.title = `${pantalla.titulo} · ${NOMBRE_APP}`;
  } catch (error) {
    console.error(error);
    if (numero !== navegacionVigente) return;
    reemplazar(shell.contenido, pantallaDeError('No se pudo cargar la pantalla', navegar));
  }

  if (!primeraPantalla) shell.contenido.focus({ preventScroll: true }); // orienta a quien usa teclado o lector de pantalla
  primeraPantalla = false;
  window.scrollTo(0, 0);
}

async function iniciar() {
  document.body.append(shell.raiz);
  shell.actualizar({ ruta: RUTA_INICIAL, migas: [{ texto: 'Clientes' }] });
  reemplazar(shell.contenido, Cargando());

  try {
    await iniciarBase();
  } catch (error) {
    console.error(error);
    reemplazar(shell.contenido, pantallaDeError('No se pudo abrir la base de datos', () => location.reload()));
    return;
  }

  if (!persistenciaDisponible()) {
    mostrarAviso('Este navegador no permite guardar datos: lo que cargue se perderá al cerrar la página.', 'error');
  }

  window.addEventListener('hashchange', navegar);
  navegar();
}

iniciar();
