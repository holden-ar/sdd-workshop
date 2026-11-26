// Ayuda mínima para armar elementos HTML desde JavaScript.
// Todo el texto se inserta como texto (nunca como HTML), así que lo que escribe el usuario no puede inyectar código.

/**
 * h('button', { class: 'boton', onClick: fn }, 'Texto', icono)
 * - `class` → className; `onXxx` → evento; `true` → atributo sin valor; `false`/`null` → se omite.
 */
export function h(etiqueta, propiedades = {}, ...hijos) {
  const elemento = document.createElement(etiqueta);
  for (const [nombre, valor] of Object.entries(propiedades ?? {})) {
    if (valor === false || valor == null) continue;
    if (nombre === 'class') elemento.className = valor;
    else if (/^on[A-Z]/.test(nombre)) elemento.addEventListener(nombre.slice(2).toLowerCase(), valor);
    else elemento.setAttribute(nombre, valor === true ? '' : valor);
  }
  for (const hijo of hijos.flat(Infinity)) {
    if (hijo == null || hijo === false) continue;
    elemento.append(hijo instanceof Node ? hijo : document.createTextNode(String(hijo)));
  }
  return elemento;
}

/** Reemplaza todo el contenido de un contenedor. */
export function reemplazar(contenedor, ...hijos) {
  contenedor.replaceChildren(...hijos.flat(Infinity).filter((x) => x != null && x !== false));
}
