# Verificación – add-gestion-clientes

Resultado de recorrer los **47 escenarios** de `specs/gestion-clientes/spec.md` (12 requisitos) una vez implementado el cambio.

## Cómo se verificó

| Método | Qué cubre | Resultado |
|---|---|---|
| `npm test` (`node --test`) | Validaciones y reglas de negocio, con SQLite real en memoria | **44 de 44** pruebas pasan |
| Recorrido en navegador (Chromium, sin ventana) | Los escenarios con la aplicación real: formularios, listado, filtros, diálogos, persistencia, teclado, temas y móvil | **79 de 79** chequeos pasan, en 3 corridas seguidas, sin errores ni advertencias en la consola |
| Cálculo de contraste (WCAG 2.2 AA) sobre los tokens de ambos temas | Texto 4,5:1 y controles 3:1 | Todo cumple (ver nota más abajo) |
| Revisión visual de capturas | Listado, formulario con errores, diálogos, tema oscuro y móvil | Sin recortes ni solapamientos; los avisos se movieron abajo a la derecha porque tapaban acciones |

## Escenarios por requisito

| Requisito | Escenarios | Verificado con |
|---|---|---|
| Alta de cliente | 5 | Navegador |
| Validación del CUIT | 6 | Navegador; *CUIT de un cliente dado de baja* solo con prueba unitaria |
| Validación de razón social, email y teléfono | 4 | Navegador (límites de 1 y 151 caracteres, 31 en teléfono) + unitarias |
| Edición de cliente activo | 4 | Navegador |
| Baja lógica de cliente | 6 | Navegador (con 1, 2 y 0 pendientes; solo cumplidas; cancelar; baja desde otra pestaña) + unitarias |
| Conservación del historial | 2 | Navegador + prueba de que la base no deja borrar un cliente con obligaciones |
| Restricciones de un cliente dado de baja | 2 | Edición no disponible: navegador. *No seleccionable para nuevas obligaciones*: ver "Pendiente" |
| Reactivación de cliente | 2 | Navegador |
| Listado de clientes | 4 | Navegador |
| Filtros del listado de clientes | 8 | Navegador + unitarias |
| Registro único ante doble envío | 1 | Navegador (doble clic) |
| Accesibilidad y temas visuales | 3 | Navegador (tema oscuro, teclado con foco visible, asteriscos) |

## Pendiente o con límites

- **Selector de clientes en Obligaciones** (*No seleccionable para nuevas obligaciones*): todavía no existe la pantalla de Obligaciones. Se verificó la consulta que usará (`listarClientesActivos` no devuelve clientes de baja). La verificación de punta a punta queda para el cambio de Obligaciones.
- **Solo Chromium.** No se probó en Firefox ni Safari, ni con un lector de pantalla real. La accesibilidad se verificó con etiquetas asociadas, navegación por teclado y contraste calculado.
- **Contraste:** el par `--focus-ring` sobre el botón primario no alcanza 3:1, pero no aplica: el anillo se dibuja afuera del botón con 2 px de separación, y se mide contra el fondo (3,5:1 o más). El único valor del manual que no cumple es `--text-muted` sobre el fondo de la página (4,34:1); se resolvió con `--text-secundario` (ver `design.md`, D10).
- **Datos en el navegador:** cada navegador o perfil tiene su propia base, y borrar los datos del sitio la borra.
