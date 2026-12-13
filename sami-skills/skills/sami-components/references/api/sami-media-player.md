<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-media-player>` — Reproductor multimedia

**Media player** · *Player de mídia* · Categoría: Medios e imágenes · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-media-player.html

Reproductor de vídeo o audio con controles propios: reproducir, saltar ±10 s,
barra de progreso con capítulos, volumen, velocidad, subtítulos, imagen en imagen
y pantalla completa. Con `has-previous`/`has-next` sirve para listas de reproducción.

Teclado (con el foco dentro): Espacio o K reproduce/pausa, J/L ±10 s, ←/→ ±5 s,
↑/↓ volumen, M silencio, F pantalla completa, C subtítulos, Inicio/Fin.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `artwork` | `artwork` | `string` | — | Portada del audio (si no, un icono). |
| `autoplay` | `autoplay` | `boolean` | `false` | Reproduce al cargar (los navegadores lo permiten solo en silencio o tras una interacción). |
| `captions` | `captions` | `string` | — | Subtítulos WebVTT. |
| `captions-lang` | `captionsLang` | `string` | `'es'` | Idioma de los subtítulos. |
| `chapters` | `chapters` | `MediaChapter[] \| string` | `[]` | Capítulos: `[{ "time": 0, "label": "Introducción" }]`. Se marcan en la barra. |
| `description` | `description` | `string` | — | Segunda línea (artista, curso, autor). |
| `has-next` | `hasNext` | `boolean` | `false` | Muestra el botón «siguiente» (emite `samiNext`). |
| `has-previous` | `hasPrevious` | `boolean` | `false` | Muestra el botón «anterior» (emite `samiPrevious`). |
| `heading` | `heading` | `string` | — | Título (pista, clase, episodio). |
| `kind` | `kind` | `"audio" \| "video"` | `'video'` | `video` o `audio`. |
| `loop` | `loop` | `boolean` | `false` | — |
| `muted` | `muted` | `boolean` | `false` | Empieza en silencio. |
| `playback-rates` | `playbackRates` | `string` | `'0.75,1,1.25,1.5,2'` | Velocidades disponibles. |
| `poster` | `poster` | `string` | — | Imagen antes de reproducir (vídeo). |
| `ratio` | `ratio` | `string` | `'16 / 9'` | Proporción del vídeo. |
| `src` | `src` | `string` | — | Archivo de vídeo o audio. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiEnded` | `void` | — |
| `samiNext` | `void` | — |
| `samiPause` | `void` | — |
| `samiPlay` | `void` | — |
| `samiPrevious` | `void` | — |
| `samiTimeUpdate` | `{ currentTime: number; duration: number; }` | Cada vez que avanza el tiempo (unas 4 veces por segundo). |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-media-player')`.

| Método | Firma | Descripción |
|---|---|---|
| `pause` | `pause() => Promise<void>` | Pausa. |
| `play` | `play() => Promise<void>` | Reproduce. |
| `seek` | `seek(time: number) => Promise<void>` | Salta al segundo `time`. |
| `toggle` | `toggle() => Promise<void>` | Alterna reproducir y pausar. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `MediaChapter`

```ts
export interface MediaChapter {
  /** Segundo en que empieza. */
  time: number;
  label: string;
}
```

## Usa por dentro

`sami-icon`, `sami-spinner`
