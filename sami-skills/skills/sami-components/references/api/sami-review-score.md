<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-review-score>` — Nota de reseñas

**Review score** · *Nota das avaliações* · Categoría: Gráficos e indicadores · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-review-score.html

Nota de reseñas: una cifra destacada (sobre 10 o sobre 5) con su valoración
en palabras y el número de comentarios. «9,1 · Fantástico · 1.284 comentarios».
La palabra sale sola según la nota (o se fija con `text`).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `hide-text` | `hideText` | `boolean` | `false` | Oculta la valoración en palabras. |
| `layout` | `layout` | `"inline" \| "stacked"` | `'stacked'` | `inline`: todo en una línea. `stacked`: palabra y comentarios en dos líneas junto a la cifra. |
| `reviews` | `reviews` | `number` | — | Número de comentarios. |
| `scale` | `scale` | `10 \| 5` | `10` | Escala: 10 (nota con recuadro) o 5 (estrella y nota). |
| `score` | `score` | `number` | — | **Obligatoria.** Nota. |
| `size` | `size` | `"lg" \| "md" \| "sm"` | `'md'` | Tamaño. |
| `text` | `text` | `string` | — | Valoración en palabras (por defecto, según la nota). |

## Usa por dentro

`sami-icon`
