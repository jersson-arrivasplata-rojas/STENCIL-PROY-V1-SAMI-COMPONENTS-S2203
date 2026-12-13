# sami-image-cropper



<!-- Auto Generated Below -->


## Overview

Recortador de imágenes: arrastra el marco o sus tiradores para elegir la zona,
con proporción fija (1:1, 4:5, 16:9…) o libre, giro de 90°, volteo y restablecer.
Con teclado: flechas mueven el marco y Mayús + flechas cambian su tamaño.

El resultado se obtiene con `toBlob()`, `toDataURL()` o `getCanvas()` (con
`output-width` para escalarlo). Las imágenes de otro dominio necesitan CORS.

## Properties

| Property      | Attribute      | Description                                                    | Type                                          | Default               |
| ------------- | -------------- | -------------------------------------------------------------- | --------------------------------------------- | --------------------- |
| `alt`         | `alt`          | Descripción de la imagen (nombre accesible del recortador).    | `string`                                      | `''`                  |
| `aspect`      | `aspect`       | Proporción: `free`, `1:1`, `4:5`, `16:9`…                      | `string`                                      | `'free'`              |
| `aspects`     | `aspects`      | Proporciones que se ofrecen en la barra (vacío: sin selector). | `string`                                      | `'free,1:1,4:5,16:9'` |
| `height`      | `height`       | Alto del área de trabajo.                                      | `string`                                      | `'360px'`             |
| `minSize`     | `min-size`     | Tamaño mínimo del recorte en píxeles de la imagen.             | `number`                                      | `32`                  |
| `outputType`  | `output-type`  | Formato del resultado.                                         | `"image/jpeg" \| "image/png" \| "image/webp"` | `'image/jpeg'`        |
| `outputWidth` | `output-width` | Ancho del resultado en píxeles (0: el del recorte).            | `number`                                      | `0`                   |
| `quality`     | `quality`      | Calidad (0–1) para JPEG y WebP.                                | `number`                                      | `0.9`                 |
| `src`         | `src`          | Imagen que se recorta (URL, data URL o blob URL).              | `string`                                      | `undefined`           |
| `toolbar`     | `toolbar`      | Muestra los botones de girar, voltear y restablecer.           | `boolean`                                     | `true`                |


## Events

| Event        | Description                                        | Type                                              |
| ------------ | -------------------------------------------------- | ------------------------------------------------- |
| `samiChange` | Al soltar el marco, girar o cambiar la proporción. | `CustomEvent<CropArea>`                           |
| `samiLoad`   | Imagen cargada.                                    | `CustomEvent<{ width: number; height: number; }>` |


## Methods

### `flip() => Promise<void>`

Voltea en horizontal.

#### Returns

Type: `Promise<void>`



### `getCanvas() => Promise<HTMLCanvasElement | null>`

Lienzo con el recorte (escalado a `output-width` si se indica).

#### Returns

Type: `Promise<HTMLCanvasElement>`



### `getCropArea() => Promise<CropArea>`

Zona recortada actual.

#### Returns

Type: `Promise<CropArea>`



### `reset() => Promise<void>`

Quita el giro, el volteo y vuelve al marco inicial.

#### Returns

Type: `Promise<void>`



### `rotate(deg?: number) => Promise<void>`

Gira 90° (o −90°).

#### Parameters

| Name  | Type     | Description |
| ----- | -------- | ----------- |
| `deg` | `number` |             |

#### Returns

Type: `Promise<void>`



### `toBlob(type?: string, quality?: number) => Promise<Blob | null>`

Recorte como Blob.

#### Parameters

| Name      | Type     | Description |
| --------- | -------- | ----------- |
| `type`    | `string` |             |
| `quality` | `number` |             |

#### Returns

Type: `Promise<Blob>`



### `toDataURL(type?: string, quality?: number) => Promise<string>`

Recorte como data URL.

#### Parameters

| Name      | Type     | Description |
| --------- | -------- | ----------- |
| `type`    | `string` |             |
| `quality` | `number` |             |

#### Returns

Type: `Promise<string>`




## Dependencies

### Depends on

- [sami-segmented](../../molecules/segmented)
- [sami-button](../../atoms/button)
- [sami-spinner](../../atoms/spinner)

### Graph
```mermaid
graph TD;
  sami-image-cropper --> sami-segmented
  sami-image-cropper --> sami-button
  sami-image-cropper --> sami-spinner
  sami-segmented --> sami-icon
  sami-button --> sami-icon
  style sami-image-cropper fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
