<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-course-card>` — Tarjeta de curso

**Course card** · *Cartão de curso* · Categoría: Tarjetas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-course-card.html

Tarjeta de curso, ruta o programa: portada (con duración y botón de
reproducir si es un vídeo), tipo, institución, título, docente,
valoración, nivel, duración, habilidades, certificado, precio y progreso
(«Continuar» con barra) cuando el alumno ya está inscrito.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `badge` | `badge` | `string` | — | Insignia sobre la portada («Nuevo», «Gratis»). |
| `certificate` | `certificate` | `boolean` | `false` | Incluye certificado. |
| `currency` | `currency` | `string` | `'USD'` | Moneda ISO 4217. |
| `duration` | `duration` | `string` | — | Duración («12 h», «6 meses»). |
| `heading` | `heading` | `string` | — | **Obligatoria.** Título. |
| `href` | `href` | `string` | — | Enlace. |
| `image` | `image` | `string` | — | Portada. |
| `instructor` | `instructor` | `string` | — | Docente. |
| `kind` | `kind` | `string` | — | Tipo («Curso», «Ruta», «Certificado profesional»). |
| `layout` | `layout` | `"horizontal" \| "vertical"` | `'vertical'` | `vertical` u `horizontal`. |
| `lessons` | `lessons` | `number` | — | Número de clases. |
| `level` | `level` | `string` | — | Nivel (`beginner`, `intermediate`, `advanced` o texto libre). |
| `old-price` | `oldPrice` | `number` | — | Precio anterior. |
| `price` | `price` | `number` | — | Precio (0: «Gratis»). |
| `progress` | `progress` | `number` | — | Progreso del alumno (0–100). |
| `provider` | `provider` | `string` | — | Institución o escuela. |
| `provider-logo` | `providerLogo` | `string` | — | Logo de la institución. |
| `rating` | `rating` | `number` | — | Valoración (0–5). |
| `reviews` | `reviews` | `number` | — | Número de reseñas. |
| `skills` | `skills` | `string \| string[]` | `[]` | Habilidades (array o lista separada por comas). |
| `video-duration` | `videoDuration` | `string` | — | Portada de vídeo: muestra el botón de reproducir y `video-duration`. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Usa por dentro

`sami-icon`
