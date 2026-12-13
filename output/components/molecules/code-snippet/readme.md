# sami-code-snippet



<!-- Auto Generated Below -->


## Overview

Cuadro de código para copiar y pegar: «Cómo usarlo» en la documentación,
la galería y las demos. Resalta HTML, JS/TS, CSS, JSON y comandos sin usar
`innerHTML` (el código se pinta siempre como texto).

El código sale de `code` o de hijos `<script type="text/plain">` (uno por
pestaña, con `data-label` y `data-language`): así el HTML de ejemplo se escribe
tal cual, sin escapar, y no se ejecuta ni se pinta.

```html
<sami-code-snippet>
  <script type="text/plain" data-language="html">
    <sami-button label="Guardar"></sami-button>
  </script>
</sami-code-snippet>
```

Dentro de esos `<script>`, escribe `<\/script>` para mostrar un cierre de script.

Con `collapsible` va plegado en un `<details>` (por defecto en la galería).

## Usage

### Html

Un solo bloque:

```html
<sami-code-snippet language="js" heading="Cambiar de idioma">
  <script type="text/plain">import { setLocale } from '@jersson-arrivasplata-rojas/sami';
setLocale('pt');</script>
</sami-code-snippet>
```

Varias pestañas, plegable:

```html
<sami-code-snippet heading="Instalación" collapsible>
  <script type="text/plain" data-label="npm" data-language="shell">npm install @jersson-arrivasplata-rojas/sami</script>
  <script type="text/plain" data-label="HTML" data-language="html"><sami-button variant="primary">Hola</sami-button></script>
</sami-code-snippet>
```

Por JavaScript: `snippet.code = '<sami-badge>Nuevo</sami-badge>'`. Con `format`, el HTML se ordena una etiqueta por línea. Dentro de `<script type="text/plain">` escribe `<\/script>` para cerrar un script de ejemplo.



## Properties

| Property      | Attribute      | Description                                                                 | Type      | Default     |
| ------------- | -------------- | --------------------------------------------------------------------------- | --------- | ----------- |
| `code`        | `code`         | Código (si no se usan hijos `<script type="text/plain">`).                  | `string`  | `undefined` |
| `collapsible` | `collapsible`  | Plegable (`<details>`).                                                     | `boolean` | `false`     |
| `format`      | `format`       | Ordena el HTML (una etiqueta por línea): útil con HTML generado por código. | `boolean` | `false`     |
| `heading`     | `heading`      | Título. Por defecto «Cómo usarlo».                                          | `string`  | `undefined` |
| `language`    | `language`     | Lenguaje de `code`.                                                         | `string`  | `'html'`    |
| `lineNumbers` | `line-numbers` | Números de línea.                                                           | `boolean` | `false`     |
| `maxHeight`   | `max-height`   | Alto máximo del código antes de desplazarse (CSS).                          | `string`  | `'360px'`   |
| `open`        | `open`         | Abierto, si es plegable.                                                    | `boolean` | `false`     |


## Events

| Event      | Description                            | Type                  |
| ---------- | -------------------------------------- | --------------------- |
| `samiCopy` | Al copiar; detalle: el código copiado. | `CustomEvent<string>` |


## Methods

### `getCode() => Promise<string>`

Código de la pestaña visible.

#### Returns

Type: `Promise<string>`



### `refresh() => Promise<void>`

Vuelve a leer los `<script type="text/plain">` hijos (si cambian).

#### Returns

Type: `Promise<void>`




## Dependencies

### Used by

 - [sami-theme-editor](../../organims/theme-editor)

### Depends on

- [sami-copy-button](../../atoms/copy-button)
- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-code-snippet --> sami-copy-button
  sami-code-snippet --> sami-icon
  sami-copy-button --> sami-button
  sami-button --> sami-icon
  sami-theme-editor --> sami-code-snippet
  style sami-code-snippet fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
