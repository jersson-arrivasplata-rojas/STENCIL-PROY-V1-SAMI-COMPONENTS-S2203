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
- `variant="light"` sobre la superficie; `dark` (por defecto) con los tonos del rail.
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

Anchos: `sm` 232 px, `md` 272 px, `lg` 312 px, `xl` 352 px o un número. `variant="light"` la pone sobre la superficie clara.



## Properties

| Property            | Attribute            | Description                                                             | Type                           | Default     |
| ------------------- | -------------------- | ----------------------------------------------------------------------- | ------------------------------ | ----------- |
| `collapsed`         | `collapsed`          | Contraída a 64 px (solo iconos).                                        | `boolean`                      | `false`     |
| `collapsible`       | `collapsible`        | Muestra el botón para contraer.                                         | `boolean`                      | `true`      |
| `drawer`            | `drawer`             | La pone `sami-app-shell` en móvil: panel deslizante, siempre expandida. | `boolean`                      | `false`     |
| `footerAvatar`      | `footer-avatar`      | Nombre para el avatar del pie (en lugar del icono).                     | `string`                       | `undefined` |
| `footerDescription` | `footer-description` | Segunda línea del pie.                                                  | `string`                       | `undefined` |
| `footerHeading`     | `footer-heading`     | Título del pie («Ana Torres», «Ayuda y recursos»).                      | `string`                       | `undefined` |
| `footerIcon`        | `footer-icon`        | Icono del pie.                                                          | `string`                       | `undefined` |
| `footerMenu`        | `footer-menu`        | Opciones del menú del pie.                                              | `SidebarMenuItem[] \| string`  | `[]`        |
| `heading`           | `heading`            | Nombre de la marca o del espacio actual.                                | `string`                       | `undefined` |
| `href`              | `href`               | Enlace de la marca (cuando no hay selector de espacios).                | `string`                       | `undefined` |
| `label`             | `label`              | Nombre accesible. Por defecto «Barra lateral».                          | `string`                       | `undefined` |
| `logo`              | `logo`               | Logotipo (URL de imagen).                                               | `string`                       | `undefined` |
| `logoText`          | `logo-text`          | Iniciales en el logotipo si no hay imagen («SA»).                       | `string`                       | `undefined` |
| `resizable`         | `resizable`          | Permite cambiar el ancho arrastrando el borde o con el teclado.         | `boolean`                      | `false`     |
| `storageKey`        | `storage-key`        | Guarda en `localStorage` el ancho y si está contraída.                  | `string`                       | `undefined` |
| `subheading`        | `subheading`         | Segunda línea (plan, organización).                                     | `string`                       | `undefined` |
| `variant`           | `variant`            | Colores: rail oscuro o superficie clara.                                | `"dark" \| "light"`            | `'dark'`    |
| `width`             | `width`              | Ancho: tamaño o número de píxeles.                                      | `number \| string`             | `'md'`      |
| `workspace`         | `workspace`          | Espacio actual (valor).                                                 | `string`                       | `undefined` |
| `workspaceActions`  | `workspace-actions`  | Opciones bajo los espacios («Ajustes del espacio», «Crear espacio»).    | `SidebarMenuItem[] \| string`  | `[]`        |
| `workspaces`        | `workspaces`         | Espacios de trabajo: con más de uno, la cabecera abre un selector.      | `SidebarWorkspace[] \| string` | `[]`        |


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

#### Returns

Type: `Promise<void>`



### `toggle(force?: boolean) => Promise<void>`

Contrae o expande (sin argumento, alterna).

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
