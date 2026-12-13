<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-calendar>` — Calendario

**Calendar** · *Calendário* · Categoría: Fechas y horas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-calendar.html

Calendario con vistas de día, semana laboral, semana, mes y agenda.
Rejilla por horas con horario laboral sombreado, zona horaria, línea de
«ahora», eventos que se solapan en carriles y fila «Todo el día».

Interacción (opcional): `selectable` permite arrastrar sobre huecos para
elegir un intervalo (`samiRangeSelect`); `editable` permite mover y
redimensionar eventos con el ratón, el dedo o el teclado (Alt + flechas;
Alt + Mayús + ↑/↓ cambia la duración), emitiendo `samiEventChange`
(cancelable). `peek` abre una ficha con detalles y «Unirse».

No guarda datos: la app recibe los eventos y decide (p. ej. con un sami-drawer).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `editable` | `editable` | `boolean` | `false` | Permite mover y redimensionar eventos (ratón, táctil y teclado). |
| `end-hour` | `endHour` | `number` | `24` | Última hora de la rejilla (1–24). |
| `events` | `events` | `CalendarEvent[] \| string` | `[]` | Eventos: array o JSON. Con `editable`, el componente asigna un array nuevo al mover un evento. |
| `first-day-of-week` | `firstDayOfWeek` | `number` | `1` | Primer día de la semana: 1 = lunes, 0 = domingo. |
| `label` | `label` | `string` | — | Nombre accesible. |
| `max-per-day` | `maxPerDay` | `number` | `3` | Eventos visibles por día en el mes antes de «+N más». |
| `month` | `month` | `string` | — | Mes visible (`YYYY-MM`) o una fecha ISO (las vistas de día y semana abren en esa fecha). Por defecto, hoy. |
| `peek` | `peek` | `boolean` | `false` | Ficha de detalle al pulsar un evento (título, hora, lugar, asistentes, «Unirse»). |
| `selectable` | `selectable` | `boolean` | `true` | Permite elegir un intervalo arrastrando sobre huecos libres. |
| `show-timezone` | `showTimezone` | `boolean` | `true` | Muestra la zona horaria en la esquina de la rejilla. |
| `show-view-toggle` | `showViewToggle` | `boolean` | `true` | Muestra el selector de vista en la cabecera. |
| `slot-minutes` | `slotMinutes` | `number` | `30` | Paso en minutos para seleccionar, mover y redimensionar (15, 30 o 60). |
| `start-hour` | `startHour` | `number` | `0` | Primera hora de la rejilla (0–23). La rejilla se desplaza; al abrir se centra en el horario laboral o en «ahora». |
| `view` | `view` | `"agenda" \| "day" \| "month" \| "week" \| "workweek"` | `'month'` | Vista. |
| `views` | `views` | `string` | `'day,workweek,week,month,agenda'` | Vistas disponibles en el selector, separadas por comas. |
| `work-days` | `workDays` | `string` | `'1,2,3,4,5'` | Días laborables (0 = domingo … 6 = sábado), separados por comas. Definen la «semana laboral». |
| `work-hours` | `workHours` | `string` | `'08:00-18:00'` | Horario laboral (`HH:MM-HH:MM`): fuera de él la rejilla se sombrea. Vacío lo desactiva. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiDateClick` | `string` | Clic en un día o en un hueco de la rejilla; detalle: fecha ISO (con hora en la rejilla). |
| `samiEventChange` | `CalendarChange` | Evento movido o redimensionado; cancelable para rechazar el cambio (p. ej. conflicto). |
| `samiEventClick` | `CalendarEvent` | Clic en un evento; detalle: el evento. |
| `samiEventOpen` | `CalendarEvent` | «Abrir» en la ficha (o doble clic en el evento); detalle: el evento. |
| `samiMonthChange` | `string` | Cambio de mes; detalle: `YYYY-MM`. |
| `samiRangeSelect` | `{ start: string; end: string; }` | Intervalo elegido arrastrando; detalle: `{ start, end }` ISO con hora. |
| `samiViewChange` | `"agenda" \| "day" \| "month" \| "week" \| "workweek"` | Cambio de vista; detalle: la vista. |

## Slots

| Slot | Contenido |
|---|---|
| `actions` | Botones de la cabecera («Nueva reunión», «Reunirse ahora»). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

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

### `CalendarChange`

```ts
export interface CalendarChange {
  event: CalendarEvent;
  start: string;
  end: string;
}
```

## Usa por dentro

`sami-icon`, `sami-close-button`, `sami-avatar-group`, `sami-button`, `sami-segmented`
