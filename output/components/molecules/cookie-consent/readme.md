# sami-cookie-consent



<!-- Auto Generated Below -->


## Overview

Aviso de cookies: «Aceptar todo», «Rechazar» (con la misma importancia
visual) y «Configurar» con un interruptor por categoría. Guarda la
decisión en `localStorage` y no vuelve a salir; `reset()` lo reabre (p. ej.
desde un enlace «Preferencias de cookies» en el pie). No bloquea la página.

## Properties

| Property     | Attribute     | Description                                               | Type                         | Default                 |
| ------------ | ------------- | --------------------------------------------------------- | ---------------------------- | ----------------------- |
| `categories` | `categories`  | Categorías (array o JSON).                                | `CookieCategory[] \| string` | `[]`                    |
| `heading`    | `heading`     | Título.                                                   | `string`                     | `undefined`             |
| `message`    | `message`     | Texto.                                                    | `string`                     | `undefined`             |
| `open`       | `open`        | Visible (se abre solo si no hay decisión guardada).       | `boolean`                    | `false`                 |
| `policyHref` | `policy-href` | Enlace a la política de cookies.                          | `string`                     | `undefined`             |
| `storageKey` | `storage-key` | Clave en `localStorage`.                                  | `string`                     | `'sami-cookie-consent'` |
| `variant`    | `variant`     | `bar` (franja inferior) o `card` (tarjeta en la esquina). | `"bar" \| "card"`            | `'bar'`                 |


## Events

| Event         | Description             | Type                              |
| ------------- | ----------------------- | --------------------------------- |
| `samiConsent` | Al guardar la decisión. | `CustomEvent<CookieConsentValue>` |


## Methods

### `getConsent() => Promise<CookieConsentValue | null>`

Decisión guardada (o `null`).

#### Returns

Type: `Promise<CookieConsentValue>`



### `reset(configure?: boolean) => Promise<void>`

Borra la decisión y vuelve a mostrar el aviso con la configuración abierta.

#### Parameters

| Name        | Type      | Description |
| ----------- | --------- | ----------- |
| `configure` | `boolean` |             |

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-switch](../../atoms/fields/switch)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-cookie-consent --> sami-switch
  sami-cookie-consent --> sami-button
  sami-button --> sami-icon
  style sami-cookie-consent fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
