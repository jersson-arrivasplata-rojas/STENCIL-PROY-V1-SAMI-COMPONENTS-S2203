<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# Catálogo de componentes SAMI

185 componentes activos en 24 categorías (paquete `@jersson-arrivasplata-rojas/sami` 1.0.0).
Antes de usar uno, abre su ficha en `api/<etiqueta>.md`: ahí están las propiedades, eventos, métodos y slots exactos. No inventes atributos.

Índice: [Diseño y rejilla](#diseno) · [Botones](#botones) · [Avatares, insignias y marca](#identidad) · [Formularios y campos](#formularios) · [Fechas y horas](#fechas) · [Widgets](#widgets) · [Navegación](#navegacion) · [Búsqueda y filtros](#busqueda) · [Avisos y estados](#alertas) · [Modales y capas](#capas) · [Tablas](#tablas) · [Listas y árboles](#listas) · [Gráficos e indicadores](#graficos) · [Tarjetas](#tarjetas) · [Medios e imágenes](#medios) · [Mapas](#mapas) · [Carrito, precios y pagos](#comercio) · [Documentos y exportación](#documentos) · [Colaboración](#colaboracion) · [Herramientas](#herramientas) · [Secciones de sitio web](#sitios) · [Sitios de referencia](#referencia) · [Viajes y turismo](#turismo) · [Móvil e híbridas](#movil) · [Deprecados](#deprecados)

<a id="diseno"></a>

## Diseño y rejilla

- [`sami-arrange`](api/sami-arrange.md) — **Área ordenable** (Arrangeable area). Área ordenable: cualquier componente o bloque que pongas dentro (tarjetas, paneles, gráficos, menús, secciones) se puede mover arrastrándolo cuando el área está en modo… Eventos: `samiChange`, `samiEditChange`.
- [`sami-password-field`](api/sami-password-field.md) — **Campo de contraseña** (Password field). Contraseña con botón mostrar/ocultar, medidor de fuerza y lista de requisitos que se van marcando al escribir. Eventos: `samiChange`, `samiInput`.
- [`sami-page-header`](api/sami-page-header.md) — **Encabezado de página** (Page header). Encabezado de página: migas, antetítulo, título (h1), descripción y acciones a la derecha.
- [`sami-token-scale`](api/sami-token-scale.md) — **Escala de tokens** (Token scale). Una escala del sistema de diseño dibujada con sus propios tokens: tamaños de letra (con un texto de muestra), espacios (barras), radios o sombras (casillas).
- [`sami-preview-frame`](api/sami-preview-frame.md) — **Marco de vista previa** (Preview frame). Marco de vista previa: muestra una pantalla como se vería en un navegador de escritorio o en un móvil.
- [`sami-breadcrumbs`](api/sami-breadcrumbs.md) — **Migas de pan** (Breadcrumbs). Ruta de navegación. Eventos: `samiNavigate`.
- [`sami-token-swatches`](api/sami-token-swatches.md) — **Muestras de color** (Color swatches). Muestras de color de un grupo de tokens: el color y su valor en el tema claro y en el oscuro.
- [`sami-auth-layout`](api/sami-auth-layout.md) — **Pantalla de acceso** (Sign-in screen). Pantalla de acceso: inicio de sesión, registro, recuperación, verificación, bloqueo o estados de cuenta.
- [`sami-divider`](api/sami-divider.md) — **Separador** (Divider). Separador entre bloques: una línea, o una línea con texto en medio («o», «Hoy», «Mensajes nuevos»).

<a id="botones"></a>

## Botones

- [`sami-button`](api/sami-button.md) — **Botón** (Button). Botón del sistema.
- [`sami-close-button`](api/sami-close-button.md) — **Botón de cerrar** (Close button). Botón de cerrar (×) para paneles, avisos o chips propios.
- [`sami-copy-button`](api/sami-copy-button.md) — **Botón de copiar** (Copy button). Copia texto al portapapeles y lo confirma (icono ✓ y aviso para lectores de pantalla). Eventos: `samiCopy`.
- [`sami-favorite-button`](api/sami-favorite-button.md) — **Botón de favorito** (Favorite button). Botón «Guardar en favoritos» (corazón). Eventos: `samiChange`.
- [`sami-fab`](api/sami-fab.md) — **Botón flotante** (Floating action button). Botón flotante en una esquina: contacto directo (WhatsApp, llamada), menú de acciones que se despliega hacia arriba, o «Volver arriba» (`kind="top"`, aparece tras…
- [`sami-theme-toggle`](api/sami-theme-toggle.md) — **Cambio de tema** (Theme toggle). Alterna entre tema claro y oscuro escribiendo <html data-theme>. Eventos: `samiThemeChange`.
- [`sami-checkbox`](api/sami-checkbox.md) — **Casilla de verificación** (Checkbox). Casilla de verificación sobre un <input type="checkbox"> nativo: funciona en formularios, con teclado (Espacio) y con lectores de pantalla. Eventos: `samiChange`.
- [`sami-collapse`](api/sami-collapse.md) — **Colapsable** (Collapse). Región que se muestra u oculta con animación de altura. Eventos: `samiToggle`.
- [`sami-button-group`](api/sami-button-group.md) — **Grupo de botones** (Button group). Agrupa botones relacionados en una sola pieza (bordes unidos) con role="group".
- [`sami-spinner`](api/sami-spinner.md) — **Spinner** (Spinner). Indicador de carga para esperas cortas sin forma conocida (para contenido con forma conocida usa sami-skeleton).

<a id="identidad"></a>

## Avatares, insignias y marca

- [`sami-avatar`](api/sami-avatar.md) — **Avatar** (Avatar). Avatar con imagen o iniciales.
- [`sami-account-button`](api/sami-account-button.md) — **Botón de cuenta** (Account button). Botón de la cuenta para la barra superior: avatar, nombre, cargo y flecha.
- [`sami-avatar-group`](api/sami-avatar-group.md) — **Grupo de avatares** (Avatar group). Avatares apilados con un contador «+N» para el resto (equipo de un proyecto, participantes).
- [`sami-icon`](api/sami-icon.md) — **Icono** (Icon). Icono de interfaz.
- [`sami-badge`](api/sami-badge.md) — **Insignia** (Badge). Etiqueta de estado o contador.
- [`sami-brand`](api/sami-brand.md) — **Marca** (Brand). Marca de la aplicación: logotipo, nombre y una segunda línea (espacio de trabajo, plan).
- [`sami-usage-card`](api/sami-usage-card.md) — **Tarjeta de consumo** (Usage card). Bloque de consumo de un plan o una cuota: créditos, almacenamiento, usuarios.

<a id="formularios"></a>

## Formularios y campos

- [`sami-chips-input`](api/sami-chips-input.md) — **Campo de chips** (Chips input). Lista de destinatarios como chips. Eventos: `samiChange`.
- [`sami-text-field`](api/sami-text-field.md) — **Campo de texto** (Text field). Campo de texto con etiqueta, ayuda y error asociados (aria-describedby). Eventos: `samiChange`, `samiInput`.
- [`sami-number-field`](api/sami-number-field.md) — **Campo numérico** (Number field). Campo numérico con botones − / + (cantidad, plazas, minutos, importes). Eventos: `samiChange`, `samiInput`.
- [`sami-otp-input`](api/sami-otp-input.md) — **Código de verificación** (Verification code). Código de verificación (OTP) en casillas: avanza solo al escribir, Retroceso vuelve atrás, flechas se mueven y pegar el código completo lo reparte. Eventos: `samiComplete`, `samiInput`.
- [`sami-combobox`](api/sami-combobox.md) — **Combobox** (Combobox). Select con búsqueda (patrón combobox ARIA 1.2): se escribe para filtrar, flechas para recorrer, Enter para elegir y Esc para cerrar. Eventos: `samiChange`.
- [`sami-segmented`](api/sami-segmented.md) — **Control segmentado** (Segmented control). Control segmentado (radiogroup): rangos de fecha, vistas, frecuencias. Eventos: `samiChange`.
- [`sami-range`](api/sami-range.md) — **Deslizador** (Range slider). Deslizador sobre <input type="range"> nativo (teclado, táctil y lectores de pantalla sin trabajo extra). Eventos: `samiChange`, `samiInput`.
- [`sami-rich-text`](api/sami-rich-text.md) — **Editor de texto enriquecido** (Rich text editor). Editor de texto enriquecido ligero: negrita, cursiva, subrayado, tachado, título, listas, cita y enlaces. Eventos: `samiChange`, `samiInput`.
- [`sami-feedback-form`](api/sami-feedback-form.md) — **Formulario de sugerencias** (Feedback form). Formulario para pedir mejoras, componentes nuevos o informar de errores. Eventos: `samiSubmit`.
- [`sami-wizard`](api/sami-wizard.md) — **Formulario por pasos** (Step-by-step form). Formulario por pasos (cotizaciones, reservas, altas). Eventos: `samiStepChange`, `samiSubmit`.
- [`sami-chip-group`](api/sami-chip-group.md) — **Grupo de chips** (Chip group). Chips de filtro que se activan y desactivan (botones con aria-pressed). Eventos: `samiChange`.
- [`sami-radio-group`](api/sami-radio-group.md) — **Grupo de radios** (Radio group). Grupo de opciones excluyentes sobre radios nativos dentro de un <fieldset>: flechas para moverse, envío con el formulario y anuncio correcto del grupo. Eventos: `samiChange`.
- [`sami-switch`](api/sami-switch.md) — **Interruptor** (Switch). Interruptor para ajustes que se aplican al instante (activar/desactivar). Eventos: `samiChange`.
- [`sami-transfer`](api/sami-transfer.md) — **Lista de transferencia** (Transfer list). Lista de transferencia: dos listas y flechas para pasar elementos de una a otra (permisos de un rol, miembros de un equipo, columnas visibles de un informe). Eventos: `samiChange`.
- [`sami-select`](api/sami-select.md) — **Select** (Select). Selector de una opción con lista propia (mismo estilo en todos los navegadores y temas). Eventos: `samiChange`.
- [`sami-quantity-stepper`](api/sami-quantity-stepper.md) — **Selector de cantidad** (Quantity stepper). Cantidad con − y + para carritos, menús y entradas. Eventos: `samiChange`.
- [`sami-color-picker`](api/sami-color-picker.md) — **Selector de color** (Color picker). Selector de color: muestras predefinidas (grupo de radios), un panel de color propio (área de saturación y brillo + tono, ambos con teclado), cuentagotas donde el… Eventos: `samiChange`.
- [`sami-file-upload`](api/sami-file-upload.md) — **Subida de archivos** (File upload). Subida de archivos con zona para arrastrar y soltar y un botón para elegir desde el equipo (la vía principal en táctil y con teclado). Eventos: `samiChange`.
- [`sami-rating`](api/sami-rating.md) — **Valoración** (Rating). Valoración con estrellas. Eventos: `samiChange`.

<a id="fechas"></a>

## Fechas y horas

- [`sami-calendar`](api/sami-calendar.md) — **Calendario** (Calendar). Calendario con vistas de día, semana laboral, semana, mes y agenda. Eventos: `samiDateClick`, `samiEventChange`, `samiEventClick`, `samiEventOpen`, `samiMonthChange`, `samiRangeSelect`, `samiViewChange`.
- [`sami-range-calendar`](api/sami-range-calendar.md) — **Calendario de rango** (Range calendar). Calendario de rango en línea (uno o dos meses): ida y vuelta, entrada y salida. Eventos: `samiChange`, `samiComplete`.
- [`sami-event-form`](api/sami-event-form.md) — **Formulario de evento** (Event form). Formulario para crear o editar un evento de `sami-calendar`: título obligatorio, asistentes (personas sugeridas o correos), fecha y horas, todo el día, zona horaria,… Eventos: `samiSubmit`.
- [`sami-weekly-hours`](api/sami-weekly-hours.md) — **Horario semanal** (Weekly hours). Horario semanal: abierto/cerrado por día y uno o varios tramos de horas (tienda, sede, atención al cliente, agenda de una persona). Eventos: `samiChange`.
- [`sami-time-slots`](api/sami-time-slots.md) — **Horarios disponibles** (Available time slots). Elección de día y hora entre huecos libres (citas, reservas, demos, recogidas). Eventos: `samiChange`, `samiDayChange`.
- [`sami-date-picker`](api/sami-date-picker.md) — **Selector de fecha** (Date picker). Campo de fecha con calendario desplegable. Eventos: `samiChange`.
- [`sami-time-picker`](api/sami-time-picker.md) — **Selector de hora** (Time picker). Campo de hora con lista de horas propia (no el selector nativo, cuyo estilo cambia en cada navegador). Eventos: `samiChange`.

<a id="widgets"></a>

## Widgets

- [`sami-stopwatch`](api/sami-stopwatch.md) — **Cronómetro** (Stopwatch). Cronómetro (cuenta hacia arriba, con vueltas) o temporizador (cuenta atrás desde `duration`, con tiempos rápidos). Eventos: `samiEnd`, `samiLap`, `samiPause`, `samiReset`, `samiStart`.
- [`sami-countdown`](api/sami-countdown.md) — **Cuenta atrás** (Countdown). Cuenta atrás hasta una fecha: lanzamientos, ofertas, vuelta de un mantenimiento. Eventos: `samiEnd`.
- [`sami-system-status`](api/sami-system-status.md) — **Estado del sistema** (System status). Estado del equipo de un vistazo: hora del sistema, zona horaria, idioma, conexión, pantalla, tema claro u oscuro, batería, dispositivo y navegador.
- [`sami-time-progress`](api/sami-time-progress.md) — **Progreso del tiempo** (Time progress). Cuánto ha pasado del día, la semana, el mes, el trimestre y el año, con lo que queda: «Día 346 de 365 · semana 50».
- [`sami-clock`](api/sami-clock.md) — **Reloj** (Clock). Reloj con la hora del sistema, la fecha actual o las dos: digital, analógico o en hoja de calendario (`tile`, para la fecha).
- [`sami-world-clock`](api/sami-world-clock.md) — **Reloj mundial** (World clock). La hora en varias ciudades a la vez: hora, si es de día o de noche, si allí ya es mañana (o aún ayer) y la diferencia con la hora local.

<a id="navegacion"></a>

## Navegación

- [`sami-pager`](api/sami-pager.md) — **Anterior y siguiente** (Previous and next). «Anterior» y «Siguiente» al final de una página de una guía, una documentación o un curso, con el título de cada destino. Eventos: `samiNavigate`.
- [`sami-navbar`](api/sami-navbar.md) — **Barra de navegación** (Navbar). Barra de navegación para sitios y portales (para la app con rail lateral usa sami-app-shell + sami-topbar).
- [`sami-app-sidebar`](api/sami-app-sidebar.md) — **Barra lateral de aplicación** (App sidebar). Barra lateral de aplicación: cabecera con la marca o un selector de espacio de trabajo, cuerpo con desplazamiento propio (normalmente un `sami-nav`), zona extra (uso… Eventos: `samiCollapse`, `samiMenuSelect`, `samiResize`, `samiSidebarState`, `samiWorkspaceChange`.
- [`sami-topbar`](api/sami-topbar.md) — **Barra superior** (Top bar). Barra superior del dashboard: botón de navegación (móvil), buscador que abre la paleta de comandos (⌘K / Ctrl K) y acciones a la derecha. Eventos: `samiOpenCommand`, `samiToggleSidebar`.
- [`sami-app-shell`](api/sami-app-shell.md) — **Estructura de aplicación** (App shell).  Eventos: `samiCollapse`, `samiDrawerToggle`.
- [`sami-scrollspy`](api/sami-scrollspy.md) — **Índice de la página** (Page index). Índice «En esta página» que marca la sección visible mientras se lee. Eventos: `samiActivate`.
- [`sami-menu-item`](api/sami-menu-item.md) — **Ítem de menú** (Menu item). Ítem de menú dentro de <sami-popover>. Eventos: `samiSelect`.
- [`sami-category-menu`](api/sami-category-menu.md) — **Menú de categorías** (Category menu). Menú de categorías para tiendas y catálogos: un botón abre un panel con la lista de categorías a la izquierda y, a la derecha, los grupos de enlaces de la categoría… Eventos: `samiSelect`, `samiToggle`.
- [`sami-nav-overflow`](api/sami-nav-overflow.md) — **Navegación adaptable** (Adaptive navigation). Navegación horizontal «Prioridad+»: muestra los enlaces que caben y mueve el resto a un menú «Más». Eventos: `samiSelect`.
- [`sami-bottom-nav`](api/sami-bottom-nav.md) — **Navegación inferior** (Bottom navigation). Barra de navegación inferior para móvil (3–5 destinos principales). Eventos: `samiNavigate`.
- [`sami-nav`](api/sami-nav.md) — **Navegación lateral** (Side navigation). Navegación lateral agrupada: secciones, ítems con icono y contador, subgrupos plegables (aria-expanded) y filtro "Ir a una página". Eventos: `samiNavigate`, `samiSpyChange`.
- [`sami-stepper`](api/sami-stepper.md) — **Pasos** (Stepper). Progreso en formularios por pasos (alta, configuración, checkout…). Eventos: `samiStepClick`.
- [`sami-tabs`](api/sami-tabs.md) — **Pestañas** (Tabs). Pestañas accesibles (patrón WAI-ARIA Tabs). Eventos: `samiChange`.
- [`sami-language-switcher`](api/sami-language-switcher.md) — **Selector de idioma** (Language switcher). Selector de idioma (español, inglés, portugués). Eventos: `samiChange`.
- [`sami-locale-picker`](api/sami-locale-picker.md) — **Selector de región** (Region picker). Selector de país, idioma y moneda en un solo botón («🇵🇪 ES · PEN»), como en la cabecera de los sitios de viajes. Eventos: `samiChange`.

<a id="busqueda"></a>

## Búsqueda y filtros

- [`sami-kbd`](api/sami-kbd.md) — **Atajo de teclado** (Keyboard shortcut). Atajo de teclado.
- [`sami-search-bar`](api/sami-search-bar.md) — **Barra de búsqueda** (Search bar). Buscador de varios campos en una sola barra (destino · fechas · viajeros · servicio + «Buscar»), como el de los sitios de viajes, reservas o inmobiliarias. Eventos: `samiSearch`.
- [`sami-search-button`](api/sami-search-button.md) — **Botón de búsqueda** (Search button). Botón que abre una búsqueda (paleta de comandos, buscador del sitio): lupa, texto y atajo. Eventos: `samiSearchOpen`.
- [`sami-filter-pill`](api/sami-filter-pill.md) — **Filtro en píldora** (Filter pill). Filtro rápido en forma de píldora («Precio ▾», «Duración ▾») que abre un panel con cualquier control dentro (casillas, rango, radio…). Eventos: `samiApply`, `samiClear`, `samiClose`, `samiOpen`, `samiToggle`.
- [`sami-facet`](api/sami-facet.md) — **Grupo de filtros** (Filter group). Grupo de filtros plegable para un panel de «Filtros avanzados»: título, opciones con su número de resultados («Tours y excursiones (18)») y «Ver más» cuando hay muchas. Eventos: `samiChange`.
- [`sami-command-palette`](api/sami-command-palette.md) — **Paleta de comandos** (Command palette). Paleta de comandos / buscador global (⌘K o Ctrl K, o el buscador de <sami-topbar>). Eventos: `samiSelect`.
- [`sami-search-field`](api/sami-search-field.md) — **Segmento de búsqueda** (Search segment). Segmento de `sami-search-bar`: una etiqueta arriba («Destino») y el valor debajo («Cusco»). Eventos: `samiAdvance`, `samiClose`, `samiFieldChange`, `samiInput`, `samiOpen`.

<a id="alertas"></a>

## Avisos y estados

- [`sami-alert`](api/sami-alert.md) — **Alerta** (Alert). Aviso en línea sobre el estado de la página o de una sección. Eventos: `samiDismiss`.
- [`sami-cookie-consent`](api/sami-cookie-consent.md) — **Aviso de cookies** (Cookie notice). Aviso de cookies: «Aceptar todo», «Rechazar» (con la misma importancia visual) y «Configurar» con un interruptor por categoría. Eventos: `samiConsent`.
- [`sami-toaster`](api/sami-toaster.md) — **Avisos (toast)** (Toasts). Contenedor de avisos temporales.
- [`sami-banner`](api/sami-banner.md) — **Banner** (Banner). Barra de aviso a lo ancho de la página o de una sección: mantenimiento programado, plan a punto de vencer, novedades, problemas de conexión… A diferencia de… Eventos: `samiAction`, `samiDismiss`.
- [`sami-page-loader`](api/sami-page-loader.md) — **Carga de la página** (Page loader). Carga de la página: se ve desde el primer pintado y se apaga sola cuando la página terminó de cargar (evento `load`). Eventos: `samiLoaded`.
- [`sami-alert-dialog`](api/sami-alert-dialog.md) — **Diálogo de alerta** (Alert dialog). Alerta modal centrada con icono grande: «Pago recibido», «¿Eliminar la reserva?», «No se pudo conectar»… Para confirmar o avisar de algo que merece interrumpir. Eventos: `samiCancel`, `samiClose`, `samiConfirm`.
- [`sami-skeleton`](api/sami-skeleton.md) — **Esqueleto de carga** (Loading skeleton). Marcador de carga con la forma del contenido final (evita saltos de layout).
- [`sami-empty-state`](api/sami-empty-state.md) — **Estado vacío** (Empty state). Estado vacío que enseña la interfaz: dice qué pasó y cuál es el siguiente paso.
- [`sami-tour`](api/sami-tour.md) — **Recorrido guiado** (Guided tour). Recorrido guiado o anuncio de novedad: un globo que señala un elemento de la página, con imagen opcional, título, texto y botones para avanzar. Eventos: `samiAction`, `samiClose`, `samiDismiss`, `samiFinish`, `samiOpen`, `samiStepChange`.

<a id="capas"></a>

## Modales y capas

- [`sami-textarea`](api/sami-textarea.md) — **Área de texto** (Textarea). Área de texto con etiqueta, ayuda, error y contador opcional de caracteres. Eventos: `samiChange`, `samiInput`.
- [`sami-modal`](api/sami-modal.md) — **Modal** (Modal). Diálogo modal sobre <dialog> nativo: foco atrapado, Esc, capa superior y devolución del foco al cerrar. Eventos: `samiClose`, `samiOpen`, `samiRequestClose`.
- [`sami-drawer`](api/sami-drawer.md) — **Panel lateral (drawer)** (Drawer). Panel lateral modal (offcanvas) para detalles, filtros o formularios largos sin salir de la página. Eventos: `samiClose`, `samiOpen`.
- [`sami-popover`](api/sami-popover.md) — **Popover** (Popover). Menú desplegable o panel flotante anclado a un disparador. Eventos: `samiClose`, `samiOpen`.
- [`sami-tooltip`](api/sami-tooltip.md) — **Tooltip** (Tooltip). Pista breve sobre un control: aparece al pasar el ratón (tras `delay` ms) o al enfocarlo con teclado, y se cierra con Esc.

<a id="tablas"></a>

## Tablas

- [`sami-pagination`](api/sami-pagination.md) — **Paginación** (Pagination). Paginación con rango legible ("Mostrando 1–8 de 42"), anterior/siguiente y páginas con elipsis. Eventos: `samiPageChange`.
- [`sami-data-table`](api/sami-data-table.md) — **Tabla de datos** (Data table). Tabla de datos: búsqueda, orden por columna (aria-sort), paginación, esqueleto de carga, estado vacío que enseña y filas clicables opcionales. Eventos: `samiCellEdit`, `samiColumnResize`, `samiColumnsChange`, `samiLoadMore`, `samiRowClick`, `samiSelectionChange`, `samiSort`.

<a id="listas"></a>

## Listas y árboles

- [`sami-accordion`](api/sami-accordion.md) — **Acordeón** (Accordion). Agrupa varias <sami-accordion-item>.
- [`sami-tree`](api/sami-tree.md) — **Árbol** (Tree). Árbol navegable (carpetas, categorías, organigrama). Eventos: `samiCheck`, `samiLoad`, `samiSelect`, `samiToggle`.
- [`sami-list-group`](api/sami-list-group.md) — **Grupo de lista** (List group). Lista de elementos con el mismo formato: ajustes, bandejas, selección de opciones con descripción. Eventos: `samiChange`, `samiSelect`.
- [`sami-itinerary`](api/sami-itinerary.md) — **Itinerario** (Itinerary). Itinerario de viaje («Mi viaje»): días en una línea de tiempo, cada uno con sus actividades (foto, hora, estado), un menú por actividad y «Agregar actividad». Eventos: `samiAdd`, `samiEdit`, `samiItemAction`.
- [`sami-timeline`](api/sami-timeline.md) — **Línea de tiempo** (Timeline). Línea de tiempo de actividad (historial de un pedido, auditoría, feed del equipo).
- [`sami-sortable`](api/sami-sortable.md) — **Lista ordenable** (Sortable list). Lista reordenable con arrastre (ratón, táctil) y con teclado: en el asa, Espacio levanta, ↑/↓ mueven, Espacio suelta y Esc cancela. Eventos: `samiChange`.
- [`sami-accordion-item`](api/sami-accordion-item.md) — **Sección de acordeón** (Accordion item). Sección plegable. Eventos: `samiToggle`.
- [`sami-amenities`](api/sami-amenities.md) — **Servicios y comodidades** (Amenities). Lista de servicios o comodidades con icono: «Wifi», «Cocina», «Estacionamiento gratuito»… Muestra unos pocos y «Mostrar los 24 servicios» abre la lista completa por…
- [`sami-curriculum`](api/sami-curriculum.md) — **Temario** (Curriculum). Temario de un curso: módulos plegables con sus clases (vídeo, lectura, cuestionario, proyecto, en vivo), duración, clases completadas, la actual («Viendo ahora»),… Eventos: `samiLocked`, `samiSelect`.

<a id="graficos"></a>

## Gráficos e indicadores

- [`sami-progress`](api/sami-progress.md) — **Barra de progreso** (Progress bar). Medidor: el relleno lleva la severidad y la pista es un paso más claro de la misma rampa, así el estado se lee en toda la barra.
- [`sami-chart`](api/sami-chart.md) — **Gráfico** (Chart). Gráfico SVG sin dependencias, con las reglas de dataviz: - Colores categóricos en orden fijo (--sami-series-1…8), validados para daltonismo.
- [`sami-review-score`](api/sami-review-score.md) — **Nota de reseñas** (Review score). Nota de reseñas: una cifra destacada (sobre 10 o sobre 5) con su valoración en palabras y el número de comentarios.
- [`sami-rating-breakdown`](api/sami-rating-breakdown.md) — **Resumen de reseñas** (Review summary). Resumen de reseñas: la media grande, cuántas hay, el reparto por estrellas (barras 5 → 1) y la media de cada aspecto (limpieza, ubicación, relación calidad-precio…).

<a id="tarjetas"></a>

## Tarjetas

- [`sami-stat`](api/sami-stat.md) — **Cifra clave** (Key figure). Cifra clave (stat tile): etiqueta · valor · delta firmado vs.
- [`sami-share`](api/sami-share.md) — **Compartir** (Share). Compartir una página: botón «Compartir» que usa el menú del sistema (`navigator.share`) cuando existe, o una lista de redes (WhatsApp, Facebook, X, LinkedIn, Telegram,… Eventos: `samiShare`.
- [`sami-ticket`](api/sami-ticket.md) — **Entrada** (Ticket). Entrada electrónica: evento, fecha y hora, lugar, zona, fila y asiento, puerta, titular, código y QR en un talón con línea perforada.
- [`sami-post-card`](api/sami-post-card.md) — **Tarjeta de artículo** (Post card). Tarjeta de artículo, noticia o entrada de blog: imagen, categoría, fecha (formateada con Intl en el idioma de la página), tiempo de lectura, extracto, etiquetas y autor.
- [`sami-feature-card`](api/sami-feature-card.md) — **Tarjeta de característica** (Feature card). Tarjeta de servicio, característica o sector: número de orden («01»), icono o imagen, título, descripción, viñetas, insignia y un enlace.
- [`sami-contact-card`](api/sami-contact-card.md) — **Tarjeta de contacto** (Contact card). Tarjeta de contacto de un anunciante, agente, profesional o empresa: foto o logo, nombre, cargo, verificado, tiempo de respuesta, horario, dirección, teléfono oculto… Eventos: `samiContact`, `samiReveal`.
- [`sami-course-card`](api/sami-course-card.md) — **Tarjeta de curso** (Course card). Tarjeta de curso, ruta o programa: portada (con duración y botón de reproducir si es un vídeo), tipo, institución, título, docente, valoración, nivel, duración,…
- [`sami-event-card`](api/sami-event-card.md) — **Tarjeta de evento** (Event card). Tarjeta de evento (concierto, teatro, deporte, taller): foto con el bloque de fecha, categoría, título, lugar y ciudad, hora, «+N fechas», precio desde y estado…
- [`sami-report-card`](api/sami-report-card.md) — **Tarjeta de informe** (Report card). Tarjeta de informe guardado: título enlazado (toda la tarjeta es clicable), vista previa del gráfico, cifra principal, programación y menú de acciones. Eventos: `samiAction`.
- [`sami-payment-card`](api/sami-payment-card.md) — **Tarjeta de pago** (Payment card). Tarjeta de pago dibujada: vista previa en el formulario de pago, tarjetas guardadas o virtuales.
- [`sami-product-card`](api/sami-product-card.md) — **Tarjeta de producto** (Product card). Tarjeta de producto para menús, tiendas y ofertas: foto, nombre, descripción, precio con precio anterior y % de descuento, etiquetas (vegetariano, picante…), vendidos,… Eventos: `samiAdd`, `samiNotify`, `samiOpen`, `samiQuantityChange`.
- [`sami-listing-card`](api/sami-listing-card.md) — **Tarjeta de resultado** (Listing card). Tarjeta de resultado para catálogos de reservas: tours, alojamientos, alquileres, inmuebles, autos… Foto o carrusel de fotos, favorito, insignia, categoría, título… Eventos: `samiFavorite`, `samiSlide`.
- [`sami-store-card`](api/sami-store-card.md) — **Tarjeta de tienda** (Store card). Tarjeta de restaurante o tienda para apps de pedidos: portada, logo, nombre, tipo de cocina, valoración, tiempo de entrega, costo de envío (o «Envío gratis»), pedido… Eventos: `samiFavorite`.
- [`sami-video-card`](api/sami-video-card.md) — **Tarjeta de vídeo** (Video card). Tarjeta de vídeo para listas y recomendados: miniatura con duración, barra de lo ya visto y «EN VIVO», título (2 líneas), canal con avatar y verificado, vistas y fecha…

<a id="medios"></a>

## Medios e imágenes

- [`sami-carousel`](api/sami-carousel.md) — **Carrusel** (Carousel). Carrusel de contenido (banners, tarjetas, testimonios). Eventos: `samiChange`.
- [`sami-compare-slider`](api/sami-compare-slider.md) — **Comparador antes y después** (Before and after slider). Comparador «antes / después»: dos imágenes superpuestas y un divisor que se arrastra (o se mueve con las flechas, Inicio y Fin) para descubrir una u otra. Eventos: `samiChange`.
- [`sami-lightbox`](api/sami-lightbox.md) — **Galería con visor** (Lightbox gallery). Galería de miniaturas que abre un visor a pantalla completa: flechas ←/→ (o deslizar en táctil) para pasar, Esc para cerrar. Eventos: `samiChange`, `samiClose`.
- [`sami-image-zoom`](api/sami-image-zoom.md) — **Imagen con lupa** (Image zoom). Imagen de producto con lupa: al pasar el ratón amplía la zona bajo el cursor y el botón «Ampliar» (o un clic) abre un visor a pantalla completa con zoom (rueda,… Eventos: `samiChange`, `samiClose`, `samiOpen`.
- [`sami-image-cropper`](api/sami-image-cropper.md) — **Recortador de imágenes** (Image cropper). Recortador de imágenes: arrastra el marco o sus tiradores para elegir la zona, con proporción fija (1:1, 4:5, 16:9…) o libre, giro de 90°, volteo y restablecer. Eventos: `samiChange`, `samiLoad`.
- [`sami-media-player`](api/sami-media-player.md) — **Reproductor multimedia** (Media player). Reproductor de vídeo o audio con controles propios: reproducir, saltar ±10 s, barra de progreso con capítulos, volumen, velocidad, subtítulos, imagen en imagen y… Eventos: `samiEnded`, `samiNext`, `samiPause`, `samiPlay`, `samiPrevious`, `samiTimeUpdate`.

<a id="mapas"></a>

## Mapas

- [`sami-map`](api/sami-map.md) — **Mapa** (Map). Mapa de teselas (OpenStreetMap por defecto) con marcadores, ficha al pulsar, zoom con botones, teclado, doble clic, pellizco y Ctrl/⌘ + rueda (la rueda sola desplaza la… Eventos: `samiExpand`, `samiMapClick`, `samiMarkerClick`, `samiMarkerDrag`, `samiMarkerMove`, `samiMove`, `samiRouteChange`, `samiShapeClick`.
- [`sami-seat-map`](api/sami-seat-map.md) — **Mapa de asientos** (Seat map). Mapa de asientos para teatros, cines, conciertos y transporte: escenario, filas con pasillos, zonas con precio y color, asientos ocupados y accesibles, máximo por… Eventos: `samiChange`.

<a id="comercio"></a>

## Carrito, precios y pagos

- [`sami-cart`](api/sami-cart.md) — **Carrito** (Cart). Carrito o resumen del pedido: productos con foto, opciones y cantidad, subtotal, descuento, envío (gratis desde un monto, con barra de progreso), tarifa de servicio y… Eventos: `samiChange`, `samiCheckout`, `samiRemove`.
- [`sami-promo-code`](api/sami-promo-code.md) — **Código de descuento** (Promo code). Campo de cupón o código de descuento: escribir, «Aplicar», comprobando, aplicado (con quitar) o error. Eventos: `samiApply`, `samiRemove`.
- [`sami-currency-converter`](api/sami-currency-converter.md) — **Conversor de moneda** (Currency converter). Calculadora de cambio de moneda para casas de cambio en línea: tipo de compra y venta, «Envías» y «Recibes» (los dos se pueden escribir), botón para invertir la… Eventos: `samiChange`, `samiRefresh`, `samiSubmit`.
- [`sami-coupon`](api/sami-coupon.md) — **Cupón** (Coupon). Cupón con forma de vale: a la izquierda el beneficio («-20 %», «S/ 15», «2×1»), a la derecha el título, las condiciones, el vencimiento y el código para copiar. Eventos: `samiApply`.
- [`sami-price-breakdown`](api/sami-price-breakdown.md) — **Desglose de precio** (Price breakdown). Desglose de precio: líneas (precio × noches, tasas, descuentos, comisiones) y total.
- [`sami-product-options`](api/sami-product-options.md) — **Opciones de producto** (Product options). Opciones de un producto (tamaño, acompañamientos, extras): grupos obligatorios u opcionales con mínimo y máximo, precio adicional por opción, cantidad, instrucciones… Eventos: `samiChange`, `samiSubmit`.
- [`sami-pricing`](api/sami-pricing.md) — **Planes y precios** (Pricing plans). Tabla de planes y precios: facturación mensual o anual (con «Ahorra 40 %»), plan destacado, precio tachado, características incluidas y no incluidas, nota, plazas para… Eventos: `samiChange`, `samiSelect`.
- [`sami-order-tracker`](api/sami-order-tracker.md) — **Seguimiento de pedido** (Order tracker). Seguimiento de un pedido o envío: hora estimada de llegada, barra por etapas, lista de pasos con su hora y tarjeta del repartidor con llamar y escribir. Eventos: `samiContact`.
- [`sami-ticket-selector`](api/sami-ticket-selector.md) — **Selector de entradas** (Ticket selector). Selector de entradas por tipo (general, VIP, preferencial, preventa): precio, cargo por servicio, entradas restantes, agotado o próximamente, cantidad con − y +, máximo… Eventos: `samiChange`, `samiCheckout`.
- [`sami-guest-picker`](api/sami-guest-picker.md) — **Selector de viajeros** (Guest picker). Selector de viajeros, huéspedes o pasajeros: una fila por tipo (adultos, niños, bebés, mascotas, habitaciones…) con botones − y +. Eventos: `samiChange`.

<a id="documentos"></a>

## Documentos y exportación

- [`sami-code-snippet`](api/sami-code-snippet.md) — **Bloque de código** (Code block). Cuadro de código para copiar y pegar: «Cómo usarlo» en la documentación, la galería y las demos. Eventos: `samiCopy`, `samiRun`.
- [`sami-export-button`](api/sami-export-button.md) — **Botón de exportar** (Export button). Botón «Exportar» con menú de formatos: Excel (.xlsx), CSV, PDF, Word (.docx), JSON, HTML y Markdown. Eventos: `samiExport`, `samiExported`.
- [`sami-qr-code`](api/sami-qr-code.md) — **Código QR** (QR code). Código QR real (se puede escanear), dibujado en SVG sin librerías externas: enlaces, pagos, comprobantes electrónicos, segundo factor, Wi-Fi… Texto UTF-8, corrección de…
- [`sami-invoice`](api/sami-invoice.md) — **Comprobante de pago** (Payment receipt). Comprobante de pago listo para ver, imprimir o enviar: boleta, factura, nota de crédito, proforma… En formato A4 (cabecera con el recuadro del documento, cliente,…
- [`sami-file-converter`](api/sami-file-converter.md) — **Conversor de archivos** (File converter). Conversor de archivos en el navegador: PDF a imagen, imágenes a PDF (una o todas en un solo PDF), Word a PDF/HTML/Markdown/TXT, Excel a CSV/JSON/PDF/Word, CSV y JSON a… Eventos: `samiConvert`, `samiError`.

<a id="colaboracion"></a>

## Colaboración

- [`sami-chat`](api/sami-chat.md) — **Chat** (Chat). Conversación: burbujas agrupadas por autor y por día, desplazamiento al último mensaje y redactor (Enter envía, Mayús+Enter salta de línea). Eventos: `samiSend`.
- [`sami-comments`](api/sami-comments.md) — **Comentarios** (Comments). Hilo de comentarios: caja para escribir (Ctrl + Intro publica), orden por relevancia o recientes, «Leer más» en textos largos, me gusta, responder (un nivel), «Ver N… Eventos: `samiComment`, `samiDelete`, `samiEdit`, `samiLike`.
- [`sami-whiteboard`](api/sami-whiteboard.md) — **Pizarra** (Whiteboard). Pizarra para pensar y diagramar en equipo. Eventos: `samiChange`.
- [`sami-kanban`](api/sami-kanban.md) — **Tablero kanban** (Kanban board). Tablero kanban: columnas con recuento y total, tarjetas que se arrastran entre columnas (ratón o táctil) y movimiento con teclado desde el asa de cada tarjeta: Espacio… Eventos: `samiAddCard`, `samiCardClick`, `samiCardMove`.

<a id="herramientas"></a>

## Herramientas

- [`sami-calculator`](api/sami-calculator.md) — **Calculadora** (Calculator). Calculadora: suma, resta, multiplicación, división, porcentaje y cambio de signo, con precedencia (× ÷ antes que + −), sin `eval` y sin ruido de coma flotante. Eventos: `samiCalculate`, `samiInput`.
- [`sami-quiz`](api/sami-quiz.md) — **Cuestionario** (Quiz). Cuestionario o examen: una pregunta por pantalla (opción única, varias o verdadero/falso), «Comprobar» con la respuesta correcta y la explicación, progreso, y al final… Eventos: `samiAnswer`, `samiFinish`.
- [`sami-facts`](api/sami-facts.md) — **Datos clave** (Key facts). Datos clave de un inmueble, producto, curso o evento: «120 m² · 3 dorm.
- [`sami-theme-editor`](api/sami-theme-editor.md) — **Editor de tema** (Theme editor). Editor de tema completo (UI theme): marca, fondos, estados, barra lateral, tipografía, tamaño de letra, radios, bordes, sombras, densidad, animaciones y tokens sueltos. Eventos: `samiThemeChange`.
- [`sami-loan-calculator`](api/sami-loan-calculator.md) — **Simulador de crédito** (Loan calculator). Simulador de crédito hipotecario o vehicular: precio (en una o varias monedas), cuota inicial (%), plazo (años), tasa efectiva anual y seguro de desgravamen opcional. Eventos: `samiChange`.
- [`sami-pin-pad`](api/sami-pin-pad.md) — **Teclado de PIN** (PIN pad). Teclado para ingresar una clave numérica (PIN), como el de la banca en línea. Eventos: `samiComplete`, `samiInput`.
- [`sami-virtual-keyboard`](api/sami-virtual-keyboard.md) — **Teclado en pantalla** (On-screen keyboard). Teclado en pantalla, con números o con texto: - `layout="text"`: letras QWERTY con ñ, mayúsculas (una pulsación: una letra; dos: bloqueo), página de números y símbolos,… Eventos: `samiEnter`, `samiInput`, `samiKey`.

<a id="sitios"></a>

## Secciones de sitio web

- [`sami-section-heading`](api/sami-section-heading.md) — **Encabezado de sección** (Section heading). Encabezado de una sección de sitio web: antetítulo, título (h2 por defecto), descripción y acciones.
- [`sami-site-footer`](api/sami-site-footer.md) — **Pie de sitio** (Site footer). Pie de un sitio web: marca y descripción, columnas de enlaces, redes y contacto, enlaces legales y copyright.
- [`sami-hero`](api/sami-hero.md) — **Portada (hero)** (Hero). Portada de un sitio o de una página de servicio: antetítulo, título (h1), descripción, acciones, cifras y una imagen.
- [`sami-process`](api/sami-process.md) — **Proceso** (Process). Proceso de trabajo o trayectoria.

<a id="referencia"></a>

## Sitios de referencia

- [`sami-anatomy`](api/sami-anatomy.md) — **Anatomía de un nombre** (Name anatomy). Anatomía de un nombre o código: cada parte en su caja con lo que significa debajo.
- [`sami-pay-info`](api/sami-pay-info.md) — **Datos de pago** (Payment details). Datos para pagar o donar por transferencia o billetera: número de Yape o Plin, cuenta y CCI, cada uno con su botón «Copiar», el titular y la nota de qué hacer después…
- [`sami-architecture`](api/sami-architecture.md) — **Diagrama de arquitectura** (Architecture diagram). Diagrama de arquitectura por carriles: de izquierda a derecha, por dónde entra una petición y qué la atiende (cliente → gateway → servicios).
- [`sami-blueprint`](api/sami-blueprint.md) — **Plano a escala** (Scale blueprint). Plano de medidas a escala común: dibuja cada equipo, pieza o espacio con sus cotas, todos a la misma escala, para comparar de un vistazo (mesa de corte, torno y fresa;…
- [`sami-seal`](api/sami-seal.md) — **Sello** (Seal). Sello circular: una frase alrededor de un anillo y un texto corto al centro (iniciales, un año, «+18»).

<a id="turismo"></a>

## Viajes y turismo

- [`sami-category-nav`](api/sami-category-nav.md) — **Navegación por categorías** (Category navigation). Navegación por categorías con icono o ilustración: los mosaicos de «Explora también» o la fila de categorías con icono de los buscadores (Tours · Guías · Experiencias ·… Eventos: `samiChange`.
- [`sami-cover-card`](api/sami-cover-card.md) — **Tarjeta de portada** (Cover card). Tarjeta de portada: foto a todo el ancho con el nombre encima, sobre un degradado oscuro.

<a id="movil"></a>

## Móvil e híbridas

- [`sami-offline-banner`](api/sami-offline-banner.md) — **Aviso sin conexión** (Offline notice). Aviso sin conexión: aparece cuando el dispositivo se queda sin red y, al volver, dice «Conexión recuperada» unos segundos. Eventos: `samiNetworkChange`.
- [`sami-install-banner`](api/sami-install-banner.md) — **Banner de instalación** (Install banner). Banner para instalar la web como app (PWA). Eventos: `samiDismiss`, `samiInstall`.
- [`sami-toolbar`](api/sami-toolbar.md) — **Barra de herramientas móvil** (Mobile toolbar). Barra superior de una pantalla de app: botón atrás, título y acciones. Eventos: `samiBack`.
- [`sami-onboarding`](api/sami-onboarding.md) — **Bienvenida** (Onboarding). Pantallas de bienvenida: diapositivas a pantalla completa que se pasan deslizando, con los puntos de avance y los botones Omitir, Siguiente y Empezar. Eventos: `samiDone`, `samiSlide`.
- [`sami-toggle-button`](api/sami-toggle-button.md) — **Botón de alternar** (Toggle button). Botón de dos estados (`aria-pressed`): negrita, favorito, «mostrar detalles». Eventos: `samiChange`.
- [`sami-datetime-button`](api/sami-datetime-button.md) — **Botón de fecha y hora** (Date and time button). Botón de fecha u hora para móvil: muestra el valor como un campo y, al tocarlo, abre una hoja inferior con un selector de rueda (día, mes y año; hora y minutos). Eventos: `samiChange`.
- [`sami-loading`](api/sami-loading.md) — **Carga a pantalla completa** (Full-screen loading). Carga a pantalla completa: bloquea la app mientras termina algo que no se puede interrumpir (pagar, enviar, sincronizar). Eventos: `samiClose`.
- [`sami-refresher`](api/sami-refresher.md) — **Deslizar para actualizar** (Pull to refresh). Deslizar para actualizar (pull to refresh). Eventos: `samiPull`, `samiRefresh`.
- [`sami-item-sliding`](api/sami-item-sliding.md) — **Elemento deslizable** (Sliding item). Elemento de lista con acciones al deslizar (swipe), como en el correo del móvil: hacia la izquierda muestra `end-actions` (archivar, eliminar) y hacia la derecha… Eventos: `samiAction`, `samiOpenChange`.
- [`sami-signature-pad`](api/sami-signature-pad.md) — **Firma** (Signature pad). Firma con el dedo, el lápiz o el ratón. Eventos: `samiChange`.
- [`sami-form`](api/sami-form.md) — **Formulario** (Form). Formulario. Eventos: `samiInvalid`, `samiSubmit`.
- [`sami-action-sheet`](api/sami-action-sheet.md) — **Hoja de acciones** (Action sheet). Hoja de acciones (action sheet): lista de opciones que sube desde abajo, con Cancelar aparte. Eventos: `samiClose`, `samiSelect`.
- [`sami-sheet`](api/sami-sheet.md) — **Hoja inferior** (Bottom sheet). Hoja inferior con alturas de parada (bottom sheet): sube desde abajo y se queda en una de sus alturas (`breakpoints`, fracciones de la pantalla). Eventos: `samiBreakpoint`, `samiClose`, `samiOpen`.
- [`sami-barcode-scanner`](api/sami-barcode-scanner.md) — **Lector de códigos** (Barcode scanner). Lector de códigos QR y de barras con la cámara. Eventos: `samiScan`, `samiScanError`.
- [`sami-nav-stack`](api/sami-nav-stack.md) — **Pila de pantallas** (Screen stack). Navegación por pantallas, como en una app: cada hijo con `data-screen="id"` es una pantalla; `push('id')` entra con una transición y `pop()` vuelve. Eventos: `samiNavChange`.
- [`sami-infinite-scroll`](api/sami-infinite-scroll.md) — **Scroll infinito** (Infinite scroll). Scroll infinito: ponlo al final de una lista. Eventos: `samiInfinite`.
- [`sami-wheel-picker`](api/sami-wheel-picker.md) — **Selector de rueda** (Wheel picker). Selector de rueda: una o varias columnas que se deslizan con el dedo y se detienen en una opción, como el selector de fecha y hora del celular. Eventos: `samiChange`.

<a id="deprecados"></a>

## Deprecados (v0): no los uses

Siguen funcionando por compatibilidad, avisan en la consola y se retirarán en la próxima versión mayor. Si los encuentras en un proyecto, propón el sustituto.

| Deprecado | Sustituto |
|---|---|
| `sami-card` | `sami-feature-card` |
| `sami-card-code` | `sami-code-snippet` |
| `sami-card-image` | `sami-post-card` |
| `sami-dropdown` | `sami-popover` |
| `sami-footer` | `sami-site-footer` |
| `sami-grid` | el elemento HTML nativo con las clases de SAMI |
| `sami-header` | `sami-topbar` |
| `sami-header-mobile` | `sami-topbar` |
| `sami-hyperlink` | el elemento HTML nativo con las clases de SAMI |
| `sami-img` | el elemento HTML nativo con las clases de SAMI |
| `sami-input` | `sami-text-field` |
| `sami-list` | `sami-list-group` |
| `sami-list-item` | `sami-list-group` |
| `sami-loader` | `sami-spinner` |
| `sami-main` | `sami-app-shell` |
| `sami-paragraph` | el elemento HTML nativo con las clases de SAMI |
| `sami-sidebar` | `sami-app-sidebar` |
| `sami-sidebar-dashboard` | `sami-app-sidebar` |
| `sami-slider` | `sami-carousel` |
| `sami-span` | el elemento HTML nativo con las clases de SAMI |
| `sami-subscriber` | `sami-form` |
| `sami-tab` | `sami-tabs` |
| `sami-tag` | `sami-badge` |
