# sami-media-player



<!-- Auto Generated Below -->


## Overview

Reproductor de vídeo o audio con controles propios: reproducir, saltar ±10 s,
barra de progreso con capítulos, volumen, velocidad, subtítulos, imagen en imagen
y pantalla completa. Con `has-previous`/`has-next` sirve para listas de reproducción.

Teclado (con el foco dentro): Espacio o K reproduce/pausa, J/L ±10 s, ←/→ ±5 s,
↑/↓ volumen, M silencio, F pantalla completa, C subtítulos, Inicio/Fin.

## Properties

| Property        | Attribute        | Description                                                                                | Type                       | Default               |
| --------------- | ---------------- | ------------------------------------------------------------------------------------------ | -------------------------- | --------------------- |
| `artwork`       | `artwork`        | Portada del audio (si no, un icono).                                                       | `string`                   | `undefined`           |
| `autoplay`      | `autoplay`       | Reproduce al cargar (los navegadores lo permiten solo en silencio o tras una interacción). | `boolean`                  | `false`               |
| `captions`      | `captions`       | Subtítulos WebVTT.                                                                         | `string`                   | `undefined`           |
| `captionsLang`  | `captions-lang`  | Idioma de los subtítulos.                                                                  | `string`                   | `'es'`                |
| `chapters`      | `chapters`       | Capítulos: `[{ "time": 0, "label": "Introducción" }]`. Se marcan en la barra.              | `MediaChapter[] \| string` | `[]`                  |
| `description`   | `description`    | Segunda línea (artista, curso, autor).                                                     | `string`                   | `undefined`           |
| `hasNext`       | `has-next`       | Muestra el botón «siguiente» (emite `samiNext`).                                           | `boolean`                  | `false`               |
| `hasPrevious`   | `has-previous`   | Muestra el botón «anterior» (emite `samiPrevious`).                                        | `boolean`                  | `false`               |
| `heading`       | `heading`        | Título (pista, clase, episodio).                                                           | `string`                   | `undefined`           |
| `kind`          | `kind`           | `video` o `audio`.                                                                         | `"audio" \| "video"`       | `'video'`             |
| `loop`          | `loop`           |                                                                                            | `boolean`                  | `false`               |
| `muted`         | `muted`          | Empieza en silencio.                                                                       | `boolean`                  | `false`               |
| `playbackRates` | `playback-rates` | Velocidades disponibles.                                                                   | `string`                   | `'0.75,1,1.25,1.5,2'` |
| `poster`        | `poster`         | Imagen antes de reproducir (vídeo).                                                        | `string`                   | `undefined`           |
| `ratio`         | `ratio`          | Proporción del vídeo.                                                                      | `string`                   | `'16 / 9'`            |
| `src`           | `src`            | Archivo de vídeo o audio.                                                                  | `string`                   | `undefined`           |


## Events

| Event            | Description                                               | Type                                                      |
| ---------------- | --------------------------------------------------------- | --------------------------------------------------------- |
| `samiEnded`      |                                                           | `CustomEvent<void>`                                       |
| `samiNext`       |                                                           | `CustomEvent<void>`                                       |
| `samiPause`      |                                                           | `CustomEvent<void>`                                       |
| `samiPlay`       |                                                           | `CustomEvent<void>`                                       |
| `samiPrevious`   |                                                           | `CustomEvent<void>`                                       |
| `samiTimeUpdate` | Cada vez que avanza el tiempo (unas 4 veces por segundo). | `CustomEvent<{ currentTime: number; duration: number; }>` |


## Methods

### `pause() => Promise<void>`

Pausa.

#### Returns

Type: `Promise<void>`



### `play() => Promise<void>`

Reproduce.

#### Returns

Type: `Promise<void>`



### `seek(time: number) => Promise<void>`

Salta al segundo `time`.

#### Parameters

| Name   | Type     | Description |
| ------ | -------- | ----------- |
| `time` | `number` |             |

#### Returns

Type: `Promise<void>`



### `toggle() => Promise<void>`

Alterna reproducir y pausar.

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-spinner](../../atoms/spinner)

### Graph
```mermaid
graph TD;
  sami-media-player --> sami-icon
  sami-media-player --> sami-spinner
  style sami-media-player fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
