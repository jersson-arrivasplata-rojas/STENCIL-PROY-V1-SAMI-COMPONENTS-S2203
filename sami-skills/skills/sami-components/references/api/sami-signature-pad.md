<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-signature-pad>` — Firma

**Signature pad** · *Assinatura* · Categoría: Móvil e híbridas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-signature-pad.html

Firma con el dedo, el lápiz o el ratón. El trazo se suaviza y su grosor sigue la
presión del lápiz. «Deshacer» quita el último trazo y «Limpiar» todo.
Alternativa accesible: «Escribir mi nombre» dibuja la firma con el nombre escrito
(para quien usa teclado o lector de pantalla). Se exporta como PNG o SVG y, con `name`,
se envía en formularios como imagen PNG (data URL). Con `required`, `sami-form` no se envía
sin firma (`checkValidity()` muestra el error).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `disabled` | `disabled` | `boolean` | `false` | — |
| `height` | `height` | `number` | `180` | Alto del área de firma, en px. |
| `hint` | `hint` | `string` | — | Ayuda bajo el área. |
| `label` | `label` | `string` | — | Etiqueta visible. |
| `name` | `name` | `string` | — | Nombre para formularios (PNG en data URL). |
| `pen-width` | `penWidth` | `number` | `2.5` | Grosor base del trazo, en px. |
| `required` | `required` | `boolean` | `false` | Obligatoria. |
| `required-message` | `requiredMessage` | `string` | — | Mensaje si es obligatoria y está vacía. Por defecto: «Firma para continuar». |
| `validation` | `validation` | `"proactive" \| "reactive"` | — | Cómo se valida: `proactive` (el error se va al firmar) o `reactive` (solo al pedirlo). Si se omite, se hereda del `sami-form` más cercano. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `{ empty: boolean; }` | Se emite al terminar cada trazo, al deshacer o al limpiar: `{ empty }`. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-signature-pad')`.

| Método | Firma | Descripción |
|---|---|---|
| `checkValidity` | `checkValidity() => Promise<boolean>` | Valida ahora (obligatoria y vacía) y muestra el error si lo hay. Devuelve si es válida. |
| `clear` | `clear() => Promise<void>` | Borra la firma. |
| `isEmpty` | `isEmpty() => Promise<boolean>` | No hay firma. |
| `resetValidation` | `resetValidation() => Promise<void>` | Quita el error y vuelve al estado inicial. |
| `toDataUrl` | `toDataUrl(type?: string) => Promise<string>` | Imagen de la firma (PNG por defecto) en data URL, con fondo transparente. |
| `toSvg` | `toSvg() => Promise<string>` | La firma como SVG (trazos vectoriales). |
| `undo` | `undo() => Promise<void>` | Quita el último trazo. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ValidationMode`

```ts
export type ValidationMode = 'proactive' | 'reactive';
```

## Usa por dentro

`sami-button`
