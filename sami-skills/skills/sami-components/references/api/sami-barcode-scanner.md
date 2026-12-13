<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-barcode-scanner>` — Lector de códigos

**Barcode scanner** · *Leitor de códigos* · Categoría: Móvil e híbridas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-barcode-scanner.html

Lector de códigos QR y de barras con la cámara.
Usa, por orden: el plugin nativo `BarcodeScanner` de Capacitor (ML Kit) si está instalado;
la API `BarcodeDetector` del navegador (Chrome y Edge en Android, Chrome en escritorio y
Safari 17+ con la opción activada); y, si no hay ninguna, deja leer el código de una foto o
escribirlo a mano. Pide permiso de cámara solo al pulsar «Activar cámara» y la apaga al leer,
al detenerla o al salir de la página.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `continuous` | `continuous` | `boolean` | `false` | Sigue leyendo después de cada código (si no, se detiene en el primero). |
| `facing` | `facing` | `"environment" \| "user"` | `'environment'` | Cámara: trasera (`environment`) o frontal (`user`). |
| `formats` | `formats` | `string \| string[]` | `['qr_code', 'ean_13', 'ean_8', 'code_128', 'code_39', 'upc_a', 'upc_e', 'itf', 'data_matrix', 'pdf417']` | Formatos que se buscan: JSON o array (`qr_code`, `ean_13`…). |
| `label` | `label` | `string` | — | Nombre accesible del lector. |
| `manual` | `manual` | `boolean` | `true` | Muestra el campo para escribir el código a mano. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiScan` | `ScanResult` | Se emite al leer un código. |
| `samiScanError` | `{ reason: string; }` | Se emite si no se pudo usar la cámara: `{ reason }`. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-barcode-scanner')`.

| Método | Firma | Descripción |
|---|---|---|
| `scanImage` | `scanImage(file: Blob) => Promise<ScanResult \| null>` | Lee el código de una imagen (archivo o blob). Devuelve el resultado o `null`. |
| `start` | `start() => Promise<void>` | Activa la cámara y empieza a leer. |
| `stop` | `stop() => Promise<void>` | Apaga la cámara. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ScanResult`

```ts
export interface ScanResult {
  /** Texto del código. */
  value: string;
  /** Formato: `qr_code`, `ean_13`, `code_128`… */
  format: string;
  /** De dónde salió: cámara, foto, plugin nativo o escrito a mano. */
  source: 'camera' | 'image' | 'native' | 'manual';
}
```

## Usa por dentro

`sami-icon`, `sami-button`
