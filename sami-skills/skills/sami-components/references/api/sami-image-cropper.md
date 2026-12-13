<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-image-cropper>` — Recortador de imágenes

**Image cropper** · *Recortador de imagens* · Categoría: Medios e imágenes · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-image-cropper.html

Recortador de imágenes: arrastra el marco o sus tiradores para elegir la zona,
con proporción fija (1:1, 4:5, 16:9…) o libre, giro de 90°, volteo y restablecer.
Con teclado: flechas mueven el marco y Mayús + flechas cambian su tamaño.

El resultado se obtiene con `toBlob()`, `toDataURL()` o `getCanvas()` (con
`output-width` para escalarlo). Las imágenes de otro dominio necesitan CORS.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `alt` | `alt` | `string` | `''` | Descripción de la imagen (nombre accesible del recortador). |
| `aspect` | `aspect` | `string` | `'free'` | Proporción: `free`, `1:1`, `4:5`, `16:9`… |
| `aspects` | `aspects` | `string` | `'free,1:1,4:5,16:9'` | Proporciones que se ofrecen en la barra (vacío: sin selector). |
| `height` | `height` | `string` | `'360px'` | Alto del área de trabajo. |
| `min-size` | `minSize` | `number` | `32` | Tamaño mínimo del recorte en píxeles de la imagen. |
| `output-type` | `outputType` | `"image/jpeg" \| "image/png" \| "image/webp"` | `'image/jpeg'` | Formato del resultado. |
| `output-width` | `outputWidth` | `number` | `0` | Ancho del resultado en píxeles (0: el del recorte). |
| `quality` | `quality` | `number` | `0.9` | Calidad (0–1) para JPEG y WebP. |
| `src` | `src` | `string` | — | Imagen que se recorta (URL, data URL o blob URL). |
| `toolbar` | `toolbar` | `boolean` | `true` | Muestra los botones de girar, voltear y restablecer. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `CropArea` | Al soltar el marco, girar o cambiar la proporción. |
| `samiLoad` | `{ width: number; height: number; }` | Imagen cargada. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-image-cropper')`.

| Método | Firma | Descripción |
|---|---|---|
| `flip` | `flip() => Promise<void>` | Voltea en horizontal. |
| `getCanvas` | `getCanvas() => Promise<HTMLCanvasElement \| null>` | Lienzo con el recorte (escalado a `output-width` si se indica). |
| `getCropArea` | `getCropArea() => Promise<CropArea>` | Zona recortada actual. |
| `reset` | `reset() => Promise<void>` | Quita el giro, el volteo y vuelve al marco inicial. |
| `rotate` | `rotate(deg?: number) => Promise<void>` | Gira 90° (o −90°). |
| `toBlob` | `toBlob(type?: string, quality?: number) => Promise<Blob \| null>` | Recorte como Blob. |
| `toDataURL` | `toDataURL(type?: string, quality?: number) => Promise<string>` | Recorte como data URL. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `CropArea`

```ts
export interface CropArea {
  /** Píxeles de la imagen (ya girada o volteada). */
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  flipped: boolean;
}
```

## Usa por dentro

`sami-segmented`, `sami-button`, `sami-spinner`
