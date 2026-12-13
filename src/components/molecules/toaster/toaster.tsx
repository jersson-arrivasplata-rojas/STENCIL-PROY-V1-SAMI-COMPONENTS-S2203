import { Component, h, Host, Method, Prop, State } from '@stencil/core';
import { t } from '../../../utils/i18n';
import { resolveTone, statusBusy, statusDef, statusIcon, statusLabel, statusUrgent } from '../../../utils/status';
import type { ToastOptions } from '../../../utils/toast';

interface ToastItem extends ToastOptions {
  id: number;
  leaving?: boolean;
}

let seq = 0;

/**
 * Contenedor de avisos temporales. Úsalo con la API `toast` / `window.samiToast`.
 * - Avisos breves para resultados de acciones; los errores de campo van junto al campo.
 * - Pausa al pasar el puntero o enfocar; Esc no los cierra (no roban foco).
 * - Región aria-live: polite (danger, critical, failed y forbidden usan assertive).
 * - `tone` acepta cualquier estado de utils/status; los que están en curso
 *   (processing, loading) no se cierran solos hasta que se actualizan.
 */
@Component({
  tag: 'sami-toaster',
  styleUrl: 'toaster.scss',
})
export class Toaster {
  /** Posición en pantalla. */
  @Prop() position: 'bottom-right' | 'bottom-center' | 'top-right' = 'bottom-right';

  /** Máximo de avisos visibles a la vez. */
  @Prop() max: number = 3;

  @State() toasts: ToastItem[] = [];

  private timers = new Map<number, { remaining: number; start: number; handle?: any }>();
  private paused = false;

  /** Muestra un aviso. Devuelve su id. */
  @Method()
  async present(opts: ToastOptions): Promise<number> {
    seq += 1;
    const id = seq;
    const item: ToastItem = { tone: 'neutral', ...opts, id };
    const active = this.toasts.filter(x => !x.leaving);
    this.toasts = [...this.toasts, item];
    // descarta los más antiguos por encima del máximo (con su animación de salida)
    const overflow = active.length + 1 - this.max;
    if (overflow > 0) active.slice(0, overflow).forEach(x => this.dismiss(x.id));
    const duration = this.duration(opts);
    if (duration > 0) this.startTimer(id, duration);
    return id;
  }

  /** Cambia un aviso abierto y reinicia su cuenta atrás (p. ej. de «Importando…» a «Importado»). */
  @Method()
  async update(id: number, opts: Partial<ToastOptions>): Promise<void> {
    let found: ToastItem | undefined;
    this.toasts = this.toasts.map(x => (x.id === id && !x.leaving ? (found = { ...x, ...opts, id }) : x));
    if (!found) return;
    const tm = this.timers.get(id);
    if (tm?.handle) clearTimeout(tm.handle);
    this.timers.delete(id);
    const duration = this.duration(found);
    if (duration > 0) this.startTimer(id, duration);
  }

  private duration(opts: Partial<ToastOptions>): number {
    if (opts.duration !== undefined && opts.duration !== null) return opts.duration;
    if (statusBusy(opts.tone)) return 0;
    return statusUrgent(opts.tone) ? 6000 : 4000;
  }

  /** Cierra un aviso por id. */
  @Method()
  async dismiss(id: number) {
    const tm = this.timers.get(id);
    if (tm?.handle) clearTimeout(tm.handle);
    this.timers.delete(id);
    this.toasts = this.toasts.map(x => (x.id === id ? { ...x, leaving: true } : x));
    setTimeout(() => {
      this.toasts = this.toasts.filter(x => x.id !== id);
    }, 160);
  }

  private startTimer(id: number, ms: number) {
    const entry = { remaining: ms, start: Date.now(), handle: undefined as any };
    if (!this.paused) entry.handle = setTimeout(() => this.dismiss(id), ms);
    this.timers.set(id, entry);
  }

  private pause = () => {
    this.paused = true;
    this.timers.forEach(tm => {
      if (tm.handle) {
        clearTimeout(tm.handle);
        tm.handle = undefined;
        tm.remaining -= Date.now() - tm.start;
      }
    });
  };

  private resume = () => {
    this.paused = false;
    this.timers.forEach((tm, id) => {
      tm.start = Date.now();
      tm.handle = setTimeout(() => this.dismiss(id), Math.max(800, tm.remaining));
    });
  };

  private icon(tone?: string) {
    if (!tone || tone === 'neutral' || !statusDef(tone)) return null;
    return statusIcon(tone) || null;
  }

  render() {
    const polite = this.toasts.filter(x => !statusUrgent(x.tone));
    const assertive = this.toasts.filter(x => statusUrgent(x.tone));
    const renderToast = (x: ToastItem) => {
      const icon = this.icon(x.tone);
      const busy = statusBusy(x.tone);
      const def = statusDef(x.tone);
      return (
        <li class={{ 'sami-toast': true, [`sami-toast--${resolveTone(x.tone)}`]: true, 'sami-toast--leaving': !!x.leaving }} key={x.id} aria-busy={busy ? 'true' : null}>
          {icon ? <sami-icon class={{ 'sami-toast__icon': true, 'sami-spin': busy }} name={icon} size={18}></sami-icon> : null}
          <div class="sami-toast__body">
            {def && x.tone !== 'neutral' ? <span class="sami-visually-hidden">{statusLabel(x.tone)}: </span> : null}
            <p class="sami-toast__title">{x.title}</p>
            {x.description ? <p class="sami-toast__desc">{x.description}</p> : null}
          </div>
          {x.action ? (
            <sami-button
              size="sm"
              variant="secondary"
              onClick={() => {
                x.action.onClick();
                this.dismiss(x.id);
              }}
            >
              {x.action.label}
            </sami-button>
          ) : null}
          <button class="sami-toast__close" type="button" aria-label={t('dismiss')} onClick={() => this.dismiss(x.id)}>
            <sami-icon name="x" size={14}></sami-icon>
          </button>
        </li>
      );
    };
    return (
      <Host>
        <section
          class={`sami-toaster sami-toaster--${this.position}`}
          aria-label={t('notifications')}
          onMouseEnter={this.pause}
          onMouseLeave={this.resume}
          onFocusin={this.pause}
          onFocusout={this.resume}
        >
          <ol class="sami-toaster__list" aria-live="polite" role="status">
            {polite.map(renderToast)}
          </ol>
          <ol class="sami-toaster__list" aria-live="assertive" role="alert">
            {assertive.map(renderToast)}
          </ol>
        </section>
      </Host>
    );
  }
}
