# Spec Delta

## Purpose

Permite al estudio registrar, mantener y consultar a los clientes a los que asesora, conservando su historial mediante baja lógica en lugar de eliminación.

## ADDED Requirements

### Requirement: Alta de cliente
El sistema SHALL permitir crear un cliente informando razón social y CUIT (obligatorios), y email y teléfono (opcionales). El sistema SHALL guardar todo cliente nuevo como activo y SHALL guardar los textos sin espacios al inicio ni al final. Si hay errores, el sistema SHALL mostrar cada mensaje junto a su campo, SHALL NOT guardar nada y SHALL conservar los datos ya escritos.

#### Scenario: Alta con datos válidos
- **WHEN** el usuario completa razón social y CUIT válidos y confirma el alta
- **THEN** el cliente se guarda como activo y aparece en el listado con estado "Activo"

#### Scenario: Alta sin datos opcionales
- **WHEN** el usuario completa solo razón social y CUIT válidos, y deja vacíos el email y el teléfono
- **THEN** el cliente se guarda correctamente

#### Scenario: Campos obligatorios vacíos
- **WHEN** el usuario confirma el alta con la razón social o el CUIT vacíos
- **THEN** el sistema muestra "La razón social es obligatoria" y/o "El CUIT es obligatorio" junto a cada campo y no guarda el cliente

#### Scenario: Espacios sobrantes en los extremos
- **WHEN** el usuario ingresa una razón social con espacios al inicio o al final
- **THEN** el cliente se guarda con la razón social sin esos espacios

#### Scenario: Datos conservados ante un error
- **WHEN** el alta se rechaza por un error de validación
- **THEN** los demás campos conservan lo que el usuario había escrito

### Requirement: Validación del CUIT
El sistema SHALL aceptar el CUIT con o sin guiones o espacios y SHALL guardarlo siempre como 11 dígitos sin separadores. El CUIT SHALL tener 11 dígitos y un dígito verificador válido según el algoritmo módulo 11. El CUIT SHALL ser único entre todos los clientes, estén activos o dados de baja. El sistema SHALL gestionar solo clientes nacionales, es decir, con CUIT.

#### Scenario: CUIT con guiones
- **WHEN** el usuario ingresa el CUIT `30-12345678-1`
- **THEN** el sistema lo guarda como `30123456781`

#### Scenario: CUIT con espacios
- **WHEN** el usuario ingresa el CUIT `30 12345678 1`
- **THEN** el sistema lo normaliza y lo valida como `30123456781`

#### Scenario: CUIT con cantidad de dígitos incorrecta
- **WHEN** el usuario ingresa un CUIT que no tiene 11 dígitos
- **THEN** el sistema rechaza el dato con el mensaje "El CUIT debe tener 11 dígitos"

#### Scenario: CUIT con dígito verificador inválido
- **WHEN** el usuario ingresa un CUIT de 11 dígitos con dígito verificador incorrecto, como `30-12345678-9`
- **THEN** el sistema rechaza el dato con el mensaje "CUIT inválido"

#### Scenario: CUIT de un cliente activo ya registrado
- **WHEN** el usuario ingresa un CUIT que ya pertenece a un cliente activo
- **THEN** el sistema rechaza el dato con el mensaje "Ya existe un cliente con ese CUIT"

#### Scenario: CUIT de un cliente dado de baja
- **WHEN** el usuario ingresa un CUIT que pertenece a un cliente dado de baja
- **THEN** el sistema rechaza el dato con el mensaje "Ya existe un cliente con ese CUIT"

### Requirement: Validación de razón social, email y teléfono
El sistema SHALL exigir que la razón social tenga entre 2 y 150 caracteres. El sistema SHALL exigir, si se informa, que el email tenga un formato válido. El sistema SHALL exigir, si se informa, que el teléfono tenga hasta 30 caracteres y solo dígitos, espacios, `+`, `-` y paréntesis.

#### Scenario: Razón social fuera de rango
- **WHEN** el usuario ingresa una razón social de menos de 2 o de más de 150 caracteres
- **THEN** el sistema rechaza el dato con el mensaje "La razón social debe tener entre 2 y 150 caracteres"

#### Scenario: Email con formato inválido
- **WHEN** el usuario ingresa un email que no tiene formato de email
- **THEN** el sistema rechaza el dato con el mensaje "El email no tiene un formato válido"

#### Scenario: Teléfono con caracteres no permitidos
- **WHEN** el usuario ingresa un teléfono con letras u otros caracteres no permitidos
- **THEN** el sistema rechaza el dato con el mensaje "El teléfono contiene caracteres no válidos"

#### Scenario: Teléfono demasiado largo
- **WHEN** el usuario ingresa un teléfono de más de 30 caracteres
- **THEN** el sistema rechaza el dato con el mensaje "El teléfono no puede superar los 30 caracteres"

### Requirement: Edición de cliente activo
El sistema SHALL permitir editar la razón social, el CUIT, el email y el teléfono de un cliente activo, aplicando las mismas validaciones que en el alta. El sistema SHALL NOT permitir editar el identificador del cliente ni su estado desde el formulario de edición.

#### Scenario: Edición con datos válidos
- **WHEN** el usuario modifica datos de un cliente activo con valores válidos y confirma
- **THEN** los cambios se reflejan en el listado

#### Scenario: Conservar el propio CUIT
- **WHEN** el usuario edita un cliente sin cambiar su CUIT
- **THEN** el sistema no lo considera duplicado y guarda los cambios

#### Scenario: Cambiar el CUIT por el de otro cliente
- **WHEN** el usuario cambia el CUIT por el de otro cliente
- **THEN** el sistema rechaza el cambio con el mensaje "Ya existe un cliente con ese CUIT"

#### Scenario: Cancelar la edición
- **WHEN** el usuario cancela el formulario de edición
- **THEN** el sistema no guarda ningún cambio

### Requirement: Baja lógica de cliente
El sistema SHALL permitir dar de baja a un cliente activo, previa confirmación explícita que indique que su historial se conserva. La baja SHALL cambiar únicamente el estado del cliente a "De baja". El sistema SHALL bloquear la baja de un cliente que tenga obligaciones pendientes, es decir, obligaciones sin fecha de cumplimiento.

#### Scenario: Baja de un cliente sin obligaciones pendientes
- **WHEN** el usuario confirma la baja de un cliente activo que no tiene obligaciones pendientes
- **THEN** el cliente queda con estado "De baja" y deja de aparecer en el listado filtrado por Activos

#### Scenario: Baja de un cliente con solo obligaciones cumplidas
- **WHEN** el usuario confirma la baja de un cliente cuyas obligaciones tienen todas fecha de cumplimiento
- **THEN** el cliente queda con estado "De baja"

#### Scenario: Baja bloqueada por obligaciones pendientes
- **WHEN** el usuario intenta dar de baja a un cliente con N obligaciones pendientes
- **THEN** el sistema bloquea la baja y muestra el mensaje "El cliente tiene N obligaciones pendientes. Ciérrelas o reasígnelas antes de darlo de baja."
- **AND** el cliente permanece activo

#### Scenario: Baja bloqueada por una única obligación pendiente
- **WHEN** el usuario intenta dar de baja a un cliente con 1 obligación pendiente
- **THEN** el sistema bloquea la baja y muestra el mensaje "El cliente tiene 1 obligación pendiente. Ciérrela o reasígnela antes de darlo de baja."
- **AND** el cliente permanece activo

#### Scenario: Cancelar la confirmación de baja
- **WHEN** el usuario cancela la confirmación de baja
- **THEN** el estado del cliente no cambia

#### Scenario: Baja de un cliente que ya está de baja
- **WHEN** se solicita la baja de un cliente que ya fue dado de baja, por ejemplo desde otra pestaña
- **THEN** el sistema no muestra error y el cliente permanece con estado "De baja"

### Requirement: Conservación del historial
El sistema SHALL NOT eliminar físicamente ningún cliente ni ofrecer ninguna acción para hacerlo. Las obligaciones de un cliente dado de baja SHALL conservarse y seguir siendo consultables.

#### Scenario: Ninguna acción de eliminación
- **WHEN** el usuario recorre el listado y los formularios de clientes
- **THEN** no existe ninguna acción que elimine un cliente

#### Scenario: Obligaciones conservadas tras la baja
- **WHEN** se da de baja a un cliente que tiene obligaciones cumplidas
- **THEN** esas obligaciones siguen existiendo y asociadas a ese cliente

### Requirement: Restricciones de un cliente dado de baja
El sistema SHALL NOT permitir editar a un cliente dado de baja hasta que sea reactivado. El sistema SHALL NOT ofrecer a un cliente dado de baja como opción al crear una nueva obligación.

#### Scenario: Edición no disponible
- **WHEN** el usuario consulta un cliente dado de baja en el listado
- **THEN** la opción de editar no está disponible para ese cliente

#### Scenario: No seleccionable para nuevas obligaciones
- **WHEN** el usuario crea una nueva obligación y despliega la lista de clientes
- **THEN** la lista muestra solo clientes activos

### Requirement: Reactivación de cliente
El sistema SHALL permitir reactivar a un cliente dado de baja, previa confirmación. Al reactivarlo, el cliente SHALL volver a estar activo, con todo su historial, y disponible para nuevas obligaciones.

#### Scenario: Reactivar un cliente
- **WHEN** el usuario confirma la reactivación de un cliente dado de baja
- **THEN** el cliente queda con estado "Activo" y vuelve a estar disponible al crear una obligación

#### Scenario: Cancelar la confirmación de reactivación
- **WHEN** el usuario cancela la confirmación de reactivación
- **THEN** el cliente permanece con estado "De baja"

### Requirement: Listado de clientes
El sistema SHALL mostrar los clientes en un listado con razón social, CUIT, email, teléfono, estado y acciones. El CUIT SHALL mostrarse con el formato `XX-XXXXXXXX-X`. El estado SHALL comunicarse con texto ("Activo" o "De baja") y no solo con color. Por defecto, el listado SHALL mostrar solo los clientes activos, ordenados por razón social de la A a la Z. Si no hay clientes cargados, el sistema SHALL mostrar un estado vacío con la acción "Crear cliente".

#### Scenario: Listado al abrir
- **WHEN** el usuario abre el listado de clientes
- **THEN** se muestran solo los clientes activos, ordenados por razón social de la A a la Z

#### Scenario: Formato del CUIT
- **WHEN** el listado muestra un cliente con CUIT `30123456781`
- **THEN** el CUIT se muestra como `30-12345678-1`

#### Scenario: Estado en texto
- **WHEN** el listado muestra clientes activos y dados de baja
- **THEN** cada cliente indica su estado con el texto "Activo" o "De baja"

#### Scenario: Sin clientes cargados
- **WHEN** el usuario abre el listado y no hay ningún cliente registrado
- **THEN** el sistema muestra un estado vacío con la acción "Crear cliente"

### Requirement: Filtros del listado de clientes
El sistema SHALL ofrecer una búsqueda de texto con coincidencia parcial, sin distinguir mayúsculas ni acentos, sobre la razón social y el CUIT (con o sin guiones). El sistema SHALL ofrecer un filtro de estado con los valores "Activos" (por defecto), "De baja" y "Todos". Los filtros SHALL combinarse entre sí. El sistema SHALL ofrecer una acción para limpiar los filtros.

#### Scenario: Búsqueda por razón social
- **WHEN** el usuario escribe "estudio" en la búsqueda
- **THEN** se listan los clientes cuya razón social contiene "estudio" en cualquier posición

#### Scenario: Búsqueda sin distinguir mayúsculas ni acentos
- **WHEN** el usuario escribe "CONSTRUCCION" y existe un cliente llamado "Construcción Sur S.A."
- **THEN** ese cliente aparece en los resultados

#### Scenario: Búsqueda por CUIT con guiones
- **WHEN** el usuario escribe "30-1234" en la búsqueda
- **THEN** se listan los clientes cuyo CUIT contiene `301234`

#### Scenario: Filtro por clientes de baja
- **WHEN** el usuario elige el estado "De baja"
- **THEN** se muestran solo los clientes dados de baja

#### Scenario: Filtro por todos los estados
- **WHEN** el usuario elige el estado "Todos"
- **THEN** se muestran clientes activos y dados de baja, distinguidos por su estado

#### Scenario: Filtros combinados
- **WHEN** el usuario escribe un texto y elige un estado a la vez
- **THEN** se muestran solo los clientes que cumplen ambos criterios

#### Scenario: Sin resultados
- **WHEN** ningún cliente cumple los filtros aplicados
- **THEN** el sistema muestra "No se encontraron clientes" y una acción para limpiar los filtros

#### Scenario: Limpiar filtros
- **WHEN** el usuario usa la acción "Limpiar filtros"
- **THEN** la búsqueda queda vacía y el estado vuelve a "Activos"

### Requirement: Registro único ante doble envío
El sistema SHALL registrar una única vez cada operación de guardado, aunque el usuario la dispare más de una vez seguida.

#### Scenario: Doble clic en guardar
- **WHEN** el usuario hace doble clic en "Guardar cliente" con un formulario válido
- **THEN** se crea un solo cliente

### Requirement: Accesibilidad y temas visuales
Las pantallas de clientes SHALL mostrarse con la identidad visual de LegalTrack en tema claro y en tema oscuro, con la misma estructura en ambos, siguiendo la preferencia del sistema del usuario. Cada campo de los formularios SHALL tener una etiqueta asociada, y los campos obligatorios SHALL indicarlo con un asterisco. La información SHALL NOT depender únicamente del color, y todos los controles SHALL poder usarse con el teclado con foco visible.

#### Scenario: Tema según el sistema
- **WHEN** el sistema del usuario está configurado en modo oscuro
- **THEN** las pantallas de clientes se muestran con la paleta oscura y la misma estructura que en modo claro

#### Scenario: Navegación con teclado
- **WHEN** el usuario recorre el formulario de alta usando solo el teclado
- **THEN** puede completar y confirmar el alta, y el control con foco siempre es visible

#### Scenario: Campos obligatorios identificados
- **WHEN** el usuario abre el formulario de alta
- **THEN** razón social y CUIT muestran su etiqueta con un asterisco
