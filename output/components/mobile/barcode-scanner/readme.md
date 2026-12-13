# sami-barcode-scanner



<!-- Auto Generated Below -->


## Overview

Lector de códigos QR y de barras con la cámara.
Usa, por orden: el plugin nativo `BarcodeScanner` de Capacitor (ML Kit) si está instalado;
la API `BarcodeDetector` del navegador (Chrome y Edge en Android, Chrome en escritorio y
Safari 17+ con la opción activada); y, si no hay ninguna, deja leer el código de una foto o
escribirlo a mano. Pide permiso de cámara solo al pulsar «Activar cámara» y la apaga al leer,
al detenerla o al salir de la página.

## Properties

| Property     | Attribute    | Description                                                             | Type                      | Default                                                                                                   |
| ------------ | ------------ | ----------------------------------------------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------- |
| `continuous` | `continuous` | Sigue leyendo después de cada código (si no, se detiene en el primero). | `boolean`                 | `false`                                                                                                   |
| `facing`     | `facing`     | Cámara: trasera (`environment`) o frontal (`user`).                     | `"environment" \| "user"` | `'environment'`                                                                                           |
| `formats`    | `formats`    | Formatos que se buscan: JSON o array (`qr_code`, `ean_13`…).            | `string \| string[]`      | `['qr_code', 'ean_13', 'ean_8', 'code_128', 'code_39', 'upc_a', 'upc_e', 'itf', 'data_matrix', 'pdf417']` |
| `label`      | `label`      | Nombre accesible del lector.                                            | `string`                  | `undefined`                                                                                               |
| `manual`     | `manual`     | Muestra el campo para escribir el código a mano.                        | `boolean`                 | `true`                                                                                                    |


## Events

| Event           | Description                                          | Type                               |
| --------------- | ---------------------------------------------------- | ---------------------------------- |
| `samiScan`      | Se emite al leer un código.                          | `CustomEvent<ScanResult>`          |
| `samiScanError` | Se emite si no se pudo usar la cámara: `{ reason }`. | `CustomEvent<{ reason: string; }>` |


## Methods

### `scanImage(file: Blob) => Promise<ScanResult | null>`

Lee el código de una imagen (archivo o blob). Devuelve el resultado o `null`.

#### Parameters

| Name   | Type   | Description |
| ------ | ------ | ----------- |
| `file` | `Blob` |             |

#### Returns

Type: `Promise<ScanResult>`



### `start() => Promise<void>`

Activa la cámara y empieza a leer.

#### Returns

Type: `Promise<void>`



### `stop() => Promise<void>`

Apaga la cámara.

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-barcode-scanner --> sami-icon
  sami-barcode-scanner --> sami-button
  sami-button --> sami-icon
  style sami-barcode-scanner fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
