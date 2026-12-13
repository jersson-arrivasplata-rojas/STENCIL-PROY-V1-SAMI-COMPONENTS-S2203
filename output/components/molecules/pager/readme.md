
<!-- Auto Generated Below -->


## Overview

«Anterior» y «Siguiente» al final de una página de una guía, una documentación o un curso,
con el título de cada destino. Con `pages`, añade un desplegable con todas las páginas.
Son enlaces normales (`rel="prev"` y `rel="next"`); con un router de SPA, cancela `samiNavigate`.

## Properties

| Property     | Attribute     | Description                                               | Type                    | Default     |
| ------------ | ------------- | --------------------------------------------------------- | ----------------------- | ----------- |
| `label`      | `label`       | Nombre accesible de la navegación. Por defecto «Páginas». | `string`                | `undefined` |
| `next`       | `next`        | Página siguiente: `{ "title": "…", "href": "…" }`.        | `PagerLink \| string`   | `undefined` |
| `nextLabel`  | `next-label`  | Texto sobre el enlace siguiente. Por defecto «Siguiente». | `string`                | `undefined` |
| `pages`      | `pages`       | Todas las páginas, para el desplegable (opcional).        | `PagerPage[] \| string` | `[]`        |
| `pagesLabel` | `pages-label` | Texto del desplegable. Por defecto «Todas las páginas».   | `string`                | `undefined` |
| `prev`       | `prev`        | Página anterior: `{ "title": "…", "href": "…" }`.         | `PagerLink \| string`   | `undefined` |
| `prevLabel`  | `prev-label`  | Texto sobre el enlace anterior. Por defecto «Anterior».   | `string`                | `undefined` |


## Events

| Event          | Description                                                                     | Type                                                                                          |
| -------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `samiNavigate` | Al elegir un enlace. Cancelable: `preventDefault()` para navegar con tu router. | `CustomEvent<{ href: string; kind: "next" \| "page" \| "prev"; originalEvent: MouseEvent; }>` |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-pager --> sami-icon
  style sami-pager fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
