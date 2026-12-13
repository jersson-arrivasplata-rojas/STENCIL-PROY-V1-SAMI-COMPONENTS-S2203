import { Component, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { downloadText } from '../../../utils/download';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import {
  applyTheme,
  diffTheme,
  loadTheme,
  normalizeTheme,
  resetTheme,
  saveTheme,
  themeCss,
  themeJs,
  THEME_DEFAULTS,
  THEME_FONTS,
  THEME_PRESETS,
  ThemeConfig,
  ThemeNeutral,
  ThemeShadow,
} from '../../../utils/theme';

export type ThemeExportScope = 'changes' | 'full';
export type ThemeExportFormat = 'css' | 'js' | 'json';

export interface ThemeChangeDetail {
  /** Configuración completa (lo cambiado; lo demás es SAMI). */
  config: ThemeConfig;
  /** Solo lo que difiere de SAMI. */
  changes: ThemeConfig;
  /** CSS con los cambios. */
  css: string;
}

/** Orden y nombre (clave de idioma) de cada ajuste, para el resumen de cambios. */
const SETTINGS: Array<[keyof ThemeConfig, string]> = [
  ['brand', 'teBrand'],
  ['neutral', 'teNeutral'],
  ['rail', 'teRail'],
  ['success', 'teSuccess'],
  ['warning', 'teWarning'],
  ['danger', 'teDanger'],
  ['info', 'teInfo'],
  ['font', 'teFont'],
  ['fontHeading', 'teFontHeading'],
  ['fontSize', 'teFontSize'],
  ['leading', 'teLeading'],
  ['radius', 'teRadius'],
  ['border', 'teBorder'],
  ['shadow', 'teShadow'],
  ['density', 'teDensity'],
  ['tokens', 'teTokens'],
];

const SWATCHES = ['#0652dd', '#7c3aed', '#be123c', '#c2410c', '#0f766e', '#15803d', '#1f2937'];
const STATUS_SWATCHES: Record<string, string[]> = {
  success: ['#12a150', '#15803d', '#0d9488'],
  warning: ['#f2a600', '#d97706', '#ca8a04'],
  danger: ['#dc3c3d', '#e11d48', '#b91c1c'],
  info: ['#1d8fd6', '#0284c7', '#6366f1'],
};

function fontKey(stack?: string): string {
  if (!stack) return '';
  const k = Object.keys(THEME_FONTS).find(n => THEME_FONTS[n] === stack);
  return k || 'custom';
}

/**
 * Editor de tema completo (UI theme): marca, fondos, estados, barra lateral,
 * tipografía, tamaño de letra, radios, bordes, sombras y densidad. Cada cambio
 * reescribe los tokens de SAMI y se ve al momento en toda la página (o solo en
 * `target`). Exporta solo lo cambiado o el tema completo, en CSS, JavaScript o JSON,
 * con las instrucciones para aplicarlo.
 *
 * Con `persist` guarda el tema en localStorage y lo recupera al volver.
 */
@Component({
  tag: 'sami-theme-editor',
  styleUrl: 'theme-editor.scss',
})
export class ThemeEditor {
  /** Título del editor. */
  @Prop() heading?: string;

  /** Tema inicial: objeto `ThemeConfig` o JSON. */
  @Prop() value: string | ThemeConfig = {};

  /** Dónde se aplica: `:root` (toda la página, por defecto) o un selector CSS. */
  @Prop() target: string = ':root';

  /** Clave de localStorage para guardar y recuperar el tema. */
  @Prop() persist?: string;

  /** Aplica cada cambio al momento. Con `false`, solo emite `samiThemeChange` y exporta. */
  @Prop() live: boolean = true;

  /** Muestra los temas de partida. */
  @Prop() presets: boolean = true;

  /** Nombre del archivo exportado (sin extensión). */
  @Prop() fileName: string = 'sami-theme';

  /** Cada vez que cambia el tema. */
  @Event() samiThemeChange: EventEmitter<ThemeChangeDetail>;

  @State() cfg: ThemeConfig = {};
  @State() scope: ThemeExportScope = 'changes';
  @State() format: ThemeExportFormat = 'css';
  @State() status = '';
  @State() customFont = false;

  private uid = uniqueId('sami-te');

  componentWillLoad() {
    const initial = normalizeTheme(parseJson<ThemeConfig>(this.value, {}));
    const stored = this.persist ? loadTheme(this.persist) : null;
    this.cfg = Object.keys(initial).length ? initial : stored || {};
    this.customFont = fontKey(this.cfg.font) === 'custom';
    if (this.live && Object.keys(diffTheme(this.cfg)).length) this.applyNow();
  }

  @Watch('value')
  onValue() {
    this.setConfig(normalizeTheme(parseJson<ThemeConfig>(this.value, {})));
  }

  /** Configuración actual (lo cambiado). */
  @Method()
  async getConfig(): Promise<ThemeConfig> {
    return diffTheme(this.cfg);
  }

  /** CSS del tema: solo los cambios o, con `full`, todos los tokens. */
  @Method()
  async getCss(full = false): Promise<string> {
    return themeCss(this.cfg, { selector: this.target, full });
  }

  /** Vuelve al tema de SAMI. */
  @Method()
  async reset() {
    this.setConfig({});
    if (this.persist) resetTheme(this.styleId(), this.persist);
    this.status = t('teResetDone');
  }

  private styleId() {
    return !this.target || this.target === ':root' ? 'sami-theme' : `${this.uid}-style`;
  }

  private applyNow() {
    if (this.live) applyTheme(this.cfg, { selector: this.target, id: this.styleId(), persist: this.persist });
    else if (this.persist) saveTheme(this.persist, this.cfg, themeCss(this.cfg, { selector: this.target }));
  }

  private setConfig(next: ThemeConfig) {
    this.cfg = diffTheme(next);
    this.customFont = fontKey(this.cfg.font) === 'custom';
    this.applyNow();
    this.samiThemeChange.emit({ config: this.cfg, changes: diffTheme(this.cfg), css: themeCss(this.cfg, { selector: this.target }) });
  }

  private set<K extends keyof ThemeConfig>(key: K, val: ThemeConfig[K]) {
    const next = { ...this.cfg };
    if (val === undefined || val === null || (val as any) === '') delete next[key];
    else next[key] = val;
    this.setConfig(next);
  }

  private presetName(k: string) {
    return t(`tePreset_${k}`);
  }

  private applyPreset(k: string) {
    this.setConfig({ ...THEME_PRESETS[k] });
    this.status = t('tePresetApplied', { name: this.presetName(k) });
  }

  private exportText(): string {
    const full = this.scope === 'full';
    if (this.format === 'js') return themeJs(this.cfg, { full });
    if (this.format === 'json') return JSON.stringify(full ? { ...THEME_DEFAULTS, ...diffTheme(this.cfg) } : diffTheme(this.cfg), null, 2);
    return themeCss(this.cfg, { selector: this.target, full }) || `/* ${t('teNoChanges')} */`;
  }

  private download = () => {
    const name = `${this.fileName}${this.scope === 'full' ? '-completo' : ''}.${this.format}`;
    const type = this.format === 'css' ? 'text/css' : this.format === 'json' ? 'application/json' : 'text/javascript';
    downloadText(this.exportText(), name, `${type};charset=utf-8`);
    this.status = t('teDownloaded', { file: name });
  };

  /* ---------- Controles ---------- */

  private color(key: 'brand' | 'rail' | 'success' | 'warning' | 'danger' | 'info', label: string, swatches: string[]) {
    return (
      <sami-color-picker
        class="sami-theme-editor__color"
        label={label}
        value={(this.cfg[key] as string) || (THEME_DEFAULTS as any)[key]}
        swatches={JSON.stringify(swatches)}
        onSamiChange={(e: CustomEvent<string>) => this.set(key, e.detail)}
      ></sami-color-picker>
    );
  }

  private range(key: 'fontSize' | 'leading' | 'radius' | 'border' | 'density', label: string, min: number, max: number, step: number, suffix: string, scale = 1, hint?: string) {
    const v = this.cfg[key] !== undefined ? (this.cfg[key] as number) : (THEME_DEFAULTS as any)[key];
    return (
      <sami-range
        label={label}
        min={min}
        max={max}
        step={step}
        suffix={suffix}
        hint={hint}
        showLimits={false}
        valueFormat={step < 1 ? 'decimal' : 'number'}
        value={Math.round(v * scale * 100) / 100}
        onSamiInput={(e: CustomEvent<number | number[]>) => this.set(key, Number(e.detail) / scale)}
      ></sami-range>
    );
  }

  private fontOptions(withSame: boolean) {
    const opts = Object.keys(THEME_FONTS).map(k => ({ value: k, label: t(`teFont_${k}`) }));
    return withSame ? [{ value: '', label: t('teFontSame') }, ...opts] : [...opts, { value: 'custom', label: t('teFont_custom') }];
  }

  private renderPresets() {
    if (!this.presets) return null;
    const current = JSON.stringify(diffTheme(this.cfg));
    return (
      <fieldset class="sami-theme-editor__group sami-theme-editor__group--wide">
        <legend class="sami-theme-editor__legend">{t('tePresets')}</legend>
        <div class="sami-theme-editor__presets">
          {Object.keys(THEME_PRESETS).map(k => {
            const p = { ...THEME_DEFAULTS, ...THEME_PRESETS[k] };
            const on = JSON.stringify(diffTheme(THEME_PRESETS[k])) === current;
            return (
              <button type="button" class={{ 'sami-theme-editor__preset': true, 'is-active': on }} aria-pressed={on ? 'true' : 'false'} onClick={() => this.applyPreset(k)}>
                <span class="sami-theme-editor__preset-sw" aria-hidden="true">
                  <i style={{ background: p.brand, borderRadius: `${Math.min(p.radius, 10)}px` }}></i>
                  <i style={{ background: p.rail, borderRadius: `${Math.min(p.radius, 10)}px` }}></i>
                </span>
                <span style={{ fontFamily: p.fontHeading || p.font }}>{this.presetName(k)}</span>
              </button>
            );
          })}
        </div>
      </fieldset>
    );
  }

  private renderExport() {
    const changes = diffTheme(this.cfg);
    const names = SETTINGS.filter(([k]) => changes[k] !== undefined).map(([, key]) => t(key));
    const code = this.exportText();
    const lang = this.format === 'js' ? 'js' : this.format;
    const howFirst = this.format === 'css' ? t('teHowCss') : this.format === 'js' ? t('teHowJs') : t('teHowJson', { file: this.fileName });
    return (
      <section class="sami-theme-editor__export" aria-labelledby={`${this.uid}-exp`}>
        <div class="sami-theme-editor__export-head">
          <h3 class="sami-theme-editor__title" id={`${this.uid}-exp`}>
            {t('teExport')}
          </h3>
          <sami-button size="sm" variant="ghost" icon="rotate-ccw" label={t('teReset')} disabled={!names.length} onClick={() => this.reset()}></sami-button>
        </div>
        <p class="sami-theme-editor__changes">{names.length ? t('teChanges', { list: names.join(' · ') }) : t('teNoChanges')}</p>
        <div class="sami-theme-editor__export-opts">
          <div class="sami-theme-editor__field">
            <span class="sami-field__label" aria-hidden="true">{t('teScope')}</span>
<sami-segmented
            size="sm"
            label={t('teScope')}
            value={this.scope}
            options={JSON.stringify([
              { value: 'changes', label: t('teScopeChanges') },
              { value: 'full', label: t('teScopeFull') },
            ])}
            onSamiChange={(e: CustomEvent<string>) => (this.scope = e.detail as ThemeExportScope)}
          ></sami-segmented>
          </div>
          <div class="sami-theme-editor__field">
            <span class="sami-field__label" aria-hidden="true">{t('teFormat')}</span>
<sami-segmented
            size="sm"
            label={t('teFormat')}
            value={this.format}
            options={JSON.stringify([
              { value: 'css', label: 'CSS' },
              { value: 'js', label: 'JavaScript' },
              { value: 'json', label: 'JSON' },
            ])}
            onSamiChange={(e: CustomEvent<string>) => (this.format = e.detail as ThemeExportFormat)}
          ></sami-segmented>
          </div>
          <sami-button size="sm" variant="secondary" icon="download" label={t('teDownload')} onClick={this.download}></sami-button>
        </div>
        <sami-code-snippet class="sami-theme-editor__code" code={code} language={lang} maxHeight="320px"></sami-code-snippet>
        <div class="sami-theme-editor__how">
          <h4 class="sami-theme-editor__subtitle">{t('teHowTo')}</h4>
          <ol>
            <li>{howFirst}</li>
            <li>{this.scope === 'full' ? t('teHowFull') : t('teHowChanges')}</li>
            <li>{t('teHowScope')}</li>
          </ol>
        </div>
      </section>
    );
  }

  render() {
    const c = { ...THEME_DEFAULTS, ...this.cfg };
    const fk = this.customFont ? 'custom' : fontKey(c.font);
    const hk = this.cfg.fontHeading ? fontKey(this.cfg.fontHeading) : '';
    return (
      <Host>
        <div class="sami-theme-editor">
          {this.heading ? <h2 class="sami-theme-editor__heading">{this.heading}</h2> : null}
          <p class="sami-theme-editor__intro">{this.target === ':root' ? t('teLivePage') : t('teLiveBlock')}</p>
          <div class="sami-theme-editor__groups">
            {this.renderPresets()}

            <fieldset class="sami-theme-editor__group">
              <legend class="sami-theme-editor__legend">{t('teColors')}</legend>
              {this.color('brand', t('teBrand'), SWATCHES)}
              <div class="sami-theme-editor__field">
                <span class="sami-field__label" aria-hidden="true">{t('teNeutral')}</span>
<sami-segmented
                block
                label={t('teNeutral')}
                value={c.neutral}
                options={JSON.stringify([
                  { value: 'cool', label: t('teNeutralCool') },
                  { value: 'neutral', label: t('teNeutralNeutral') },
                  { value: 'warm', label: t('teNeutralWarm') },
                ])}
                onSamiChange={(e: CustomEvent<string>) => this.set('neutral', e.detail as ThemeNeutral)}
              ></sami-segmented>
              </div>
              {this.color('rail', t('teRail'), ['#0b1631', '#111111', '#0b2b27', '#2e1065', '#3b0a14', '#f1f4f8'])}
            </fieldset>

            <fieldset class="sami-theme-editor__group">
              <legend class="sami-theme-editor__legend">{t('teStatus')}</legend>
              {this.color('success', t('teSuccess'), STATUS_SWATCHES.success)}
              {this.color('warning', t('teWarning'), STATUS_SWATCHES.warning)}
              {this.color('danger', t('teDanger'), STATUS_SWATCHES.danger)}
              {this.color('info', t('teInfo'), STATUS_SWATCHES.info)}
            </fieldset>

            <fieldset class="sami-theme-editor__group">
              <legend class="sami-theme-editor__legend">{t('teType')}</legend>
              <sami-select
                label={t('teFont')}
                value={fk}
                options={JSON.stringify(this.fontOptions(false))}
                onSamiChange={(e: CustomEvent<string>) => {
                  if (e.detail === 'custom') {
                    this.customFont = true;
                    return;
                  }
                  this.customFont = false;
                  this.set('font', THEME_FONTS[e.detail]);
                }}
              ></sami-select>
              {this.customFont ? (
                <sami-text-field
                  label={t('teFontCustom')}
                  placeholder='"Mi Fuente", sans-serif'
                  value={fontKey(this.cfg.font) === 'custom' ? this.cfg.font : ''}
                  hint={t('teFontCustomHint')}
                  onSamiChange={(e: CustomEvent<string>) => this.set('font', e.detail)}
                ></sami-text-field>
              ) : null}
              <sami-select
                label={t('teFontHeading')}
                value={hk === 'custom' ? '' : hk}
                options={JSON.stringify(this.fontOptions(true))}
                onSamiChange={(e: CustomEvent<string>) => this.set('fontHeading', e.detail ? THEME_FONTS[e.detail] : '')}
              ></sami-select>
              {this.range('fontSize', t('teFontSize'), 12, 18, 1, ' px')}
              {this.range('leading', t('teLeading'), 1.2, 1.8, 0.05, '')}
            </fieldset>

            <fieldset class="sami-theme-editor__group">
              <legend class="sami-theme-editor__legend">{t('teShape')}</legend>
              {this.range('radius', t('teRadius'), 0, 24, 1, ' px')}
              {this.range('border', t('teBorder'), 0, 3, 0.5, ' px')}
              <div class="sami-theme-editor__field">
                <span class="sami-field__label" aria-hidden="true">{t('teShadow')}</span>
<sami-segmented
                block
                label={t('teShadow')}
                value={c.shadow}
                options={JSON.stringify([
                  { value: 'none', label: t('teShadowNone') },
                  { value: 'soft', label: t('teShadowSoft') },
                  { value: 'default', label: t('teShadowDefault') },
                  { value: 'strong', label: t('teShadowStrong') },
                ])}
                onSamiChange={(e: CustomEvent<string>) => this.set('shadow', e.detail as ThemeShadow)}
              ></sami-segmented>
              </div>
              {this.range('density', t('teDensity'), 80, 125, 5, ' %', 100, t('teDensityHint'))}
            </fieldset>
          </div>

          {this.renderExport()}
          <p class="sami-visually-hidden" role="status">
            {this.status}
          </p>
        </div>
      </Host>
    );
  }
}
