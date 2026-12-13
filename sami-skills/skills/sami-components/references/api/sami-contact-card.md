<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-contact-card>` — Tarjeta de contacto

**Contact card** · *Cartão de contato* · Categoría: Tarjetas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-contact-card.html

Tarjeta de contacto de un anunciante, agente, profesional o empresa:
foto o logo, nombre, cargo, verificado, tiempo de respuesta, horario,
dirección, teléfono oculto hasta pulsar «Ver teléfono», WhatsApp con el
mensaje ya escrito, correo y una acción principal («Solicitar visita»).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `action-icon` | `actionIcon` | `string` | `'calendar'` | Icono de la acción principal. |
| `action-label` | `actionLabel` | `string` | — | Texto de la acción principal (vacío: sin botón). |
| `address` | `address` | `string` | — | Dirección. |
| `avatar` | `avatar` | `string` | — | Foto (redonda). |
| `company` | `company` | `string` | — | Empresa. |
| `email` | `email` | `string` | — | Correo. |
| `hours` | `hours` | `string` | — | Horario de atención. |
| `layout` | `layout` | `"card" \| "inline"` | `'card'` | `card` (bloque) o `inline` (fila compacta). |
| `logo` | `logo` | `string` | — | Logo de la empresa (cuadrado). |
| `mask-phone` | `maskPhone` | `boolean` | `true` | Oculta el teléfono hasta pulsar «Ver teléfono». |
| `name` | `name` | `string` | — | **Obligatoria.** Nombre. |
| `phone` | `phone` | `string` | — | Teléfono. |
| `response-time` | `responseTime` | `string` | — | «Responde en ~1 h». |
| `role` | `role` | `string` | — | Cargo o rol. |
| `verified` | `verified` | `boolean` | `false` | Identidad verificada. |
| `whatsapp` | `whatsapp` | `string` | — | Número de WhatsApp (con código de país). |
| `whatsapp-message` | `whatsappMessage` | `string` | — | Mensaje que se escribe en WhatsApp. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiContact` | `{ channel: "email" \| "action" \| "phone" \| "whatsapp"; }` | Al pulsar cualquier canal o la acción principal. |
| `samiReveal` | `{ phone: string; }` | Al mostrar el teléfono. |

## Usa por dentro

`sami-icon`, `sami-button`
