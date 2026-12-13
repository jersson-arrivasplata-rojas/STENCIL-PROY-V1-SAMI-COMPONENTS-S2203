<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-event-form>` — Formulario de evento

**Event form** · *Formulário de evento* · Categoría: Fechas y horas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-event-form.html

Formulario para crear o editar un evento de `sami-calendar`: título
obligatorio, asistentes (personas sugeridas o correos), fecha y horas,
todo el día, zona horaria, repetición, ubicación, reunión en línea,
opciones (disponibilidad, aviso, privacidad, color) y descripción con
formato. No trae botones: llama a `submit()` desde los del modal o la
página y escucha `samiSubmit`.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `default-duration` | `defaultDuration` | `number` | `30` | Duración de una reunión nueva sin hora de fin, en minutos. |
| `people` | `people` | `ChipsOption[] \| string` | `[]` | Personas que se sugieren al escribir en «Asistentes» (array o JSON). |
| `step` | `step` | `number` | `30` | Minutos entre las horas que ofrece la lista. |
| `time-zones` | `timeZones` | `TimeZoneOption[] \| string` | — | Zonas horarias para elegir (array o JSON). Por defecto, una lista corta de América y Europa. |
| `value` | `value` | `CalendarEvent \| string` | — | Evento a editar (objeto o JSON). Sin `id`, el formulario crea uno nuevo. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiSubmit` | `CalendarEvent` | Se emite al enviar un formulario válido, con el evento listo para `sami-calendar`. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-event-form')`.

| Método | Firma | Descripción |
|---|---|---|
| `getValue` | `getValue() => Promise<CalendarEvent>` | Devuelve el evento con los valores actuales (sin validar). |
| `reset` | `reset() => Promise<void>` | Vuelve a los valores de `value`. |
| `submit` | `submit() => Promise<CalendarEvent \| null>` | Valida y, si todo está bien, emite `samiSubmit` y devuelve el evento; si no, `null`. |
| `validate` | `validate() => Promise<boolean>` | Comprueba los campos y muestra los errores. |

## Slots

| Slot | Contenido |
|---|---|
| `notice` | Aviso sobre el formulario (p. ej. límites del plan). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ChipsOption`

```ts
export interface ChipsOption {
  /** Lo que se guarda (p. ej. el correo). */
  value: string;
  /** Nombre visible en el chip y en la lista. */
  label: string;
  /** Segunda línea en la lista (cargo, correo). */
  sub?: string;
  /** Foto para el avatar. */
  avatar?: string;
}
```

### `TimeZoneOption`

```ts
export interface TimeZoneOption {
  value: string;
  label: string;
}
```

### `CalendarEvent`

```ts
export interface CalendarEvent {
  id: string;
  title: string;
  /** Inicio: `YYYY-MM-DD` o `YYYY-MM-DDTHH:mm`. */
  start: string;
  /** Fin: hora de fin el mismo día, o fecha (inclusive) para eventos de varios días. */
  end?: string;
  /** Tono o estado (`pending`, `cancelled`, `completed`…). */
  tone?: string;
  /** Texto secundario (cliente, notas cortas). */
  description?: string;
  /** Lugar (sala, dirección). */
  location?: string;
  /** Reunión en línea: muestra «Unirse» cuando está por empezar o en curso. */
  joinUrl?: string;
  organizer?: string;
  attendees?: string[];
  /** Cómo cuenta en la disponibilidad: ocupado (por defecto), provisional, libre, fuera de la oficina, en otro lugar. */
  showAs?: 'busy' | 'tentative' | 'free' | 'oof' | 'elsewhere';
  /** Parte de una serie. */
  recurring?: boolean;
  /** Cancelado (se muestra tachado). */
  cancelled?: boolean;
  /** Privado (candado). */
  private?: boolean;
  /** Categoría (texto que acompaña al color en la ficha). */
  category?: string;
  /** Bloquea mover/redimensionar este evento aunque el calendario sea `editable`. */
  locked?: boolean;
  /**
   * Regla de repetición: el calendario dibuja cada repetición. Las series no se
   * arrastran (se editan con `sami-event-form`).
   */
  recurrence?: Recurrence;
  /** Último día (inclusive) de la serie: `YYYY-MM-DD`. */
  recurrenceEnd?: string;
  /** En una repetición: el `id` del evento que define la serie. */
  seriesId?: string;
  /** Reunión en línea aunque aún no tenga `joinUrl`. */
  online?: boolean;
  /** Zona horaria IANA en que se creó (p. ej. `America/Lima`). */
  timeZone?: string;
  /** Aviso en minutos antes del inicio (-1: sin aviso). */
  reminder?: number;
  /** Descripción con formato (HTML de `sami-rich-text`). */
  body?: string;
}
```

## Usa por dentro

`sami-icon`, `sami-text-field`, `sami-chips-input`, `sami-date-picker`, `sami-time-picker`, `sami-checkbox`, `sami-select`, `sami-switch`, `sami-rich-text`
