# sami-app-sidebar



<!-- Auto Generated Below -->


## Overview

Barra lateral de aplicación: cabecera con la marca o un selector de espacio de
trabajo, cuerpo con desplazamiento propio (normalmente un `sami-nav`), zona extra
(uso del plan) y pie con un menú (cuenta, ayuda).

- Anchos: `width="sm|md|lg|xl"` (232, 272, 312 o 352 px) o un número en px.
  Con `resizable` se ajusta arrastrando el borde o con las flechas del teclado;
  doble clic vuelve al ancho elegido.
- `collapsible` añade el botón para contraerla a 64 px (solo iconos): el `sami-nav`
  pasa a `collapsed` y la `sami-usage-card` a `compact` sin tocar nada más.
- Colores: `variant="dark|light|muted|tinted|accent|inverse"`; un color propio con
  los tokens `--sami-sidebar-bg`, `-ink`, `-muted`, `-line`, `-hover`, `-active`,
  `-accent`, `-input`, `-badge` y `-link` (en :root, en el shell o en la barra).
- `storage-key` recuerda ancho y estado.
- Dentro de `sami-app-shell` (con `slot="sidebar"`) el shell sigue su ancho y su
  estado; en móvil se abre como panel, siempre expandida.

## Usage

### Html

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



## Properties

| Property            | Attribute            | Description                                                                                                                            | Type                                                                | Default     |
| ------------------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ----------- |
| `collapsed`         | `collapsed`          | Contraída a 64 px (solo iconos).                                                                                                       | `boolean`                                                           | `false`     |
| `collapsible`       | `collapsible`        | Muestra el botón para contraer.                                                                                                        | `boolean`                                                           | `true`      |
| `drawer`            | `drawer`             | La pone `sami-app-shell` en móvil: panel deslizante, siempre expandida.                                                                | `boolean`                                                           | `false`     |
| `footerAvatar`      | `footer-avatar`      | Nombre para el avatar del pie (en lugar del icono).                                                                                    | `string`                                                            | `undefined` |
| `footerAvatarSrc`   | `footer-avatar-src`  | Foto del avatar del pie (si no carga, se ven las iniciales de `footer-avatar`).                                                        | `string`                                                            | `undefined` |
| `footerDescription` | `footer-description` | Segunda línea del pie.                                                                                                                 | `string`                                                            | `undefined` |
| `footerHeading`     | `footer-heading`     | Título del pie («Ana Torres», «Ayuda y recursos»).                                                                                     | `string`                                                            | `undefined` |
| `footerIcon`        | `footer-icon`        | Icono del pie.                                                                                                                         | `string`                                                            | `undefined` |
| `footerMenu`        | `footer-menu`        | Opciones del menú del pie.                                                                                                             | `SidebarMenuItem[] \| string`                                       | `[]`        |
| `heading`           | `heading`            | Nombre de la marca o del espacio actual.                                                                                               | `string`                                                            | `undefined` |
| `href`              | `href`               | Enlace de la marca (cuando no hay selector de espacios).                                                                               | `string`                                                            | `undefined` |
| `label`             | `label`              | Nombre accesible. Por defecto «Barra lateral».                                                                                         | `string`                                                            | `undefined` |
| `logo`              | `logo`               | Logotipo (URL de imagen).                                                                                                              | `string`                                                            | `undefined` |
| `logoText`          | `logo-text`          | Iniciales en el logotipo si no hay imagen («SA»).                                                                                      | `string`                                                            | `undefined` |
| `resizable`         | `resizable`          | Permite cambiar el ancho arrastrando el borde o con el teclado.                                                                        | `boolean`                                                           | `false`     |
| `storageKey`        | `storage-key`        | Guarda en `localStorage` el ancho y si está contraída.                                                                                 | `string`                                                            | `undefined` |
| `subheading`        | `subheading`         | Segunda línea (plan, organización).                                                                                                    | `string`                                                            | `undefined` |
| `variant`           | `variant`            | Colores: dark (rail de marca), light (superficie), muted (gris), tinted (tinte del acento), accent (color de marca) o inverse (negro). | `"accent" \| "dark" \| "inverse" \| "light" \| "muted" \| "tinted"` | `'dark'`    |
| `width`             | `width`              | Ancho: tamaño o número de píxeles.                                                                                                     | `number \| string`                                                  | `'md'`      |
| `workspace`         | `workspace`          | Espacio actual (valor).                                                                                                                | `string`                                                            | `undefined` |
| `workspaceActions`  | `workspace-actions`  | Opciones bajo los espacios («Ajustes del espacio», «Crear espacio»).                                                                   | `SidebarMenuItem[] \| string`                                       | `[]`        |
| `workspaces`        | `workspaces`         | Espacios de trabajo: con más de uno, la cabecera abre un selector.                                                                     | `SidebarWorkspace[] \| string`                                      | `[]`        |


## Events

| Event                 | Description                                                                  | Type                                                                             |
| --------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `samiCollapse`        | Al contraer o expandir.                                                      | `CustomEvent<{ collapsed: boolean; }>`                                           |
| `samiMenuSelect`      | Al elegir una opción de un menú de la barra (también las que llevan `href`). | `CustomEvent<{ menu: "footer" \| "workspace"; value?: string; href?: string; }>` |
| `samiResize`          | Al cambiar el ancho.                                                         | `CustomEvent<{ width: number; }>`                                                |
| `samiSidebarState`    | Estado completo (lo escucha `sami-app-shell`).                               | `CustomEvent<SidebarState>`                                                      |
| `samiWorkspaceChange` | Al elegir otro espacio de trabajo.                                           | `CustomEvent<{ value: string; }>`                                                |


## Methods

### `getWidth() => Promise<number>`

Ancho actual en píxeles (expandida).

#### Returns

Type: `Promise<number>`



### `setWidth(px: number) => Promise<void>`

Fija el ancho en píxeles (entre 200 y 440).

#### Parameters

| Name | Type     | Description |
| ---- | -------- | ----------- |
| `px` | `number` |             |

#### Returns

Type: `Promise<void>`



### `toggle(force?: boolean) => Promise<void>`

Contrae o expande (sin argumento, alterna).

#### Parameters

| Name    | Type      | Description |
| ------- | --------- | ----------- |
| `force` | `boolean` |             |

#### Returns

Type: `Promise<void>`




## Slots

| Slot       | Description                                                  |
| ---------- | ------------------------------------------------------------ |
|            | Cuerpo: navegación (`sami-nav`) u otro contenido.            |
| `"extra"`  | Entre el cuerpo y el pie (p. ej. `sami-usage-card`).         |
| `"footer"` | Pie propio (si no se usan `footer-heading` / `footer-menu`). |


## Dependencies

### Depends on

- [sami-menu-item](../../molecules/menu-item)
- [sami-popover](../../molecules/popover)
- [sami-icon](../../atoms/icon)
- [sami-avatar](../../atoms/avatar)

### Graph
```mermaid
graph TD;
  sami-app-sidebar --> sami-menu-item
  sami-app-sidebar --> sami-popover
  sami-app-sidebar --> sami-icon
  sami-app-sidebar --> sami-avatar
  sami-menu-item --> sami-icon
  style sami-app-sidebar fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
