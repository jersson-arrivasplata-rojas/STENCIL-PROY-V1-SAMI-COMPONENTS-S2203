/**
 * Estados semánticos de SAMI: un solo registro para todos los componentes.
 *
 * Cada estado (p. ej. `processing`, `forbidden`) se resuelve a uno de los ocho
 * tonos base del diseño, con su icono, su nombre traducido y si es urgente.
 * Así `<sami-badge tone="processing">`, `<sami-alert tone="forbidden">` o
 * `toast.show({ tone: 'degraded' })` se ven igual en toda la librería, y el
 * color nunca va solo: siempre lleva icono y texto.
 *
 * Tonos base (tokens `--sami-<tono>`, `-soft` y `-solid`):
 *   neutral · accent · success · warning · danger · info · critical · discovery
 *
 * Ampliar: registerStatus('borrador', { tone: 'neutral', icon: 'pencil', label: 'Borrador' }).
 */
import { t } from './i18n';

export type BaseTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'critical' | 'discovery';

/** Severidad: los cuatro de siempre más crítico y neutral. `error` es sinónimo de `danger`. */
export type SeverityStatus = 'success' | 'warning' | 'danger' | 'error' | 'info' | 'critical' | 'neutral';
/** Estado de una operación (pedido, pago, importación, tarea). */
export type OperationStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
/** Interacción con un control o una acción. */
export type InteractionStatus = 'confirmation' | 'loading' | 'disabled';
/** Disponibilidad de un servicio, sistema o persona. */
export type AvailabilityStatus = 'online' | 'offline' | 'maintenance' | 'degraded';
/** Novedades de una función, página o API. */
export type NoveltyStatus = 'new' | 'updated' | 'deprecated' | 'experimental';
/** Seguridad y acceso. */
export type SecurityStatus = 'secure' | 'unauthorized' | 'forbidden' | 'expired';

export type SamiStatus = SeverityStatus | OperationStatus | InteractionStatus | AvailabilityStatus | NoveltyStatus | SecurityStatus;
export type StatusCategory = 'severity' | 'operation' | 'interaction' | 'availability' | 'novelty' | 'security';

/** Lo que aceptan las props `tone`: un tono base, un estado o uno registrado. */
export type ToneOrStatus = BaseTone | SamiStatus | (string & {});

export interface StatusDef {
  /** Tono base que da el color. */
  tone: BaseTone;
  /** Icono de <sami-icon>. */
  icon: string;
  /** Clave de idioma (o texto literal) del nombre. */
  label: string;
  category: StatusCategory | string;
  /** En curso: los componentes muestran un indicador de carga en vez del icono. */
  busy?: boolean;
  /** Urgente: se anuncia con role="alert" y se queda más tiempo en pantalla. */
  urgent?: boolean;
  /** Atenuado (p. ej. `disabled`, `cancelled`). */
  muted?: boolean;
}

export const BASE_TONES: BaseTone[] = ['neutral', 'accent', 'success', 'warning', 'danger', 'info', 'critical', 'discovery'];

const DEFS: Record<string, StatusDef> = {
  // Severidad
  success: { tone: 'success', icon: 'check-circle', label: 'stSuccess', category: 'severity' },
  warning: { tone: 'warning', icon: 'alert-triangle', label: 'stWarning', category: 'severity' },
  danger: { tone: 'danger', icon: 'x-circle', label: 'stDanger', category: 'severity', urgent: true },
  info: { tone: 'info', icon: 'info', label: 'stInfo', category: 'severity' },
  critical: { tone: 'critical', icon: 'octagon-alert', label: 'stCritical', category: 'severity', urgent: true },
  neutral: { tone: 'neutral', icon: 'circle-minus', label: 'stNeutral', category: 'severity' },
  // Operación
  pending: { tone: 'warning', icon: 'clock', label: 'stPending', category: 'operation' },
  processing: { tone: 'info', icon: 'refresh', label: 'stProcessing', category: 'operation', busy: true },
  completed: { tone: 'success', icon: 'check-circle', label: 'stCompleted', category: 'operation' },
  failed: { tone: 'danger', icon: 'x-circle', label: 'stFailed', category: 'operation', urgent: true },
  cancelled: { tone: 'neutral', icon: 'ban', label: 'stCancelled', category: 'operation', muted: true },
  // Interacción
  confirmation: { tone: 'accent', icon: 'help-circle', label: 'stConfirmation', category: 'interaction' },
  loading: { tone: 'accent', icon: 'refresh', label: 'stLoading', category: 'interaction', busy: true },
  disabled: { tone: 'neutral', icon: 'circle-slash', label: 'stDisabled', category: 'interaction', muted: true },
  // Disponibilidad
  online: { tone: 'success', icon: 'wifi', label: 'stOnline', category: 'availability' },
  offline: { tone: 'neutral', icon: 'wifi-off', label: 'stOffline', category: 'availability' },
  maintenance: { tone: 'info', icon: 'wrench', label: 'stMaintenance', category: 'availability' },
  degraded: { tone: 'warning', icon: 'trending-down', label: 'stDegraded', category: 'availability' },
  // Novedades
  new: { tone: 'accent', icon: 'sparkles', label: 'stNew', category: 'novelty' },
  updated: { tone: 'info', icon: 'refresh', label: 'stUpdated', category: 'novelty' },
  deprecated: { tone: 'warning', icon: 'archive', label: 'stDeprecated', category: 'novelty' },
  experimental: { tone: 'discovery', icon: 'flask', label: 'stExperimental', category: 'novelty' },
  // Seguridad
  secure: { tone: 'success', icon: 'shield-check', label: 'stSecure', category: 'security' },
  unauthorized: { tone: 'warning', icon: 'lock', label: 'stUnauthorized', category: 'security' },
  forbidden: { tone: 'danger', icon: 'shield-x', label: 'stForbidden', category: 'security', urgent: true },
  expired: { tone: 'neutral', icon: 'timer-off', label: 'stExpired', category: 'security' },
};
DEFS.error = { ...DEFS.danger, label: 'stDanger' };

/** Estados de cada categoría, en el orden en que se muestran. */
export const STATUS_CATEGORIES: Record<StatusCategory, SamiStatus[]> = {
  severity: ['success', 'warning', 'danger', 'info', 'critical', 'neutral'],
  operation: ['pending', 'processing', 'completed', 'failed', 'cancelled'],
  interaction: ['confirmation', 'loading', 'disabled'],
  availability: ['online', 'offline', 'maintenance', 'degraded'],
  novelty: ['new', 'updated', 'deprecated', 'experimental'],
  security: ['secure', 'unauthorized', 'forbidden', 'expired'],
};

/** Definición de un estado (o de un tono base usado como estado); undefined si no existe. */
export function statusDef(name?: string | null): StatusDef | undefined {
  if (!name) return undefined;
  return DEFS[String(name).toLowerCase()];
}

/** true si el valor es un estado registrado (no solo un tono como `accent`). */
export function isStatus(name?: string | null): boolean {
  return !!statusDef(name);
}

/**
 * Tono base de un tono o estado. Con `allowed`, si el componente no tiene ese
 * tono se usa el más cercano (critical → danger, discovery → accent → info,
 * neutral) y, si tampoco, `fallback`.
 */
export function resolveTone(value?: string | null, fallback: BaseTone = 'neutral', allowed?: readonly string[]): BaseTone {
  const v = value ? String(value).toLowerCase() : '';
  let tone: BaseTone = (BASE_TONES as string[]).indexOf(v) >= 0 ? (v as BaseTone) : statusDef(v)?.tone || fallback;
  if (allowed && allowed.indexOf(tone) < 0) {
    const near: Record<string, BaseTone[]> = {
      critical: ['danger'],
      discovery: ['accent', 'info'],
      accent: ['info'],
      info: ['accent'],
      neutral: [],
    };
    tone = ((near[tone] || []).find(x => allowed.indexOf(x) >= 0) as BaseTone) || fallback;
  }
  return tone;
}

/** Icono del estado o tono (undefined para `accent`). */
export function statusIcon(name?: string | null): string | undefined {
  return statusDef(name)?.icon;
}

/** Nombre traducido del estado (o el propio valor si no es un estado). */
export function statusLabel(name?: string | null): string {
  const d = statusDef(name);
  if (!d) return name ? String(name) : '';
  return t(d.label);
}

/** ¿Se anuncia como alerta (role="alert")? */
export function statusUrgent(name?: string | null): boolean {
  return !!statusDef(name)?.urgent;
}

/** ¿Está en curso (muestra un indicador de carga)? */
export function statusBusy(name?: string | null): boolean {
  return !!statusDef(name)?.busy;
}

/** Lista de estados, de una categoría o todos. */
export function statusList(category?: StatusCategory | string): string[] {
  if (category) return ((STATUS_CATEGORIES as any)[category] as string[]) || Object.keys(DEFS).filter(k => DEFS[k].category === category);
  return Object.keys(DEFS).filter(k => k !== 'error');
}

/**
 * Registra un estado propio o cambia uno existente. Desde entonces lo aceptan
 * todas las props `tone` de SAMI.
 *
 *   registerStatus('borrador', { tone: 'neutral', icon: 'pencil', label: 'Borrador', category: 'operation' });
 */
export function registerStatus(name: string, def: Partial<StatusDef> & { tone: BaseTone }): void {
  const key = String(name).toLowerCase();
  const prev = DEFS[key];
  DEFS[key] = {
    icon: 'info',
    label: name,
    category: 'custom',
    ...(prev || {}),
    ...def,
  } as StatusDef;
  const cat = DEFS[key].category as StatusCategory;
  const list = (STATUS_CATEGORIES as any)[cat] as string[] | undefined;
  if (list && list.indexOf(key) < 0) list.push(key);
}
