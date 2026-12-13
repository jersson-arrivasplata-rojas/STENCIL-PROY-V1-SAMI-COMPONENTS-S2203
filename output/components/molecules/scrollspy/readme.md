# sami-scrollspy



<!-- Auto Generated Below -->


## Overview

Índice «En esta página» que marca la sección visible mientras se lee.
Construye la lista a partir de los títulos con `id` del contenido
(`target` + `headings`) o de `items`. Clic: desplazamiento suave (salvo
movimiento reducido), foco en el título y hash en la URL.

`variant="compact"`: una barra con «Índice · sección actual» que despliega
la lista (catálogos y páginas largas en móvil); con `sticky` queda fija
arriba mientras se lee.

## Properties

| Property   | Attribute  | Description                                                                                                      | Type                        | Default            |
| ---------- | ---------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------- | ------------------ |
| `active`   | `active`   | Id de la sección actual.                                                                                         | `string`                    | `undefined`        |
| `headings` | `headings` | Títulos que forman el índice (dentro de `target`).                                                               | `string`                    | `'h2[id], h3[id]'` |
| `items`    | `items`    | Lista propia en lugar de leer títulos: array o JSON.                                                             | `ScrollspyItem[] \| string` | `undefined`        |
| `label`    | `label`    | Título del índice (por defecto «En esta página»).                                                                | `string`                    | `undefined`        |
| `offset`   | `offset`   | Distancia desde arriba (px) a la que una sección pasa a ser la actual: alto de la barra fija + margen.           | `number`                    | `96`               |
| `sticky`   | `sticky`   | Fija la barra arriba al desplazarse (`top` con `--sami-spy-top`).                                                | `boolean`                   | `false`            |
| `target`   | `target`   | Selector del contenedor del contenido (si tiene scroll propio, se vigila ese scroll). Por defecto, el documento. | `string`                    | `undefined`        |
| `variant`  | `variant`  | `list` (índice lateral) o `compact` (barra con la sección actual que despliega el índice).                       | `"compact" \| "list"`       | `'list'`           |


## Events

| Event          | Description                            | Type                  |
| -------------- | -------------------------------------- | --------------------- |
| `samiActivate` | Cambio de sección actual; detalle: id. | `CustomEvent<string>` |


## Slots

| Slot        | Description                                                 |
| ----------- | ----------------------------------------------------------- |
| `"actions"` | A la derecha de la barra compacta (p. ej. «Descargar PDF»). |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-scrollspy --> sami-icon
  style sami-scrollspy fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
