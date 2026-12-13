<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-favorite-button>` — Botón de favorito

**Favorite button** · *Botão de favorito* · Categoría: Botones · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-favorite-button.html

Botón «Guardar en favoritos» (corazón). Es un botón de alternar
(`aria-pressed`): al marcarlo, el corazón se rellena con un pequeño latido.
`overlay` lo prepara para ir sobre una foto (fondo translúcido).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `disabled` | `disabled` | `boolean` | `false` | — |
| `label` | `label` | `string` | — | Nombre accesible (p. ej. «Guardar Tour a Machu Picchu»). Por defecto «Guardar en favoritos». |
| `overlay` | `overlay` | `boolean` | `false` | Estilo para ir encima de una imagen. |
| `pressed` | `pressed` | `boolean` | `false` | Marcado. |
| `show-label` | `showLabel` | `boolean` | `false` | Muestra el texto junto al icono («Guardar» / «Guardado»). |
| `size` | `size` | `"lg" \| "md" \| "sm"` | `'md'` | Tamaño. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `boolean` | Al cambiar; detalle: marcado. |
