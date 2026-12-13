# sami-language-switcher



<!-- Auto Generated Below -->


## Overview

Selector de idioma (español, inglés, portugués). Cambia `<html lang>` y vuelve
a pintar los componentes de SAMI al momento; con `storage-key` recuerda la
elección. Si la página tiene sus propios textos, escucha `samiChange` (o usa
`reload`) para traducirlos.

```html
<sami-language-switcher storage-key="sami-lang"></sami-language-switcher>
```

## Usage

### Html

```html
<sami-language-switcher storage-key="mi-app-lang"></sami-language-switcher>

<script>
  document.querySelector('sami-language-switcher').addEventListener('samiChange', e => {
    console.log('idioma', e.detail.value); // es | en | pt
  });
</script>
```

Solo dos idiomas: `languages="es,en"`. Con `apply="false"` solo emite el evento (útil si tu framework gestiona el idioma).



## Properties

| Property     | Attribute     | Description                                                                                       | Type                 | Default              |
| ------------ | ------------- | ------------------------------------------------------------------------------------------------- | -------------------- | -------------------- |
| `apply`      | `apply`       | Aplica el idioma a la página (`<html lang>` + repintado). Desactívalo para solo emitir el evento. | `boolean`            | `true`               |
| `languages`  | `languages`   | Idiomas ofrecidos (códigos separados por comas o array).                                          | `string \| string[]` | `['es', 'en', 'pt']` |
| `reload`     | `reload`      | Recarga la página tras cambiar (para páginas con textos propios).                                 | `boolean`            | `false`              |
| `showName`   | `show-name`   | Muestra el nombre del idioma además del código.                                                   | `boolean`            | `false`              |
| `storageKey` | `storage-key` | Guarda la elección en `localStorage` y la aplica al cargar.                                       | `string`             | `undefined`          |
| `value`      | `value`       | Idioma actual. Por defecto, el de `<html lang>`.                                                  | `string`             | `undefined`          |


## Events

| Event        | Description          | Type                              |
| ------------ | -------------------- | --------------------------------- |
| `samiChange` | Al elegir un idioma. | `CustomEvent<{ value: string; }>` |


## Dependencies

### Depends on

- [sami-popover](../popover)
- [sami-icon](../../atoms/icon)
- [sami-menu-item](../menu-item)

### Graph
```mermaid
graph TD;
  sami-language-switcher --> sami-popover
  sami-language-switcher --> sami-icon
  sami-language-switcher --> sami-menu-item
  sami-menu-item --> sami-icon
  style sami-language-switcher fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
