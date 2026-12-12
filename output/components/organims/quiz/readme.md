# sami-quiz



<!-- Auto Generated Below -->


## Overview

Cuestionario o examen: una pregunta por pantalla (opción única, varias o
verdadero/falso), «Comprobar» con la respuesta correcta y la explicación,
progreso, y al final la nota, si aprueba (`pass-score`), el repaso de las
respuestas y «Intentar de nuevo». Con `feedback="end"` no corrige hasta el
final.

## Properties

| Property     | Attribute     | Description                                             | Type                       | Default     |
| ------------ | ------------- | ------------------------------------------------------- | -------------------------- | ----------- |
| `allowRetry` | `allow-retry` | Permite repetir.                                        | `boolean`                  | `true`      |
| `feedback`   | `feedback`    | `instant`: corrige cada pregunta. `end`: solo al final. | `"end" \| "instant"`       | `'instant'` |
| `heading`    | `heading`     | Título.                                                 | `string`                   | `undefined` |
| `passScore`  | `pass-score`  | Nota mínima para aprobar (%).                           | `number`                   | `70`        |
| `questions`  | `questions`   | Preguntas (array o JSON).                               | `QuizQuestion[] \| string` | `[]`        |


## Events

| Event        | Description                                                         | Type                                                                           |
| ------------ | ------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `samiAnswer` | Al responder una pregunta (con `feedback="instant"`, al comprobar). | `CustomEvent<{ question: QuizQuestion; answer: string[]; correct: boolean; }>` |
| `samiFinish` | Al terminar.                                                        | `CustomEvent<QuizResult>`                                                      |


## Methods

### `getResult() => Promise<QuizResult>`

Resultado actual.

#### Returns

Type: `Promise<QuizResult>`



### `reset() => Promise<void>`

Vuelve a la primera pregunta y borra las respuestas.

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-quiz --> sami-icon
  sami-quiz --> sami-button
  sami-button --> sami-icon
  style sami-quiz fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
