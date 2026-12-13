import { Component, Element, Event, EventEmitter, h, Host, Listen, Method, Prop } from '@stencil/core';
import { haptic, onBackButton } from '../../../utils/platform';
import { hostChildren } from '../../../utils/slots';

export interface NavChange {
  /** Pantalla visible. */
  id: string;
  /** Pantalla anterior. */
  from?: string;
  /** `forward` al entrar, `back` al volver. */
  direction: 'forward' | 'back' | 'root';
  /** Pila de pantallas, de la raíz a la actual. */
  stack: string[];
}

const EDGE = 24;

/**
 * Navegación por pantallas, como en una app: cada hijo con `data-screen="id"` es una
 * pantalla; `push('id')` entra con una transición y `pop()` vuelve. Se vuelve también
 * deslizando desde el borde izquierdo, con el botón «atrás» de Android, con el botón
 * atrás de `sami-toolbar` y, con `history`, con el atrás del navegador.
 * Cada pantalla conserva su scroll; el foco pasa al título de la pantalla nueva.
 *
 * @slot - Pantallas: elementos con `data-screen` (y `data-title` opcional).
 */
@Component({
  tag: 'sami-nav-stack',
  styleUrl: 'nav-stack.scss',
})
export class NavStack {
  @Element() host: HTMLElement;

  /** Pantalla raíz (por defecto, la primera). */
  @Prop() root?: string;

  /** Usa el historial del navegador: el atrás del navegador vuelve de pantalla. */
  @Prop() history: boolean = false;

  /** Permite volver deslizando desde el borde izquierdo. */
  @Prop() swipeBack: boolean = true;

  /** Se emite al cambiar de pantalla. */
  @Event() samiNavChange: EventEmitter<NavChange>;

  private stack: string[] = [];
  private offBack?: () => void;
  private busy = false;
  private drag?: { id: number; x: number; y: number; w: number; decided: boolean; on: boolean; cur: HTMLElement; prev: HTMLElement; dx: number; t: number; v: number };

  componentDidLoad() {
    const first = this.root || (this.screens()[0] && this.screens()[0].getAttribute('data-screen'));
    if (first) this.stack = [first];
    this.apply();
    this.offBack = onBackButton(() => (this.stack.length > 1 ? void this.pop() : false), 10);
    if (this.history) window.addEventListener('popstate', this.onPopState);
  }

  disconnectedCallback() {
    if (this.offBack) this.offBack();
    window.removeEventListener('popstate', this.onPopState);
  }

  /** Entra en una pantalla. */
  @Method()
  async push(id: string) {
    if (!this.screen(id) || this.current() === id || this.busy) return;
    const from = this.current();
    this.stack = this.stack.concat(id);
    if (this.history) window.history.pushState({ samiNav: this.stack.length }, '');
    await this.transition(from, id, 'forward');
  }

  /** Vuelve a la pantalla anterior. */
  @Method()
  async pop() {
    if (this.stack.length < 2 || this.busy) return;
    // Con historial, el navegador vuelve y `popstate` hace la transición
    if (this.history && window.history.state && window.history.state.samiNav === this.stack.length) {
      window.history.back();
      return;
    }
    await this.popNow();
  }

  /** Vuelve a la pantalla raíz. */
  @Method()
  async popToRoot() {
    if (this.stack.length < 2) return;
    const from = this.current();
    const steps = this.stack.length - 1;
    this.stack = [this.stack[0]];
    if (this.history) window.history.go(-steps);
    await this.transition(from, this.stack[0], 'back');
  }

  /** Cambia la raíz y vacía la pila (pestañas de la barra inferior). */
  @Method()
  async setRoot(id: string) {
    if (!this.screen(id)) return;
    const from = this.current();
    this.stack = [id];
    this.apply();
    this.emit(from, id, 'root');
  }

  /** Hay pantalla a la que volver. */
  @Method()
  async canGoBack(): Promise<boolean> {
    return this.stack.length > 1;
  }

  /** Pila actual, de la raíz a la visible. */
  @Method()
  async getStack(): Promise<string[]> {
    return this.stack.slice();
  }

  /** El botón atrás de una `sami-toolbar` dentro de la pila. */
  @Listen('samiBack')
  onToolbarBack(ev: CustomEvent) {
    if (ev.defaultPrevented || this.stack.length < 2) return;
    ev.preventDefault();
    this.pop();
  }

  private onPopState = () => {
    const depth = window.history.state && window.history.state.samiNav ? window.history.state.samiNav : 1;
    if (depth < this.stack.length) this.popNow(this.stack.length - depth);
  };

  private async popNow(steps = 1) {
    const from = this.current();
    this.stack = this.stack.slice(0, Math.max(1, this.stack.length - steps));
    await this.transition(from, this.current(), 'back');
  }

  private screens(): HTMLElement[] {
    return hostChildren(this.host).filter((el: Element) => el.hasAttribute('data-screen')) as HTMLElement[];
  }

  private screen(id: string): HTMLElement | undefined {
    return this.screens().find(s => s.getAttribute('data-screen') === id);
  }

  private current(): string {
    return this.stack[this.stack.length - 1];
  }

  /** Muestra solo la pantalla actual. */
  private apply() {
    const cur = this.current();
    this.screens().forEach(s => {
      const on = s.getAttribute('data-screen') === cur;
      s.hidden = !on;
      s.classList.add('sami-screen');
      s.classList.remove('is-entering', 'is-leaving', 'is-back', 'is-under');
      s.style.transform = '';
      if (on) s.removeAttribute('aria-hidden');
    });
  }

  private reduced() {
    return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private transition(from: string, to: string, direction: 'forward' | 'back'): Promise<void> {
    const a = this.screen(from);
    const b = this.screen(to);
    if (!a || !b || this.reduced()) {
      this.apply();
      this.emit(from, to, direction);
      return Promise.resolve();
    }
    this.busy = true;
    b.hidden = false;
    a.hidden = false;
    const enter = direction === 'forward' ? b : a;
    const under = direction === 'forward' ? a : b;
    enter.classList.add(direction === 'forward' ? 'is-entering' : 'is-leaving');
    under.classList.add('is-under', direction === 'back' ? 'is-back' : 'is-cover');
    return new Promise(resolve => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        enter.removeEventListener('animationend', finish);
        under.classList.remove('is-cover');
        this.busy = false;
        this.apply();
        this.emit(from, to, direction);
        resolve();
      };
      enter.addEventListener('animationend', finish);
      window.setTimeout(finish, 500);
    });
  }

  private emit(from: string | undefined, to: string, direction: NavChange['direction']) {
    const el = this.screen(to);
    if (el && from) {
      // El foco pasa al título de la pantalla nueva (o a la pantalla) para lectores de pantalla y teclado
      const target = (el.querySelector('h1, h2, [data-autofocus]') as HTMLElement) || el;
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true } as FocusOptions);
    }
    this.samiNavChange.emit({ id: to, from, direction, stack: this.stack.slice() });
  }

  // ------------------------------------------------ deslizar desde el borde para volver

  private onPointerDown = (ev: PointerEvent) => {
    if (!this.swipeBack || this.busy || this.stack.length < 2 || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
    const box = this.host.getBoundingClientRect();
    if (ev.clientX - box.left > EDGE) return;
    const cur = this.screen(this.current());
    const prev = this.screen(this.stack[this.stack.length - 2]);
    if (!cur || !prev) return;
    this.drag = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, w: box.width, decided: false, on: false, cur, prev, dx: 0, t: ev.timeStamp, v: 0 };
  };

  private onPointerMove = (ev: PointerEvent) => {
    const d = this.drag;
    if (!d || d.id !== ev.pointerId) return;
    const dx = ev.clientX - d.x;
    const dy = ev.clientY - d.y;
    if (!d.decided) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      d.decided = true;
      d.on = dx > Math.abs(dy);
      if (!d.on) {
        this.drag = undefined;
        return;
      }
      this.host.setPointerCapture?.(ev.pointerId);
      d.prev.hidden = false;
      d.prev.classList.add('is-under', 'is-dragging');
      d.cur.classList.add('is-dragging');
    }
    const x = Math.max(0, Math.min(d.w, dx));
    const dt = ev.timeStamp - d.t;
    if (dt > 0) d.v = (x - d.dx) / dt;
    d.dx = x;
    d.t = ev.timeStamp;
    d.cur.style.transform = `translateX(${x}px)`;
    d.prev.style.transform = `translateX(${-30 + (30 * x) / d.w}%)`;
    ev.preventDefault();
  };

  private onPointerUp = (ev: PointerEvent) => {
    const d = this.drag;
    if (!d || d.id !== ev.pointerId) return;
    this.drag = undefined;
    if (!d.on) return;
    const go = d.dx > d.w * 0.35 || d.v > 0.5;
    d.cur.classList.remove('is-dragging');
    d.prev.classList.remove('is-dragging');
    d.cur.classList.add('is-settling');
    d.prev.classList.add('is-settling');
    d.cur.style.transform = go ? 'translateX(100%)' : '';
    d.prev.style.transform = go ? '' : 'translateX(-30%)';
    window.setTimeout(() => {
      d.cur.classList.remove('is-settling');
      d.prev.classList.remove('is-settling');
      if (go) {
        haptic('light');
        const from = this.current();
        if (this.history && window.history.state && window.history.state.samiNav === this.stack.length) {
          // Mantiene el historial en sintonía sin repetir la transición
          this.stack = this.stack.slice(0, -1);
          window.removeEventListener('popstate', this.onPopState);
          window.history.back();
          window.setTimeout(() => window.addEventListener('popstate', this.onPopState), 50);
        } else this.stack = this.stack.slice(0, -1);
        this.apply();
        this.emit(from, this.current(), 'back');
      } else this.apply();
    }, this.reduced() ? 0 : 260);
  };

  render() {
    return (
      <Host onPointerDown={this.onPointerDown} onPointerMove={this.onPointerMove} onPointerUp={this.onPointerUp} onPointerCancel={this.onPointerUp}>
        <slot></slot>
      </Host>
    );
  }
}
