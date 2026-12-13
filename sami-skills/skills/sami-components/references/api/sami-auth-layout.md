<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-auth-layout>` — Pantalla de acceso

**Sign-in screen** · *Tela de acesso* · Categoría: Diseño y rejilla · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-auth-layout.html

Pantalla de acceso: inicio de sesión, registro, recuperación, verificación,
bloqueo o estados de cuenta. Centra el formulario en una tarjeta (`card`) o
lo pone junto a un panel de marca (`split`), que se oculta en anchos estrechos.
Se adapta al ancho de su contenedor, no solo al de la ventana.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `brand` | `brand` | `string` | — | Nombre del producto (panel de marca y logotipo por defecto). |
| `description` | `description` | `string` | — | Texto bajo el titular. |
| `heading` | `heading` | `string` | — | **Obligatoria.** Titular de la pantalla («Te damos la bienvenida»). |
| `heading-level` | `headingLevel` | `1 \| 2 \| 3` | `1` | Nivel del titular (1 en una página propia; 2 si va dentro de otra). |
| `icon` | `icon` | `string` | — | Icono de estado en lugar del logotipo (p. ej. `mail`, `lock`, `alert-triangle`). |
| `tone` | `tone` | `"accent" \| "cancelled" \| "completed" \| "confirmation" \| "critical" \| "danger" \| "degraded" \| "deprecated" \| "disabled" \| "discovery" \| "error" \| "experimental" \| "expired" \| "failed" \| "forbidden" \| "info" \| "loading" \| "maintenance" \| "neutral" \| "new" \| "offline" \| "online" \| "pending" \| "processing" \| "secure" \| "success" \| "unauthorized" \| "updated" \| "warning" \| string & {}` | `'accent'` | Tono del icono de estado, o un estado de `utils/status`: con `expired`, `unauthorized`, `forbidden`, `secure`, `maintenance`… pone también su icono si no das uno. |
| `variant` | `variant` | `"card" \| "split"` | `'card'` | card: tarjeta centrada. split: panel de marca a la izquierda y formulario a la derecha. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Formulario y acciones. |
| `aside` | Contenido del panel de marca (`variant="split"`): cita, ventajas… |
| `footer` | Bajo la tarjeta: enlaces legales, idioma, ayuda. |
| `logo` | Logotipo propio (si no, se dibuja uno con las iniciales de `brand`). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ToneOrStatus`

```ts
export type ToneOrStatus = BaseTone | SamiStatus | (string & {});
```

## Usa por dentro

`sami-icon`
