<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-chat>` — Chat

**Chat** · *Chat* · Categoría: Colaboración · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-chat.html

Conversación: burbujas agrupadas por autor y por día, desplazamiento al
último mensaje y redactor (Enter envía, Mayús+Enter salta de línea).
El hilo es un role="log": los lectores de pantalla anuncian lo nuevo.

samiSend se puede cancelar (preventDefault) si la app añade el mensaje por su cuenta.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `avatar` | `avatar` | `string` | — | Avatar del contacto en la cabecera. |
| `composer` | `composer` | `boolean` | `true` | Muestra el redactor. |
| `heading` | `heading` | `string` | — | Nombre del contacto o del canal (cabecera). |
| `height` | `height` | `string` | — | Altura del hilo (CSS); por defecto ocupa el alto disponible. |
| `label` | `label` | `string` | — | Nombre accesible del hilo de mensajes (por defecto «Mensajes»). |
| `me` | `me` | `string` | `''` | Tu nombre, para los mensajes enviados desde el redactor. |
| `messages` | `messages` | `ChatMessage[] \| string` | `[]` | Mensajes: array o JSON, del más antiguo al más reciente. |
| `placeholder` | `placeholder` | `string` | — | Placeholder del redactor. |
| `status` | `status` | `"away" \| "busy" \| "offline" \| "online"` | — | Estado del contacto. |
| `subheading` | `subheading` | `string` | — | Texto bajo el nombre (p. ej. «En línea»). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiSend` | `string` | Envío desde el redactor; detalle: el texto. Cancelable. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-chat')`.

| Método | Firma | Descripción |
|---|---|---|
| `addMessage` | `addMessage(msg: ChatMessage) => Promise<void>` | Añade un mensaje al final (p. ej. la respuesta recibida por websocket). |
| `setFocus` | `setFocus() => Promise<void>` | Enfoca el redactor. |

## Slots

| Slot | Contenido |
|---|---|
| `actions` | — |
| `composer-start` | — |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ChatMessage`

```ts
export interface ChatMessage {
  id: string;
  /** Nombre de quien escribe. */
  author: string;
  text: string;
  /** Fecha y hora ISO. */
  time: string;
  /** Mensaje propio (a la derecha). */
  mine?: boolean;
  avatar?: string;
  /** Estado de un mensaje propio. */
  status?: 'sending' | 'sent' | 'read';
}
```

## Usa por dentro

`sami-avatar`, `sami-icon`, `sami-button`
