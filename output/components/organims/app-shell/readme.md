# sami-app-shell



<!-- Auto Generated Below -->


## Usage

### Html

```html
<sami-app-shell storage-key="mi-app-rail">
  <sami-app-sidebar slot="sidebar" heading="Norte Labs" variant="dark">
    <sami-nav id="nav"></sami-nav>
  </sami-app-sidebar>
  <sami-topbar slot="topbar" search-label="Buscar…"></sami-topbar>
  <h1>Resumen</h1>
  <p slot="footer">© 2026 Norte Labs S.A.C.</p>
</sami-app-shell>
```

- `breakpoint` (px, 1024 por defecto): desde ese ancho el rail queda fijo; por debajo es un panel deslizante con fondo, `Esc`, bloqueo del scroll y foco de vuelta al botón que lo abrió. Elegir un enlace lo cierra.
- Lo abre el botón de `sami-topbar` (con `aria-expanded` y `aria-controls`) o `await shell.toggleSidebar()`.
- `samiDrawerToggle` (`{ open }`) avisa al abrir o cerrar el panel.
- Con `sami-app-sidebar` sigue su ancho, su color (`variant`) y su estado contraído.



## Properties

| Property      | Attribute      | Description                                                                     | Type      | Default     |
| ------------- | -------------- | ------------------------------------------------------------------------------- | --------- | ----------- |
| `breakpoint`  | `breakpoint`   | Ancho en px desde el que el rail queda fijo; por debajo es un panel deslizante. | `number`  | `1024`      |
| `collapsed`   | `collapsed`    | Rail contraído a iconos en escritorio.                                          | `boolean` | `false`     |
| `railTexture` | `rail-texture` | Aplica la textura de grano al rail (el único efecto de la página).              | `boolean` | `true`      |
| `storageKey`  | `storage-key`  | Guarda en `localStorage` si el rail está contraído.                             | `string`  | `undefined` |


## Events

| Event              | Description                          | Type                                   |
| ------------------ | ------------------------------------ | -------------------------------------- |
| `samiCollapse`     | Al contraer o expandir el rail.      | `CustomEvent<{ collapsed: boolean; }>` |
| `samiDrawerToggle` | Al abrir o cerrar el panel en móvil. | `CustomEvent<{ open: boolean; }>`      |


## Methods

### `toggleCollapsed(force?: boolean) => Promise<void>`

Contrae o expande el rail (escritorio).

#### Parameters

| Name    | Type      | Description |
| ------- | --------- | ----------- |
| `force` | `boolean` |             |

#### Returns

Type: `Promise<void>`



### `toggleSidebar(force?: boolean) => Promise<void>`

Abre o cierra el rail en pantallas pequeñas.

#### Parameters

| Name    | Type      | Description |
| ------- | --------- | ----------- |
| `force` | `boolean` |             |

#### Returns

Type: `Promise<void>`




## Slots

| Slot        | Description      |
| ----------- | ---------------- |
|             | The default slot |
| `"footer"`  |                  |
| `"sidebar"` |                  |
| `"topbar"`  |                  |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
