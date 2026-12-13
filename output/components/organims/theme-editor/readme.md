# sami-theme-editor



<!-- Auto Generated Below -->


## Overview

Editor de tema completo (UI theme): marca, fondos, estados, barra lateral,
tipografía, tamaño de letra, radios, bordes, sombras, densidad, animaciones y
tokens sueltos. Con `preview`, una pantalla de ejemplo en claro u oscuro. Cada cambio
reescribe los tokens de SAMI y se ve al momento en toda la página (o solo en
`target`). Exporta solo lo cambiado o el tema completo, en CSS, JavaScript o JSON,
con las instrucciones para aplicarlo.

Con `persist` guarda el tema en localStorage y lo recupera al volver.

## Usage

### Html

```html
<!-- Toda la página; guarda el tema en localStorage y lo recupera al volver -->
<sami-theme-editor heading="Tema de la interfaz" persist="mi-app-tema"></sami-theme-editor>

<!-- Solo un bloque, partiendo de un tema -->
<sami-theme-editor target=".vista-previa" value='{"brand":"#0f766e","radius":14}'></sami-theme-editor>

<script>
  document.querySelector('sami-theme-editor').addEventListener('samiThemeChange', e => {
    console.log(e.detail.changes, e.detail.css);
  });
</script>
```

Sin el editor, con JavaScript:

```js
import { applyTheme, themeCss, restoreTheme } from '@jersson-arrivasplata-rojas/sami';

applyTheme({ brand: '#7c3aed', neutral: 'warm', radius: 14, font: 'Georgia, serif', density: 0.9 });
const css = themeCss({ brand: '#7c3aed' }, { full: true }); // todos los tokens
restoreTheme('mi-app-tema');                                 // el que guardó el editor
```



## Properties

| Property   | Attribute   | Description                                                                         | Type                    | Default        |
| ---------- | ----------- | ----------------------------------------------------------------------------------- | ----------------------- | -------------- |
| `fileName` | `file-name` | Nombre del archivo exportado (sin extensión).                                       | `string`                | `'sami-theme'` |
| `heading`  | `heading`   | Título del editor.                                                                  | `string`                | `undefined`    |
| `live`     | `live`      | Aplica cada cambio al momento. Con `false`, solo emite `samiThemeChange` y exporta. | `boolean`               | `true`         |
| `persist`  | `persist`   | Clave de localStorage para guardar y recuperar el tema.                             | `string`                | `undefined`    |
| `presets`  | `presets`   | Muestra los temas de partida.                                                       | `boolean`               | `true`         |
| `preview`  | `preview`   | Muestra al lado una pantalla de ejemplo (en claro u oscuro) que cambia con el tema. | `boolean`               | `false`        |
| `target`   | `target`    | Dónde se aplica: `:root` (toda la página, por defecto) o un selector CSS.           | `string`                | `':root'`      |
| `value`    | `value`     | Tema inicial: objeto `ThemeConfig` o JSON.                                          | `ThemeConfig \| string` | `{}`           |


## Events

| Event             | Description                  | Type                             |
| ----------------- | ---------------------------- | -------------------------------- |
| `samiThemeChange` | Cada vez que cambia el tema. | `CustomEvent<ThemeChangeDetail>` |


## Methods

### `getConfig() => Promise<ThemeConfig>`

Configuración actual (lo cambiado).

#### Returns

Type: `Promise<ThemeConfig>`



### `getCss(full?: boolean) => Promise<string>`

CSS del tema: solo los cambios o, con `full`, todos los tokens.

#### Parameters

| Name   | Type      | Description |
| ------ | --------- | ----------- |
| `full` | `boolean` |             |

#### Returns

Type: `Promise<string>`



### `reset() => Promise<void>`

Vuelve al tema de SAMI.

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-color-picker](../../atoms/fields/color-picker)
- [sami-button](../../atoms/button)
- [sami-range](../../atoms/fields/range)
- [sami-segmented](../../molecules/segmented)
- [sami-textarea](../../atoms/fields/textarea)
- [sami-icon](../../atoms/icon)
- [sami-text-field](../../atoms/fields/text-field)
- [sami-select](../../atoms/fields/select)
- [sami-switch](../../atoms/fields/switch)
- [sami-checkbox](../../atoms/fields/checkbox)
- [sami-progress](../../atoms/progress)
- [sami-badge](../../atoms/badge)
- [sami-alert](../../molecules/alert)
- [sami-code-snippet](../../molecules/code-snippet)

### Graph
```mermaid
graph TD;
  sami-theme-editor --> sami-color-picker
  sami-theme-editor --> sami-button
  sami-theme-editor --> sami-range
  sami-theme-editor --> sami-segmented
  sami-theme-editor --> sami-textarea
  sami-theme-editor --> sami-icon
  sami-theme-editor --> sami-text-field
  sami-theme-editor --> sami-select
  sami-theme-editor --> sami-switch
  sami-theme-editor --> sami-checkbox
  sami-theme-editor --> sami-progress
  sami-theme-editor --> sami-badge
  sami-theme-editor --> sami-alert
  sami-theme-editor --> sami-code-snippet
  sami-color-picker --> sami-icon
  sami-color-picker --> sami-button
  sami-button --> sami-icon
  sami-segmented --> sami-icon
  sami-textarea --> sami-icon
  sami-text-field --> sami-icon
  sami-select --> sami-icon
  sami-select --> sami-action-sheet
  sami-action-sheet --> sami-icon
  sami-checkbox --> sami-icon
  sami-badge --> sami-icon
  sami-alert --> sami-icon
  sami-alert --> sami-button
  sami-code-snippet --> sami-icon
  sami-code-snippet --> sami-copy-button
  sami-copy-button --> sami-button
  style sami-theme-editor fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
