# sami-onboarding



<!-- Auto Generated Below -->


## Overview

Pantallas de bienvenida: diapositivas a pantalla completa que se pasan deslizando,
con los puntos de avance y los botones Omitir, Siguiente y Empezar. Con `storage-key`
se recuerda que ya se vieron y no vuelven a salir (`reset()` las muestra otra vez).
Con teclado: ← → cambian de diapositiva y Esc omite.

## Properties

| Property     | Attribute     | Description                                                            | Type                          | Default     |
| ------------ | ------------- | ---------------------------------------------------------------------- | ----------------------------- | ----------- |
| `doneLabel`  | `done-label`  | Texto del último botón.                                                | `string`                      | `undefined` |
| `open`       | `open`        | Abierta. Con `storage-key`, se abre sola la primera vez.               | `boolean`                     | `false`     |
| `slides`     | `slides`      | Diapositivas: JSON o array de `{ title, text?, icon?, image?, alt? }`. | `OnboardingSlide[] \| string` | `[]`        |
| `storageKey` | `storage-key` | Clave en localStorage para no repetir las pantallas.                   | `string`                      | `undefined` |


## Events

| Event       | Description                                      | Type                                 |
| ----------- | ------------------------------------------------ | ------------------------------------ |
| `samiDone`  | Se emite al terminar: `{ skipped }`.             | `CustomEvent<{ skipped: boolean; }>` |
| `samiSlide` | Se emite al cambiar de diapositiva: `{ index }`. | `CustomEvent<{ index: number; }>`    |


## Methods

### `present() => Promise<void>`

Muestra las pantallas.

#### Returns

Type: `Promise<void>`



### `reset() => Promise<void>`

Olvida que se vieron (vuelven a salir con `storage-key`).

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-onboarding --> sami-icon
  sami-onboarding --> sami-button
  sami-button --> sami-icon
  style sami-onboarding fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
