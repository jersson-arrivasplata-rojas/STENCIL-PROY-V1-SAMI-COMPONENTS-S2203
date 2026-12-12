# sami-calculator



<!-- Auto Generated Below -->


## Overview

Calculadora: suma, resta, multiplicación, división, porcentaje y cambio de signo,
con precedencia (× ÷ antes que + −), sin `eval` y sin ruido de coma flotante.
Funciona con ratón, táctil y teclado (dígitos, + − * / x, %, Enter o =,
Retroceso y Esc), anuncia el resultado a los lectores de pantalla y usa el
separador decimal del idioma de la página.

`shuffle` activa el **teclado aleatorio**: los dígitos cambian de posición al
cargar (`load`) o tras cada pulsación (`press`), como en los teclados de banca
segura. Así, quien mire la pantalla o registre dónde se hace clic no puede
deducir los números.

## Usage

### Html

```html
<!-- Normal -->
<sami-calculator heading="Calculadora"></sami-calculator>

<!-- Teclado aleatorio: los dígitos cambian de lugar tras cada pulsación -->
<sami-calculator heading="Teclado aleatorio" shuffle="press"></sami-calculator>

<script>
  document.querySelector('sami-calculator').addEventListener('samiCalculate', e => {
    console.log(e.detail.expression, '=', e.detail.value); // «12 × 3 + 4» = 40
  });
</script>
```

- `shuffle="load"` mezcla los dígitos solo al abrir; `reshuffle()` los vuelve a mezclar.
- Teclado físico con el foco dentro: dígitos, `+ - * /` (o `x`), `%`, `Enter` o `=`, `Retroceso` y `Esc`.
- Sin `eval`: el motor (`calcEvaluate`, `calcPress`) también se exporta para usarlo sin el componente.



## Properties

| Property    | Attribute   | Description                                                                   | Type                         | Default     |
| ----------- | ----------- | ----------------------------------------------------------------------------- | ---------------------------- | ----------- |
| `heading`   | `heading`   | Título visible (opcional).                                                    | `string`                     | `undefined` |
| `keyboard`  | `keyboard`  | Acepta el teclado físico cuando el foco está dentro.                          | `boolean`                    | `true`      |
| `label`     | `label`     | Nombre accesible del grupo. Por defecto, «Calculadora».                       | `string`                     | `undefined` |
| `precision` | `precision` | Decimales máximos del resultado.                                              | `number`                     | `10`        |
| `shuffle`   | `shuffle`   | Teclado aleatorio: `off`, `load` (al cargar) o `press` (tras cada pulsación). | `"load" \| "off" \| "press"` | `'off'`     |
| `size`      | `size`      | Tamaño de las teclas.                                                         | `"lg" \| "md" \| "sm"`       | `'md'`      |
| `value`     | `value`     | Valor inicial.                                                                | `number`                     | `undefined` |


## Events

| Event           | Description                                                         | Type                            |
| --------------- | ------------------------------------------------------------------- | ------------------------------- |
| `samiCalculate` | Al pulsar «=».                                                      | `CustomEvent<CalculatorDetail>` |
| `samiInput`     | En cada cambio de la expresión (con la vista previa del resultado). | `CustomEvent<CalculatorDetail>` |


## Methods

### `clear() => Promise<void>`

Borra todo.

#### Returns

Type: `Promise<void>`



### `getValue() => Promise<number | null>`

Resultado actual (o la vista previa de la expresión).

#### Returns

Type: `Promise<number>`



### `reshuffle() => Promise<void>`

Vuelve a mezclar las teclas numéricas (solo con `shuffle`).

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-copy-button](../../atoms/copy-button)

### Graph
```mermaid
graph TD;
  sami-calculator --> sami-icon
  sami-calculator --> sami-copy-button
  sami-copy-button --> sami-button
  sami-button --> sami-icon
  style sami-calculator fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
