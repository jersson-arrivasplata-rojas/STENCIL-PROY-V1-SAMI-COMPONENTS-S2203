# sami-topbar



<!-- Auto Generated Below -->


## Overview

Barra superior del dashboard: botón de navegación (móvil), buscador que abre
la paleta de comandos (⌘K / Ctrl K) y acciones a la derecha.
- `menu-label` muestra el texto junto al icono del botón («Menú»);
  `menu-placement="end"` lo lleva a la derecha.
- `mobile-only` la oculta en escritorio (sitios con barra lateral fija): dentro de
  `sami-app-shell` sigue su `breakpoint`; sola, se oculta desde 1024 px.
- Dentro de `sami-app-shell` el botón lleva `aria-expanded` y `aria-controls`.
- El buscador es un `sami-search-button`; `search-placement="end"` lo lleva a la
  derecha, junto a las acciones.

## Usage

### Html

```html
<sami-app-shell>
  <sami-topbar slot="topbar" search-label="Buscar o ir a…">
    <sami-breadcrumbs items='[{"label":"Inicio","href":"/"},{"label":"Ventas"}]'></sami-breadcrumbs>
    <sami-theme-toggle slot="actions"></sami-theme-toggle>
  </sami-topbar>
</sami-app-shell>
```

### Barra solo para móvil con botón «Menú» (sitios con barra lateral fija)

```html
<sami-app-shell breakpoint="1100">
  <sami-app-sidebar slot="sidebar" variant="muted">…</sami-app-sidebar>
  <sami-topbar slot="topbar" mobile-only menu-label="Menú" menu-placement="end">
    <a href="#inicio">Norte Labs</a>
  </sami-topbar>
</sami-app-shell>
```

- `menu-label`: texto visible junto al icono (sin él, solo el icono con nombre accesible).
- `menu-placement="end"`: el botón va a la derecha.
- `mobile-only`: la barra se oculta cuando la barra lateral está fija. Dentro de `sami-app-shell` sigue su `breakpoint`; suelta, se oculta desde 1024 px.
- El shell pone en el botón `aria-expanded` y `aria-controls`.



## Properties

| Property          | Attribute          | Description                                                                                 | Type               | Default     |
| ----------------- | ------------------ | ------------------------------------------------------------------------------------------- | ------------------ | ----------- |
| `menuLabel`       | `menu-label`       | Texto visible del botón de navegación («Menú»). Sin él, solo el icono.                      | `string`           | `undefined` |
| `menuPlacement`   | `menu-placement`   | Lado del botón de navegación.                                                               | `"end" \| "start"` | `'start'`   |
| `mobileOnly`      | `mobile-only`      | Solo en móvil: se oculta cuando la barra lateral está fija.                                 | `boolean`          | `false`     |
| `searchLabel`     | `search-label`     | Texto del disparador de búsqueda. Si se omite, no se muestra el buscador.                   | `string`           | `undefined` |
| `searchPlacement` | `search-placement` | Dónde va el buscador: tras el contenido (start) o a la derecha, junto a las acciones (end). | `"end" \| "start"` | `'start'`   |


## Events

| Event               | Description                                                          | Type                |
| ------------------- | -------------------------------------------------------------------- | ------------------- |
| `samiOpenCommand`   | Pide abrir la paleta de comandos (lo escucha sami-command-palette).  | `CustomEvent<void>` |
| `samiToggleSidebar` | Pide abrir/cerrar la navegación lateral (lo escucha sami-app-shell). | `CustomEvent<void>` |


## Slots

| Slot        | Description                                                      |
| ----------- | ---------------------------------------------------------------- |
|             | Contenido a la izquierda (migas, título contextual).             |
| `"actions"` | Acciones a la derecha (mensajes, notificaciones, tema, usuario). |


## Dependencies

### Depends on

- [sami-button](../../atoms/button)
- [sami-search-button](../../atoms/search-button)

### Graph
```mermaid
graph TD;
  sami-topbar --> sami-button
  sami-topbar --> sami-search-button
  sami-button --> sami-icon
  sami-search-button --> sami-icon
  sami-search-button --> sami-kbd
  style sami-topbar fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
