<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-pager>` — Anterior y siguiente

**Previous and next** · *Anterior e próximo* · Categoría: Navegación · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-pager.html

«Anterior» y «Siguiente» al final de una página de una guía, una documentación o un curso,
con el título de cada destino. Con `pages`, añade un desplegable con todas las páginas.
Son enlaces normales (`rel="prev"` y `rel="next"`); con un router de SPA, cancela `samiNavigate`.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `label` | `label` | `string` | — | Nombre accesible de la navegación. Por defecto «Páginas». |
| `next` | `next` | `PagerLink \| string` | — | Página siguiente: `{ "title": "…", "href": "…" }`. |
| `next-label` | `nextLabel` | `string` | — | Texto sobre el enlace siguiente. Por defecto «Siguiente». |
| `pages` | `pages` | `PagerPage[] \| string` | `[]` | Todas las páginas, para el desplegable (opcional). |
| `pages-label` | `pagesLabel` | `string` | — | Texto del desplegable. Por defecto «Todas las páginas». |
| `prev` | `prev` | `PagerLink \| string` | — | Página anterior: `{ "title": "…", "href": "…" }`. |
| `prev-label` | `prevLabel` | `string` | — | Texto sobre el enlace anterior. Por defecto «Anterior». |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiNavigate` | `{ href: string; kind: "next" \| "page" \| "prev"; originalEvent: MouseEvent; }` | Al elegir un enlace. Cancelable: `preventDefault()` para navegar con tu router. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `PagerLink`

```ts
export interface PagerLink {
  /** Título de la página de destino. */
  title: string;
  href: string;
}
```

### `PagerPage`

```ts
export interface PagerPage {
  label: string;
  href: string;
  /** La página en la que estás (se muestra sin enlace, con aria-current="page"). */
  current?: boolean;
}
```

## Usa por dentro

`sami-icon`
