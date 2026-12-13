# sami-toaster



<!-- Auto Generated Below -->


## Overview

Contenedor de avisos temporales. Úsalo con la API `toast` / `window.samiToast`.
- Avisos breves para resultados de acciones; los errores de campo van junto al campo.
- Pausa al pasar el puntero o enfocar; Esc no los cierra (no roban foco).
- Región aria-live: polite (danger, critical, failed y forbidden usan assertive).
- `tone` acepta cualquier estado de utils/status; los que están en curso
  (processing, loading) no se cierran solos hasta que se actualizan.

## Properties

| Property   | Attribute  | Description                         | Type                                               | Default          |
| ---------- | ---------- | ----------------------------------- | -------------------------------------------------- | ---------------- |
| `max`      | `max`      | Máximo de avisos visibles a la vez. | `number`                                           | `3`              |
| `position` | `position` | Posición en pantalla.               | `"bottom-center" \| "bottom-right" \| "top-right"` | `'bottom-right'` |


## Methods

### `dismiss(id: number) => Promise<void>`

Cierra un aviso por id.

#### Parameters

| Name | Type     | Description |
| ---- | -------- | ----------- |
| `id` | `number` |             |

#### Returns

Type: `Promise<void>`



### `present(opts: ToastOptions) => Promise<number>`

Muestra un aviso. Devuelve su id.

#### Parameters

| Name   | Type           | Description |
| ------ | -------------- | ----------- |
| `opts` | `ToastOptions` |             |

#### Returns

Type: `Promise<number>`



### `update(id: number, opts: Partial<ToastOptions>) => Promise<void>`

Cambia un aviso abierto y reinicia su cuenta atrás (p. ej. de «Importando…» a «Importado»).

#### Parameters

| Name   | Type                                                                                                                               | Description |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `id`   | `number`                                                                                                                           |             |
| `opts` | `{ title?: string; description?: string; tone?: ToastTone; duration?: number; action?: { label: string; onClick: () => void; }; }` |             |

#### Returns

Type: `Promise<void>`




## Dependencies

### Used by

 - [sami-share](../share)

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-toaster --> sami-icon
  sami-toaster --> sami-button
  sami-button --> sami-icon
  sami-share --> sami-toaster
  style sami-toaster fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
