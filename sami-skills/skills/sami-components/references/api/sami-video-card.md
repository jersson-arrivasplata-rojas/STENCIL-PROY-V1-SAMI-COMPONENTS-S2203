<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-video-card>` — Tarjeta de vídeo

**Video card** · *Cartão de vídeo* · Categoría: Tarjetas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-video-card.html

Tarjeta de vídeo para listas y recomendados: miniatura con duración,
barra de lo ya visto y «EN VIVO», título (2 líneas), canal con avatar y
verificado, vistas y fecha relativa. `layout="horizontal"` para la
columna de «a continuación»; `layout="short"` para vídeos verticales 9:16
(reels, shorts, TikTok): el título va sobre la imagen y la insignia arriba
(la red: «Instagram», «TikTok»).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `badge` | `badge` | `string` | — | Insignia («Nuevo», «4K»). |
| `channel` | `channel` | `string` | — | Canal o autor. |
| `channel-avatar` | `channelAvatar` | `string` | — | Avatar del canal. |
| `duration` | `duration` | `number \| string` | — | Duración en segundos o texto («12:04»). |
| `heading` | `heading` | `string` | — | **Obligatoria.** Título. |
| `href` | `href` | `string` | — | Enlace. |
| `layout` | `layout` | `"horizontal" \| "short" \| "vertical"` | `'vertical'` | `vertical`, `horizontal` o `short` (vídeo vertical 9:16 con el título encima). |
| `live` | `live` | `boolean` | `false` | En directo. |
| `progress` | `progress` | `number` | — | Visto (0–100). |
| `published` | `published` | `string` | — | Fecha de publicación (ISO). |
| `thumbnail` | `thumbnail` | `string` | — | Miniatura. |
| `verified` | `verified` | `boolean` | `false` | Canal verificado. |
| `views` | `views` | `number` | — | Vistas. |

## Usa por dentro

`sami-icon`
