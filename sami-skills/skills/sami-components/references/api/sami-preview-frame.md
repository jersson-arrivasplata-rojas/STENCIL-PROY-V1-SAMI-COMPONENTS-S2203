<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-preview-frame>` — Marco de vista previa

**Preview frame** · *Moldura de pré-visualização* · Categoría: Diseño y rejilla · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-preview-frame.html

Marco de vista previa: muestra una pantalla como se vería en un navegador
de escritorio o en un móvil. Lo de dentro se adapta al ancho del marco
(container queries), así que sirve para enseñar diseños responsive.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `device` | `device` | `"desktop" \| "mobile"` | `'desktop'` | Dispositivo. |
| `label` | `label` | `string` | `'Vista previa'` | Nombre accesible de la región («Vista previa: inicio de sesión»). |
| `min-height` | `minHeight` | `number` | `560` | Alto mínimo del área de la pantalla, en px. |
| `url` | `url` | `string` | — | Dirección que se muestra en la barra (solo decorativa). |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | La pantalla que se previsualiza. |
