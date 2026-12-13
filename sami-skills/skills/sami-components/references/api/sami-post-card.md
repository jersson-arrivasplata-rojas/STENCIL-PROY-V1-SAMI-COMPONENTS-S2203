<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-post-card>` — Tarjeta de artículo

**Post card** · *Cartão de artigo* · Categoría: Tarjetas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-post-card.html

Tarjeta de artículo, noticia o entrada de blog: imagen, categoría, fecha
(formateada con Intl en el idioma de la página), tiempo de lectura, extracto,
etiquetas y autor. Un único enlace (en el título) cubre toda la tarjeta.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `author` | `author` | `string` | — | Autor. |
| `category` | `category` | `string` | — | Categoría o sección («Arquitectura», «Derecho de familia»). |
| `date` | `date` | `string` | — | Fecha de publicación (ISO `2026-03-14`). |
| `excerpt` | `excerpt` | `string` | — | Extracto (2–3 líneas; se recorta con puntos suspensivos). |
| `heading` | `heading` | `string` | `''` | Título del artículo. |
| `href` | `href` | `string` | — | Destino del artículo. |
| `image` | `image` | `string` | — | Imagen de portada (URL); decorativa. |
| `layout` | `layout` | `"horizontal" \| "vertical"` | `'vertical'` | `vertical` (rejilla) u `horizontal` (lista). |
| `level` | `level` | `2 \| 3 \| 4` | `3` | Nivel del título. |
| `read-time` | `readTime` | `number` | — | Minutos de lectura. |
| `tags` | `tags` | `string \| string[]` | `[]` | Etiquetas: array o JSON `["Stencil", "Accesibilidad"]`. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).
