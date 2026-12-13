<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-cookie-consent>` — Aviso de cookies

**Cookie notice** · *Aviso de cookies* · Categoría: Avisos y estados · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-cookie-consent.html

Aviso de cookies: «Aceptar todo», «Rechazar» (con la misma importancia
visual) y «Configurar» con un interruptor por categoría. Guarda la
decisión en `localStorage` y no vuelve a salir; `reset()` lo reabre (p. ej.
desde un enlace «Preferencias de cookies» en el pie). No bloquea la página.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `categories` | `categories` | `CookieCategory[] \| string` | `[]` | Categorías (array o JSON). |
| `heading` | `heading` | `string` | — | Título. |
| `message` | `message` | `string` | — | Texto. |
| `open` | `open` | `boolean` | `false` | Visible (se abre solo si no hay decisión guardada). |
| `policy-href` | `policyHref` | `string` | — | Enlace a la política de cookies. |
| `storage-key` | `storageKey` | `string` | `'sami-cookie-consent'` | Clave en `localStorage`. |
| `variant` | `variant` | `"bar" \| "card"` | `'bar'` | `bar` (franja inferior) o `card` (tarjeta en la esquina). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiConsent` | `CookieConsentValue` | Al guardar la decisión. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-cookie-consent')`.

| Método | Firma | Descripción |
|---|---|---|
| `getConsent` | `getConsent() => Promise<CookieConsentValue \| null>` | Decisión guardada (o `null`). |
| `reset` | `reset(configure?: boolean) => Promise<void>` | Borra la decisión y vuelve a mostrar el aviso con la configuración abierta. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `CookieCategory`

```ts
export interface CookieCategory {
  id: string;
  label: string;
  description?: string;
  /** Siempre activa (no se puede desactivar). */
  required?: boolean;
  /** Valor inicial al configurar. */
  default?: boolean;
}
```

### `CookieConsentValue`

```ts
export interface CookieConsentValue {
  /** Fecha del consentimiento (ISO). */
  date: string;
  categories: Record<string, boolean>;
}
```

## Usa por dentro

`sami-switch`, `sami-button`
