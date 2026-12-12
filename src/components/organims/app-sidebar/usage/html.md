```html
<sami-app-shell>
  <sami-app-sidebar
    slot="sidebar"
    heading="Norte Labs"
    subheading="Plan Growth"
    logo="img/logo.svg"
    width="md"
    resizable
    storage-key="mi-app-sidebar"
    workspace="norte-labs"
    workspaces='[{"value":"norte-labs","label":"Norte Labs","description":"Plan Growth"},{"value":"norte-retail","label":"Norte Retail","description":"Plan Pro"}]'
    footer-heading="Ayuda y recursos"
    footer-icon="help-circle"
    footer-menu='[{"label":"Centro de ayuda","icon":"book-open","href":"/ayuda"},{"label":"Atajos de teclado","icon":"keyboard","value":"atajos"}]'
  >
    <sami-nav id="nav"></sami-nav>
    <sami-usage-card slot="extra" heading="Créditos" value="320" max="500" value-text="320 de 500"></sami-usage-card>
  </sami-app-sidebar>
  <main>…</main>
</sami-app-shell>

<script>
  const side = document.querySelector('sami-app-sidebar');
  side.addEventListener('samiMenuSelect', e => console.log('menú', e.detail.value));
  side.addEventListener('samiWorkspaceChange', e => console.log('espacio', e.detail.value));
  // side.toggle();       contrae o expande
  // side.setWidth(320);  ancho en px (200–440)
</script>
```

Anchos: `sm` 232 px, `md` 272 px, `lg` 312 px, `xl` 352 px o un número.

### Colores

| `variant` | Fondo | `sami-nav` de dentro |
|---|---|---|
| `dark` (por defecto) | rail de marca | `rail` |
| `light` | superficie (blanco) | `light` |
| `muted` | gris | `light` |
| `tinted` | tinte del acento | `light` |
| `accent` | color de marca (los botones primarios pasan a blanco) | `rail` |
| `inverse` | negro neutro | `rail` |

Todas siguen el tema claro u oscuro. Para un color propio, sin tocar el componente, define los tokens `--sami-sidebar-*` en `:root`, en `sami-app-shell` o en la barra. Elige `variant="dark"` si el fondo es oscuro y `light` si es claro:

```css
sami-app-sidebar {
  --sami-sidebar-bg: #0f3d2e;
  --sami-sidebar-ink: #ecfdf3;
  --sami-sidebar-muted: #a7d7bf;
  --sami-sidebar-line: rgba(255, 255, 255, 0.12);
  --sami-sidebar-hover: rgba(255, 255, 255, 0.08);
  --sami-sidebar-active: rgba(255, 255, 255, 0.14);
  --sami-sidebar-accent: #7ee2b0;
  /* también: --sami-sidebar-input, --sami-sidebar-badge, --sami-sidebar-link */
}
```

Los valores de partida de `muted`, `tinted`, `accent` e `inverse` también son tokens (`--sami-sidebar-muted-bg`, `--sami-sidebar-tinted-bg`, `--sami-sidebar-accent-bg`, `--sami-sidebar-inverse-bg`…), con su versión para el tema oscuro.

### Barra lateral de un sitio web (con menú móvil)

```html
<sami-app-shell breakpoint="1100">
  <sami-app-sidebar slot="sidebar" variant="muted" collapsible="false"
    heading="Norte Labs" subheading="Ingeniería de software" logo-text="NL" href="#inicio">
    <sami-nav id="nav" indicator="bar" scrollspy spy-offset="96"></sami-nav>
    <div slot="extra">
      <sami-button variant="primary" block href="#contacto">Solicitar propuesta</sami-button>
      <sami-language-switcher storage-key="sami-lang"></sami-language-switcher>
    </div>
  </sami-app-sidebar>
  <sami-topbar slot="topbar" mobile-only menu-label="Menú" menu-placement="end">
    <a href="#inicio">Norte Labs</a>
  </sami-topbar>
  <section id="inicio">…</section>
  <section id="servicios">…</section>
</sami-app-shell>
<script>
  document.getElementById('nav').data = [
    { heading: 'Estudio', collapsible: true, items: [
      { label: 'Inicio', href: '#inicio' },
      { label: 'Servicios', href: '#servicios' },
    ] },
    { heading: 'Recursos', collapsible: true, collapsed: true, items: [
      { label: 'Guías', href: '/guias' },
    ] },
  ];
</script>
```

- Desde 1100 px la barra queda fija; por debajo, `sami-topbar mobile-only` muestra la marca y el botón «Menú» (`aria-expanded`), que abre la barra como panel con fondo, `Esc`, bloqueo del scroll y foco de vuelta al botón. Elegir un enlace cierra el panel.
- `indicator="bar"` marca el activo con una barra a la izquierda; `scrollspy` lo mueve a la sección visible (`aria-current="location"`).
- Ejemplo completo: `demo/sitio.html`.
