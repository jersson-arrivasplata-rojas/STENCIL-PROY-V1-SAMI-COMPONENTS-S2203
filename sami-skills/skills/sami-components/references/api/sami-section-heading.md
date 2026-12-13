<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-section-heading>` — Encabezado de sección

**Section heading** · *Cabeçalho de seção* · Categoría: Secciones de sitio web · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-section-heading.html

Encabezado de una sección de sitio web: antetítulo, título (h2 por defecto),
descripción y acciones. Para el título de la página de una app usa
sami-page-header; para la portada, sami-hero.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `align` | `align` | `"center" \| "start"` | `'start'` | Alineación. |
| `description` | `description` | `string` | — | Texto de apoyo bajo el título. |
| `eyebrow` | `eyebrow` | `string` | — | Antetítulo corto sobre el título («Servicios», «Blog»). |
| `heading` | `heading` | `string` | `''` | Título de la sección. |
| `heading-id` | `headingId` | `string` | — | id del título, para enlazarlo (`#…`) o para `aria-labelledby` de la sección que lo contiene. |
| `level` | `level` | `2 \| 3 \| 4` | `2` | Nivel del título (2–4) para respetar la jerarquía de la página. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Contenido extra bajo la descripción. |
| `actions` | Enlaces o botones junto al encabezado («Ver todos»). |
