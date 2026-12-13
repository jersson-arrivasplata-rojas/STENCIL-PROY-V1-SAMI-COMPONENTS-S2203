<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-button-group>` — Grupo de botones

**Button group** · *Grupo de botões* · Categoría: Botones · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-button-group.html

Agrupa botones relacionados en una sola pieza (bordes unidos) con
role="group". Admite sami-button, sami-copy-button y sami-popover con un
botón dentro (botón dividido con menú).

Para elegir una opción entre varias usa sami-segmented: este grupo es para acciones.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `detached` | `detached` | `boolean` | `false` | Separa los botones en lugar de unirlos. |
| `label` | `label` | `string` | — | Nombre accesible del grupo (p. ej. «Formato de texto»). |
| `orientation` | `orientation` | `"horizontal" \| "vertical"` | `'horizontal'` | Disposición. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Los botones. |
