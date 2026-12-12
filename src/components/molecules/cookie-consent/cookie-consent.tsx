import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';

export interface CookieCategory {
  id: string;
  label: string;
  description?: string;
  /** Siempre activa (no se puede desactivar). */
  required?: boolean;
  /** Valor inicial al configurar. */
  default?: boolean;
}

export interface CookieConsentValue {
  /** Fecha del consentimiento (ISO). */
  date: string;
  categories: Record<string, boolean>;
}

const DEFAULTS = (): CookieCategory[] => [
  { id: 'necessary', label: t('cookieNecessary'), description: t('cookieNecessaryHint'), required: true },
  { id: 'preferences', label: t('cookiePreferences'), description: t('cookiePreferencesHint') },
  { id: 'analytics', label: t('cookieAnalytics'), description: t('cookieAnalyticsHint') },
  { id: 'marketing', label: t('cookieMarketing'), description: t('cookieMarketingHint') },
];

/**
 * Aviso de cookies: «Aceptar todo», «Rechazar» (con la misma importancia
 * visual) y «Configurar» con un interruptor por categoría. Guarda la
 * decisión en `localStorage` y no vuelve a salir; `reset()` lo reabre (p. ej.
 * desde un enlace «Preferencias de cookies» en el pie). No bloquea la página.
 */
@Component({
  tag: 'sami-cookie-consent',
  styleUrl: 'cookie-consent.scss',
})
export class CookieConsent {
  @Element() el: HTMLElement;

  /** Clave en `localStorage`. */
  @Prop() storageKey: string = 'sami-cookie-consent';

  /** Título. */
  @Prop() heading?: string;

  /** Texto. */
  @Prop() message?: string;

  /** Enlace a la política de cookies. */
  @Prop() policyHref?: string;

  /** Categorías (array o JSON). */
  @Prop() categories: string | CookieCategory[] = [];

  /** `bar` (franja inferior) o `card` (tarjeta en la esquina). */
  @Prop({ reflect: true }) variant: 'bar' | 'card' = 'bar';

  /** Visible (se abre solo si no hay decisión guardada). */
  @Prop({ mutable: true, reflect: true }) open: boolean = false;

  /** Al guardar la decisión. */
  @Event() samiConsent: EventEmitter<CookieConsentValue>;

  @State() configuring = false;
  @State() choice: Record<string, boolean> = {};

  private id = uniqueId('sami-cookies');

  private list(): CookieCategory[] {
    const c = parseJson<CookieCategory[]>(this.categories, []);
    return c.length ? c : DEFAULTS();
  }

  componentWillLoad() {
    if (!this.stored()) this.open = true;
  }

  private stored(): CookieConsentValue | null {
    try {
      const raw = window.localStorage.getItem(this.storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  /** Decisión guardada (o `null`). */
  @Method()
  async getConsent(): Promise<CookieConsentValue | null> {
    return this.stored();
  }

  /** Borra la decisión y vuelve a mostrar el aviso con la configuración abierta. */
  @Method()
  async reset(configure = true) {
    const prev = this.stored();
    try {
      window.localStorage.removeItem(this.storageKey);
    } catch (e) {
      /* sin almacenamiento */
    }
    this.choice = prev ? { ...prev.categories } : {};
    this.configuring = configure;
    this.open = true;
    requestAnimationFrame(() => (this.el.querySelector('.sami-cookie__title') as HTMLElement)?.focus());
  }

  private save(cats: Record<string, boolean>) {
    const value: CookieConsentValue = { date: new Date().toISOString(), categories: cats };
    try {
      window.localStorage.setItem(this.storageKey, JSON.stringify(value));
    } catch (e) {
      /* sin almacenamiento */
    }
    this.open = false;
    this.configuring = false;
    this.samiConsent.emit(value);
  }

  private all(on: boolean) {
    const out: Record<string, boolean> = {};
    this.list().forEach(c => (out[c.id] = c.required ? true : on));
    return out;
  }

  render() {
    if (!this.open) return <Host></Host>;
    const cats = this.list();
    return (
      <Host>
        <section class="sami-cookie" role="region" aria-labelledby={`${this.id}-h`}>
          <div class="sami-cookie__inner">
            <div class="sami-cookie__text">
              <h2 class="sami-cookie__title" id={`${this.id}-h`} tabindex={-1}>
                {this.heading || t('cookieHeading')}
              </h2>
              <p>
                {this.message || t('cookieMessage')}{' '}
                {this.policyHref ? <a href={safeUrl(this.policyHref)}>{t('cookiePolicy')}</a> : null}
              </p>
            </div>
            {this.configuring ? (
              <ul class="sami-cookie__cats">
                {cats.map(c => (
                  <li>
                    <sami-switch
                      label={c.label}
                      hint={c.description}
                      checked={c.required ? true : this.choice[c.id] ?? !!c.default}
                      disabled={c.required}
                      onSamiChange={(ev: CustomEvent<boolean>) => {
                        ev.stopPropagation();
                        this.choice = { ...this.choice, [c.id]: ev.detail };
                      }}
                    ></sami-switch>
                    {c.required ? <span class="sami-cookie__always">{t('cookieAlways')}</span> : null}
                  </li>
                ))}
              </ul>
            ) : null}
            <div class="sami-cookie__actions">
              {this.configuring ? (
                <sami-button
                  variant="primary"
                  onClick={() => {
                    const out: Record<string, boolean> = {};
                    cats.forEach(c => (out[c.id] = c.required ? true : this.choice[c.id] ?? !!c.default));
                    this.save(out);
                  }}
                >
                  {t('cookieSave')}
                </sami-button>
              ) : (
                <sami-button
                  variant="ghost"
                  onClick={() => {
                    this.configuring = true;
                    requestAnimationFrame(() => (this.el.querySelector('.sami-cookie__cats button, .sami-cookie__cats input') as HTMLElement)?.focus());
                  }}
                >
                  {t('cookieConfigure')}
                </sami-button>
              )}
              <sami-button variant="secondary" onClick={() => this.save(this.all(false))}>
                {t('cookieReject')}
              </sami-button>
              <sami-button variant="secondary" onClick={() => this.save(this.all(true))}>
                {t('cookieAcceptAll')}
              </sami-button>
            </div>
          </div>
        </section>
      </Host>
    );
  }
}
