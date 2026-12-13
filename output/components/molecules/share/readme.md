# sami-share



<!-- Auto Generated Below -->


## Overview

Compartir una página: botón «Compartir» que usa el menú del sistema
(`navigator.share`) cuando existe, o una lista de redes (WhatsApp,
Facebook, X, LinkedIn, Telegram, correo) y «Copiar enlace». `variant="buttons"`
muestra la lista siempre a la vista.

## Properties

| Property   | Attribute   | Description                                                                                 | Type                  | Default                                              |
| ---------- | ----------- | ------------------------------------------------------------------------------------------- | --------------------- | ---------------------------------------------------- |
| `iconOnly` | `icon-only` | Botón solo con icono.                                                                       | `boolean`             | `false`                                              |
| `label`    | `label`     | Texto del botón.                                                                            | `string`              | `undefined`                                          |
| `native`   | `native`    | Usa el menú del sistema si existe (solo `menu`).                                            | `boolean`             | `true`                                               |
| `networks` | `networks`  | Redes (lista separada por comas). Acepta también las añadidas con `registerShareNetwork()`. | `string`              | `'whatsapp,facebook,x,linkedin,telegram,email,copy'` |
| `text`     | `text`      | Título o texto que acompaña al enlace.                                                      | `string`              | `undefined`                                          |
| `url`      | `url`       | Dirección (por defecto, la de la página).                                                   | `string`              | `undefined`                                          |
| `variant`  | `variant`   | `menu` (botón con panel) o `buttons` (lista a la vista).                                    | `"buttons" \| "menu"` | `'menu'`                                             |


## Events

| Event       | Description            | Type                                                                                |
| ----------- | ---------------------- | ----------------------------------------------------------------------------------- |
| `samiShare` | Al compartir o copiar. | `CustomEvent<{ network: (string & {}) \| "native" \| ShareNetwork; url: string; }>` |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)
- [sami-popover](../popover)
- [sami-toaster](../toaster)

### Graph
```mermaid
graph TD;
  sami-share --> sami-icon
  sami-share --> sami-button
  sami-share --> sami-popover
  sami-share --> sami-toaster
  sami-button --> sami-icon
  sami-toaster --> sami-icon
  sami-toaster --> sami-button
  style sami-share fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
