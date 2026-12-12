import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';
import { areaKm2, distance, fitBounds, parseLatLng, project, TILE, unproject } from '../../../utils/geo';
import { safeUrl } from '../../../utils/sanitize';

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
  /** Texto corto dentro del marcador (número, inicial; en `pill`, el precio). */
  text?: string;
  /** `pin` (gota, por defecto) o `pill`: etiqueta con texto, como los precios de un mapa de alojamientos. */
  variant?: 'pin' | 'pill';
  /** Se puede arrastrar (o mover con Alt + flechas); emite `samiMarkerMove`. */
  draggable?: boolean;
}

/** Ruta (línea), zona (polígono) o radio (círculo) dibujados sobre el mapa. */
export interface MapShape {
  id: string;
  type: 'line' | 'polygon' | 'circle';
  /** Puntos `[lat, lng]` de la línea o del polígono. */
  points?: Array<[number, number]>;
  /** Centro `[lat, lng]` del círculo. */
  center?: [number, number];
  /** Radio del círculo, en metros. */
  radius?: number;
  /** Nombre (ficha y lista accesible). */
  label?: string;
  description?: string;
  tone?: 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  /** Trazo discontinuo (tramo previsto, límite aproximado). */
  dashed?: boolean;
}

type LatLng = { lat: number; lng: number };

function fmtMeters(m: number): string {
  const nf = (n: number, d: number) => new Intl.NumberFormat(getLocale(), { maximumFractionDigits: d }).format(n);
  return m >= 1000 ? `${nf(m / 1000, m >= 10000 ? 0 : 1)} km` : `${nf(Math.round(m / 10) * 10, 0)} m`;
}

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
  @Prop({ mutable: true }) markers: string | MapMarker[] = [];

  /** Rutas, zonas y radios: array o JSON (ver `MapShape`). */
  @Prop() shapes: string | MapShape[] = [];

  /** Estilo de las teselas: `standard` (color), `gray` (gris, deja destacar los datos) o `muted` (suave). */
  @Prop({ reflect: true }) mapStyle: 'standard' | 'gray' | 'muted' = 'standard';

  /** Con `false`, mapa fijo (para tarjetas): sin controles, sin arrastre y sin foco. */
  @Prop() interactive: boolean = true;

  /** Modo «poner pin»: cursor de mira; cada clic en el mapa emite `samiMapClick`. */
  @Prop() pinMode: boolean = false;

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

  /** Clic en un hueco del mapa (sin arrastrar); detalle: coordenadas. Úsalo para poner un pin. */
  @Event() samiMapClick: EventEmitter<{ lat: number; lng: number }>;

  /** Un marcador `draggable` se soltó en otro sitio; detalle: el marcador con sus nuevas coordenadas. */
  @Event() samiMarkerMove: EventEmitter<MapMarker>;

  /** Clic en una ruta, zona o radio; detalle: la forma. */
  @Event() samiShapeClick: EventEmitter<MapShape>;

  @State() w = 0;
  @State() h = 0;
  @State() hint: string = '';
  @State() me: LatLng | null = null;
  @State() status: string = '';
  @State() shapeSel: { id: string; lat: number; lng: number } | null = null;
  @State() dragPos: { id: string; lat: number; lng: number } | null = null;

  private c: LatLng = { lat: -12.0464, lng: -77.0428 };
  private initial = { lat: -12.0464, lng: -77.0428, zoom: 12 };
  private ro?: ResizeObserver;
  private viewEl?: HTMLElement;
  private pointers = new Map<number, { x: number; y: number }>();
  private dragStart?: { x: number; y: number; cx: number; cy: number; moved: boolean; target: HTMLElement };
  private mDrag?: { id: string; x0: number; y0: number; dx: number; dy: number; moved: boolean; pointerId: number };
  private suppressClick = false;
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

  private shapeList(): MapShape[] {
    return parseJson<MapShape[]>(this.shapes, []).filter(sh => sh && sh.id && (sh.type === 'circle' ? sh.center && sh.radius > 0 : (sh.points || []).length > 1));
  }

  /** Medida legible de la forma: longitud de la ruta, radio o superficie. */
  private shapeMetric(sh: MapShape): string {
    if (sh.type === 'circle') return t('mapRadius', { d: fmtMeters(sh.radius) });
    const pts = (sh.points || []).map(([lat, lng]) => ({ lat, lng }));
    if (sh.type === 'polygon') {
      const a = areaKm2(pts);
      return t('mapArea', { a: `${new Intl.NumberFormat(getLocale(), { maximumFractionDigits: a < 10 ? 1 : 0 }).format(a)} km²` });
    }
    let m = 0;
    for (let i = 1; i < pts.length; i++) m += distance(pts[i - 1], pts[i]);
    return t('mapRouteLength', { d: fmtMeters(m) });
  }

  /** Punto de pantalla (relativo al mapa) → coordenadas. */
  private toLatLng(x: number, y: number): LatLng {
    const p = project(this.c.lat, this.c.lng, this.zoom);
    return unproject(p.x + (x - this.w / 2), p.y + (y - this.h / 2), this.zoom);
  }

  /** Metros por píxel en una latitud, al zoom actual. */
  private mpp(lat: number): number {
    return (156543.03392 * Math.cos((lat * Math.PI) / 180)) / Math.pow(2, this.zoom);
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
    this.shapeList().forEach(sh => {
      if (sh.type === 'circle') {
        const d = sh.radius / 111320;
        pts.push({ lat: sh.center[0] + d, lng: sh.center[1] }, { lat: sh.center[0] - d, lng: sh.center[1] });
      } else (sh.points || []).forEach(([lat, lng]) => pts.push({ lat, lng }));
    });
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
    if (!this.interactive) return;
    if ((ev.target as HTMLElement).closest('.sami-map__marker, .sami-map__popup, .sami-map__controls, .sami-map__attr')) return;
    if (ev.button !== 0 && ev.pointerType === 'mouse') return;
    const target = ev.target as HTMLElement;
    this.viewEl!.setPointerCapture?.(ev.pointerId);
    const pt = this.local(ev);
    this.pointers.set(ev.pointerId, pt);
    if (this.pointers.size === 1) {
      this.dragStart = { x: pt.x, y: pt.y, cx: pt.x, cy: pt.y, moved: false, target };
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
    const s = this.dragStart;
    this.dragStart = undefined;
    if (!s) return;
    if (s.moved) {
      this.samiMove.emit({ ...this.c, zoom: this.zoom });
      return;
    }
    const at = this.toLatLng(s.x, s.y);
    const shapeEl = s.target && s.target.closest ? (s.target.closest('[data-shape]') as HTMLElement | null) : null;
    const shape = shapeEl ? this.shapeList().find(x => x.id === shapeEl.getAttribute('data-shape')) : undefined;
    if (shape && !this.pinMode) {
      this.selected = undefined;
      this.shapeSel = { id: shape.id, ...at };
      this.samiShapeClick.emit(shape);
      return;
    }
    // Un clic en el mapa cierra la ficha abierta; si no había ninguna, se avisa del punto
    if ((this.selected || this.shapeSel) && !this.pinMode) {
      this.selected = undefined;
      this.shapeSel = null;
      return;
    }
    this.selected = undefined;
    this.shapeSel = null;
    this.samiMapClick.emit(at);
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
        this.shapeSel = null;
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
    if (this.suppressClick) return;
    this.shapeSel = null;
    this.selected = this.selected === m.id ? undefined : m.id;
    this.samiMarkerClick.emit(m);
  }

  /* ---------- Marcadores que se arrastran ---------- */

  private commitMarker(m: MapMarker, at: LatLng) {
    const lat = Number(at.lat.toFixed(6));
    const lng = Number(at.lng.toFixed(6));
    this.markers = this.list().map(x => (x.id === m.id ? { ...x, lat, lng } : x));
    this.status = t('mapPinMoved', { label: m.label, lat: lat.toFixed(5), lng: lng.toFixed(5) });
    this.samiMarkerMove.emit({ ...m, lat, lng });
  }

  private onMarkerDown(ev: PointerEvent, m: MapMarker) {
    if (!m.draggable || !this.interactive) return;
    if (ev.button !== 0 && ev.pointerType === 'mouse') return;
    ev.stopPropagation();
    (ev.currentTarget as HTMLElement).setPointerCapture?.(ev.pointerId);
    const tip = this.screen(Number(m.lat), Number(m.lng));
    const pt = this.local(ev);
    this.mDrag = { id: m.id, x0: pt.x, y0: pt.y, dx: pt.x - tip.x, dy: pt.y - tip.y, moved: false, pointerId: ev.pointerId };
  }

  private onMarkerMove(ev: PointerEvent) {
    const d = this.mDrag;
    if (!d || d.pointerId !== ev.pointerId) return;
    const pt = this.local(ev);
    if (!d.moved && Math.hypot(pt.x - d.x0, pt.y - d.y0) < 4) return;
    d.moved = true;
    this.dragPos = { id: d.id, ...this.toLatLng(pt.x - d.dx, pt.y - d.dy) };
  }

  private onMarkerUp(ev: PointerEvent, m: MapMarker) {
    const d = this.mDrag;
    if (!d || d.pointerId !== ev.pointerId) return;
    this.mDrag = undefined;
    const pos = this.dragPos;
    this.dragPos = null;
    if (!d.moved || !pos) return;
    this.suppressClick = true;
    setTimeout(() => (this.suppressClick = false), 0);
    this.commitMarker(m, pos);
  }

  /** Alt + flechas mueve un marcador arrastrable (Mayús: más lejos). */
  private onMarkerKey(ev: KeyboardEvent, m: MapMarker) {
    if (!m.draggable || !ev.altKey) return;
    const step = ev.shiftKey ? 48 : 12;
    const dir: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const v = dir[ev.key];
    if (!v) return;
    ev.preventDefault();
    ev.stopPropagation();
    const p = this.screen(Number(m.lat), Number(m.lng));
    this.commitMarker(m, this.toLatLng(p.x + v[0], p.y + v[1]));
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

  private renderShapes(shapes: MapShape[]) {
    if (!this.w || !shapes.length) return null;
    const sel = this.shapeSel ? this.shapeSel.id : null;
    return (
      <svg class="sami-map__shapes" width={this.w} height={this.h} aria-hidden="true">
        {shapes.map(sh => {
          const cls = {
            'sami-map__shape': true,
            [`sami-map__shape--${sh.tone || 'accent'}`]: true,
            'is-dashed': !!sh.dashed,
            'is-selected': sh.id === sel,
          };
          if (sh.type === 'circle') {
            const c = this.screen(sh.center[0], sh.center[1]);
            const r = sh.radius / this.mpp(sh.center[0]);
            return <circle key={sh.id} data-shape={sh.id} class={{ ...cls, 'sami-map__area': true }} cx={c.x.toFixed(1)} cy={c.y.toFixed(1)} r={r.toFixed(1)}></circle>;
          }
          const pts = (sh.points || [])
            .map(([lat, lng]) => this.screen(lat, lng))
            .map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
            .join(' ');
          if (sh.type === 'polygon') return <polygon key={sh.id} data-shape={sh.id} class={{ ...cls, 'sami-map__area': true }} points={pts}></polygon>;
          return (
            <g key={sh.id} data-shape={sh.id} class={cls}>
              <polyline class="sami-map__line-hit" points={pts}></polyline>
              <polyline class="sami-map__line-casing" points={pts}></polyline>
              <polyline class="sami-map__line" points={pts}></polyline>
            </g>
          );
        })}
      </svg>
    );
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
    const markers = this.list().map(m => (this.dragPos && this.dragPos.id === m.id ? { ...m, lat: this.dragPos.lat, lng: this.dragPos.lng } : m));
    const shapes = this.shapeList();
    const sel = markers.find(m => m.id === this.selected);
    const shapeSel = this.shapeSel ? shapes.find(x => x.id === this.shapeSel.id) : undefined;
    const label = this.label || t('map');
    const live = this.interactive;
    return (
      <Host>
        <div
          class={{
            'sami-map': true,
            'sami-map--dark-tiles': this.darkTiles,
            [`sami-map--${this.mapStyle}`]: this.mapStyle !== 'standard',
            'sami-map--static': !live,
            'sami-map--picking': this.pinMode,
          }}
          style={{ height: this.height }}
        >
          <div
            class="sami-map__view"
            ref={el => (this.viewEl = el)}
            tabIndex={live ? 0 : undefined}
            role={live ? 'region' : 'img'}
            aria-roledescription={live ? t('map') : undefined}
            aria-label={live ? label : [label, ...markers.map(m => m.label)].join(', ')}
            aria-describedby={live ? `${this.id}-help` : undefined}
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
            {this.renderShapes(shapes)}
            {this.w
              ? markers.map(m => {
                  const p = this.screen(Number(m.lat), Number(m.lng));
                  if (p.x < -40 || p.y < -40 || p.x > this.w + 40 || p.y > this.h + 60) return null;
                  return (
                    <button
                      key={`mk-${m.id}`}
                      type="button"
                      class={{
                        'sami-map__marker': true,
                        [`sami-map__marker--${m.tone || 'accent'}`]: true,
                        'sami-map__marker--pill': m.variant === 'pill',
                        'is-selected': m.id === this.selected,
                        'is-draggable': !!m.draggable && live,
                        'is-dragging': !!this.dragPos && this.dragPos.id === m.id,
                      }}
                      data-marker={m.id}
                      tabIndex={live ? undefined : -1}
                      style={{ transform: `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px)` }}
                      aria-label={[m.label, m.description, m.draggable && live ? t('mapDragHint') : null].filter(Boolean).join(', ')}
                      aria-expanded={m.id === this.selected ? 'true' : 'false'}
                      onClick={() => this.openMarker(m)}
                      onPointerDown={(ev: PointerEvent) => this.onMarkerDown(ev, m)}
                      onPointerMove={(ev: PointerEvent) => this.onMarkerMove(ev)}
                      onPointerUp={(ev: PointerEvent) => this.onMarkerUp(ev, m)}
                      onPointerCancel={(ev: PointerEvent) => this.onMarkerUp(ev, m)}
                      onKeyDown={(ev: KeyboardEvent) => this.onMarkerKey(ev, m)}
                    >
                      {m.variant === 'pill' ? (
                        <span class="sami-map__pill" aria-hidden="true">
                          {m.text || m.label}
                        </span>
                      ) : (
                        <span class="sami-map__pin" aria-hidden="true">
                          {m.text ? <b>{m.text}</b> : <i></i>}
                        </span>
                      )}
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
                          <a class="sami-icon-link sami-map__popup-link" href={safeUrl(sel.href)}>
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
            {shapeSel && this.w
              ? (() => {
                  const p = this.screen(this.shapeSel.lat, this.shapeSel.lng);
                  const below = p.y < 150;
                  return (
                    <div class={{ 'sami-map__popup': true, 'sami-map__popup--shape': true, 'is-below': below }} role="dialog" aria-label={shapeSel.label || this.shapeMetric(shapeSel)} style={{ transform: `translate(${Math.round(Math.max(130, Math.min(this.w - 130, p.x)))}px, ${Math.round(p.y)}px)` }}>
                      <div class="sami-map__popup-card">
                        {shapeSel.label ? <p class="sami-map__popup-title">{shapeSel.label}</p> : null}
                        {shapeSel.description ? <p class="sami-map__popup-desc">{shapeSel.description}</p> : null}
                        <p class="sami-map__popup-desc sami-map__popup-metric">{this.shapeMetric(shapeSel)}</p>
                        <sami-close-button class="sami-map__popup-close" size="sm" onClick={() => (this.shapeSel = null)}></sami-close-button>
                      </div>
                    </div>
                  );
                })()
              : null}
            <div class={{ 'sami-map__hint': true, 'is-visible': !!this.hint }} aria-hidden="true">
              {this.hint}
            </div>
          </div>

          {live ? (
          <div class="sami-map__controls">
            <div class="sami-map__zoom" role="group" aria-label={t('mapZoom')}>
              <button type="button" class="sami-map__ctl" aria-label={t('zoomIn')} disabled={this.zoom >= this.maxZoom} onClick={() => this.zoomAround(Math.round(this.zoom) + 1)}>
                <sami-icon name="plus" size={16}></sami-icon>
              </button>
              <button type="button" class="sami-map__ctl" aria-label={t('zoomOut')} disabled={this.zoom <= this.minZoom} onClick={() => this.zoomAround(Math.round(this.zoom) - 1)}>
                <sami-icon name="minus" size={16}></sami-icon>
              </button>
            </div>
            {markers.length + shapes.length > 1 ? (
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
          ) : null}

          {this.renderScale()}
          <div class="sami-map__attr">
            <a href={safeUrl(this.attributionHref)} target="_blank" rel="noopener noreferrer">
              {this.attribution}
            </a>
          </div>
          <p class="sami-visually-hidden" id={`${this.id}-help`}>
            {t('mapHelp')}
          </p>
          {shapes.length ? (
            <ul class="sami-visually-hidden" aria-label={t('mapShapes')}>
              {shapes.map(sh => (
                <li key={`sr-${sh.id}`}>{[sh.label, sh.description, this.shapeMetric(sh)].filter(Boolean).join('. ')}</li>
              ))}
            </ul>
          ) : null}
          <p class="sami-visually-hidden" role="status">
            {this.status}
          </p>
        </div>
      </Host>
    );
  }
}
