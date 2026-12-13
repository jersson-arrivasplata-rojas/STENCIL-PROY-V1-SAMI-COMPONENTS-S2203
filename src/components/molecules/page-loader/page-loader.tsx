import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, Watch } from '@stencil/core';
import { t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';

/**
 * Carga de la página: se ve desde el primer pintado y se apaga sola cuando la página terminó
 * de cargar (evento `load`). Ponlo como primer hijo de `<body>`.
 * - Antes de que llegue JavaScript ya se ve: su aspecto está en sami.css (no espera al componente).
 *   Si JavaScript fallara, sami.css lo quita a los 12 s para no bloquear la página.
 * - `variant="overlay"` (por defecto): cubre la página con el indicador y un mensaje, y evita ver
 *   los componentes a medio pintar. `variant="bar"`: una barra fina arriba que no tapa nada.
 * - `wait-for="sami-app-shell, sami-chart"`: además espera a que esos componentes estén listos.
 * - En apps de una página: `show()` al cambiar de ruta y `hide()` al terminar.
 * - Mientras carga, `<html>` lleva `aria-busy="true"` y el mensaje se anuncia (role="status").
 * - `contained`: cubre solo su contenedor (un panel que recarga datos, una vista previa) en lugar
 *   de toda la página. No se apaga solo al cargar la página: lo manejas con `open`, `show()` y
 *   `hide()`, y `aria-busy` va en el contenedor.
 */
@Component({
  tag: 'sami-page-loader',
  styleUrl: 'page-loader.scss',
})
export class PageLoader {
  @Element() host!: HTMLElement;

  /** Visible. Empieza visible y pasa a false al cargar la página. */
  @Prop({ mutable: true, reflect: true }) open: boolean = true;

  /** Forma: pantalla completa con indicador o barra fina arriba. */
  @Prop({ reflect: true }) variant: 'overlay' | 'bar' = 'overlay';

  /** Mensaje (visible en `overlay`; en `bar`, solo para lectores de pantalla). Por defecto «Cargando…». */
  @Prop() message?: string;

  /** Logo sobre el indicador (solo `overlay`). */
  @Prop() logo?: string;

  /** Selectores de componentes que también hay que esperar (separados por comas). */
  @Prop() waitFor?: string;

  /** Tiempo mínimo visible en ms, para que no parpadee en cargas muy rápidas. */
  @Prop() minDuration: number = 0;

  /** Tiempo máximo en ms: pasado este tiempo se quita aunque algo siga cargando. */
  @Prop() timeout: number = 10000;

  /** Cubre solo su contenedor en lugar de toda la página; se maneja con `open`, `show()` y `hide()`. */
  @Prop({ reflect: true }) contained: boolean = false;

  /** Se emite al quitarse. */
  @Event() samiLoaded: EventEmitter<void>;

  private started = Date.now();
  private timer?: number;
  private busyEl?: Element;

  componentDidLoad() {
    this.busy(this.open);
    if (!this.open || this.contained) return;
    window.clearTimeout(this.timer);
    if (this.timeout > 0) this.timer = window.setTimeout(() => this.finish(), this.timeout);
    const ready = document.readyState === 'complete' ? Promise.resolve() : new Promise<void>(r => window.addEventListener('load', () => r(), { once: true }));
    ready.then(() => this.whenComponents()).then(() => this.finish());
  }

  disconnectedCallback() {
    window.clearTimeout(this.timer);
    this.busy(false);
  }

  @Watch('open')
  onOpen(open: boolean) {
    if (open) this.started = Date.now();
    this.busy(open);
    if (!open) this.samiLoaded.emit();
  }

  /** Lo vuelve a mostrar (p. ej. al cambiar de ruta en una app de una página). */
  @Method()
  async show() {
    this.open = true;
  }

  /** Lo quita (respeta `min-duration`). */
  @Method()
  async hide() {
    this.finish();
  }

  private whenComponents(): Promise<unknown> {
    const sels = (this.waitFor || '')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    if (!sels.length) return Promise.resolve();
    const els = sels.reduce((all, sel) => all.concat(Array.prototype.slice.call(document.querySelectorAll(sel))), [] as any[]);
    return Promise.all(els.map(el => (typeof el.componentOnReady === 'function' ? el.componentOnReady() : null)));
  }

  private finish() {
    window.clearTimeout(this.timer);
    const wait = Math.max(0, this.minDuration - (Date.now() - this.started));
    this.timer = window.setTimeout(() => (this.open = false), wait);
  }

  private busy(on: boolean) {
    // Con `contained`, el ocupado es el contenedor; se recuerda para limpiarlo aunque lo quiten del DOM
    const root = (this.contained ? this.host.parentElement : document.documentElement) || this.busyEl;
    if (!root) return;
    if (on) {
      root.setAttribute('aria-busy', 'true');
      this.busyEl = root;
    } else {
      root.removeAttribute('aria-busy');
      this.busyEl = undefined;
    }
  }

  render() {
    const msg = this.message || t('loading');
    const logo = this.variant === 'overlay' ? safeUrl(this.logo, { images: true }) : '';
    return (
      <Host class={{ 'is-done': !this.open, 'is-contained': this.contained }}aria-hidden={this.open ? undefined : 'true'}>
        {logo ? <img class="sami-page-loader__logo" src={logo} alt="" width="48" height="48" /> : null}
        <p class={{ 'sami-page-loader__msg': true, 'sami-visually-hidden': this.variant === 'bar' }} role="status" aria-live="polite">
          {this.open ? msg : ''}
        </p>
      </Host>
    );
  }
}
