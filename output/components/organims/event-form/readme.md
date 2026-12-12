# sami-event-form



<!-- Auto Generated Below -->


## Overview

Formulario para crear o editar un evento de `sami-calendar`: título
obligatorio, asistentes (personas sugeridas o correos), fecha y horas,
todo el día, zona horaria, repetición, ubicación, reunión en línea,
opciones (disponibilidad, aviso, privacidad, color) y descripción con
formato. No trae botones: llama a `submit()` desde los del modal o la
página y escucha `samiSubmit`.

## Properties

| Property          | Attribute          | Description                                                                                  | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Default     |
| ----------------- | ------------------ | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `defaultDuration` | `default-duration` | Duración de una reunión nueva sin hora de fin, en minutos.                                   | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `30`        |
| `people`          | `people`           | Personas que se sugieren al escribir en «Asistentes» (array o JSON).                         | `ChipsOption[] \| string`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | `[]`        |
| `step`            | `step`             | Minutos entre las horas que ofrece la lista.                                                 | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `30`        |
| `timeZones`       | `time-zones`       | Zonas horarias para elegir (array o JSON). Por defecto, una lista corta de América y Europa. | `TimeZoneOption[] \| string`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `undefined` |
| `value`           | `value`            | Evento a editar (objeto o JSON). Sin `id`, el formulario crea uno nuevo.                     | `string \| { id?: string; title?: string; start?: string; end?: string; tone?: "info" \| "success" \| "warning" \| "neutral" \| "accent" \| "danger"; description?: string; location?: string; joinUrl?: string; organizer?: string; attendees?: string[]; showAs?: "busy" \| "tentative" \| "free" \| "oof" \| "elsewhere"; recurring?: boolean; cancelled?: boolean; private?: boolean; category?: string; locked?: boolean; recurrence?: Recurrence; recurrenceEnd?: string; seriesId?: string; online?: boolean; timeZone?: string; reminder?: number; body?: string; }` | `undefined` |


## Events

| Event        | Description                                                                        | Type                         |
| ------------ | ---------------------------------------------------------------------------------- | ---------------------------- |
| `samiSubmit` | Se emite al enviar un formulario válido, con el evento listo para `sami-calendar`. | `CustomEvent<CalendarEvent>` |


## Methods

### `getValue() => Promise<CalendarEvent>`

Devuelve el evento con los valores actuales (sin validar).

#### Returns

Type: `Promise<CalendarEvent>`



### `reset() => Promise<void>`

Vuelve a los valores de `value`.

#### Returns

Type: `Promise<void>`



### `submit() => Promise<CalendarEvent | null>`

Valida y, si todo está bien, emite `samiSubmit` y devuelve el evento; si no, `null`.

#### Returns

Type: `Promise<CalendarEvent>`



### `validate() => Promise<boolean>`

Comprueba los campos y muestra los errores.

#### Returns

Type: `Promise<boolean>`




## Slots

| Slot       | Description                                          |
| ---------- | ---------------------------------------------------- |
| `"notice"` | Aviso sobre el formulario (p. ej. límites del plan). |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-text-field](../../atoms/fields/text-field)
- [sami-chips-input](../../molecules/chips-input)
- [sami-date-picker](../../atoms/fields/date-picker)
- [sami-time-picker](../../atoms/fields/time-picker)
- [sami-checkbox](../../atoms/fields/checkbox)
- [sami-select](../../atoms/fields/select)
- [sami-switch](../../atoms/fields/switch)
- [sami-rich-text](../rich-text)

### Graph
```mermaid
graph TD;
  sami-event-form --> sami-icon
  sami-event-form --> sami-text-field
  sami-event-form --> sami-chips-input
  sami-event-form --> sami-date-picker
  sami-event-form --> sami-time-picker
  sami-event-form --> sami-checkbox
  sami-event-form --> sami-select
  sami-event-form --> sami-switch
  sami-event-form --> sami-rich-text
  sami-text-field --> sami-icon
  sami-chips-input --> sami-avatar
  sami-chips-input --> sami-icon
  sami-date-picker --> sami-icon
  sami-time-picker --> sami-icon
  sami-checkbox --> sami-icon
  sami-select --> sami-icon
  sami-rich-text --> sami-icon
  sami-rich-text --> sami-button
  sami-button --> sami-icon
  style sami-event-form fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
