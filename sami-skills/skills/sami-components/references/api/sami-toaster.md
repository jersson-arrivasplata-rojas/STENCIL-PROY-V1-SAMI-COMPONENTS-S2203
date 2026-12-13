<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-toaster>` — Avisos (toast)

**Toasts** · *Avisos (toast)* · Categoría: Avisos y estados · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-toaster.html

Contenedor de avisos temporales. Úsalo con la API `toast` / `window.samiToast`.
- Avisos breves para resultados de acciones; los errores de campo van junto al campo.
- Pausa al pasar el puntero o enfocar; Esc no los cierra (no roban foco).
- Región aria-live: polite (danger, critical, failed y forbidden usan assertive).
- `tone` acepta cualquier estado de utils/status; los que están en curso
  (processing, loading) no se cierran solos hasta que se actualizan.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `max` | `max` | `number` | `3` | Máximo de avisos visibles a la vez. |
| `position` | `position` | `"bottom-center" \| "bottom-right" \| "top-right"` | `'bottom-right'` | Posición en pantalla. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-toaster')`.

| Método | Firma | Descripción |
|---|---|---|
| `dismiss` | `dismiss(id: number) => Promise<void>` | Cierra un aviso por id. |
| `present` | `present(opts: ToastOptions) => Promise<number>` | Muestra un aviso. Devuelve su id. |
| `update` | `update(id: number, opts: Partial<ToastOptions>) => Promise<void>` | Cambia un aviso abierto y reinicia su cuenta atrás (p. ej. de «Importando…» a «Importado»). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ToastOptions`

```ts
export interface ToastOptions {
  title: string;
  description?: string;
  tone?: ToastTone;
  /** ms; 0 = no se cierra solo. Por defecto 4000 (6000 en errores; 0 en estados en curso). */
  duration?: number;
  action?: { label: string; onClick: () => void };
}
```

## Usa por dentro

`sami-icon`, `sami-button`
