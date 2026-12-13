# Pantallas completas con SAMI

Composiciones listas para adaptar. Los textos y datos son de ejemplo: cámbialos por los del proyecto. Cada atributo usado existe en su ficha de `api/`.

## 1. App de panel (shell + barra lateral + barra superior)

```html
<sami-app-shell>
  <sami-app-sidebar slot="sidebar" heading="Norte Labs" subheading="Plan Growth" logo="img/logo.svg"
    width="md" resizable collapsible storage-key="app-sidebar" footer-heading="Ayuda" footer-icon="help-circle">
    <sami-nav id="nav" filterable></sami-nav>
    <sami-usage-card slot="extra" heading="Créditos" value="320" max="500" value-text="320 de 500"></sami-usage-card>
  </sami-app-sidebar>

  <sami-topbar slot="topbar" search-label="Buscar…">
    <sami-language-switcher slot="actions" storage-key="app-lang"></sami-language-switcher>
    <sami-theme-toggle slot="actions"></sami-theme-toggle>
  </sami-topbar>

  <main class="sami-container sami-stack">
    <sami-page-header eyebrow="Ventas" heading="Facturas" description="Emitidas en los últimos 30 días.">
      <sami-button slot="actions" variant="primary" icon="plus">Nueva factura</sami-button>
    </sami-page-header>
    …
  </main>
</sami-app-shell>

<script type="module">
  document.getElementById('nav').data = [
    { heading: 'General', items: [
      { label: 'Inicio', href: '/', icon: 'home', active: true },
      { label: 'Facturas', href: '/facturas', icon: 'file-text', badge: 3 },
    ] },
    { heading: 'Ajustes', collapsible: true, items: [{ label: 'Equipo', href: '/equipo', icon: 'users' }] },
  ];
</script>
```

- La barra se contrae a 64 px; `sami-nav` pasa a iconos y `sami-usage-card` a un anillo.
- `sami-topbar` emite `samiOpenCommand` al pulsar la búsqueda: ábrela con `sami-command-palette`.
- Sitio con barra lateral fija y menú móvil: `sami-app-shell breakpoint="1100"` + `sami-app-sidebar variant="muted" collapsible="false"` + `sami-nav indicator="bar" scrollspy` + `sami-topbar mobile-only menu-label="Menú"`.

## 2. Indicadores + gráfico

```html
<div class="sami-grid-auto" style="--sami-min: 220px">
  <sami-stat label="Ingresos" value="S/ 48 210" delta="12.4" period="vs. mes anterior" trend="[31,33,32,36,38,37,40,42,41,44,46,48]"></sami-stat>
  <sami-stat label="Pedidos" value="1 284" delta="-3.1" period="vs. mes anterior"></sami-stat>
  <sami-stat label="Devoluciones" value="2,1 %" delta="-0.4" invert period="vs. mes anterior"></sami-stat>
</div>
<sami-chart id="ventas" type="line" label="Ventas por mes" value-format="currency" currency="PEN"></sami-chart>
<script type="module">
  document.getElementById('ventas').data = {
    labels: ['Ene', 'Feb', 'Mar', 'Abr'],
    series: [{ name: '2026', values: [130, 155, 170, 182] }, { name: '2025', values: [120, 140, 135, 160], comparison: true }],
  };
</script>
```

- `invert` cuando bajar es bueno (devoluciones, costes). El color del delta = dirección × si es bueno.
- `sami-chart` tiene vista de tabla accesible (`show-view-toggle`) y `texture` para daltonismo o impresión.

## 3. Lista con tabla de datos (CRUD)

```html
<sami-data-table id="facturas" caption="Facturas" row-clickable selectable persist-key="tabla-facturas">
  <sami-button slot="toolbar" variant="secondary" icon="download">Exportar</sami-button>
</sami-data-table>

<script type="module">
  import { toast, confirmDialog } from '@jersson-arrivasplata-rojas/sami';
  const t = document.getElementById('facturas');
  t.columns = [
    { key: 'numero', label: 'Número', sortable: true },
    { key: 'cliente', label: 'Cliente', sortable: true },
    { key: 'total', label: 'Total', type: 'currency', sortable: true },
    { key: 'estado', label: 'Estado', type: 'badge', tones: { Pagada: 'completed', Pendiente: 'pending', Vencida: 'failed' } },
    { key: 'fecha', label: 'Emitida', type: 'date', sortable: true },
  ];
  t.currency = 'PEN';
  t.loading = true;
  t.rows = await fetch('/api/facturas').then(r => r.json());
  t.loading = false;

  t.addEventListener('samiRowClick', e => (location.href = '/facturas/' + e.detail.id));
  t.addEventListener('samiSelectionChange', e => console.log('seleccionadas', e.detail));

  async function borrar(ids) {
    const ok = await confirmDialog({ title: `¿Eliminar ${ids.length} facturas?`, message: 'No se puede deshacer.', confirmLabel: 'Eliminar', tone: 'danger' });
    if (!ok) return;
    const id = await toast.loading('Eliminando…');
    await fetch('/api/facturas', { method: 'DELETE', body: JSON.stringify(ids) });
    toast.update(id, { title: 'Facturas eliminadas', tone: 'completed' });
  }
</script>
```

- Tipos de columna: `text`, `number`, `currency`, `percent`, `delta`, `date`, `badge`, `user`.
- Sin datos: la tabla muestra su estado vacío (`empty-heading`, `empty-description`).
- Muchos datos: `infinite` + `has-more` + evento `samiLoadMore`, o paginación propia de la tabla (`page-size`).

## 4. Formulario con validación

```html
<sami-form id="cliente">
  <div class="sami-grid sami-grid-cols-1 sami-grid-cols-md-2 sami-g-4">
    <sami-text-field name="razon" label="Razón social" required autocomplete="organization"></sami-text-field>
    <sami-text-field name="ruc" label="RUC" required inputmode="numeric"
      pattern="(10|15|16|17|20)[0-9]{9}" pattern-message="11 dígitos y empieza por 10, 15, 16, 17 o 20."></sami-text-field>
    <sami-text-field name="correo" label="Correo" type="email" autocomplete="email" required></sami-text-field>
    <sami-select name="sector" label="Sector" required
      options='[{"value":"retail","label":"Comercio"},{"value":"salud","label":"Salud"}]'></sami-select>
    <sami-date-picker name="alta" label="Fecha de alta"></sami-date-picker>
    <sami-radio-group name="envio" label="Enviar comprobantes por" orientation="horizontal" value="correo"
      options='[{"value":"correo","label":"Correo"},{"value":"whatsapp","label":"WhatsApp"}]'></sami-radio-group>
    <sami-textarea class="sami-g-col-full" name="notas" label="Notas" auto-resize maxlength="500"></sami-textarea>
    <sami-checkbox class="sami-g-col-full" name="contador" label="Enviar copia al contador"></sami-checkbox>
  </div>
  <div class="sami-cluster sami-mt-6">
    <sami-button type="submit" variant="primary">Guardar cliente</sami-button>
    <sami-button type="reset" variant="ghost">Limpiar</sami-button>
  </div>
</sami-form>

<script type="module">
  import { toast } from '@jersson-arrivasplata-rojas/sami';
  document.getElementById('cliente').addEventListener('samiSubmit', async e => {
    if (!e.detail.valid) return;          // los errores ya se ven en cada campo y el foco está en el primero
    await guardar(e.detail.values);       // { razon, ruc, correo, sector, … } por name
    toast.success('Cliente guardado');
  });
</script>
```

- Validación: `required` + `required-message`, `pattern` + `pattern-message`, `type`, `min`/`max`, `minlength`/`maxlength`. `PATTERNS` trae expresiones listas (`PATTERNS.ruc`, `email`, `phone`, `dni`…).
- `validation="reactive"` deja el error hasta volver a enviar; por defecto (`proactive`) desaparece al corregir.
- Error del servidor en un campo: asigna `campo.error = 'Este RUC ya está registrado.'`.
- Formulario por pasos: `sami-wizard` con hijos `<div data-step="Título" data-description="…">`; «Siguiente» valida el paso; `samiSubmit` da `{ data }`.

## 5. Avisos, confirmaciones y capas

```js
import { toast, confirmDialog, alertDialog } from '@jersson-arrivasplata-rojas/sami';

toast.success('Cambios guardados');
toast.error('No se pudo conectar', { description: 'Reintentando en 10 s', action: { label: 'Reintentar', onClick: reintentar } });
const id = await toast.loading('Importando 42 facturas…');
toast.update(id, { title: '42 facturas importadas', tone: 'completed' });

if (await confirmDialog({ title: '¿Cancelar la suscripción?', message: 'Perderás el acceso el 30/06.', confirmLabel: 'Cancelar suscripción', cancelLabel: 'Volver', tone: 'danger' })) { … }
```

| Situación | Componente |
|---|---|
| Crear, editar o compartir algo con foco protegido | `<sami-modal heading="…">` + `slot="footer"`; `await modal.show()` |
| Detalle o filtros al costado | `<sami-drawer side="right" heading="Filtros">` |
| Menú contextual o contenido flotante pequeño | `sami-popover` |
| Explicar un icono | `sami-tooltip` |
| Situación de la página | `<sami-alert tone="warning" heading="…">` |
| Mantenimiento, cuota, aviso global | `<sami-banner tone="maintenance" message="…" dismissible storage-key="…">` |
| Sin red | `<sami-offline-banner>` |

## 6. Estados vacío y cargando

```html
<sami-empty-state icon="file-text" heading="Aún no hay facturas"
  description="Crea la primera o impórtalas desde un Excel.">
  <sami-button variant="primary" icon="plus">Nueva factura</sami-button>
</sami-empty-state>

<sami-skeleton lines="3"></sami-skeleton>
```

Muchos componentes tienen su propia prop `loading` (`sami-data-table`, `sami-stat`, `sami-chart`, `sami-button`): úsala antes que un esqueleto suelto. Página completa: `sami-page-loader`.

## 7. Página de ajustes

```html
<sami-page-header heading="Ajustes"></sami-page-header>
<sami-tabs label="Secciones de ajustes" value="perfil"
  items='[{"value":"perfil","label":"Perfil"},{"value":"notificaciones","label":"Notificaciones"},{"value":"seguridad","label":"Seguridad"}]'>
</sami-tabs>
<section class="sami-panel sami-stack">
  <sami-switch name="resumen" label="Resumen semanal por correo" hint="Los lunes a las 8:00." checked></sami-switch>
  <sami-segmented label="Tema" value="auto"
    options='[{"value":"light","label":"Claro"},{"value":"dark","label":"Oscuro"},{"value":"auto","label":"Sistema"}]'></sami-segmented>
</section>
```

Consulta la ficha de `sami-tabs` para asociar cada pestaña a su panel.

## 8. Landing / sitio web

```html
<sami-navbar id="nav" brand="Norte Labs" logo="img/logo.svg" sticky>
  <sami-button slot="actions" variant="primary" href="/demo">Pedir demo</sami-button>
</sami-navbar>

<sami-hero layout="split" eyebrow="Facturación" heading="Factura en segundos, cobra a tiempo"
  description="Emite, envía y concilia comprobantes desde un solo panel." image="img/hero.webp" image-alt="Panel de facturas">
  <sami-button slot="actions" variant="primary" href="/registro">Empieza gratis</sami-button>
  <sami-button slot="actions" variant="ghost" href="#precios">Ver precios</sami-button>
</sami-hero>

<section class="sami-container sami-stack">
  <sami-section-heading eyebrow="Servicios" heading="Todo lo que necesitas" align="center"></sami-section-heading>
  <div class="sami-grid-auto">
    <sami-feature-card icon="zap" heading="Emisión inmediata" description="Comprobantes válidos al instante."></sami-feature-card>
    <sami-feature-card icon="shield-check" heading="Seguro" description="Tus datos cifrados y respaldados."></sami-feature-card>
  </div>
</section>

<sami-pricing id="precios" show-toggle currency="PEN"></sami-pricing>
<sami-accordion>
  <sami-accordion-item heading="¿Puedo cancelar cuando quiera?">Sí, sin permanencia.</sami-accordion-item>
</sami-accordion>
<sami-site-footer id="pie" brand="Norte Labs" copyright="© 2026 Norte Labs"></sami-site-footer>

<script type="module">
  document.getElementById('nav').items = [{ label: 'Producto', href: '#' }, { label: 'Precios', href: '#precios' }];
  document.getElementById('precios').plans = [
    { id: 'basico', name: 'Básico', price: { monthly: 49, annual: 490 } },
    { id: 'pro', name: 'Pro', price: { monthly: 99, annual: 990 }, badge: 'Más elegido' },
  ];
  document.getElementById('pie').columns = [{ heading: 'Empresa', links: [{ label: 'Nosotros', href: '/nosotros' }] }];
</script>
```

Otros bloques de sitio: `sami-process` (pasos o trayectoria), `sami-post-card` (blog), `sami-contact-card`, `sami-cookie-consent`. Título de sitio con `--sami-font-heading`.

## 9. Idioma y tema

```html
<html lang="es">
  …
  <sami-language-switcher storage-key="app-lang" show-name></sami-language-switcher>
  <sami-theme-toggle></sami-theme-toggle>
</html>
```

Para respetar el idioma guardado desde el primer pintado, en `<head>` antes del cargador:

```html
<script>try { var l = localStorage.getItem('app-lang'); if (l) document.documentElement.lang = l; } catch (e) {}</script>
```

Otro idioma: `registerDictionary('fr', { close: 'Fermer', … }, 'Français'); setLocale('fr');` y `languages='["es","en","pt","fr"]'` en el selector.

## 10. Varias apps en una página (microfrontends)

```js
import { createBus, syncDocument } from '@jersson-arrivasplata-rojas/sami';

const bus = createBus('norte', { source: 'catalogo', crossTab: true }); // crossTab: también entre pestañas
const off = bus.on('carrito:agregar', (item, meta) => console.log(meta.source, item), { replay: true });
bus.emit('carrito:agregar', { sku: 'NOR-0042', cantidad: 1 });
const pagos = bus.scope('pagos');  // ámbito por equipo
syncDocument(bus);                 // idioma y tema compartidos entre apps, pestañas e iframes
// iframes: bus.connectFrame(iframe.contentWindow, 'https://pagos.norte.example')
```

Carga SAMI una sola vez en el host; cada app usa las etiquetas sin volver a registrar.
