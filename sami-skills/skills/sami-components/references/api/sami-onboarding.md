<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-onboarding>` — Bienvenida

**Onboarding** · *Boas-vindas* · Categoría: Móvil e híbridas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-onboarding.html

Pantallas de bienvenida: diapositivas a pantalla completa que se pasan deslizando,
con los puntos de avance y los botones Omitir, Siguiente y Empezar. Con `storage-key`
se recuerda que ya se vieron y no vuelven a salir (`reset()` las muestra otra vez).
Con teclado: ← → cambian de diapositiva y Esc omite.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `done-label` | `doneLabel` | `string` | — | Texto del último botón. |
| `open` | `open` | `boolean` | `false` | Abierta. Con `storage-key`, se abre sola la primera vez. |
| `slides` | `slides` | `OnboardingSlide[] \| string` | `[]` | Diapositivas: JSON o array de `{ title, text?, icon?, image?, alt? }`. |
| `storage-key` | `storageKey` | `string` | — | Clave en localStorage para no repetir las pantallas. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiDone` | `{ skipped: boolean; }` | Se emite al terminar: `{ skipped }`. |
| `samiSlide` | `{ index: number; }` | Se emite al cambiar de diapositiva: `{ index }`. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-onboarding')`.

| Método | Firma | Descripción |
|---|---|---|
| `present` | `present() => Promise<void>` | Muestra las pantallas. |
| `reset` | `reset() => Promise<void>` | Olvida que se vieron (vuelven a salir con `storage-key`). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `OnboardingSlide`

```ts
export interface OnboardingSlide {
  title: string;
  text?: string;
  /** Icono grande (si no hay imagen). */
  icon?: string;
  /** Imagen (URL). */
  image?: string;
  /** Texto alternativo de la imagen (vacío si es decorativa). */
  alt?: string;
}
```

## Usa por dentro

`sami-icon`, `sami-button`
