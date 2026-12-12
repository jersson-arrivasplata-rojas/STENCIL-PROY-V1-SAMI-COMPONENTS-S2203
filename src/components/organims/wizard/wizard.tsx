import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { t } from '../../../utils/i18n';

export interface WizardStepChange {
  from: number;
  to: number;
}

export interface WizardSubmit {
  /** Valores de todos los campos con `name` de todos los pasos. */
  data: Record<string, string | string[]>;
}

const FIELDS = 'input, select, textarea';

/**
 * Formulario por pasos (cotizaciones, reservas, altas). Cada hijo con
 * `data-step="Título"` es un paso; se muestra uno a la vez con su progreso
 * arriba (sami-stepper). «Siguiente» valida el paso actual: llama a
 * `checkValidity()` de los campos de SAMI y a la validación nativa
 * (required, pattern, min, type…) de los demás; el primer campo inválido
 * recibe el foco. «Enviar» emite `samiSubmit` con los datos de todos los pasos.
 *
 * @slot - Los pasos: elementos con `data-step` (y opcionalmente `data-description`).
 */
@Component({
  tag: 'sami-wizard',
  styleUrl: 'wizard.scss',
})
export class Wizard {
  @Element() host: HTMLElement;

  /** Paso visible (desde 0). */
  @Prop({ mutable: true, reflect: true }) current: number = 0;

  /** Valida cada paso antes de avanzar. Sin validación se puede saltar libremente. */
  @Prop() linear: boolean = true;

  /** Texto de «Siguiente». */
  @Prop() nextLabel?: string;

  /** Texto de «Atrás». */
  @Prop() backLabel?: string;

  /** Texto de «Enviar». */
  @Prop() submitLabel?: string;

  /** Nombre accesible del asistente. */
  @Prop() label?: string;

  /** Al cambiar de paso. */
  @Event() samiStepChange: EventEmitter<WizardStepChange>;

  /** Al pulsar «Enviar» con el último paso válido. */
  @Event() samiSubmit: EventEmitter<WizardSubmit>;

  @State() titles: Array<{ label: string; description?: string }> = [];

  private live: HTMLElement;
  private moved = false;

  componentWillLoad() {
    this.readSteps();
  }

  componentDidLoad() {
    this.readSteps();
    this.sync();
  }

  componentDidRender() {
    this.sync();
  }

  @Watch('current')
  onCurrent() {
    this.sync();
  }

  private steps(): HTMLElement[] {
    return Array.from(this.host.querySelectorAll('[data-step]')).filter(el => el.parentElement && el.parentElement.closest('sami-wizard') === this.host) as HTMLElement[];
  }

  private readSteps() {
    const next = this.steps().map(el => ({ label: el.getAttribute('data-step') || '', description: el.getAttribute('data-description') || undefined }));
    if (JSON.stringify(next) !== JSON.stringify(this.titles)) this.titles = next;
  }

  private clamp(i: number): number {
    const n = this.steps().length;
    return Math.max(0, Math.min(n - 1, Math.floor(Number(i) || 0)));
  }

  private sync() {
    const cur = this.clamp(this.current);
    this.steps().forEach((el, i) => {
      if (i === cur) el.removeAttribute('hidden');
      else el.setAttribute('hidden', '');
    });
    if (this.moved) {
      this.moved = false;
      const step = this.steps()[cur];
      const first = step && (step.querySelector('h1, h2, h3, h4, legend, [data-step-focus]') as HTMLElement | null);
      const target = first || step;
      if (target) {
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus();
      }
    }
  }

  /** Valida el paso indicado (por defecto el actual). Enfoca el primer campo inválido. */
  @Method()
  async validateStep(index?: number): Promise<boolean> {
    const step = this.steps()[this.clamp(index === undefined ? this.current : index)];
    if (!step) return true;
    let firstBad: HTMLElement | null = null;
    // Campos de SAMI con validación propia (pattern, mensajes traducidos)
    const sami = Array.from(step.querySelectorAll('*')).filter(el => el.tagName.indexOf('SAMI-') === 0 && typeof (el as any).checkValidity === 'function') as any[];
    for (const el of sami) {
      const ok = await el.checkValidity();
      if (!ok && !firstBad) firstBad = el.querySelector(FIELDS) || el;
    }
    // Validación nativa del resto (y de los inputs internos de SAMI)
    const natives = Array.from(step.querySelectorAll(FIELDS)) as Array<HTMLInputElement>;
    for (const el of natives) {
      if (el.disabled || !el.checkValidity) continue;
      if (!el.checkValidity() && !firstBad) firstBad = el;
    }
    if (firstBad) {
      firstBad.focus();
      if ((firstBad as any).reportValidity && !firstBad.closest('[class*="sami-field"]')) (firstBad as any).reportValidity();
      return false;
    }
    return true;
  }

  /** Va al paso `index`. Hacia adelante, con `linear`, valida los pasos intermedios. */
  @Method()
  async goTo(index: number): Promise<boolean> {
    const from = this.clamp(this.current);
    const to = this.clamp(index);
    if (to === from) return true;
    if (to > from && this.linear) {
      for (let i = from; i < to; i++) {
        if (!(await this.validateStep(i))) {
          if (i !== from) this.setCurrent(i);
          return false;
        }
      }
    }
    this.setCurrent(to);
    return true;
  }

  /** Siguiente paso (valida el actual). */
  @Method()
  async next(): Promise<boolean> {
    return this.goTo(this.clamp(this.current) + 1);
  }

  /** Paso anterior. */
  @Method()
  async back(): Promise<boolean> {
    return this.goTo(this.clamp(this.current) - 1);
  }

  /** Datos de todos los campos con `name` (los repetidos o casillas, como array), nativos o de SAMI. */
  @Method()
  async getData(): Promise<Record<string, string | string[]>> {
    const data: Record<string, string | string[]> = {};
    const add = (k: string, v: string, multi: boolean) => {
      if (multi) {
        const cur = data[k];
        data[k] = Array.isArray(cur) ? cur.concat(v) : cur === undefined ? [v] : [cur, v];
      } else data[k] = v;
    };
    this.steps().forEach(step => {
      (Array.from(step.querySelectorAll(FIELDS)) as HTMLInputElement[]).forEach(el => {
        const name = el.name;
        if (!name || el.disabled) return;
        const type = (el.type || '').toLowerCase();
        if (type === 'file' || type === 'submit' || type === 'button') return;
        if (type === 'checkbox') {
          if (el.checked) add(name, el.value || 'on', true);
          return;
        }
        if (type === 'radio') {
          if (el.checked) add(name, el.value, false);
          return;
        }
        if (el.tagName === 'SELECT' && (el as any).multiple) {
          Array.from((el as any).selectedOptions as HTMLOptionElement[]).forEach(o => add(name, o.value, true));
          return;
        }
        add(name, el.value, data[name] !== undefined);
      });
      // Componentes de SAMI con `name` que no escriben un campo nativo (contadores, segmentados…)
      Array.from(step.querySelectorAll('*')).forEach((el: any) => {
        if (el.tagName.indexOf('SAMI-') !== 0) return;
        const name = el.getAttribute('name') || el.name;
        if (!name || typeof name !== 'string' || data[name] !== undefined || el.disabled) return;
        if (el.value === undefined || el.value === null) return;
        data[name] = Array.isArray(el.value) ? el.value.map(String) : String(el.value);
      });
    });
    return data;
  }

  /** Valida el último paso y emite `samiSubmit`. */
  @Method()
  async submit(): Promise<boolean> {
    const last = this.steps().length - 1;
    if (this.clamp(this.current) !== last) return this.goTo(last);
    if (this.linear && !(await this.validateStep(last))) return false;
    this.samiSubmit.emit({ data: await this.getData() });
    return true;
  }

  private setCurrent(to: number) {
    const from = this.clamp(this.current);
    this.current = to;
    this.moved = true;
    if (this.live) this.live.textContent = t('wizardStepOf', { n: to + 1, total: this.steps().length, title: (this.titles[to] && this.titles[to].label) || '' });
    this.samiStepChange.emit({ from, to });
  }

  render() {
    const total = this.titles.length;
    const cur = Math.max(0, Math.min(total - 1, Math.floor(Number(this.current) || 0)));
    const last = cur >= total - 1;
    return (
      <Host>
        <section class="sami-wizard" aria-label={this.label || t('wizardLabel')}>
          {total > 1 ? (
            <div class="sami-wizard__progress">
              <sami-stepper steps={this.titles} current={cur} clickable onSamiStepClick={(e: CustomEvent<number>) => this.goTo(e.detail)}></sami-stepper>
            </div>
          ) : null}
          <div class="sami-wizard__body">
            <slot></slot>
          </div>
          <div class="sami-wizard__nav">
            {cur > 0 ? (
              <sami-button variant="secondary" icon="arrow-left" onClick={() => this.back()}>
                {this.backLabel || t('wizardBack')}
              </sami-button>
            ) : (
              <span></span>
            )}
            <span class="sami-wizard__count" aria-hidden="true">
              {total ? `${cur + 1} / ${total}` : ''}
            </span>
            {last ? (
              <sami-button variant="primary" icon="check" onClick={() => this.submit()}>
                {this.submitLabel || t('wizardSubmit')}
              </sami-button>
            ) : (
              <sami-button variant="primary" iconEnd="arrow-right" onClick={() => this.next()}>
                {this.nextLabel || t('wizardNext')}
              </sami-button>
            )}
          </div>
          <p class="sami-visually-hidden" aria-live="polite" ref={el => (this.live = el as HTMLElement)}></p>
        </section>
      </Host>
    );
  }
}
