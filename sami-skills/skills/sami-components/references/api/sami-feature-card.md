<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-feature-card>` — Tarjeta de característica

**Feature card** · *Cartão de recurso* · Categoría: Tarjetas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-feature-card.html

Tarjeta de servicio, característica o sector: número de orden («01»),
icono o imagen, título, descripción, viñetas, insignia y un enlace.
Con `href`, toda la tarjeta es clicable (un solo enlace, en el título).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `badge` | `badge` | `string` | — | Insignia junto al título («Nuevo», «Popular»). |
| `description` | `description` | `string` | — | Descripción corta. |
| `heading` | `heading` | `string` | `''` | Título. |
| `href` | `href` | `string` | — | Destino: convierte la tarjeta en enlace. |
| `icon` | `icon` | `string` | — | Icono (nombre de sami-icon). |
| `image` | `image` | `string` | — | Imagen superior (URL); decorativa. |
| `items` | `items` | `string \| string[]` | `[]` | Viñetas: array o JSON `["Planos", "Montaje"]`. |
| `level` | `level` | `2 \| 3 \| 4` | `3` | Nivel del título. |
| `link-label` | `linkLabel` | `string` | — | Texto del enlace visible al pie (por defecto «Ver más»). |
| `number` | `number` | `string` | — | Número de orden visible («01», «02»…). |
| `variant` | `variant` | `"filled" \| "outline" \| "plain"` | `'outline'` | Aspecto. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Contenido extra al final (precio, botones propios). |

## Usa por dentro

`sami-icon`
