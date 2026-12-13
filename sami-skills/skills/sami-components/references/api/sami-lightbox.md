<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-lightbox>` — Galería con visor

**Lightbox gallery** · *Galeria com visualizador* · Categoría: Medios e imágenes · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-lightbox.html

Galería de miniaturas que abre un visor a pantalla completa: flechas ←/→
(o deslizar en táctil) para pasar, Esc para cerrar. El foco queda atrapado
dentro y vuelve a la miniatura al cerrar.

`layout="mosaic"` alterna fotos anchas y normales en filas del mismo alto
(galerías de taller, obras, portafolio); `slot="cta"` añade una última
celda con una llamada a la acción («¿Necesita algo parecido? Cotizar»).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `captions` | `captions` | `boolean` | `false` | Muestra el pie de foto (o el texto alternativo) sobre cada miniatura. |
| `columns` | `columns` | `number` | `0` | Columnas de la galería de miniaturas (0 = automático por ancho). |
| `images` | `images` | `LightboxImage[] \| string` | `[]` | Imágenes: array o JSON `[{ "src": "…", "alt": "…", "caption": "…" }]`. |
| `label` | `label` | `string` | — | Nombre accesible de la galería. |
| `layout` | `layout` | `"grid" \| "mosaic"` | `'grid'` | `grid` (miniaturas iguales) o `mosaic` (anchas y normales en filas del mismo alto). |
| `max` | `max` | `number` | `0` | Máximo de miniaturas visibles; la última muestra «+N» y abre el visor en ella. |
| `ratio` | `ratio` | `"landscape" \| "portrait" \| "square"` | `'landscape'` | Proporción de las miniaturas. |
| `viewer-only` | `viewerOnly` | `boolean` | `false` | Oculta la galería y usa solo el visor (ábrelo con `show(index)`). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `number` | Se emite al cambiar de imagen o abrir; detalle: índice. |
| `samiClose` | `void` | Se emite al cerrar. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-lightbox')`.

| Método | Firma | Descripción |
|---|---|---|
| `close` | `close() => Promise<void>` | Cierra el visor. |
| `show` | `show(index?: number) => Promise<void>` | Abre el visor en la imagen `index`. |

## Slots

| Slot | Contenido |
|---|---|
| `cta` | Última celda de la galería: un enlace o botón de acción. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `LightboxImage`

```ts
export interface LightboxImage {
  src: string;
  /** Miniatura (si no, se usa src). */
  thumb?: string;
  /** Texto alternativo: obligatorio para que la imagen sea accesible. */
  alt: string;
  /** Pie de foto visible en el visor. */
  caption?: string;
}
```

## Usa por dentro

`sami-icon`
