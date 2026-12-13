# sami-offline-banner



<!-- Auto Generated Below -->


## Overview

Aviso sin conexión: aparece cuando el dispositivo se queda sin red y, al volver,
dice «Conexión recuperada» unos segundos. Usa el plugin `Network` de Capacitor si está
instalado y, si no, los eventos `online` y `offline` del navegador. Se anuncia a los
lectores de pantalla. Con `position="inline"` queda donde lo pongas.

## Properties

| Property         | Attribute         | Description                                                   | Type                            | Default     |
| ---------------- | ----------------- | ------------------------------------------------------------- | ------------------------------- | ----------- |
| `offlineText`    | `offline-text`    | Texto sin conexión.                                           | `string`                        | `undefined` |
| `onlineDuration` | `online-duration` | Cuánto se ve «Conexión recuperada» (ms; 0 para no mostrarlo). | `number`                        | `3000`      |
| `onlineText`     | `online-text`     | Texto al recuperar la conexión.                               | `string`                        | `undefined` |
| `position`       | `position`        | Dónde se muestra.                                             | `"bottom" \| "inline" \| "top"` | `'top'`     |


## Events

| Event               | Description                        | Type                                |
| ------------------- | ---------------------------------- | ----------------------------------- |
| `samiNetworkChange` | Se emite al cambiar: `{ online }`. | `CustomEvent<{ online: boolean; }>` |


## Methods

### `isOnline() => Promise<boolean>`

Hay conexión.

#### Returns

Type: `Promise<boolean>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-offline-banner --> sami-icon
  style sami-offline-banner fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
