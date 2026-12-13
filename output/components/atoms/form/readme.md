# sami-form



<!-- Auto Generated Below -->


## Overview

Formulario. Al enviarlo valida sus campos SAMI (`checkValidity()`), marca en rojo
los que tienen error y enfoca el primero.

`validation` fija cómo se comportan sus campos tras ese primer intento:
- `proactive` (por defecto): el error desaparece solo en cuanto el valor es correcto;
- `reactive`: el error se queda hasta volver a enviar.

Con `action`, si todo es válido se envía como un formulario normal; sin `action`
solo emite `samiSubmit` (para enviarlo por código).

## Usage

### Angular

```html
<!-- Tag Card With Number -->
<sami-card-tag text="1"></sami-card-tag>
```



## Properties

| Property     | Attribute    | Description                                                                                            | Type                        | Default       |
| ------------ | ------------ | ------------------------------------------------------------------------------------------------------ | --------------------------- | ------------- |
| `validation` | `validation` | Cómo validan sus campos tras el primer envío: `proactive` (al escribir) o `reactive` (solo al enviar). | `"proactive" \| "reactive"` | `'proactive'` |


## Events

| Event         | Description                                           | Type                              |
| ------------- | ----------------------------------------------------- | --------------------------------- |
| `samiInvalid` | Al enviar con errores: cuántos campos no son válidos. | `CustomEvent<{ count: number; }>` |
| `samiSubmit`  | Al enviar: si es válido y los valores por `name`.     | `CustomEvent<FormSubmitDetail>`   |


## Methods

### `getValues() => Promise<Record<string, string | string[]>>`

Valores del formulario por `name`.

#### Returns

Type: `Promise<Record<string, string | string[]>>`



### `resetValidation() => Promise<void>`

Quita los errores calculados de todos los campos (p. ej. al vaciar el formulario).

#### Returns

Type: `Promise<void>`



### `validate() => Promise<boolean>`

Valida todos los campos, marca los errores y enfoca el primero. Devuelve si todo es válido.

#### Returns

Type: `Promise<boolean>`




## Slots

| Slot | Description      |
| ---- | ---------------- |
|      | The default slot |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
