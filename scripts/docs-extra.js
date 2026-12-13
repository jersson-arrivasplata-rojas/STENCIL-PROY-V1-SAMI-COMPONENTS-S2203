/**
 * Ejemplos escritos a mano para las páginas de componente que, con lo que sale en la
 * galería, se quedarían con un solo ejemplo. `basic` sustituye al ejemplo básico
 * elegido de la galería; `examples` se muestran primero en «Más ejemplos».
 * Datos de ejemplo ficticios (Norte Labs S.A.C.).
 *
 * Lo usa scripts/docs-examples.js.
 */
module.exports = {
  'sami-feedback-form': {
    examples: [
      {
        title: 'Abre una incidencia en tu repositorio (issue-url)',
        html: `<sami-feedback-form issue-url="https://github.com/norte-labs/portal/issues/new" topics='["Facturación","Inventario","Informes","App móvil"]' kind="improvement"></sami-feedback-form>`,
        note: 'Al enviar se abre la incidencia ya rellenada (título y texto en Markdown) en una pestaña nueva; el usuario la revisa y la publica. Para enviarla tú (tu API, un correo), cancela <code>samiSubmit</code> con <code>preventDefault()</code> y usa <code>e.detail.markdown</code>.',
      },
      {
        title: 'Tus propios tipos de solicitud',
        html: `<sami-feedback-form kinds='[{"value":"idea","label":"Idea"},{"value":"queja","label":"Queja"},{"value":"felicitacion","label":"Felicitación"}]' submit-label="Enviar comentario"></sami-feedback-form>`,
      },
    ],
  },
  'sami-copy-button': {
    basic: `<sami-copy-button text="20999000123" label="Copiar RUC"></sami-copy-button>`,
    examples: [
      { title: 'Comprueba lo copiado', html: `<div class="sami-vstack">
  <sami-copy-button text="F001-1024" label="Copiar número de factura" copied-label="Copiado: pégalo abajo"></sami-copy-button>
  <sami-text-field label="Pega aquí (Ctrl + V o mantén pulsado)" placeholder="F001-1024"></sami-text-field>
</div>` },
      { title: 'Desde otro elemento (target)', html: `<div class="sami-hstack">
  <code id="sami-docs-copy-key">demo-7f3a-9c21</code>
  <sami-copy-button target="#sami-docs-copy-key" size="sm" label="Copiar clave" copied-label="Clave copiada"></sami-copy-button>
</div>` },
      { title: 'Solo icono', html: `<sami-copy-button text="https://norte-labs.example/pago/1024" icon-only label="Copiar enlace de pago"></sami-copy-button>` },
    ],
  },
  'sami-button': {
    basic: `<sami-button label="Guardar"></sami-button>`,
    examples: [
      { title: 'Con icono', html: `<sami-button variant="primary" icon="plus" label="Nueva factura"></sami-button>` },
      { title: 'Solo icono (con nombre accesible)', html: `<sami-button icon="trash" icon-only label="Eliminar"></sami-button>` },
      { title: 'Como enlace', html: `<sami-button variant="ghost" icon-end="arrow-right" href="#" label="Ver todos los pedidos"></sami-button>` },
      { title: 'Ancho completo', html: `<sami-button variant="primary" block label="Continuar con el pago"></sami-button>` },
    ],
  },
  'sami-chips-input': {
    basic: `<sami-chips-input label="Correos de aviso" value='["ana@norte-labs.example","luis@norte-labs.example"]'></sami-chips-input>`,
    examples: [
      { title: 'Personas con sugerencias', html: `<sami-chips-input label="Participantes" type="person" placeholder="Escribe un nombre" options='[{"value":"ana","label":"Ana Torres"},{"value":"luis","label":"Luis Ramos"},{"value":"carla","label":"Carla Medina"},{"value":"diego","label":"Diego Paredes"}]' value='["ana"]'></sami-chips-input>` },
      { title: 'Etiquetas de texto con máximo', html: `<sami-chips-input label="Etiquetas" type="text" max="4" hint="Hasta 4 etiquetas" value='["urgente","norte","factura"]'></sami-chips-input>` },
      { title: 'Validación con patrón', html: `<sami-chips-input label="Correos externos" pattern="[^@\\s]+@[^@\\s]+\\.[a-z]{2,}" pattern-message="Escribe un correo válido." hint="Pulsa Enter o coma para añadir"></sami-chips-input>` },
      { title: 'Con error', html: `<sami-chips-input label="Destinatarios" error="Añade al menos un destinatario."></sami-chips-input>` },
    ],
  },
  'sami-textarea': {
    basic: `<sami-textarea label="Comentario" placeholder="Escribe tu comentario"></sami-textarea>`,
    examples: [
      { title: 'Con contador de caracteres', html: `<sami-textarea label="Descripción del producto" maxlength="160" hint="Se muestra en el catálogo" value="Monitor de 27 pulgadas con panel IPS."></sami-textarea>` },
      { title: 'Crece al escribir', html: `<sami-textarea label="Notas internas" rows="2" max-rows="6" auto-resize value="Revisar la cotización con el área de compras antes del viernes."></sami-textarea>` },
      { title: 'Validación al escribir', html: `<sami-textarea label="Motivo de la devolución" required required-message="Cuéntanos el motivo." validation="proactive"></sami-textarea>` },
    ],
  },
  'sami-otp-input': {
    basic: `<sami-otp-input label="Código de verificación" hint="Te lo enviamos por SMS"></sami-otp-input>`,
    examples: [
      { title: 'Cuatro dígitos ocultos', html: `<sami-otp-input label="PIN" length="4" mask></sami-otp-input>` },
      { title: 'Letras y números', html: `<sami-otp-input label="Código de invitación" type="alphanumeric" length="8"></sami-otp-input>` },
      { title: 'Con error', html: `<sami-otp-input label="Código" value="123" error="El código ha caducado. Pide uno nuevo."></sami-otp-input>` },
      { title: 'Deshabilitado', html: `<sami-otp-input label="Código" value="482913" disabled></sami-otp-input>` },
    ],
  },
  'sami-color-picker': {
    basic: `<sami-color-picker label="Color de la marca" value="#0652dd"></sami-color-picker>`,
    examples: [
      { title: 'Muestras propias con nombre', html: `<sami-color-picker label="Color de la etiqueta" allow-custom="false" show-input="false" swatches='[{"value":"#0652dd","label":"Azul"},{"value":"#16a34a","label":"Verde"},{"value":"#ca8a04","label":"Ámbar"},{"value":"#dc2626","label":"Rojo"}]' value="#16a34a"></sami-color-picker>` },
      { title: 'Con contraste', html: `<sami-color-picker label="Fondo del botón" show-contrast value="#2f6bea"></sami-color-picker>` },
    ],
  },
  'sami-file-upload': {
    basic: `<sami-file-upload label="Adjuntar archivo"></sami-file-upload>`,
    examples: [
      { title: 'Varios archivos con límites', html: `<sami-file-upload label="Comprobantes" multiple max-files="5" max-size-mb="10" accept=".pdf,.xml" hint="PDF o XML, hasta 10 MB cada uno"></sami-file-upload>` },
      { title: 'Solo imágenes', html: `<sami-file-upload label="Foto del producto" accept="image/*" hint="PNG o JPG"></sami-file-upload>` },
      { title: 'Con error', html: `<sami-file-upload label="Contrato firmado" error="Sube el contrato para continuar."></sami-file-upload>` },
      { title: 'Deshabilitado', html: `<sami-file-upload label="Adjuntar archivo" disabled></sami-file-upload>` },
    ],
  },
  'sami-stepper': {
    basic: `<sami-stepper current="1" steps='[{"label":"Carrito"},{"label":"Envío"},{"label":"Pago"},{"label":"Confirmación"}]'></sami-stepper>`,
    examples: [
      { title: 'Con descripciones y pasos clicables', html: `<sami-stepper current="2" clickable steps='[{"label":"Datos de la empresa","description":"Norte Labs S.A.C."},{"label":"Representante","description":"DNI y cargo"},{"label":"Documentos","description":"Ficha RUC"},{"label":"Revisión"}]'></sami-stepper>` },
      { title: 'Vertical', html: `<sami-stepper orientation="vertical" current="1" steps='[{"label":"Pedido recibido","description":"10:24"},{"label":"En preparación","description":"10:40"},{"label":"En camino"},{"label":"Entregado"}]'></sami-stepper>` },
    ],
  },
  'sami-timeline': {
    basic: `<sami-timeline items='[{"title":"Pedido creado","time":"09:12"},{"title":"Pago confirmado","time":"09:15"},{"title":"Enviado","time":"14:30"}]'></sami-timeline>`,
    examples: [
      { title: 'Compacta', html: `<sami-timeline compact items='[{"title":"Factura F001-1024 emitida","time":"Hoy"},{"title":"Recordatorio enviado","time":"Ayer"},{"title":"Cliente abrió el correo","time":"Lun"}]'></sami-timeline>` },
      { title: 'Sin elementos', html: `<sami-timeline empty-text="Todavía no hay actividad."></sami-timeline>` },
    ],
  },
  'sami-tree': {
    basic: `<sami-tree label="Categorías" expanded='["equipos"]' items='[{"id":"equipos","label":"Equipos","children":[{"id":"laptops","label":"Laptops"},{"id":"monitores","label":"Monitores"}]},{"id":"redes","label":"Redes","children":[{"id":"routers","label":"Routers"}]}]'></sami-tree>`,
    examples: [
      { title: 'Archivos', html: `<sami-tree label="Proyecto" variant="files" expanded='["src","comp"]' items='[{"id":"src","label":"src","children":[{"id":"comp","label":"components","children":[{"id":"btn","label":"button.tsx"},{"id":"card","label":"card.tsx"}]},{"id":"idx","label":"index.ts"}]},{"id":"pkg","label":"package.json"}]'></sami-tree>` },
      { title: 'Con casillas y filtro', html: `<sami-tree label="Permisos" checkable filterable expanded='["ventas"]' checked='["ver"]' items='[{"id":"ventas","label":"Ventas","children":[{"id":"ver","label":"Ver pedidos"},{"id":"editar","label":"Editar pedidos"},{"id":"anular","label":"Anular pedidos"}]},{"id":"facturas","label":"Facturas","children":[{"id":"emitir","label":"Emitir"}]}]'></sami-tree>` },
    ],
  },
  'sami-toolbar': {
    basic: `<sami-toolbar heading="Pedidos" sticky="false"></sami-toolbar>`,
    examples: [
      { title: 'Con botón Atrás', html: `<sami-toolbar heading="Pedido 1024" back back-href="#" back-label="Pedidos" sticky="false"></sami-toolbar>` },
    ],
  },
  'sami-collapse': {
    examples: [
      { title: 'Abierto al cargar', html: `<sami-collapse label="Ver detalles del envío" label-open="Ocultar detalles" open><p>Entrega en 24 a 48 horas hábiles. Seguimiento por correo.</p></sami-collapse>` },
    ],
  },
  'sami-chip-group': {
    basic: `<sami-chip-group label="Talla" value="m" options='[{"value":"s","label":"S"},{"value":"m","label":"M"},{"value":"l","label":"L"},{"value":"xl","label":"XL"}]'></sami-chip-group>`,
    examples: [
      { title: 'Selección múltiple', html: `<sami-chip-group label="Filtros" show-label multiple value='["envio","oferta"]' options='[{"value":"envio","label":"Envío gratis"},{"value":"oferta","label":"En oferta"},{"value":"nuevo","label":"Nuevo"},{"value":"stock","label":"En stock"}]'></sami-chip-group>` },
    ],
  },
  'sami-time-slots': {
    examples: [
      { title: 'Horario de mañana cada 15 minutos', html: `<sami-time-slots label="Hora de la cita" from="08:00" to="12:00" interval="15" days="3"></sami-time-slots>` },
    ],
  },
  'sami-app-sidebar': {
    basic: `<sami-app-sidebar heading="Norte Labs" subheading="Facturación" logo-text="NL" width="sm" label="Navegación de Norte Labs">
  <sami-nav label="Secciones" data='[{"items":[{"label":"Inicio","icon":"home","href":"#/inicio","active":true},{"label":"Proyectos","icon":"folder","href":"#/proyectos","badge":3},{"label":"Clientes","icon":"users","href":"#/clientes"}]},{"heading":"Cuenta","items":[{"label":"Facturación","icon":"credit-card","href":"#/facturacion"},{"label":"Ajustes","icon":"settings","href":"#/ajustes"}]}]'></sami-nav>
</sami-app-sidebar>`,
    examples: [
      { title: 'Enlaces con subelementos', note: 'Cada ítem con <code translate="no">href</code> es un enlace real: lleva a esa ruta. Los <code translate="no">children</code> forman un subgrupo plegable que se abre solo si contiene el ítem activo; <code translate="no">external</code> abre en otra pestaña. Con un router de SPA escucha <code translate="no">samiNavigate</code> y llama a <code translate="no">preventDefault()</code>. Tipos: <a href="#sami-docs-t-SidebarMenuItem">SidebarMenuItem</a> y los de <a href="componente-nav.html#sami-docs-c-types">sami-nav</a>.', html: `<sami-app-sidebar variant="light" heading="Norte Labs" subheading="Ventas" logo-text="NL" href="#/inicio" width="md" label="Navegación con subelementos">
  <sami-nav label="Secciones" data='[{"items":[{"label":"Inicio","icon":"home","href":"#/inicio"},{"label":"Ventas","icon":"receipt","children":[{"label":"Facturas","href":"#/ventas/facturas","active":true},{"label":"Notas de crédito","href":"#/ventas/notas"},{"label":"Cobranzas","href":"#/ventas/cobranzas","badge":4}]},{"label":"Clientes","icon":"users","children":[{"label":"Empresas","href":"#/clientes/empresas"},{"label":"Contactos","href":"#/clientes/contactos"}]}]},{"heading":"Cuenta","collapsible":true,"items":[{"label":"Ajustes","icon":"settings","href":"#/ajustes"},{"label":"Centro de ayuda","icon":"help-circle","href":"https://norte-labs.example/ayuda","external":true}]}]'></sami-nav>
</sami-app-sidebar>` },
      { title: 'Espacios de trabajo y menú de cuenta', note: '<code translate="no">workspaces</code> recibe una lista de <a href="#sami-docs-t-SidebarWorkspace">SidebarWorkspace</a> (<code translate="no">value</code>, <code translate="no">label</code>, <code translate="no">description</code>); <code translate="no">workspace-actions</code> y <code translate="no">footer-menu</code>, de <a href="#sami-docs-t-SidebarMenuItem">SidebarMenuItem</a> (con <code translate="no">href</code> redirigen; con <code translate="no">value</code> emiten <code translate="no">samiMenuSelect</code>).', html: `<sami-app-sidebar workspace="norte" workspaces='[{"value":"norte","label":"Norte Labs","description":"Plan Growth · 24 usuarios"},{"value":"delta","label":"Norte Delta","description":"Plan Starter · 3 usuarios"}]' workspace-actions='[{"separator":true},{"label":"Crear espacio","icon":"plus","value":"new"}]' footer-avatar="Ana Torres" footer-heading="Ana Torres" footer-description="ana@norte-labs.example" footer-menu='[{"label":"Mi perfil","icon":"user","href":"#/perfil"},{"label":"Preferencias","icon":"settings","value":"prefs"},{"separator":true},{"label":"Cerrar sesión","icon":"log-out","tone":"danger","value":"logout"}]' width="md" resizable label="Barra con espacios de trabajo">
  <sami-nav label="Secciones" data='[{"items":[{"label":"Inicio","icon":"home","href":"#/inicio","active":true},{"label":"Proyectos","icon":"folder","href":"#/proyectos","badge":3},{"label":"Clientes","icon":"users","href":"#/clientes"}]},{"heading":"Cuenta","items":[{"label":"Facturación","icon":"credit-card","href":"#/facturacion"},{"label":"Ajustes","icon":"settings","href":"#/ajustes"}]}]'></sami-nav>
  <sami-usage-card slot="extra" heading="Comprobantes del mes" value="72" max="100" value-text="72 de 100"></sami-usage-card>
</sami-app-sidebar>` },
      { title: 'Plegada: solo iconos', note: 'Con <code translate="no">collapsed</code> queda en 64 px; el nombre sale en un tooltip y los subgrupos se abren en un menú lateral.', html: `<sami-app-sidebar collapsed variant="tinted" heading="Norte Labs" logo-text="NL" label="Barra plegada">
  <sami-nav label="Secciones" data='[{"items":[{"label":"Inicio","icon":"home","href":"#/inicio"},{"label":"Ventas","icon":"receipt","children":[{"label":"Facturas","href":"#/ventas/facturas","active":true},{"label":"Notas de crédito","href":"#/ventas/notas"},{"label":"Cobranzas","href":"#/ventas/cobranzas","badge":4}]},{"label":"Clientes","icon":"users","children":[{"label":"Empresas","href":"#/clientes/empresas"},{"label":"Contactos","href":"#/clientes/contactos"}]}]},{"heading":"Cuenta","collapsible":true,"items":[{"label":"Ajustes","icon":"settings","href":"#/ajustes"},{"label":"Centro de ayuda","icon":"help-circle","href":"https://norte-labs.example/ayuda","external":true}]}]'></sami-nav>
</sami-app-sidebar>` },
    ],
  },
};
