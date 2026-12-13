# sami-install-banner



<!-- Auto Generated Below -->


## Overview

Banner para instalar la web como app (PWA). En Chrome, Edge y Samsung Internet usa el
aviso de instalación del navegador (`beforeinstallprompt`); en iPhone y iPad, donde no
existe, explica cómo hacerlo: «Compartir» y «Agregar a inicio». No sale si la app ya
está instalada o corre dentro de Capacitor o Cordova, ni durante `snooze-days` días
después de cerrarlo.

## Properties

| Property      | Attribute     | Description                                                                         | Type                            | Default                 |
| ------------- | ------------- | ----------------------------------------------------------------------------------- | ------------------------------- | ----------------------- |
| `description` | `description` | Texto bajo el nombre.                                                               | `string`                        | `undefined`             |
| `heading`     | `heading`     | Nombre de la app.                                                                   | `string`                        | `undefined`             |
| `icon`        | `icon`        | Icono de la app (URL).                                                              | `string`                        | `undefined`             |
| `position`    | `position`    | Dónde se muestra.                                                                   | `"bottom" \| "inline" \| "top"` | `'bottom'`              |
| `preview`     | `preview`     | Muéstralo aunque no haya aviso del navegador (para probarlo o en la documentación). | `boolean`                       | `false`                 |
| `snoozeDays`  | `snooze-days` | Días sin volver a mostrarlo después de cerrarlo.                                    | `number`                        | `14`                    |
| `storageKey`  | `storage-key` | Clave en localStorage para recordar que se cerró.                                   | `string`                        | `'sami-install-banner'` |


## Events

| Event         | Description                                                               | Type                                |
| ------------- | ------------------------------------------------------------------------- | ----------------------------------- |
| `samiDismiss` | Se emite al cerrar el banner.                                             | `CustomEvent<void>`                 |
| `samiInstall` | Resultado de instalar: `{ outcome: 'accepted' \| 'dismissed' \| 'ios' }`. | `CustomEvent<{ outcome: string; }>` |


## Methods

### `dismiss() => Promise<void>`

Cierra el banner y lo pospone `snooze-days` días.

#### Returns

Type: `Promise<void>`



### `install() => Promise<void>`

Abre el aviso de instalación (o las instrucciones en iOS).

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-install-banner --> sami-icon
  sami-install-banner --> sami-button
  sami-button --> sami-icon
  style sami-install-banner fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
