<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-token-scale>` — Escala de tokens

**Token scale** · *Escala de tokens* · Categoría: Diseño y rejilla · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-token-scale.html

Una escala del sistema de diseño dibujada con sus propios tokens: tamaños de letra (con un
texto de muestra), espacios (barras), radios o sombras (casillas). Lee los valores de la
página, así que enseña también tu tema y se actualiza si cambia.
- `kind`: text, space, radius o shadow. Sin `tokens`, la escala de SAMI.
- `tokens`: tus propios tokens (array, JSON o separados por comas), p. ej. `--mi-espacio-1, …`.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `kind` | `kind` | `"radius" \| "shadow" \| "space" \| "text"` | `'space'` | Qué escala dibuja. |
| `label` | `label` | `string` | — | Nombre accesible de la lista. |
| `sample` | `sample` | `string` | `'Aa'` | Texto de muestra de la escala de letra. |
| `tokens` | `tokens` | `string \| string[]` | — | Tokens propios; si se omite, los de SAMI para ese `kind`. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).
