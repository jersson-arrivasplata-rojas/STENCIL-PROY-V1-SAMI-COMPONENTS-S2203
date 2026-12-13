<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-page-header>` — Encabezado de página

**Page header** · *Cabeçalho de página* · Categoría: Diseño y rejilla · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-page-header.html

Encabezado de página: migas, antetítulo, título (h1), descripción y acciones a la derecha.
Úsalo una vez por página, al principio del contenido.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `description` | `description` | `string` | — | Descripción (máx. ~65 caracteres por línea). Si lleva enlaces o código, ponla en el slot. |
| `eyebrow` | `eyebrow` | `string` | — | Antetítulo sobre el título: sección, categoría o versión («Componentes · Formularios»). |
| `eyebrow-icon` | `eyebrowIcon` | `string` | — | Icono del antetítulo (nombre de sami-icon). |
| `heading` | `heading` | `string` | `''` | Título de la página. |
| `heading-id` | `headingId` | `string` | — | id del título, para enlazarlo (`#…`) o para `aria-labelledby` de la sección que lo contiene. |
| `size` | `size` | `"lg" \| "md"` | `'lg'` | Tamaño del título: `lg` (por defecto) o `md`, más contenido, para páginas de una guía. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Contenido bajo la descripción: una descripción con enlaces o código, metadatos, contadores, botones. |
| `actions` | Botones de la página (la acción principal al final). |
| `breadcrumbs` | Migas de pan sobre el título (`sami-breadcrumbs`). |

## Usa por dentro

`sami-icon`
