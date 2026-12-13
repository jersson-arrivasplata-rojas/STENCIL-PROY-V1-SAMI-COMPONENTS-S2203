<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-image-zoom>` — Imagen con lupa

**Image zoom** · *Imagem com lupa* · Categoría: Medios e imágenes · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-image-zoom.html

Imagen de producto con lupa: al pasar el ratón amplía la zona bajo el cursor
y el botón «Ampliar» (o un clic) abre un visor a pantalla completa con zoom
(rueda, botones, doble clic, + / −), arrastre para moverse y flechas para
cambiar de foto. Con varias imágenes muestra miniaturas debajo o al lado.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `alt` | `alt` | `string` | `''` | Texto alternativo de la imagen única. |
| `images` | `images` | `ZoomImage[] \| string` | `[]` | Varias imágenes: array o JSON `[{src, alt, zoomSrc?, thumb?}]`. |
| `index` | `index` | `number` | `0` | Imagen visible. |
| `label` | `label` | `string` | — | Etiqueta del conjunto (por ejemplo, el nombre del producto). |
| `ratio` | `ratio` | `string` | `'1 / 1'` | Proporción del marco principal. |
| `src` | `src` | `string` | — | Imagen única (si no se usa `images`). |
| `thumbs` | `thumbs` | `"bottom" \| "none" \| "start"` | `'bottom'` | Posición de las miniaturas. |
| `zoom` | `zoom` | `number` | `2.5` | Aumento de la lupa al pasar el ratón (0 la desactiva). |
| `zoom-src` | `zoomSrc` | `string` | — | Versión grande de la imagen única. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `number` | Cambio de imagen; detalle: índice. |
| `samiClose` | `void` | Visor cerrado. |
| `samiOpen` | `number` | Visor abierto. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-image-zoom')`.

| Método | Firma | Descripción |
|---|---|---|
| `close` | `close() => Promise<void>` | Cierra el visor. |
| `setZoom` | `setZoom(scale: number) => Promise<void>` | Fija el zoom del visor (1–6). |
| `show` | `show(index?: number) => Promise<void>` | Abre el visor a pantalla completa (opcionalmente en otra imagen). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ZoomImage`

```ts
export interface ZoomImage {
  src: string;
  alt: string;
  /** Versión grande para la lupa y el visor (si no, `src`). */
  zoomSrc?: string;
  /** Miniatura (si no, `src`). */
  thumb?: string;
}
```

## Usa por dentro

`sami-icon`, `sami-button`
