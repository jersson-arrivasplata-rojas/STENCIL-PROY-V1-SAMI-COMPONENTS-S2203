/*
  Diseño → «Tus propios componentes»: cuatro componentes que no son de SAMI pero se visten
  con SAMI (tokens, clases del kit y componentes sami-* por dentro). Cambian con el tema,
  el modo oscuro y la marca igual que los de SAMI. Es el mismo código que enseña la página.
  Datos ficticios (Norte Labs).
*/
import { applyBrand, resetBrand } from '../build/index.esm.js';

const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/* 1. DOM normal + tokens + clases del kit: una cifra con su variación */
class NorteKpi extends HTMLElement {
  static get observedAttributes() {
    return ['label', 'value', 'delta', 'tone'];
  }
  connectedCallback() {
    this.render();
  }
  attributeChangedCallback() {
    if (this.isConnected) this.render();
  }
  render() {
    const tone = this.getAttribute('tone') || 'neutral';
    this.innerHTML = `
      <article class="sami-panel norte-kpi">
        <p class="sami-panel__eyebrow">${esc(this.getAttribute('label'))}</p>
        <p class="norte-kpi__value">${esc(this.getAttribute('value'))}</p>
        <span class="sami-badge sami-badge--soft sami-badge--${esc(tone)}">${esc(this.getAttribute('delta'))}</span>
      </article>`;
  }
}

/* 2. DOM normal + kit: un aviso con acciones (sami-alert y sami-btn sin JavaScript de SAMI) */
class NorteAvisoPago extends HTMLElement {
  static get observedAttributes() {
    return ['heading', 'text', 'tone'];
  }
  connectedCallback() {
    this.render();
  }
  attributeChangedCallback() {
    if (this.isConnected) this.render();
  }
  render() {
    const tone = this.getAttribute('tone') || 'warning';
    this.innerHTML = `
      <div class="sami-alert sami-alert--soft sami-alert--${esc(tone)}" role="status">
        <div class="sami-alert__body">
          <p class="sami-alert__title">${esc(this.getAttribute('heading'))}</p>
          <div class="sami-alert__text">${esc(this.getAttribute('text'))}</div>
          <div class="sami-alert__actions">
            <button class="sami-btn sami-btn--primary sami-btn--sm" type="button" data-act="pagar">Pagar ahora</button>
            <button class="sami-btn sami-btn--ghost sami-btn--sm" type="button" data-act="luego">Recordármelo mañana</button>
          </div>
        </div>
      </div>`;
    this.querySelectorAll('[data-act]').forEach(b =>
      b.addEventListener('click', () => this.dispatchEvent(new CustomEvent('norteAction', { detail: b.getAttribute('data-act'), bubbles: true }))),
    );
  }
}

/* 3. Shadow DOM: las clases de sami.css no entran, los tokens sí (las variables CSS se heredan) */
const PLAN_CSS = `
  :host { display: block; font-family: var(--sami-font); color: var(--sami-ink); }
  .plan { display: grid; gap: var(--sami-space-2); padding: var(--sami-space-5); border: 1px solid var(--sami-line);
    border-radius: var(--sami-radius-lg); background: var(--sami-surface); box-shadow: var(--sami-shadow-1); }
  :host([featured]) .plan { border-color: var(--sami-accent); box-shadow: 0 0 0 1px var(--sami-accent), var(--sami-shadow-2); }
  .name { margin: 0; font-size: var(--sami-text-sm); font-weight: 600; color: var(--sami-accent-text); text-transform: uppercase; letter-spacing: .04em; }
  .price { margin: 0; font-size: var(--sami-text-3xl); font-weight: 650; line-height: 1.1; }
  .price small { font-size: var(--sami-text-sm); font-weight: 400; color: var(--sami-muted); }
  .desc { margin: 0; color: var(--sami-ink-2); font-size: var(--sami-text-sm); }
  button { justify-self: start; min-height: var(--sami-control-md); padding: 0 var(--sami-space-4); border: 0;
    border-radius: var(--sami-radius-md); background: var(--sami-accent); color: var(--sami-accent-ink);
    font: inherit; font-weight: 600; cursor: pointer; transition: background var(--sami-duration-1); }
  button:hover { background: var(--sami-accent-hover); }
  button:focus-visible { outline: 2px solid var(--sami-focus); outline-offset: 2px; }
`;
class NortePlan extends HTMLElement {
  static get observedAttributes() {
    return ['heading', 'price', 'period', 'description', 'action-label'];
  }
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }
  connectedCallback() {
    this.render();
  }
  attributeChangedCallback() {
    if (this.isConnected) this.render();
  }
  render() {
    const a = n => esc(this.getAttribute(n));
    this.shadowRoot.innerHTML = `<style>${PLAN_CSS}</style>
      <div class="plan">
        <p class="name">${a('heading')}</p>
        <p class="price">${a('price')} <small>${a('period')}</small></p>
        <p class="desc">${a('description')}</p>
        <button type="button">${a('action-label') || 'Elegir'}</button>
      </div>`;
  }
}

/* 4. Componer: tu componente usa componentes SAMI por dentro (avatar, insignia, botón) */
class NorteCliente extends HTMLElement {
  static get observedAttributes() {
    return ['name', 'description', 'badge'];
  }
  connectedCallback() {
    this.render();
  }
  attributeChangedCallback() {
    if (this.isConnected) this.render();
  }
  render() {
    const a = n => esc(this.getAttribute(n));
    this.innerHTML = `
      <div class="sami-panel norte-cliente">
        <sami-avatar name="${a('name')}" size="40"></sami-avatar>
        <div class="norte-cliente__text">
          <strong>${a('name')}</strong>
          <span>${a('description')}</span>
        </div>
        <sami-badge tone="success">${a('badge')}</sami-badge>
        <sami-button variant="secondary" size="sm" icon="mail" label="Escribir"></sami-button>
      </div>`;
  }
}

const define = (tag, cls) => customElements.get(tag) || customElements.define(tag, cls);
define('norte-kpi', NorteKpi);
define('norte-aviso-pago', NorteAvisoPago);
define('norte-plan', NortePlan);
define('norte-cliente', NorteCliente);

/** Controles de la demo: color de marca y tema solo dentro del recuadro. */
export function setupOwnDemo() {
  const box = document.getElementById('sami-docs-own-demo');
  if (!box) return;
  const brand = document.getElementById('sami-docs-own-brand');
  const dark = document.getElementById('sami-docs-own-dark');
  const out = document.getElementById('sami-docs-own-out');
  if (brand)
    brand.addEventListener('samiChange', e => {
      if (e.detail === 'sami') resetBrand('sami-docs-own-css');
      else applyBrand(e.detail, { selector: '#sami-docs-own-demo', id: 'sami-docs-own-css' });
    });
  if (dark)
    dark.addEventListener('samiChange', e => {
      if (e.detail) box.setAttribute('data-theme', 'dark');
      else box.removeAttribute('data-theme');
    });
  box.addEventListener('norteAction', e => {
    if (out) out.textContent = 'norteAction: ' + e.detail;
  });
}
