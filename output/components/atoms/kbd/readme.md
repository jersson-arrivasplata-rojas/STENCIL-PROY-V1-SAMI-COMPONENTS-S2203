# sami-kbd



<!-- Auto Generated Below -->


## Overview

Atajo de teclado. Con `shortcut="mod+k"` muestra ⌘K en Mac y Ctrl K en el resto.

## Properties

| Property   | Attribute  | Description                                                                          | Type     | Default     |
| ---------- | ---------- | ------------------------------------------------------------------------------------ | -------- | ----------- |
| `shortcut` | `shortcut` | Atajo con modificadores: "mod+k", "shift+enter"… `mod` = ⌘ en Mac, Ctrl en el resto. | `string` | `undefined` |


## Slots

| Slot | Description                                        |
| ---- | -------------------------------------------------- |
|      | Texto libre de la tecla (si no se usa `shortcut`). |


## Dependencies

### Used by

 - [sami-command-palette](../../organims/command-palette)
 - [sami-search-button](../search-button)

### Graph
```mermaid
graph TD;
  sami-command-palette --> sami-kbd
  sami-search-button --> sami-kbd
  style sami-kbd fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
