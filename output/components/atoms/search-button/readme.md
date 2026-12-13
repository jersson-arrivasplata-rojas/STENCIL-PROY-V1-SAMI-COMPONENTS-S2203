
<!-- Auto Generated Below -->


## Overview

Botón que abre una búsqueda (paleta de comandos, buscador del sitio): lupa, texto y atajo.
Parece un campo, pero es un botón: no se escribe en él, abre la búsqueda.
- `shortcut` muestra el atajo con `sami-kbd` y lo anuncia con `aria-keyshortcuts`
  (el atajo en sí lo escucha quien abre la búsqueda, p. ej. `sami-command-palette`).
- `compact` deja solo la lupa (el texto queda como nombre accesible).
- Ancho con `--sami-search-button-width` (por defecto hasta 380 px).
Lo usa `sami-topbar` con `search-label`.

## Properties

| Property   | Attribute  | Description                                                         | Type      | Default     |
| ---------- | ---------- | ------------------------------------------------------------------- | --------- | ----------- |
| `compact`  | `compact`  | Solo la lupa, sin texto ni atajo.                                   | `boolean` | `false`     |
| `label`    | `label`    | Texto visible y nombre accesible. Por defecto, «Buscar».            | `string`  | `undefined` |
| `shortcut` | `shortcut` | Atajo de teclado que se muestra ("mod+k"). Vacío para no mostrarlo. | `string`  | `'mod+k'`   |


## Events

| Event            | Description                          | Type                |
| ---------------- | ------------------------------------ | ------------------- |
| `samiSearchOpen` | Al pulsarlo: pide abrir la búsqueda. | `CustomEvent<void>` |


## Dependencies

### Used by

 - [sami-topbar](../../organims/topbar)

### Depends on

- [sami-icon](../icon)
- [sami-kbd](../kbd)

### Graph
```mermaid
graph TD;
  sami-search-button --> sami-icon
  sami-search-button --> sami-kbd
  sami-topbar --> sami-search-button
  style sami-search-button fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
