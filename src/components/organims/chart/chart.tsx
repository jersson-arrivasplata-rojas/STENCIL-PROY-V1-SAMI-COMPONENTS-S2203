import { Component, Element, h, Host, Prop, State } from '@stencil/core';
import { areaPath, arcPath, barPath, ChartData, ChartSeries, extent, labelStride, linePath, niceTicks, Point, scaleLinear } from '../../../utils/chart';

/** Pasos del mapa de calor: opacidad del color de acento sobre la superficie (un solo tono, claro → oscuro). */
const HEAT_STEPS = [0.14, 0.32, 0.52, 0.74, 1];
import { formatTick, formatValue, parseJson, uniqueId, ValueFormat } from '../../../utils/format';
import { t } from '../../../utils/i18n';

export type ChartType = 'line' | 'area' | 'bar' | 'donut' | 'pie' | 'polar' | 'scatter' | 'gauge' | 'radar' | 'heatmap';

/**
 * Gráfico SVG sin dependencias, con las reglas de dataviz:
 * - Colores categóricos en orden fijo (--sami-series-1…8), validados para daltonismo.
 * - Marcas finas: líneas de 2px, barras ≤ 24px con extremo de dato redondeado (4px)
 *   y esquina recta en la base, 2px de hueco entre barras/segmentos, anillo de superficie en los puntos.
 * - Leyenda con ≥ 2 series; tooltip con crosshair (línea/área) o por banda (barras); mismo detalle con teclado.
 * - Vista de tabla siempre disponible; textura 45°/135° opcional (CVD, impresión).
 * - Al recargar (`loading`) conserva el render anterior con opacidad reducida: sin saltos.
 *
 * Tipos: line, area, bar (vertical u `horizontal`, agrupadas o `stacked`), donut, pie,
 * scatter (series con `points: [[x, y], …]`) y gauge (un valor sobre `max`).
 */
@Component({
  tag: 'sami-chart',
  styleUrl: 'chart.scss',
})
export class Chart {
  @Element() host: HTMLElement;

  /** Tipo de gráfico. */
  @Prop() type: ChartType = 'line';

  /** Datos: { labels: string[], series: [{ name, values, slot?, comparison? }] } (objeto o JSON). */
  @Prop() data: string | ChartData;

  /** Nombre accesible del gráfico (y título de la tabla). */
  @Prop() label: string = '';

  /** Alto del área de dibujo en px. */
  @Prop() height: number = 260;

  /** Vista previa sin ejes, leyenda ni interacción (tarjetas). */
  @Prop() compact: boolean = false;

  /** Formato de los valores. */
  @Prop() valueFormat: ValueFormat = 'number';

  /** Moneda para valueFormat="currency". */
  @Prop() currency: string = 'USD';

  /** Barras apiladas en lugar de agrupadas. */
  @Prop() stacked: boolean = false;

  /** Línea de referencia (objetivo, límite). */
  @Prop() target?: number;

  /** Nombre de la línea de referencia. */
  @Prop() targetLabel?: string;

  /** Activa la textura de rayas (canal de accesibilidad, no decorativo). */
  @Prop() texture: boolean = false;

  /** Recargando: mantiene el marco anterior atenuado. */
  @Prop() loading: boolean = false;

  /** Leyenda: auto (≥ 2 series) o none. */
  @Prop() legend: 'auto' | 'none' = 'auto';

  /** Vista actual. */
  @Prop({ mutable: true }) view: 'chart' | 'table' = 'chart';

  /** Muestra el botón para alternar gráfico / tabla. */
  @Prop() showViewToggle: boolean = true;

  /** Barras horizontales (etiquetas largas o rankings). Solo type="bar". */
  @Prop() horizontal: boolean = false;

  /** Máximo de la escala del indicador (type="gauge"). */
  @Prop() max: number = 100;

  /** Título del eje X (type="scatter"). */
  @Prop() xLabel?: string;

  /** Título del eje Y (type="scatter"). */
  @Prop() yLabel?: string;

  /** Formato de los valores del eje X (type="scatter"). */
  @Prop() xFormat: ValueFormat = 'number';

  /** Mapa de calor: escribe el valor dentro de cada celda (si cabe), con tinta que contrasta con el relleno. */
  @Prop() showValues: boolean = false;

  @State() width = 0;
  /** Serie resaltada desde la leyenda (las demás se atenúan). */
  @State() focusSeries: number | null = null;
  @State() active: number | null = null;
  @State() keyboard = false;

  private uid = uniqueId('sami-chart');
  private frameEl?: HTMLElement;
  private ro?: ResizeObserver;
  private lastGood: ChartData | null = null;
  /** Geometría del último dibujo cartesiano (la usa el tooltip). */
  private geo = { padL: 0, plotW: 0, n: 0, isBar: false };
  /** Punto de anclaje del tooltip en barras horizontales y dispersión. */
  private tipAnchor: { x: number; y: number } | null = null;
  /** Columnas del mapa de calor (↑↓ saltan una fila). */
  private heatCols = 0;

  private isRing(): boolean {
    return this.type === 'donut' || this.type === 'pie' || this.type === 'polar';
  }

  /** Puntos de dispersión aplanados (el índice activo recorre esta lista). */
  private scatterPoints(data: ChartData): Array<{ s: ChartSeries; si: number; x: number; y: number }> {
    const out: Array<{ s: ChartSeries; si: number; x: number; y: number }> = [];
    data.series.forEach((s, si) => (s.points || []).forEach(p => out.push({ s, si, x: Number(p[0]), y: Number(p[1]) })));
    return out.sort((a, b) => a.x - b.x || a.y - b.y);
  }

  componentDidLoad() {
    this.observe();
  }

  componentDidRender() {
    // el frame puede crearse tras salir de la vista de tabla o del estado vacío
    this.observe();
  }

  disconnectedCallback() {
    this.ro?.disconnect();
    this.ro = undefined;
    if (this.onWinResize) {
      window.removeEventListener('resize', this.onWinResize);
      this.onWinResize = undefined;
    }
  }

  private observedEl?: HTMLElement;
  private observe() {
    if (!this.frameEl || this.observedEl === this.frameEl) return;
    this.ro?.disconnect();
    this.observedEl = this.frameEl;
    const el = this.frameEl;
    // fuera del ciclo de render: evita re-render en cascada
    requestAnimationFrame(() => {
      const w = Math.round(el.clientWidth);
      if (w !== this.width) this.width = w;
    });
    if (typeof ResizeObserver !== 'undefined') {
      this.ro = new ResizeObserver(entries => {
        const w = Math.round(entries[0].contentRect.width);
        if (w !== this.width) this.width = w;
      });
      this.ro.observe(this.frameEl);
    } else if (!this.onWinResize) {
      // Navegadores sin ResizeObserver (Safari < 13.1): se mide al cambiar la ventana
      this.onWinResize = () => {
        const w = this.frameEl ? Math.round(this.frameEl.clientWidth) : 0;
        if (w && w !== this.width) this.width = w;
      };
      window.addEventListener('resize', this.onWinResize);
    }
  }

  private onWinResize?: () => void;

  private getData(): ChartData | null {
    const d = parseJson<ChartData | null>(this.data, null);
    if (!d || !Array.isArray(d.series) || !d.series.length) return null;
    if (this.type === 'scatter') {
      if (!d.series.some(s => Array.isArray(s.points) && s.points.length)) return null;
      return { labels: d.labels || [], series: d.series };
    }
    if (this.type === 'gauge') {
      const v = d.series[0].values && d.series[0].values[0];
      return v === null || v === undefined ? null : { labels: d.labels || [d.series[0].name], series: d.series };
    }
    if (!Array.isArray(d.labels) || !d.labels.length) return null;
    return d;
  }

  private fmt = (v: number) => formatValue(v, this.valueFormat, { currency: this.currency });
  /** Formato corto (compacto desde 10 000) para etiquetas dentro de marcas. */
  private fmtShort = (v: number) => formatTick(v, Math.abs(v), this.valueFormat, { currency: this.currency });

  private faded(si: number): boolean {
    return this.focusSeries !== null && this.focusSeries !== si;
  }

  private color(s: ChartSeries, i: number): string {
    if (s.comparison) return 'var(--sami-chart-muted-series)';
    const slot = s.slot ?? i + 1;
    return `var(--sami-series-${((slot - 1) % 8) + 1})`;
  }

  private fill(s: ChartSeries, i: number): string {
    if (this.texture && !s.comparison) return `url(#${this.uid}-tex-${i})`;
    return this.color(s, i);
  }

  /* --------------------------------------------------------------- defs */
  private defs(series: ChartSeries[]) {
    if (!this.texture) return null;
    return (
      <defs>
        {series.map((s, i) => (
          <pattern id={`${this.uid}-tex-${i}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform={`rotate(${i % 2 === 0 ? 45 : 135})`}>
            <rect width="6" height="6" fill={this.color(s, i)}></rect>
            <line x1="0" y1="0" x2="0" y2="6" stroke="rgb(0 0 0 / 0.35)" stroke-width="2"></line>
          </pattern>
        ))}
      </defs>
    );
  }

  /* --------------------------------------------------------- cartesian */
  private renderCartesian(data: ChartData) {
    const W = this.width;
    const H = this.height;
    const n = data.labels.length;
    const isBar = this.type === 'bar';
    const stacked = isBar && this.stacked;
    let [min, max] = extent(data, stacked);
    if (this.target !== undefined && this.target !== null) max = Math.max(max, this.target);
    const ticks = niceTicks(min, max, this.compact ? 2 : 4);
    const y0 = ticks[0];
    const y1 = ticks[ticks.length - 1];
    const tickLabels = ticks.map(v => formatTick(v, y1, this.valueFormat, { currency: this.currency }));
    const yLabelW = this.compact ? 0 : Math.max(...tickLabels.map(l => l.length)) * 7 + 10;

    const padL = this.compact ? 2 : yLabelW;
    const padR = this.compact ? 2 : 8;
    const padT = this.compact ? 6 : 10;
    const padB = this.compact ? 2 : 28;
    const plotW = Math.max(10, W - padL - padR);
    const plotH = Math.max(10, H - padT - padB);
    const y = scaleLinear(y0, y1, padT + plotH, padT);
    const baseY = y(Math.max(y0, Math.min(0, y1)));
    const band = plotW / n;
    const xAt = (i: number) => (isBar || n === 1 ? padL + band * (i + 0.5) : padL + (plotW * i) / (n - 1));
    const stride = labelStride(n, plotW, 64);
    const series = data.series;
    this.geo = { padL, plotW, n, isBar };

    const grid = this.compact
      ? null
      : ticks.map((v, i) => (
          <g>
            <line x1={padL} x2={padL + plotW} y1={y(v)} y2={y(v)} class={v === 0 || i === 0 ? 'sami-chart__axis' : 'sami-chart__grid'}></line>
            <text x={padL - 10} y={y(v)} class="sami-chart__tick" text-anchor="end" dominant-baseline="middle">
              {tickLabels[i]}
            </text>
          </g>
        ));

    const xLabels = this.compact
      ? null
      : data.labels.map((l, i) =>
          i % stride === 0 ? (
            <text x={xAt(i)} y={padT + plotH + 18} class="sami-chart__tick" text-anchor={!isBar && i === 0 ? 'start' : !isBar && i === n - 1 ? 'end' : 'middle'}>
              {l}
            </text>
          ) : null,
        );

    // banda activa (barras) o crosshair (líneas)
    const hover =
      this.active === null || this.compact
        ? null
        : isBar
          ? <rect x={padL + band * this.active} y={padT} width={band} height={plotH} class="sami-chart__band"></rect>
          : <line x1={xAt(this.active)} x2={xAt(this.active)} y1={padT} y2={padT + plotH} class="sami-chart__crosshair"></line>;

    let marks: any[] = [];
    let comboLines: any[] = [];
    if (isBar) {
      // Combinado: las series `type: 'line'` van encima como líneas; el resto son barras
      const bars = series.map((s, si) => ({ s, si })).filter(x => x.s.type !== 'line');
      const k = stacked ? 1 : Math.max(1, bars.length);
      const gap = 2;
      const barW = Math.max(2, Math.min(24, (band * 0.72 - gap * (k - 1)) / k));
      const groupW = barW * k + gap * (k - 1);
      data.labels.forEach((_, i) => {
        const gx = padL + band * i + (band - groupW) / 2;
        if (stacked) {
          let accPos = 0;
          let accNeg = 0;
          bars.forEach(({ s, si }, bi) => {
            const v = s.values[i];
            if (v === null || v === undefined || v === 0) return;
            const from = v >= 0 ? accPos : accNeg;
            const to = from + v;
            if (v >= 0) accPos = to;
            else accNeg = to;
            // 2px de hueco de superficie entre segmentos
            const yFrom = y(from) - (from !== 0 ? (v >= 0 ? gap : -gap) : 0);
            const isTop = bi === bars.length - 1 || bars.slice(bi + 1).every(o => !o.s.values[i]);
            const d = isTop ? barPath(gx, y(to), barW, yFrom, 4) : barPath(gx, y(to), barW, yFrom, 0);
            marks.push(<path d={d} fill={this.fill(s, si)} class={{ 'sami-chart__bar': true, 'is-dim': this.active !== null && this.active !== i, 'is-faded': this.faded(si) }}></path>);
          });
        } else {
          bars.forEach(({ s, si }, bi) => {
            const v = s.values[i];
            if (v === null || v === undefined) return;
            const x = gx + bi * (barW + gap);
            marks.push(<path d={barPath(x, y(v), barW, baseY, 4)} fill={this.fill(s, si)} class={{ 'sami-chart__bar': true, 'is-dim': this.active !== null && this.active !== i, 'is-faded': this.faded(si) }}></path>);
          });
        }
      });
      series.forEach((s, si) => {
        if (s.type !== 'line') return;
        const pts: Array<Point | null> = s.values.map((v, j) => (v === null || v === undefined ? null : { x: xAt(j), y: y(v) }));
        comboLines.push(
          <path d={linePath(pts)} fill="none" stroke={this.color(s, si)} stroke-width={this.compact ? 1.75 : 2} class={{ 'sami-chart__line': true, 'sami-chart__line--combo': true, 'sami-chart__line--comparison': !!s.comparison, 'is-faded': this.faded(si) }}></path>,
        );
        const idx = this.active !== null && !this.compact ? this.active : lastIndex(s.values);
        const v = s.values[idx];
        if (idx >= 0 && v !== null && v !== undefined) {
          comboLines.push(<circle cx={xAt(idx)} cy={y(v)} r={this.compact ? 3 : 4} fill={this.color(s, si)} class={{ 'sami-chart__dot': true, 'is-faded': this.faded(si) }}></circle>);
        }
      });
    } else {
      // comparación primero (debajo), luego series reales
      const order = series.map((s, i) => ({ s, i })).sort((a, b) => Number(!!b.s.comparison) - Number(!!a.s.comparison));
      order.forEach(({ s, i }) => {
        const pts: Array<Point | null> = s.values.map((v, j) => (v === null || v === undefined ? null : { x: xAt(j), y: y(v) }));
        if (this.type === 'area' && !s.comparison) {
          marks.push(<path d={areaPath(pts, baseY)} fill={this.fill(s, i)} class={{ 'sami-chart__area': true, 'is-faded': this.faded(i) }}></path>);
        }
        marks.push(
          <path
            d={linePath(pts)}
            fill="none"
            stroke={this.color(s, i)}
            class={{ 'sami-chart__line': true, 'sami-chart__line--comparison': !!s.comparison, 'is-faded': this.faded(i) }}
            stroke-width={this.compact ? 1.75 : 2}
          ></path>,
        );
      });
      // puntos: todas las series en el índice activo; sin interacción, punto final de las series principales
      const primaries = series.filter(x => !x.comparison).length;
      series.forEach((s, i) => {
        let idx: number;
        if (this.active !== null && !this.compact) idx = this.active;
        else if (s.comparison || (this.compact && primaries > 1)) return;
        else idx = lastIndex(s.values);
        const v = s.values[idx];
        if (idx < 0 || v === null || v === undefined) return;
        marks.push(<circle cx={xAt(idx)} cy={y(v)} r={this.compact ? 3 : 4} fill={this.color(s, i)} class={{ 'sami-chart__dot': true, 'is-faded': this.faded(i) }}></circle>);
      });
    }

    let targetLine = null;
    if (this.target !== undefined && this.target !== null && !this.compact) {
      const ty = y(this.target);
      targetLine = (
        <g class="sami-chart__target">
          <line x1={padL} x2={padL + plotW} y1={ty} y2={ty}></line>
          <text x={padL + plotW} y={ty - 6} text-anchor="end">
            {[this.targetLabel, this.fmt(this.target)].filter(Boolean).join(' · ')}
          </text>
        </g>
      );
    }

    return (
      <svg
        class="sami-chart__svg"
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={this.summary(data)}
        onPointerMove={this.compact ? undefined : (ev: PointerEvent) => this.onPointer(ev, n, padL, plotW, isBar)}
        onPointerLeave={this.compact ? undefined : () => !this.keyboard && (this.active = null)}
      >
        {this.defs(series)}
        {grid}
        {isBar ? hover : null}
        {isBar ? marks : null}
        {isBar ? comboLines : null}
        {targetLine}
        {!isBar ? hover : null}
        {!isBar ? marks : null}
        {xLabels}
      </svg>
    );
  }

  private onPointer(ev: PointerEvent, n: number, padL: number, plotW: number, isBar: boolean) {
    const svg = ev.currentTarget as SVGElement;
    const rect = svg.getBoundingClientRect();
    const x = ev.clientX - rect.left - padL;
    let idx = isBar || n === 1 ? Math.floor((x / plotW) * n) : Math.round((x / plotW) * (n - 1));
    idx = Math.max(0, Math.min(n - 1, idx));
    this.keyboard = false;
    if (x < -8 || x > plotW + 8) {
      this.active = null;
      return;
    }
    if (idx !== this.active) this.active = idx;
  }

  /* ------------------------------------------------------------- donut */
  private donutParts(data: ChartData): Array<{ label: string; value: number; slot: number }> {
    const s = data.series[0];
    const parts = data.labels.map((label, i) => ({ label, value: Math.max(0, Number(s.values[i]) || 0), slot: i + 1 }));
    if (parts.length <= 6) return parts;
    // más de 6 categorías: las menores se agrupan en "Otros" (nunca se genera un 9º color)
    const sorted = [...parts].sort((a, b) => b.value - a.value);
    const keep = sorted.slice(0, 5);
    const rest = sorted.slice(5).reduce((acc, p) => acc + p.value, 0);
    return [...parts.filter(p => keep.includes(p)), { label: t('other'), value: rest, slot: 8 }];
  }

  private renderDonut(data: ChartData) {
    const parts = this.donutParts(data);
    const total = parts.reduce((a, p) => a + p.value, 0);
    const side = Math.min(this.height, this.compact ? this.height : Math.max(140, Math.min(this.width * 0.5, this.height)));
    const cx = side / 2;
    const cy = side / 2;
    const rO = side / 2 - 4;
    const polar = this.type === 'polar';
    const rI = this.type === 'pie' || polar ? 0 : rO * (this.compact ? 0.6 : 0.64);
    // Área polar: sectores iguales; el radio crece con la raíz del valor (el área es proporcional)
    const pmax = Math.max(1e-9, ...parts.map(p => p.value));
    let a = 0;
    const active = this.active;
    const segments = parts.map((p, i) => {
      const sweep = polar ? (Math.PI * 2) / parts.length : total ? (p.value / total) * Math.PI * 2 : 0;
      const a0 = a;
      a += sweep;
      if (sweep <= 0 || (polar && p.value <= 0)) return null;
      const grow = active === i ? 3 : 0;
      const r = polar ? Math.max(6, rO * Math.sqrt(p.value / pmax)) : rO;
      return (
        <path
          d={arcPath(cx, cy, r + grow, rI, a0 + (polar ? 0.012 : 0), a0 + sweep - (polar ? 0.012 : 0))}
          fill={this.texture ? `url(#${this.uid}-tex-${i})` : `var(--sami-series-${p.slot})`}
          class={{ 'sami-chart__seg': true, 'is-dim': active !== null && active !== i }}
          onPointerEnter={() => !this.compact && (this.active = i)}
          onPointerLeave={() => !this.compact && !this.keyboard && (this.active = null)}
        ></path>
      );
    });
    const focus = active !== null ? parts[active] : null;
    const centerText = this.fmt(focus ? focus.value : total);
    // el total cabe en el hueco: ~0.58em por carácter
    const centerSize = Math.max(11, Math.min(20, (rI * 1.6) / (centerText.length * 0.58)));
    const pseudoSeries: ChartSeries[] = parts.map(p => ({ name: p.label, values: [], slot: p.slot }));
    return (
      <div class={{ 'sami-chart__donut': true, 'sami-chart__donut--stack': this.width < 380 }}>
        <svg class="sami-chart__svg" width={side} height={side} viewBox={`0 0 ${side} ${side}`} role="img" aria-label={this.summary(data)}>
          {this.defs(pseudoSeries)}
          {polar ? [0.25, 0.5, 0.75, 1].map(f => <circle cx={cx} cy={cy} r={rO * Math.sqrt(f)} class="sami-chart__grid" fill="none"></circle>) : null}
          {segments}
          {!this.compact && this.type === 'donut' ? (
            <g class="sami-chart__center">
              <text x={cx} y={cy - 4} text-anchor="middle" class="sami-chart__center-value" style={{ fontSize: `${centerSize}px` }}>
                {centerText}
              </text>
              <text x={cx} y={cy + 16} text-anchor="middle" class="sami-chart__center-label">
                {focus ? `${focus.label} · ${share(focus.value, total)}` : t('total')}
              </text>
            </g>
          ) : null}
        </svg>
        {!this.compact ? (
          <ul class="sami-chart__donut-legend">
            {parts.map((p, i) => (
              <li
                class={{ 'is-active': active === i }}
                onPointerEnter={() => (this.active = i)}
                onPointerLeave={() => !this.keyboard && (this.active = null)}
              >
                <span class="sami-chart__swatch" style={{ background: `var(--sami-series-${p.slot})` }} aria-hidden="true"></span>
                <span class="sami-chart__donut-name">{p.label}</span>
                <span class="sami-chart__donut-val">{this.fmt(p.value)}</span>
                <span class="sami-chart__donut-share">{share(p.value, total)}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    );
  }

  /* ----------------------------------------------------------- helpers */
  private summary(data: ChartData): string {
    const kind = { line: 'líneas', area: 'área', bar: this.horizontal ? 'barras horizontales' : 'barras', donut: 'anillo', pie: 'circular', scatter: 'dispersión', gauge: 'indicador', radar: 'radar', heatmap: 'mapa de calor' }[this.type];
    if (this.type === 'gauge') return `${this.label || 'Gráfico'} (${kind}): ${this.fmt(Number(data.series[0].values[0]))} / ${this.fmt(this.max)}.`;
    const range = data.labels.length > 1 && !this.isRing() && this.type !== 'scatter' ? `, ${data.labels[0]} – ${data.labels[data.labels.length - 1]}` : '';
    const names = data.series.map(s => s.name).join(', ');
    if (this.type === 'heatmap') {
      const vals = this.heatValues(data);
      return `${this.label || 'Gráfico'} (${kind}${range}). ${names}.${vals.length ? ` ${this.fmt(Math.min(...vals))} – ${this.fmt(Math.max(...vals))}.` : ''}`;
    }
    return `${this.label || 'Gráfico'} (${kind}${range}). ${names}.`;
  }

  private onKeyDown = (ev: KeyboardEvent, n: number) => {
    const keys = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End', 'Escape'];
    if (!keys.includes(ev.key)) return;
    ev.preventDefault();
    this.keyboard = true;
    const cur = this.active ?? -1;
    const row = this.type === 'heatmap' && this.heatCols ? this.heatCols : 1;
    if (ev.key === 'ArrowDown' && row > 1) this.active = cur < 0 ? 0 : Math.min(n - 1, cur + row);
    else if (ev.key === 'ArrowUp' && row > 1) this.active = cur < 0 ? 0 : cur - row < 0 ? cur : cur - row;
    else if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') this.active = Math.min(n - 1, cur + 1);
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') this.active = Math.max(0, cur < 0 ? 0 : cur - 1);
    else if (ev.key === 'Home') this.active = 0;
    else if (ev.key === 'End') this.active = n - 1;
    else this.active = null;
  };

  private tooltip(data: ChartData) {
    if (this.active === null || this.compact || this.isRing() || this.type === 'gauge' || !this.width) return null;
    const i = this.active;
    if (this.type === 'scatter') {
      const pt = this.scatterPoints(data)[i];
      const a = this.tipAnchor;
      if (!pt || !a) return null;
      return (
        <div class={{ 'sami-chart__tooltip': true, 'is-right': a.x > this.width * 0.6 }} style={{ left: `${a.x}px`, top: `${Math.max(4, a.y - 40)}px` }} aria-hidden="true">
          <p class="sami-chart__tooltip-label">{pt.s.name}</p>
          <ul>
            <li>
              <span class="sami-chart__key" style={{ '--key': this.color(pt.s, pt.si) }}></span>
              <strong>{formatValue(pt.x, this.xFormat, { currency: this.currency })}</strong>
              <span>{this.xLabel || 'x'}</span>
            </li>
            <li>
              <span class="sami-chart__key" style={{ '--key': 'transparent' }}></span>
              <strong>{this.fmt(pt.y)}</strong>
              <span>{this.yLabel || 'y'}</span>
            </li>
          </ul>
        </div>
      );
    }
    if (this.type === 'heatmap') {
      const cell = this.heatCell(data, i);
      const a = this.tipAnchor;
      if (!cell || !a) return null;
      return (
        <div class={{ 'sami-chart__tooltip': true, 'is-right': a.x > this.width * 0.6 }} style={{ left: `${a.x}px`, top: `${Math.max(4, a.y - 44)}px` }} aria-hidden="true">
          <p class="sami-chart__tooltip-label">{`${cell.row} · ${cell.col}`}</p>
          <ul>
            <li>
              <span class="sami-chart__key" style={{ '--key': 'var(--sami-accent)', opacity: String(cell.v === null ? 0 : HEAT_STEPS[cell.step]) }}></span>
              <strong>{cell.v === null ? '—' : this.fmt(cell.v)}</strong>
            </li>
          </ul>
        </div>
      );
    }
    if (this.type === 'radar' && this.tipAnchor) {
      const a = this.tipAnchor;
      const rows = data.series.map((s, si) => ({ s, si, v: s.values[i] })).filter(r => r.v !== null && r.v !== undefined);
      return (
        <div class={{ 'sami-chart__tooltip': true, 'is-right': a.x > this.width * 0.6 }} style={{ left: `${a.x}px`, top: `${Math.max(4, a.y - 20)}px` }} aria-hidden="true">
          <p class="sami-chart__tooltip-label">{data.labels[i]}</p>
          <ul>
            {rows.map(r => (
              <li>
                <span class="sami-chart__key" style={{ '--key': this.color(r.s, r.si) }}></span>
                <strong>{this.fmt(r.v as number)}</strong>
                <span>{r.s.name}</span>
              </li>
            ))}
          </ul>
        </div>
      );
    }
    const { padL, plotW, n, isBar } = this.geo;
    if (!plotW) return null;
    const band = plotW / n;
    const horiz = this.type === 'bar' && this.horizontal && !!this.tipAnchor;
    const x = horiz ? this.tipAnchor.x : isBar || n === 1 ? padL + band * (i + 0.5) : padL + (plotW * i) / (n - 1);
    const right = x > this.width * 0.6;
    const rows = data.series
      .map((s, si) => ({ s, si, v: s.values[i] }))
      .filter(r => r.v !== null && r.v !== undefined);
    const total = isBar && this.stacked ? rows.reduce((a, r) => a + (r.v as number), 0) : null;
    return (
      <div class={{ 'sami-chart__tooltip': true, 'is-right': right }} style={horiz ? { left: `${x}px`, top: `${Math.max(4, this.tipAnchor.y - 20)}px` } : { left: `${x}px` }} aria-hidden="true">
        <p class="sami-chart__tooltip-label">{data.labels[i]}</p>
        <ul>
          {rows.map(r => (
            <li>
              <span
                class={{ 'sami-chart__key': true, 'sami-chart__key--dashed': !!r.s.comparison }}
                style={{ '--key': this.color(r.s, r.si) }}
              ></span>
              <strong>{this.fmt(r.v as number)}</strong>
              <span>{r.s.name}</span>
            </li>
          ))}
          {total !== null ? (
            <li class="sami-chart__tooltip-total">
              <span class="sami-chart__key" style={{ '--key': 'transparent' }}></span>
              <strong>{this.fmt(total)}</strong>
              <span>{t('total')}</span>
            </li>
          ) : null}
        </ul>
      </div>
    );
  }

  private liveText(data: ChartData): string {
    if (!this.keyboard || this.active === null) return '';
    if (this.isRing()) {
      const p = this.donutParts(data)[this.active];
      return p ? `${p.label}: ${this.fmt(p.value)}` : '';
    }
    if (this.type === 'scatter') {
      const pt = this.scatterPoints(data)[this.active];
      return pt ? `${pt.s.name}: ${this.xLabel || 'x'} ${formatValue(pt.x, this.xFormat, { currency: this.currency })}, ${this.yLabel || 'y'} ${this.fmt(pt.y)}` : '';
    }
    if (this.type === 'heatmap') {
      const cell = this.heatCell(data, this.active);
      return cell ? `${cell.row}, ${cell.col}: ${cell.v === null ? '—' : this.fmt(cell.v)}` : '';
    }
    const i = this.active;
    const parts = data.series.filter(s => s.values[i] !== null && s.values[i] !== undefined).map(s => `${s.name} ${this.fmt(s.values[i] as number)}`);
    return `${data.labels[i]}: ${parts.join(', ')}`;
  }

  private renderTable(data: ChartData) {
    if (this.type === 'scatter') {
      const pts = this.scatterPoints(data);
      return (
        <div class="sami-chart__table-wrap">
          <table class="sami-chart__table">
            <caption class="sami-visually-hidden">{this.label}</caption>
            <thead>
              <tr>
                <th scope="col"></th>
                <th scope="col" class="is-num">
                  {this.xLabel || 'x'}
                </th>
                <th scope="col" class="is-num">
                  {this.yLabel || 'y'}
                </th>
              </tr>
            </thead>
            <tbody>
              {pts.map(p => (
                <tr>
                  <th scope="row">{p.s.name}</th>
                  <td class="is-num">{formatValue(p.x, this.xFormat, { currency: this.currency })}</td>
                  <td class="is-num">{this.fmt(p.y)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    if (this.type === 'heatmap') {
      return (
        <div class="sami-chart__table-wrap">
          <table class="sami-chart__table">
            <caption class="sami-visually-hidden">{this.label}</caption>
            <thead>
              <tr>
                <th scope="col"></th>
                {data.labels.map(l => (
                  <th scope="col" class="is-num">
                    {l}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.series.map(s => (
                <tr>
                  <th scope="row">{s.name}</th>
                  {data.labels.map((_, i) => (
                    <td class="is-num">{s.values[i] === null || s.values[i] === undefined ? '—' : this.fmt(s.values[i] as number)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    if (this.isRing()) {
      const parts = this.donutParts(data);
      const total = parts.reduce((a, p) => a + p.value, 0);
      return (
        <div class="sami-chart__table-wrap">
          <table class="sami-chart__table">
            <caption class="sami-visually-hidden">{this.label}</caption>
            <thead>
              <tr>
                <th scope="col">{data.series[0].name}</th>
                <th scope="col" class="is-num">
                  {t('total')}
                </th>
                <th scope="col" class="is-num">
                  %
                </th>
              </tr>
            </thead>
            <tbody>
              {parts.map(p => (
                <tr>
                  <th scope="row">{p.label}</th>
                  <td class="is-num">{this.fmt(p.value)}</td>
                  <td class="is-num">{share(p.value, total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    return (
      <div class="sami-chart__table-wrap">
        <table class="sami-chart__table">
          <caption class="sami-visually-hidden">{this.label}</caption>
          <thead>
            <tr>
              <th scope="col"></th>
              {data.series.map(s => (
                <th scope="col" class="is-num">
                  {s.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.labels.map((l, i) => (
              <tr>
                <th scope="row">{l}</th>
                {data.series.map(s => (
                  <td class="is-num">{s.values[i] === null || s.values[i] === undefined ? '—' : this.fmt(s.values[i] as number)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  private renderLegend(data: ChartData) {
    if (this.legend === 'none' || this.isRing() || this.type === 'gauge' || this.type === 'heatmap' || data.series.length < 2) return null;
    return (
      <ul class="sami-chart__legend" onPointerLeave={() => (this.focusSeries = null)}>
        {data.series.map((s, i) => (
          <li
            class={{ 'is-focus': this.focusSeries === i, 'is-faded': this.faded(i) }}
            onPointerEnter={() => (this.focusSeries = i)}
          >
            <span
              class={{
                'sami-chart__key': true,
                'sami-chart__key--line': this.type === 'line' || this.type === 'area' || (this.type === 'bar' && s.type === 'line'),
                'sami-chart__key--dashed': !!s.comparison,
              }}
              style={{ '--key': this.color(s, i) }}
              aria-hidden="true"
            ></span>
            {s.name}
          </li>
        ))}
      </ul>
    );
  }

  render() {
    const fresh = this.getData();
    if (fresh && !this.loading) this.lastGood = fresh;
    const data = fresh || (this.loading ? this.lastGood : null);

    if (!data) {
      if (this.loading) {
        return (
          <Host>
            <div class="sami-chart" aria-busy="true">
              <sami-skeleton height={`${this.height}px`} radius="10px"></sami-skeleton>
            </div>
          </Host>
        );
      }
      return (
        <Host>
          <div class="sami-chart sami-chart--empty" style={{ minHeight: this.compact ? `${this.height}px` : undefined }}>
            {this.compact ? <div class="sami-chart__compact-empty" style={{ height: `${this.height}px` }}></div> : <sami-empty-state size="compact" icon="bar-chart" heading={t('chartEmpty')} description={t('chartEmptyHint')}></sami-empty-state>}
          </div>
        </Host>
      );
    }

    const n = this.isRing() ? this.donutParts(data).length : this.type === 'scatter' ? this.scatterPoints(data).length : this.type === 'gauge' ? 0 : this.type === 'heatmap' ? data.labels.length * data.series.length : data.labels.length;
    const showTop = !this.compact && ((this.showViewToggle && this.type !== 'gauge') || (this.legend !== 'none' && data.series.length > 1 && !this.isRing() && this.type !== 'gauge' && this.type !== 'heatmap'));
    const isTable = this.view === 'table' && !this.compact;

    return (
      <Host>
        <div class={{ 'sami-chart': true, 'sami-chart--compact': this.compact, 'sami-chart--refetching': this.loading }} aria-busy={this.loading ? 'true' : undefined}>
          {showTop ? (
            <div class="sami-chart__top">
              {isTable ? <span></span> : this.renderLegend(data) || <span></span>}
              {this.showViewToggle && this.type !== 'gauge' ? (
                <sami-button
                  class="sami-chart__view"
                  size="sm"
                  variant="ghost"
                  icon={isTable ? this.typeIcon() : 'table'}
                  onClick={() => {
                    this.view = isTable ? 'chart' : 'table';
                    this.active = null;
                  }}
                >
                  {isTable ? t('viewChart') : t('viewTable')}
                </sami-button>
              ) : null}
            </div>
          ) : null}
          {isTable ? (
            this.renderTable(data)
          ) : (
            <div
              class="sami-chart__frame"
              ref={el => (this.frameEl = el)}
              style={{ height: (this.isRing() && !this.compact && this.width < 380) || this.type === 'gauge' || this.type === 'heatmap' || (this.type === 'bar' && this.horizontal) ? 'auto' : `${this.height}px`, minHeight: this.type === 'bar' && this.horizontal ? `${this.height}px` : undefined }}
              tabIndex={this.compact || this.type === 'gauge' ? undefined : 0}
              aria-label={this.compact || this.type === 'gauge' ? undefined : `${this.label}. Usa las flechas para recorrer los valores.`}
              role={this.compact || this.type === 'gauge' ? undefined : 'group'}
              onKeyDown={(ev: KeyboardEvent) => this.onKeyDown(ev, n)}
              onBlur={() => {
                if (this.keyboard) {
                  this.keyboard = false;
                  this.active = null;
                }
              }}
            >
              {this.width > 0 ? this.renderPlot(data) : null}
              {this.tooltip(data)}
              <span class="sami-visually-hidden" aria-live="polite">
                {this.liveText(data)}
              </span>
            </div>
          )}
        </div>
      </Host>
    );
  }

  private typeIcon(): string {
    return { line: 'line-chart', area: 'area-chart', bar: 'bar-chart', donut: 'pie-chart', pie: 'pie-chart', scatter: 'activity', gauge: 'target', radar: 'target', heatmap: 'layout-grid' }[this.type];
  }

  private renderPlot(data: ChartData) {
    this.tipAnchor = null;
    if (this.isRing()) return this.renderDonut(data);
    if (this.type === 'gauge') return this.renderGauge(data);
    if (this.type === 'scatter') return this.renderScatter(data);
    if (this.type === 'radar') return this.renderRadar(data);
    if (this.type === 'heatmap') return this.renderHeatmap(data);
    if (this.type === 'bar' && this.horizontal) return this.renderHorizontal(data);
    return this.renderCartesian(data);
  }

  /* --------------------------------------------------- barras horizontales */
  private renderHorizontal(data: ChartData) {
    const W = this.width;
    const n = data.labels.length;
    const series = data.series;
    const stacked = this.stacked;
    let [min, max] = extent(data, stacked);
    if (this.target !== undefined && this.target !== null) max = Math.max(max, this.target);
    const longest = Math.max(...data.labels.map(l => String(l).length));
    const padL = this.compact ? 2 : Math.min(W * 0.38, longest * 7 + 14);
    const padR = this.compact ? 2 : 16;
    // Las marcas del eje X comparten el ancho: se reducen hasta que sus textos no se pisan
    const tickText = (v: number, top: number) => formatTick(v, top, this.valueFormat, { currency: this.currency });
    // La última etiqueta se ancla al final, así que cada hueco debe caber ~1,5 etiquetas
    const room = (t: number[]) => {
      const top = t[t.length - 1];
      const widest = Math.max(...t.map(v => tickText(v, top).length)) * 7 + 10;
      return ((W - padL - padR) / Math.max(1, t.length - 1)) / (widest * 1.5);
    };
    let ticks = niceTicks(min, max, this.compact ? 2 : 4);
    for (let c = 3; c >= 2 && !this.compact && room(ticks) < 1; c--) ticks = niceTicks(min, max, c);
    // Si aun así no caben, se etiqueta una de cada N (siempre la primera y la última)
    const fit = room(ticks);
    const stride = fit >= 1 ? 1 : Math.ceil(1 / fit);
    const showTick = (i: number) => i === 0 || i === ticks.length - 1 || (i % stride === 0 && ticks.length - 1 - i >= stride);
    const x0 = ticks[0];
    const x1 = ticks[ticks.length - 1];
    const padT = this.compact ? 2 : 4;
    const padB = this.compact ? 2 : 24;
    // El alto crece con las categorías: cada banda mide al menos 28px
    const minBand = this.compact ? 14 : 28;
    const H = Math.max(this.height, padT + padB + n * minBand);
    const plotW = Math.max(10, W - padL - padR);
    const plotH = Math.max(10, H - padT - padB);
    const band = plotH / n;
    const x = scaleLinear(x0, x1, padL, padL + plotW);
    const k = stacked ? 1 : series.length;
    const gap = 2;
    const barH = Math.max(2, Math.min(20, (band * 0.7 - gap * (k - 1)) / k));
    const groupH = barH * k + gap * (k - 1);
    const marks: any[] = [];
    let anchorX = padL;

    data.labels.forEach((_, i) => {
      const gy = padT + band * i + (band - groupH) / 2;
      let accPos = 0;
      let accNeg = 0;
      series.forEach((s, si) => {
        const v = s.values[i];
        if (v === null || v === undefined) return;
        let from = 0;
        let to = v;
        if (stacked) {
          from = v >= 0 ? accPos : accNeg;
          to = from + v;
          if (v >= 0) accPos = to;
          else accNeg = to;
        }
        const yy = stacked ? gy : gy + si * (barH + gap);
        const isEnd = !stacked || si === series.length - 1 || series.slice(si + 1).every(o => !o.values[i]);
        const xa = x(from) + (stacked && from !== 0 ? (v >= 0 ? gap : -gap) : 0);
        const xb = x(to);
        marks.push(<path d={hBarPath(xa, xb, yy, barH, isEnd ? 4 : 0)} fill={this.fill(s, si)} class={{ 'sami-chart__bar': true, 'is-dim': this.active !== null && this.active !== i, 'is-faded': this.faded(si) }}></path>);
        if (this.active === i) anchorX = Math.max(anchorX, xb);
      });
    });
    if (this.active !== null) this.tipAnchor = { x: Math.min(anchorX, W - 20), y: padT + band * (this.active + 0.5) };
    this.geo = { padL, plotW, n, isBar: true };

    return (
      <svg
        class="sami-chart__svg"
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={this.summary(data)}
        onPointerMove={
          this.compact
            ? undefined
            : (ev: PointerEvent) => {
                const r = (ev.currentTarget as SVGElement).getBoundingClientRect();
                const yy = ev.clientY - r.top - padT;
                const idx = Math.max(0, Math.min(n - 1, Math.floor(yy / band)));
                this.keyboard = false;
                if (yy < 0 || yy > plotH) this.active = null;
                else if (idx !== this.active) this.active = idx;
              }
        }
        onPointerLeave={this.compact ? undefined : () => !this.keyboard && (this.active = null)}
      >
        {this.defs(series)}
        {!this.compact
          ? ticks.map((v, i) => (
              <g>
                <line y1={padT} y2={padT + plotH} x1={x(v)} x2={x(v)} class={v === 0 || i === 0 ? 'sami-chart__axis' : 'sami-chart__grid'}></line>
                {showTick(i) ? (
                  <text x={x(v)} y={padT + plotH + 16} class="sami-chart__tick" text-anchor={i === 0 ? 'start' : i === ticks.length - 1 ? 'end' : 'middle'}>
                    {tickText(v, x1)}
                  </text>
                ) : null}
              </g>
            ))
          : null}
        {this.active !== null && !this.compact ? <rect x={padL} y={padT + band * this.active} width={plotW} height={band} class="sami-chart__band"></rect> : null}
        {marks}
        {this.target !== undefined && this.target !== null && !this.compact ? (
          <g class="sami-chart__target">
            <line y1={padT} y2={padT + plotH} x1={x(this.target)} x2={x(this.target)}></line>
          </g>
        ) : null}
        {!this.compact
          ? data.labels.map((l, i) => (
              <text x={padL - 8} y={padT + band * (i + 0.5)} class="sami-chart__tick sami-chart__tick--cat" text-anchor="end" dominant-baseline="middle">
                {truncate(String(l), Math.floor((padL - 12) / 6.5))}
              </text>
            ))
          : null}
      </svg>
    );
  }

  /* ------------------------------------------------------------ dispersión */
  private renderScatter(data: ChartData) {
    const W = this.width;
    const H = this.height;
    const pts = this.scatterPoints(data);
    const xs = pts.map(p => p.x);
    const ys = pts.map(p => p.y);
    const xt = niceTicks(Math.min(...xs), Math.max(...xs), this.compact ? 2 : 5);
    const yt = niceTicks(Math.min(...ys), Math.max(...ys), this.compact ? 2 : 4);
    const yLabels = yt.map(v => formatTick(v, yt[yt.length - 1], this.valueFormat, { currency: this.currency }));
    const padL = this.compact ? 4 : Math.max(...yLabels.map(l => l.length)) * 7 + 10 + (this.yLabel ? 16 : 0);
    const padR = this.compact ? 4 : 12;
    const padT = this.compact ? 4 : 10;
    const padB = this.compact ? 4 : 28 + (this.xLabel ? 16 : 0);
    const plotW = Math.max(10, W - padL - padR);
    const plotH = Math.max(10, H - padT - padB);
    const x = scaleLinear(xt[0], xt[xt.length - 1], padL, padL + plotW);
    const y = scaleLinear(yt[0], yt[yt.length - 1], padT + plotH, padT);
    const r = this.compact ? 3 : 5;
    if (this.active !== null && pts[this.active]) this.tipAnchor = { x: x(pts[this.active].x), y: y(pts[this.active].y) };
    return (
      <svg
        class="sami-chart__svg"
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={this.summary(data)}
        onPointerMove={
          this.compact
            ? undefined
            : (ev: PointerEvent) => {
                const rect = (ev.currentTarget as SVGElement).getBoundingClientRect();
                const mx = ev.clientX - rect.left;
                const my = ev.clientY - rect.top;
                let best = -1;
                let bd = 24 * 24; // radio de captura mayor que el punto
                pts.forEach((p, i) => {
                  const d = (x(p.x) - mx) ** 2 + (y(p.y) - my) ** 2;
                  if (d < bd) {
                    bd = d;
                    best = i;
                  }
                });
                this.keyboard = false;
                this.active = best < 0 ? null : best;
              }
        }
        onPointerLeave={this.compact ? undefined : () => !this.keyboard && (this.active = null)}
      >
        {this.defs(data.series)}
        {!this.compact
          ? yt.map((v, i) => (
              <g>
                <line x1={padL} x2={padL + plotW} y1={y(v)} y2={y(v)} class={i === 0 ? 'sami-chart__axis' : 'sami-chart__grid'}></line>
                <text x={padL - 10} y={y(v)} class="sami-chart__tick" text-anchor="end" dominant-baseline="middle">
                  {yLabels[i]}
                </text>
              </g>
            ))
          : null}
        {!this.compact
          ? xt.map((v, i) => (
              <text x={x(v)} y={padT + plotH + 18} class="sami-chart__tick" text-anchor={i === 0 ? 'start' : i === xt.length - 1 ? 'end' : 'middle'}>
                {formatTick(v, xt[xt.length - 1], this.xFormat, { currency: this.currency })}
              </text>
            ))
          : null}
        {!this.compact && this.xLabel ? (
          <text x={padL + plotW / 2} y={H - 4} class="sami-chart__axis-title" text-anchor="middle">
            {this.xLabel}
          </text>
        ) : null}
        {!this.compact && this.yLabel ? (
          <text x={12} y={padT + plotH / 2} class="sami-chart__axis-title" text-anchor="middle" transform={`rotate(-90 12 ${padT + plotH / 2})`}>
            {this.yLabel}
          </text>
        ) : null}
        {pts.map((p, i) => (
          <circle
            cx={x(p.x)}
            cy={y(p.y)}
            r={this.active === i ? r + 2 : r}
            fill={this.color(p.s, p.si)}
            class={{ 'sami-chart__dot': true, 'sami-chart__scatter-dot': true, 'is-dim': this.active !== null && this.active !== i }}
          ></circle>
        ))}
      </svg>
    );
  }

  /* --------------------------------------------------------------- gauge */
  private renderGauge(data: ChartData) {
    const v = Number(data.series[0].values[0]) || 0;
    const max = this.max > 0 ? this.max : 100;
    const pct = Math.max(0, Math.min(1, v / max));
    const W = Math.min(this.width, this.compact ? this.height * 2 : 320);
    const rO = W / 2 - 6;
    const thick = Math.max(10, rO * 0.18);
    const rI = rO - thick;
    const cx = W / 2;
    const cy = rO + 6;
    const H = cy + (this.compact ? 6 : 36);
    // Semicírculo: de -90° a +90° (en radianes desde las 12)
    const a0 = -Math.PI / 2;
    const aV = a0 + Math.PI * pct;
    const slot = data.series[0].slot ?? 1;
    const color = `var(--sami-series-${((slot - 1) % 8) + 1})`;
    const tgt = this.target !== undefined && this.target !== null ? Math.max(0, Math.min(1, this.target / max)) : null;
    const tA = tgt !== null ? a0 + Math.PI * tgt : 0;
    const tp = (r: number) => `${cx + r * Math.sin(tA)},${cy - r * Math.cos(tA)}`;
    return (
      <div class="sami-chart__gauge">
        <svg class="sami-chart__svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={this.summary(data)}>
          <path d={arcPath(cx, cy, rO, rI, a0, a0 + Math.PI)} class="sami-chart__gauge-track"></path>
          {pct > 0 ? <path d={arcPath(cx, cy, rO, rI, a0, aV)} fill={color} class="sami-chart__gauge-fill"></path> : null}
          {tgt !== null ? <path d={`M${tp(rI - 4)}L${tp(rO + 4)}`} class="sami-chart__gauge-target"></path> : null}
          {!this.compact ? (
            <g class="sami-chart__center">
              <text x={cx} y={cy - 8} text-anchor="middle" class="sami-chart__center-value" style={{ fontSize: `${Math.max(16, Math.min(28, rI * 0.42))}px` }}>
                {this.fmt(v)}
              </text>
              <text x={cx} y={cy + 18} text-anchor="middle" class="sami-chart__center-label">
                {`${share(v, max)} · ${this.fmt(max)}`}
              </text>
            </g>
          ) : null}
        </svg>
        {!this.compact && tgt !== null ? (
          <p class="sami-chart__gauge-note">
            <span class="sami-chart__gauge-tick" aria-hidden="true"></span>
            {[this.targetLabel, this.fmt(this.target as number)].filter(Boolean).join(' · ')}
          </p>
        ) : null}
      </div>
    );
  }
  /* --------------------------------------------------------------- radar */
  private renderRadar(data: ChartData) {
    const W = this.width;
    const H = this.height;
    const n = data.labels.length;
    const series = data.series;
    const all: number[] = [];
    series.forEach(s => s.values.forEach(v => v !== null && v !== undefined && all.push(v)));
    const ticks = niceTicks(0, Math.max(1, ...all), this.compact ? 2 : 4);
    const top = ticks[ticks.length - 1] || 1;
    const longest = Math.max(...data.labels.map(l => String(l).length));
    const labelPad = this.compact ? 4 : Math.min(90, longest * 6.5 + 12);
    const cx = W / 2;
    const cy = H / 2;
    const R = Math.max(20, Math.min(W / 2 - labelPad, H / 2 - (this.compact ? 4 : 22)));
    // Eje i: empieza arriba y gira en sentido horario
    const ang = (i: number) => -Math.PI / 2 + (2 * Math.PI * i) / n;
    const pt = (i: number, v: number) => ({ x: cx + Math.cos(ang(i)) * R * (v / top), y: cy + Math.sin(ang(i)) * R * (v / top) });
    const poly = (v: (i: number) => number) => data.labels.map((_, i) => { const p = pt(i, v(i)); return `${round(p.x)},${round(p.y)}`; }).join(' ');
    if (this.active !== null && this.active < n) {
      const p = pt(this.active, top);
      this.tipAnchor = { x: p.x, y: p.y };
    }
    return (
      <svg
        class="sami-chart__svg"
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={this.summary(data)}
        onPointerMove={
          this.compact
            ? undefined
            : (ev: PointerEvent) => {
                const rect = (ev.currentTarget as SVGElement).getBoundingClientRect();
                const dx = ev.clientX - rect.left - cx;
                const dy = ev.clientY - rect.top - cy;
                this.keyboard = false;
                if (Math.sqrt(dx * dx + dy * dy) > R + 40) {
                  this.active = null;
                  return;
                }
                const a = Math.atan2(dy, dx) + Math.PI / 2;
                const idx = Math.round((((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) / ((2 * Math.PI) / n)) % n;
                if (idx !== this.active) this.active = idx;
              }
        }
        onPointerLeave={this.compact ? undefined : () => !this.keyboard && (this.active = null)}
      >
        {ticks.slice(1).map((v, i) => (
          <polygon points={poly(() => v)} class={i === ticks.length - 2 ? 'sami-chart__axis sami-chart__radar-ring' : 'sami-chart__grid sami-chart__radar-ring'}></polygon>
        ))}
        {data.labels.map((_, i) => {
          const p = pt(i, top);
          return <line x1={cx} y1={cy} x2={p.x} y2={p.y} class={{ 'sami-chart__grid': true, 'is-active': this.active === i }}></line>;
        })}
        {!this.compact
          ? ticks.slice(1).map(v => (
              <text x={cx + 4} y={cy - R * (v / top) + 2} class="sami-chart__tick sami-chart__radar-tick" dominant-baseline="hanging">
                {formatTick(v, top, this.valueFormat, { currency: this.currency })}
              </text>
            ))
          : null}
        {series.map((s, si) => (
          <polygon
            points={poly(i => Number(s.values[i]) || 0)}
            class={{ 'sami-chart__radar-area': true, 'is-comparison': !!s.comparison, 'is-faded': this.faded(si), 'is-focus': this.focusSeries === si }}
            style={{ '--key': this.color(s, si) }}
          ></polygon>
        ))}
        {series.map((s, si) =>
          data.labels.map((_, i) => {
            const v = s.values[i];
            if (v === null || v === undefined) return null;
            const p = pt(i, v);
            return <circle cx={p.x} cy={p.y} r={this.active === i ? 5.5 : 4} fill={this.color(s, si)} class={{ 'sami-chart__dot': true, 'is-dim': this.active !== null && this.active !== i, 'is-faded': this.faded(si) }}></circle>;
          }),
        )}
        {!this.compact
          ? data.labels.map((l, i) => {
              const a = ang(i);
              const x = cx + Math.cos(a) * (R + 10);
              const y = cy + Math.sin(a) * (R + 10);
              const c = Math.cos(a);
              const anchor = Math.abs(c) < 0.2 ? 'middle' : c > 0 ? 'start' : 'end';
              const base = Math.sin(a) < -0.5 ? 'auto' : Math.sin(a) > 0.5 ? 'hanging' : 'middle';
              return (
                <text x={x} y={y} class={{ 'sami-chart__tick': true, 'sami-chart__tick--cat': true, 'is-active': this.active === i }} text-anchor={anchor} dominant-baseline={base}>
                  {truncate(String(l), Math.max(6, Math.floor((labelPad - 10) / 6.5)))}
                </text>
              );
            })
          : null}
      </svg>
    );
  }

  /* --------------------------------------------------------- mapa de calor */
  private heatValues(data: ChartData): number[] {
    const out: number[] = [];
    data.series.forEach(s => s.values.forEach(v => v !== null && v !== undefined && out.push(v)));
    return out;
  }

  /** Celda i (fila a fila) con su paso de color. */
  private heatCell(data: ChartData, i: number): { row: string; col: string; v: number | null; step: number } | null {
    const cols = data.labels.length;
    if (!cols) return null;
    const r = Math.floor(i / cols);
    const c = i % cols;
    const s = data.series[r];
    if (!s) return null;
    const raw = s.values[c];
    const v = raw === null || raw === undefined ? null : Number(raw);
    return { row: s.name, col: String(data.labels[c]), v, step: v === null ? 0 : this.heatStep(data, v) };
  }

  private heatStep(data: ChartData, v: number): number {
    const vals = this.heatValues(data);
    const lo = Math.min(...vals);
    const hi = Math.max(...vals);
    if (hi === lo) return HEAT_STEPS.length - 1;
    return Math.min(HEAT_STEPS.length - 1, Math.floor(((v - lo) / (hi - lo)) * HEAT_STEPS.length));
  }

  private renderHeatmap(data: ChartData) {
    const W = this.width;
    const cols = data.labels.length;
    const rows = data.series.length;
    this.heatCols = cols;
    const longest = Math.max(...data.series.map(s => String(s.name).length));
    const padL = this.compact ? 0 : Math.min(W * 0.32, longest * 7 + 12);
    const padT = 2;
    const padB = this.compact ? 0 : 22;
    const plotW = Math.max(10, W - padL);
    const cw = plotW / cols;
    const ch = Math.max(this.compact ? 10 : 20, Math.min(36, (this.height - padT - padB) / rows));
    const H = padT + padB + rows * ch;
    const gap = 2;
    const stride = this.compact ? cols : labelStride(cols, plotW, 40);
    const vals = this.heatValues(data);
    // Valores dentro de la celda solo si caben (≥ 30 × 18 px)
    const showVals = this.showValues && !this.compact && cw - gap >= 30 && ch - gap >= 18;
    const lo = vals.length ? Math.min(...vals) : 0;
    const hi = vals.length ? Math.max(...vals) : 0;
    if (this.active !== null) {
      const r = Math.floor(this.active / cols);
      const c = this.active % cols;
      this.tipAnchor = { x: padL + cw * (c + 0.5), y: padT + ch * r };
    }
    return (
      <div class="sami-chart__heat">
        <svg
          class="sami-chart__svg"
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={this.summary(data)}
          onPointerMove={
            this.compact
              ? undefined
              : (ev: PointerEvent) => {
                  const rect = (ev.currentTarget as SVGElement).getBoundingClientRect();
                  const mx = ev.clientX - rect.left - padL;
                  const my = ev.clientY - rect.top - padT;
                  this.keyboard = false;
                  if (mx < 0 || my < 0 || mx > plotW || my > rows * ch) {
                    this.active = null;
                    return;
                  }
                  const idx = Math.min(rows - 1, Math.floor(my / ch)) * cols + Math.min(cols - 1, Math.floor(mx / cw));
                  if (idx !== this.active) this.active = idx;
                }
          }
          onPointerLeave={this.compact ? undefined : () => !this.keyboard && (this.active = null)}
        >
          {data.series.map((s, r) => [
            !this.compact ? (
              <text x={padL - 8} y={padT + ch * (r + 0.5)} class="sami-chart__tick sami-chart__tick--cat" text-anchor="end" dominant-baseline="middle">
                {truncate(String(s.name), Math.floor((padL - 10) / 6.5))}
              </text>
            ) : null,
            data.labels.map((_, c) => {
              const raw = s.values[c];
              const v = raw === null || raw === undefined ? null : Number(raw);
              const i = r * cols + c;
              return (
                <rect
                  x={round(padL + cw * c + gap / 2)}
                  y={round(padT + ch * r + gap / 2)}
                  width={Math.max(1, round(cw - gap))}
                  height={Math.max(1, round(ch - gap))}
                  rx={Math.min(4, (cw - gap) / 4)}
                  class={{ 'sami-chart__heat-cell': true, 'is-empty': v === null, 'is-active': this.active === i }}
                  style={v === null ? undefined : { fillOpacity: String(HEAT_STEPS[this.heatStep(data, v)]) }}
                ></rect>
              );
            }),
            showVals
              ? data.labels.map((_, c) => {
                  const raw = s.values[c];
                  if (raw === null || raw === undefined) return null;
                  const v = Number(raw);
                  // Solo el paso más oscuro lleva tinta clara: en claro, blanco sobre 74 % da 3,9:1 y la tinta normal 4,6:1
                  const strong = this.heatStep(data, v) === HEAT_STEPS.length - 1;
                  return (
                    <text
                      x={round(padL + cw * (c + 0.5))}
                      y={round(padT + ch * (r + 0.5))}
                      class={{ 'sami-chart__heat-value': true, 'is-strong': strong }}
                      text-anchor="middle"
                      dominant-baseline="central"
                      aria-hidden="true"
                    >
                      {this.fmtShort(v)}
                    </text>
                  );
                })
              : null,
          ])}
          {!this.compact
            ? data.labels.map((l, c) =>
                c % stride === 0 ? (
                  <text x={padL + cw * (c + 0.5)} y={padT + rows * ch + 15} class="sami-chart__tick" text-anchor="middle">
                    {l}
                  </text>
                ) : null,
              )
            : null}
        </svg>
        {!this.compact && vals.length ? (
          <div class="sami-chart__heat-legend" aria-hidden="true">
            <span>{this.fmt(lo)}</span>
            <span class="sami-chart__heat-scale">
              {HEAT_STEPS.map(o => (
                <span style={{ opacity: String(o) }}></span>
              ))}
            </span>
            <span>{this.fmt(hi)}</span>
          </div>
        ) : null}
      </div>
    );
  }
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

function lastIndex(values: Array<number | null>): number {
  for (let i = values.length - 1; i >= 0; i--) if (values[i] !== null && values[i] !== undefined) return i;
  return -1;
}

function truncate(s: string, max: number): string {
  return s.length > max && max > 3 ? s.slice(0, max - 1) + '…' : s;
}

/** Barra horizontal con extremo de dato redondeado (lado de xb) y base recta. */
function hBarPath(xa: number, xb: number, y: number, h: number, r = 4): string {
  const left = Math.min(xa, xb);
  const right = Math.max(xa, xb);
  const w = right - left;
  const rr = Math.min(r, w / 2, h / 2);
  const toRight = xb >= xa;
  const R = (n: number) => Math.round(n * 100) / 100;
  if (rr <= 0) return `M${R(left)},${R(y)}H${R(right)}V${R(y + h)}H${R(left)}Z`;
  if (toRight) {
    return `M${R(left)},${R(y)}H${R(right - rr)}Q${R(right)},${R(y)} ${R(right)},${R(y + rr)}V${R(y + h - rr)}Q${R(right)},${R(y + h)} ${R(right - rr)},${R(y + h)}H${R(left)}Z`;
  }
  return `M${R(right)},${R(y)}H${R(left + rr)}Q${R(left)},${R(y)} ${R(left)},${R(y + rr)}V${R(y + h - rr)}Q${R(left)},${R(y + h)} ${R(left + rr)},${R(y + h)}H${R(right)}Z`;
}

function share(v: number, total: number): string {
  if (!total) return '0 %';
  return formatValue((v / total) * 100, 'percent', { maximumFractionDigits: 0 });
}
