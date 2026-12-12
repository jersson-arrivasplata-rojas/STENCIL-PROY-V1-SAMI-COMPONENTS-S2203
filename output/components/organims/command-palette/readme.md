# sami-command-palette



<!-- Auto Generated Below -->


## Overview

Paleta de comandos / buscador global (⌘K o Ctrl K, o el buscador de <sami-topbar>).
Patrón combobox + listbox: ↑↓ mueven, Enter abre, Esc limpia y luego cierra.

## Properties

| Property      | Attribute     | Description                         | Type                      | Default                                 |
| ------------- | ------------- | ----------------------------------- | ------------------------- | --------------------------------------- |
| `hotkey`      | `hotkey`      | Atajo global ⌘K / Ctrl K.           | `boolean`                 | `true`                                  |
| `items`       | `items`       | Elementos buscables (array o JSON). | `CommandItem[] \| string` | `[]`                                    |
| `placeholder` | `placeholder` | Placeholder del campo.              | `string`                  | `'Busca páginas, informes y acciones…'` |


## Events

| Event        | Description                                                               | Type                       |
| ------------ | ------------------------------------------------------------------------- | -------------------------- |
| `samiSelect` | Se emite al elegir un elemento (si no tiene href, gestiona tú la acción). | `CustomEvent<CommandItem>` |


## Methods

### `hide() => Promise<void>`

Cierra la paleta.

#### Returns

Type: `Promise<void>`



### `show() => Promise<void>`

Abre la paleta.

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-kbd](../../atoms/kbd)

### Graph
```mermaid
graph TD;
  sami-command-palette --> sami-icon
  sami-command-palette --> sami-kbd
  style sami-command-palette fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
