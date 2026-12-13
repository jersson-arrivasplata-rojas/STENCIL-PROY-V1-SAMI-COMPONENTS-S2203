<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-quiz>` — Cuestionario

**Quiz** · *Questionário* · Categoría: Herramientas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-quiz.html

Cuestionario o examen: una pregunta por pantalla (opción única, varias o
verdadero/falso), «Comprobar» con la respuesta correcta y la explicación,
progreso, y al final la nota, si aprueba (`pass-score`), el repaso de las
respuestas y «Intentar de nuevo». Con `feedback="end"` no corrige hasta el
final.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `allow-retry` | `allowRetry` | `boolean` | `true` | Permite repetir. |
| `feedback` | `feedback` | `"end" \| "instant"` | `'instant'` | `instant`: corrige cada pregunta. `end`: solo al final. |
| `heading` | `heading` | `string` | — | Título. |
| `pass-score` | `passScore` | `number` | `70` | Nota mínima para aprobar (%). |
| `questions` | `questions` | `QuizQuestion[] \| string` | `[]` | Preguntas (array o JSON). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiAnswer` | `{ question: QuizQuestion; answer: string[]; correct: boolean; }` | Al responder una pregunta (con `feedback="instant"`, al comprobar). |
| `samiFinish` | `QuizResult` | Al terminar. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-quiz')`.

| Método | Firma | Descripción |
|---|---|---|
| `getResult` | `getResult() => Promise<QuizResult>` | Resultado actual. |
| `reset` | `reset() => Promise<void>` | Vuelve a la primera pregunta y borra las respuestas. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `QuizQuestion`

```ts
export interface QuizQuestion {
  id: string;
  text: string;
  /** `single` (una), `multiple` (varias) o `boolean` (verdadero o falso). */
  type?: 'single' | 'multiple' | 'boolean';
  options?: QuizOption[];
  /** Respuesta correcta: id o lista de ids (`true`/`false` en `boolean`). */
  answer: string | string[];
  /** Explicación que se muestra al comprobar. */
  explanation?: string;
}
```

### `QuizResult`

```ts
export interface QuizResult {
  correct: number;
  total: number;
  /** Porcentaje (0–100). */
  score: number;
  passed: boolean;
  answers: Record<string, string[]>;
}
```

## Usa por dentro

`sami-icon`, `sami-button`
