# sami-carousel



<!-- Auto Generated Below -->


## Overview

Carrusel de contenido (banners, tarjetas, testimonios). Cada hijo es una
diapositiva. Usa scroll nativo con scroll-snap: deslizar con el dedo, la
rueda o el trackpad funciona sin código extra.

- Flechas y puntos para ir a cada posición; `per-view` muestra varias a la vez.
- `autoplay` avanza solo, con botón de pausa (WCAG 2.2.2). Se detiene al pasar
  el ratón o enfocar, y no arranca si el sistema pide reducir el movimiento.
  El punto actual muestra el progreso hasta el siguiente pase.
- `peek` deja asomar parte de la siguiente diapositiva (invita a deslizar).
- `indicators="labels"` cambia los puntos por el título de cada diapositiva
  (su `data-label`) sobre una barra que muestra el progreso del pase automático:
  útil en portadas con pocas diapositivas («Servicios · Sectores · Catálogo»).
- Con el foco dentro, ← / → cambian de posición e Inicio / Fin van a los extremos.

## Properties

| Property        | Attribute         | Description                                                                                           | Type                 | Default     |
| --------------- | ----------------- | ----------------------------------------------------------------------------------------------------- | -------------------- | ----------- |
| `autoplay`      | `autoplay`        | Milisegundos entre pases automáticos (0 = desactivado).                                               | `number`             | `0`         |
| `gap`           | `gap`             | Separación entre diapositivas en px.                                                                  | `number`             | `16`        |
| `indicators`    | `indicators`      | Indicadores: `dots` (puntos) o `labels` (el `data-label` de cada diapositiva, con barra de progreso). | `"dots" \| "labels"` | `'dots'`    |
| `label`         | `label`           | Nombre accesible (p. ej. «Novedades»).                                                                | `string`             | `undefined` |
| `loop`          | `loop`            | Al llegar al final, «siguiente» vuelve al principio.                                                  | `boolean`            | `false`     |
| `peek`          | `peek`            | Píxeles de la siguiente diapositiva que asoman por el borde (0 = ninguno).                            | `number`             | `0`         |
| `perView`       | `per-view`        | Diapositivas visibles a la vez (desde 640 px).                                                        | `number`             | `1`         |
| `perViewMobile` | `per-view-mobile` | Diapositivas visibles en móvil (menos de 640 px).                                                     | `number`             | `1`         |
| `showArrows`    | `show-arrows`     | Muestra las flechas.                                                                                  | `boolean`            | `true`      |
| `showDots`      | `show-dots`       | Muestra los indicadores de posición (puntos o títulos).                                               | `boolean`            | `true`      |


## Events

| Event        | Description                                                 | Type                  |
| ------------ | ----------------------------------------------------------- | --------------------- |
| `samiChange` | Se emite al cambiar de posición; detalle: índice (desde 0). | `CustomEvent<number>` |


## Methods

### `goTo(index: number) => Promise<void>`

Va a una posición (desde 0).

#### Parameters

| Name    | Type     | Description |
| ------- | -------- | ----------- |
| `index` | `number` |             |

#### Returns

Type: `Promise<void>`




## Slots

| Slot | Description                            |
| ---- | -------------------------------------- |
|      | Las diapositivas (cualquier elemento). |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-carousel --> sami-icon
  style sami-carousel fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
