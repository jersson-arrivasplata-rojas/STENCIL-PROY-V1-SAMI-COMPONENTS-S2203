import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';
import { fitBounds, parseLatLng, project, TILE, unproject } from '../../../utils/geo';

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  /** Nombre (y nombre accesible del marcador). */
  label: string;
  description?: string;
  tone?: 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  /** Enlace «Ver detalle» en la ficha. */
  href?: string;
  /** Texto corto dentro del marcador (número, inicial). */
  text?: string;
}

type LatLng = { lat: number; lng: number };

/**
 * Mapa de teselas (OpenStreetMap por defecto) con marcadores, ficha al
 * pulsar, zoom con botones, teclado, doble clic, pellizco y Ctrl/⌘ + rueda
 * (la rueda sola desplaza la página, no el mapa). Sin dependencias.
 *
 * Accesible: el mapa es una región enfocable (flechas mueven, + y − acercan,
 * Inicio vuelve a la vista inicial) y cada marcador es un botón con nombre.
 * Para listas largas de ubicaciones ofrece también una tabla o lista.
 *
 * Las teselas de OpenStreetMap exigen atribución y un uso moderado; para
 * producción con mucho tráfico usa tu propio servidor (`tile-url`).
 */
@Component({
  tag: 'sami-map',
  styleUrl: 'map.scss',
})
export class SamiMap {
  @Element() host: HTMLElement;

  /** Centro: `"lat,lng"` o `[lat, lng]`. */
  @Prop({ mutable: true }) center: string | number[] = '-12.0464,-77.0428';

  /** Zoom (2 = continente, 12 = ciudad, 16 = calle). */
  @Prop({ mutable: true }) zoom: number = 12;

  /** Zoom mínimo permitido. */
  @Prop() minZoom: number = 2;

  /** Zoom máximo permitido (el servidor de teselas suele llegar a 18–19). */
  @Prop() maxZoom: number = 18;

  /** Marcadores: array o JSON. */
  @Prop() markers: string | MapMarker[] = [];

  /** Encaja la vista para que se vean todos los marcadores al cargar. */
  @Prop() fitMarkers: boolean = false;

  /** Plantilla de teselas: `{z}`, `{x}`, `{y}` y opcional `{s}` (a, b, c). */
  @Prop() tileUrl: string = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

  /** Atribución obligatoria del proveedor de teselas (texto). */
  @Prop() attribution: string = '© OpenStreetMap';

  /** Enlace de la atribución. */
  @Prop() attributionHref: string = 'https://www.openstreetmap.org/copyright';

  /** Alto del mapa (CSS). */
  @Prop() height: string = '360px';

  /** Nombre accesible del mapa. */
  @Prop() label?: string;

  /** Muestra el botón «Mi ubicación» (pide permiso de geolocalización). */
  @Prop() locate: boolean = false;

  /** Escala gráfica (m/km). */
  @Prop() showScale: boolean = true;

  /** Atenúa e invierte las teselas en tema oscuro. */
  @Prop() darkTiles: boolean = true;

  /** Id del marcador con la ficha abierta. */
  @Prop({ mutable: true, reflect: true }) selected?: string;

  /** Clic o Intro en un marcador; detalle: el marcador. */
  @Event() samiMarkerClick: EventEmitter<MapMarker>;

  /** Fin de un movimiento o zoom; detalle: centro y zoom. */
  @Event() samiMove: EventEmitter<{ lat: number; lng: number; zoom: number }>;

  @State() w = 0;
  @State() h = 0;
  @State() hint: string = '';
  @State() me: LatLng | null = null;
  @State() status: string = '';

  private c: LatLng = { lat: -12.0464, lng: -77.0428 };
  private initial = { lat: -12.0464, lng: -77.0428, zoom: 12 };
  private ro?: ResizeObserver;
  private viewEl?: HTMLElement;
  private pointers = new Map<number, { x: number; y: number }>();
  private dragStart?: { x: number; y: number; cx: number; cy: number; moved: boolean };
  private pinch?: { d: number; z: number; mx: number; my: number };
  private hintTimer?: any;
  private wheelTimer?: any;
  private fitted = false;
  private id = uniqueId('sami-map');

  componentWillLoad() {
    this.readCenter();
    this.initial = { ...this.c, zoom: this.zoom };
  }

  componentDidLoad() {
    const el = this.viewEl;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (Math.round(r.width) !== this.w || Math.round(r.height) !== this.h) {
        this.w = Math.round(r.width);
        this.h = Math.round(r.height);
      }
      if (this.fitMarkers && !this.fitted && this.w) {
        this.fitted = true;
        this.fit(false);
      }
    };
    if (typeof ResizeObserver !== 'undefined') {
      this.ro = new ResizeObserver(() => measure());
      this.ro.observe(el);
    } else window.addEventListener('resize', measure);
    requestAnimationFrame(measure);
  }

  disconnectedCallback() {
    this.ro && this.ro.disconnect();
    clearTimeout(this.hintTimer);
    clearTimeout(this.wheelTimer);
  }

  @Watch('center')
  onCenter() {
    this.readCenter();
  }

  private readCenter() {
    const p = parseLatLng(this.center);
    if (p) this.c = p;
  }

  private list(): MapMarker[] {
    return parseJson<MapMarker[]>(this.markers, []).filter(m => isFinite(Number(m.lat)) && isFinite(Number(m.lng)));
  }

  private clampZoom(z: number) {
    return Math.max(this.minZoom, Math.min(this.maxZoom, z));
  }

  /** Aplica centro/zoom y lo refleja en las props. */
  private setView(c: LatLng, zoom: number, emit = true) {
    this.c = c;
    const z = this.clampZoom(zoom);
    this.center = `${c.lat.toFixed(6)},${c.lng.toFixed(6)}`;
    this.zoom = z;
    if (emit) this.samiMove.emit({ lat: c.lat, lng: c.lng, zoom: z });
  }

  private pan(dx: number, dy: number, emit = true) {
    const p = project(this.c.lat, this.c.lng, this.zoom);
    this.setView(unproject(p.x + dx, p.y + dy, this.zoom), this.zoom, emit);
  }

  /** Zoom manteniendo fijo el punto de pantalla (sx, sy). */
  private zoomAround(z: number, sx = this.w / 2, sy = this.h / 2, emit = true) {
    const nz = this.clampZoom(z);
    if (nz === this.zoom) return;
    const p = project(this.c.lat, this.c.lng, this.zoom);
    const pt = unproject(p.x + (sx - this.w / 2), p.y + (sy - this.h / 2), this.zoom);
    const q = project(pt.lat, pt.lng, nz);
    this.setView(unproject(q.x - (sx - this.w / 2), q.y - (sy - this.h / 2), nz), nz, emit);
  }

  /** Acerca un nivel. */
  @Method()
  async zoomIn() {
    this.zoomAround(Math.round(this.zoom) + 1);
  }

  /** Aleja un nivel. */
  @Method()
  async zoomOut() {
    this.zoomAround(Math.round(this.zoom) - 1);
  }

  /** Centra en un punto (y zoom opcional). */
  @Method()
  async flyTo(lat: number, lng: number, zoom?: number) {
    this.setView({ lat, lng }, typeof zoom === 'number' ? zoom : this.zoom);
  }

  /** Encaja todos los marcadores. */
  @Method()
  async fitToMarkers() {
    this.fit(true);
  }

  private fit(emit: boolean) {
    const pts = this.list().map(m => ({ lat: Number(m.lat), lng: Number(m.lng) }));
    const f = fitBounds(pts, this.w, this.h, 56, Math.min(this.maxZoom, 16));
    if (f) this.setView({ lat: f.lat, lng: f.lng }, f.zoom, emit);
  }

  private flash(msg: string) {
    this.hint = msg;
    clearTimeout(this.hintTimer);
    this.hintTimer = setTimeout(() => (this.hint = ''), 1600);
  }

  /* ---------- Interacción ---------- */

  private local(ev: { clientX: number; clientY: number }) {
    const r = this.viewEl!.getBoundingClientRect();
    return { x: ev.clientX - r.left, y: ev.clientY - r.top };
  }

  private onPointerDown = (ev: PointerEvent) => {
    if ((ev.target as HTMLElement).closest('.sami-map__marker, .sami-map__popup, .sami-map__controls, .sami-map__attr')) return;
    if (ev.button !== 0 && ev.pointerType === 'mouse') return;
    this.viewEl!.setPointerCapture?.(ev.pointerId);
    const pt = this.local(ev);
    this.pointers.set(ev.pointerId, pt);
    if (this.pointers.size === 1) {
      this.dragStart = { x: pt.x, y: pt.y, cx: pt.x, cy: pt.y, moved: false };
    } else if (this.pointers.size === 2) {
      const [a, b] = Array.from(this.pointers.values());
      this.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: this.zoom, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
      this.dragStart = undefined;
    }
  };

  private onPointerMove = (ev: PointerEvent) => {
    if (!this.pointers.has(ev.pointerId)) return;
    const pt = this.local(ev);
    this.pointers.set(ev.pointerId, pt);
    if (this.pinch && this.pointers.size >= 2) {
      const [a, b] = Array.from(this.pointers.values());
      const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const z = this.pinch.z + Math.log2(d / this.pinch.d);
      this.zoomAround(z, this.pinch.mx, this.pinch.my, false);
      return;
    }
    const s = this.dragStart;
    if (!s) return;
    const dx = pt.x - s.cx;
    const dy = pt.y - s.cy;
    if (!s.moved && Math.hypot(pt.x - s.x, pt.y - s.y) < 3) return;
    s.moved = true;
    s.cx = pt.x;
    s.cy = pt.y;
    this.viewEl!.classList.add('is-dragging');
    this.pan(-dx, -dy, false);
  };

  private onPointerUp = (ev: PointerEvent) => {
    if (!this.pointers.has(ev.pointerId)) return;
    this.pointers.delete(ev.pointerId);
    this.viewEl!.classList.remove('is-dragging');
    if (this.pinch && this.pointers.size < 2) {
      // Al soltar el pellizco se ajusta a un nivel entero (teselas nítidas)
      this.pinch = undefined;
      this.zoomAround(Math.round(this.zoom), this.w / 2, this.h / 2, true);
      this.samiMove.emit({ ...this.c, zoom: this.zoom });
      this.dragStart = undefined;
      return;
    }
    if (this.dragStart && this.dragStart.moved) this.samiMove.emit({ ...this.c, zoom: this.zoom });
    else if (this.dragStart && this.selected) this.selected = undefined; // clic en el mapa cierra la ficha
    this.dragStart = undefined;
  };

  private onWheel = (ev: WheelEvent) => {
    if (!(ev.ctrlKey || ev.metaKey)) {
      const mac = /Mac|iPhone|iPad/.test(navigator.platform || '');
      this.flash(t(mac ? 'mapWheelHintMac' : 'mapWheelHint'));
      return;
    }
    ev.preventDefault();
    const pt = this.local(ev);
    const step = Math.max(-1, Math.min(1, -ev.deltaY / 100));
    this.zoomAround(this.zoom + step, pt.x, pt.y, false);
    clearTimeout(this.wheelTimer);
    this.wheelTimer = setTimeout(() => {
      this.zoomAround(Math.round(this.zoom), pt.x, pt.y, false);
      this.samiMove.emit({ ...this.c, zoom: this.zoom });
    }, 220);
  };

  private onDblClick = (ev: MouseEvent) => {
    if ((ev.target as HTMLElement).closest('.sami-map__marker, .sami-map__popup, .sami-map__controls')) return;
    const pt = this.local(ev);
    this.zoomAround(Math.round(this.zoom) + (ev.shiftKey ? -1 : 1), pt.x, pt.y);
  };

  private onKey = (ev: KeyboardEvent) => {
    if (ev.target !== this.viewEl) {
      if (ev.key === 'Escape' && this.selected) {
        const id = this.selected;
        this.selected = undefined;
        (this.host.querySelector(`[data-marker="${id}"]`) as HTMLElement)?.focus();
      }
      return;
    }
    const STEP = ev.shiftKey ? 240 : 80;
    let handled = true;
    switch (ev.key) {
      case 'ArrowLeft':
        this.pan(-STEP, 0);
        break;
      case 'ArrowRight':
        this.pan(STEP, 0);
        break;
      case 'ArrowUp':
        this.pan(0, -STEP);
        break;
      case 'ArrowDown':
        this.pan(0, STEP);
        break;
      case '+':
      case '=':
        this.zoomAround(Math.round(this.zoom) + 1);
        break;
      case '-':
      case '_':
        this.zoomAround(Math.round(this.zoom) - 1);
        break;
      case 'Home':
        this.setView({ lat: this.initial.lat, lng: this.initial.lng }, this.initial.zoom);
        break;
      case 'Escape':
        this.selected = undefined;
        break;
      default:
        handled = false;
    }
    if (handled) ev.preventDefault();
  };

  private locateMe = () => {
    if (!navigator.geolocation) {
      this.status = t('mapNoGeo');
      return;
    }
    this.status = t('mapLocating');
    navigator.geolocation.getCurrentPosition(
      pos => {
        this.me = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        this.status = t('mapLocated');
        this.setView(this.me, Math.max(this.zoom, 15));
      },
      () => (this.status = t('mapGeoDenied')),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  };

  private openMarker(m: MapMarker) {
    this.selected = this.selected === m.id ? undefined : m.id;
    this.samiMarkerClick.emit(m);
  }

  /* ---------- Render ---------- */

  private tileSrc(z: number, x: number, y: number): string {
    const sub = 'abc'.charAt(Math.abs(x + y) % 3);
    return this.tileUrl.replace('{z}', String(z)).replace('{x}', String(x)).replace('{y}', String(y)).replace('{s}', sub).replace('{r}', '');
  }

  private renderTiles() {
    if (!this.w || !this.h) return null;
    const tz = Math.max(0, Math.round(this.zoom));
    const scale = Math.pow(2, this.zoom - tz);
    const size = TILE * scale;
    const cp = project(this.c.lat, this.c.lng, this.zoom);
    const left = cp.x - this.w / 2;
    const top = cp.y - this.h / 2;
    const n = Math.pow(2, tz);
    const x0 = Math.floor(left / size);
    const x1 = Math.floor((left + this.w) / size);
    const y0 = Math.max(0, Math.floor(top / size));
    const y1 = Math.min(n - 1, Math.floor((top + this.h) / size));
    const tiles = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const wx = ((x % n) + n) % n;
        tiles.push(
          <img
            key={`${tz}/${x}/${y}`}
            class="sami-map__tile"
            src={this.tileSrc(tz, wx, y)}
            alt=""
            draggable={false}
            style={{ transform: `translate3d(${Math.round(x * size - left)}px, ${Math.round(y * size - top)}px, 0)`, width: `${Math.ceil(size) + 1}px`, height: `${Math.ceil(size) + 1}px` }}
            onError={(ev: Event) => ((ev.target as HTMLElement).style.visibility = 'hidden')}
          />,
        );
      }
    }
    return tiles;
  }

  private screen(lat: number, lng: number) {
    const cp = project(this.c.lat, this.c.lng, this.zoom);
    const p = project(lat, lng, this.zoom);
    let x = p.x - cp.x + this.w / 2;
    // El mundo se repite en horizontal: se elige la copia más cercana al centro
    const ws = TILE * Math.pow(2, this.zoom);
    if (x < -ws / 2) x += ws;
    if (x > this.w + ws / 2) x -= ws;
    return { x, y: p.y - cp.y + this.h / 2 };
  }

  private renderScale() {
    if (!this.showScale || !this.w) return null;
    const mpp = (156543.03392 * Math.cos((this.c.lat * Math.PI) / 180)) / Math.pow(2, this.zoom);
    const maxM = mpp * 96;
    const pow = Math.pow(10, Math.floor(Math.log10(maxM)));
    const nice = [5, 2, 1].map(k => k * pow).find(v => v <= maxM) || pow;
    const px = nice / mpp;
    const label = nice >= 1000 ? `${new Intl.NumberFormat(getLocale()).format(nice / 1000)} km` : `${Math.round(nice)} m`;
    return (
      <div class="sami-map__scale" aria-hidden="true">
        <span class="sami-map__scale-bar" style={{ width: `${Math.round(px)}px` }}></span>
        <span>{label}</span>
      </div>
    );
  }

  render() {
    const markers = this.list();
    const sel = markers.find(m => m.id === this.selected);
    const label = this.label || t('map');
    return (
      <Host>
        <div class={{ 'sami-map': true, 'sami-map--dark-tiles': this.darkTiles }} style={{ height: this.height }}>
          <div
            class="sami-map__view"
            ref={el => (this.viewEl = el)}
            tabIndex={0}
            role="region"
            aria-roledescription={t('map')}
            aria-label={label}
            aria-describedby={`${this.id}-help`}
            onPointerDown={this.onPointerDown}
            onPointerMove={this.onPointerMove}
            onPointerUp={this.onPointerUp}
            onPointerCancel={this.onPointerUp}
            onWheel={this.onWheel}
            onDblClick={this.onDblClick}
            onKeyDown={this.onKey}
          >
            <div class="sami-map__tiles" aria-hidden="true">
              {this.renderTiles()}
            </div>
            {this.w
              ? markers.map(m => {
                  const p = this.screen(Number(m.lat), Number(m.lng));
                  if (p.x < -40 || p.y < -40 || p.x > this.w + 40 || p.y > this.h + 60) return null;
                  return (
                    <button
                      key={`mk-${m.id}`}
                      type="button"
                      class={{ 'sami-map__marker': true, [`sami-map__marker--${m.tone || 'accent'}`]: true, 'is-selected': m.id === this.selected }}
                      data-marker={m.id}
                      style={{ transform: `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px)` }}
                      aria-label={m.description ? `${m.label}, ${m.description}` : m.label}
                      aria-expanded={m.id === this.selected ? 'true' : 'false'}
                      onClick={() => this.openMarker(m)}
                    >
                      <span class="sami-map__pin" aria-hidden="true">
                        {m.text ? <b>{m.text}</b> : <i></i>}
                      </span>
                    </button>
                  );
                })
              : null}
            {this.me && this.w ? (
              <span class="sami-map__me" style={{ transform: `translate(${Math.round(this.screen(this.me.lat, this.me.lng).x)}px, ${Math.round(this.screen(this.me.lat, this.me.lng).y)}px)` }} aria-hidden="true"></span>
            ) : null}
            {sel && this.w
              ? (() => {
                  const p = this.screen(Number(sel.lat), Number(sel.lng));
                  const below = p.y < 150;
                  return (
                    <div class={{ 'sami-map__popup': true, 'is-below': below }} role="dialog" aria-label={sel.label} style={{ transform: `translate(${Math.round(Math.max(130, Math.min(this.w - 130, p.x)))}px, ${Math.round(p.y)}px)` }}>
                      <div class="sami-map__popup-card">
                        <p class="sami-map__popup-title">{sel.label}</p>
                        {sel.description ? <p class="sami-map__popup-desc">{sel.description}</p> : null}
                        {sel.href ? (
                          <a class="sami-icon-link sami-map__popup-link" href={sel.href}>
                            {t('viewDetails')}
                            <sami-icon name="arrow-right" size={14}></sami-icon>
                          </a>
                        ) : null}
                        <sami-close-button class="sami-map__popup-close" size="sm" onClick={() => (this.selected = undefined)}></sami-close-button>
                      </div>
                    </div>
                  );
                })()
              : null}
            <div class={{ 'sami-map__hint': true, 'is-visible': !!this.hint }} aria-hidden="true">
              {this.hint}
            </div>
          </div>

          <div class="sami-map__controls">
            <div class="sami-map__zoom" role="group" aria-label={t('mapZoom')}>
              <button type="button" class="sami-map__ctl" aria-label={t('zoomIn')} disabled={this.zoom >= this.maxZoom} onClick={() => this.zoomAround(Math.round(this.zoom) + 1)}>
                <sami-icon name="plus" size={16}></sami-icon>
              </button>
              <button type="button" class="sami-map__ctl" aria-label={t('zoomOut')} disabled={this.zoom <= this.minZoom} onClick={() => this.zoomAround(Math.round(this.zoom) - 1)}>
                <sami-icon name="minus" size={16}></sami-icon>
              </button>
            </div>
            {markers.length > 1 ? (
              <button type="button" class="sami-map__ctl sami-map__ctl--solo" aria-label={t('mapFit')} title={t('mapFit')} onClick={() => this.fit(true)}>
                <sami-icon name="maximize" size={16}></sami-icon>
              </button>
            ) : null}
            {this.locate ? (
              <button type="button" class="sami-map__ctl sami-map__ctl--solo" aria-label={t('mapLocate')} title={t('mapLocate')} onClick={this.locateMe}>
                <sami-icon name="locate" size={16}></sami-icon>
              </button>
            ) : null}
          </div>

          {this.renderScale()}
          <div class="sami-map__attr">
            <a href={this.attributionHref} target="_blank" rel="noopener noreferrer">
              {this.attribution}
            </a>
          </div>
          <p class="sami-visually-hidden" id={`${this.id}-help`}>
            {t('mapHelp')}
          </p>
          <p class="sami-visually-hidden" role="status">
            {this.status}
          </p>
        </div>
      </Host>
    );
  }
}
