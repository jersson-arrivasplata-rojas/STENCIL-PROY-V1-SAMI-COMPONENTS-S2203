import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { haptic, nativePlugin } from '../../../utils/platform';

export interface ScanResult {
  /** Texto del código. */
  value: string;
  /** Formato: `qr_code`, `ean_13`, `code_128`… */
  format: string;
  /** De dónde salió: cámara, foto, plugin nativo o escrito a mano. */
  source: 'camera' | 'image' | 'native' | 'manual';
}

type Status = 'idle' | 'starting' | 'scanning' | 'unsupported' | 'denied' | 'error';

const DEFAULT_FORMATS = ['qr_code', 'ean_13', 'ean_8', 'code_128', 'code_39', 'upc_a', 'upc_e', 'itf', 'data_matrix', 'pdf417'];

/**
 * Lector de códigos QR y de barras con la cámara.
 * Usa, por orden: el plugin nativo `BarcodeScanner` de Capacitor (ML Kit) si está instalado;
 * la API `BarcodeDetector` del navegador (Chrome y Edge en Android, Chrome en escritorio y
 * Safari 17+ con la opción activada); y, si no hay ninguna, deja leer el código de una foto o
 * escribirlo a mano. Pide permiso de cámara solo al pulsar «Activar cámara» y la apaga al leer,
 * al detenerla o al salir de la página.
 */
@Component({
  tag: 'sami-barcode-scanner',
  styleUrl: 'barcode-scanner.scss',
})
export class BarcodeScanner {
  @Element() host: HTMLElement;

  /** Nombre accesible del lector. */
  @Prop() label?: string;

  /** Formatos que se buscan: JSON o array (`qr_code`, `ean_13`…). */
  @Prop() formats: string | string[] = DEFAULT_FORMATS;

  /** Cámara: trasera (`environment`) o frontal (`user`). */
  @Prop() facing: 'environment' | 'user' = 'environment';

  /** Sigue leyendo después de cada código (si no, se detiene en el primero). */
  @Prop() continuous: boolean = false;

  /** Muestra el campo para escribir el código a mano. */
  @Prop() manual: boolean = true;

  /** Se emite al leer un código. */
  @Event() samiScan: EventEmitter<ScanResult>;

  /** Se emite si no se pudo usar la cámara: `{ reason }`. */
  @Event() samiScanError: EventEmitter<{ reason: string }>;

  @State() status: Status = 'idle';
  @State() last?: ScanResult;

  private uid = uniqueId('sami-scan');
  private video?: HTMLVideoElement;
  private stream?: MediaStream;
  private detector?: any;
  private timer?: number;
  private fileEl?: HTMLInputElement;
  private manualEl?: HTMLInputElement;

  disconnectedCallback() {
    this.stopCamera();
  }

  /** Activa la cámara y empieza a leer. */
  @Method()
  async start() {
    if (this.status === 'scanning' || this.status === 'starting') return;
    const native = nativePlugin('BarcodeScanner');
    if (native && typeof native.scan === 'function') {
      try {
        const res = await native.scan();
        const b = res && res.barcodes && res.barcodes[0];
        if (b) this.found({ value: b.rawValue || b.displayValue || '', format: String(b.format || '').toLowerCase(), source: 'native' });
      } catch (e) {
        this.fail('native');
      }
      return;
    }
    const det = await this.getDetector();
    const md = navigator.mediaDevices;
    if (!det || !md || typeof md.getUserMedia !== 'function') {
      this.status = 'unsupported';
      this.samiScanError.emit({ reason: 'unsupported' });
      return;
    }
    this.status = 'starting';
    try {
      this.stream = await md.getUserMedia({ video: { facingMode: { ideal: this.facing } }, audio: false });
      if (!this.video) return;
      this.video.srcObject = this.stream;
      await this.video.play();
      this.status = 'scanning';
      this.loop();
    } catch (e) {
      const name = (e && (e as any).name) || '';
      this.stopCamera();
      this.status = /NotAllowed|Security|Permission/i.test(name) ? 'denied' : 'error';
      this.samiScanError.emit({ reason: this.status });
    }
  }

  /** Apaga la cámara. */
  @Method()
  async stop() {
    this.stopCamera();
    if (this.status === 'scanning' || this.status === 'starting') this.status = 'idle';
  }

  /** Lee el código de una imagen (archivo o blob). Devuelve el resultado o `null`. */
  @Method()
  async scanImage(file: Blob): Promise<ScanResult | null> {
    const det = await this.getDetector();
    if (!det || typeof createImageBitmap !== 'function') {
      this.status = 'unsupported';
      return null;
    }
    try {
      const bmp = await createImageBitmap(file);
      const codes = await det.detect(bmp);
      if (codes && codes.length) {
        const r: ScanResult = { value: codes[0].rawValue, format: codes[0].format, source: 'image' };
        this.found(r);
        return r;
      }
    } catch (e) {
      /* imagen ilegible */
    }
    this.status = this.status === 'scanning' ? 'scanning' : 'error';
    return null;
  }

  private list(): string[] {
    const l = parseJson<string[]>(this.formats, DEFAULT_FORMATS);
    return Array.isArray(l) && l.length ? l : DEFAULT_FORMATS;
  }

  private async getDetector() {
    if (this.detector) return this.detector;
    const BD = (window as any).BarcodeDetector;
    if (typeof BD !== 'function') return undefined;
    try {
      const supported: string[] = typeof BD.getSupportedFormats === 'function' ? await BD.getSupportedFormats() : this.list();
      const formats = this.list().filter(f => supported.indexOf(f) >= 0);
      this.detector = new BD(formats.length ? { formats } : undefined);
    } catch (e) {
      this.detector = undefined;
    }
    return this.detector;
  }

  private loop() {
    window.clearTimeout(this.timer);
    if (this.status !== 'scanning' || !this.video || !this.detector) return;
    this.timer = window.setTimeout(async () => {
      try {
        if (this.video && this.video.readyState >= 2) {
          const codes = await this.detector.detect(this.video);
          if (codes && codes.length && codes[0].rawValue) {
            const r: ScanResult = { value: codes[0].rawValue, format: codes[0].format, source: 'camera' };
            // En modo continuo, el mismo código seguido no se repite
            if (!this.continuous || !this.last || this.last.value !== r.value) this.found(r);
            if (!this.continuous) return;
          }
        }
      } catch (e) {
        /* fotograma sin datos */
      }
      this.loop();
    }, 180);
  }

  private found(r: ScanResult) {
    this.last = r;
    haptic('success');
    if (!this.continuous || r.source !== 'camera') {
      this.stopCamera();
      if (this.status === 'scanning' || this.status === 'starting') this.status = 'idle';
    }
    this.samiScan.emit(r);
  }

  private fail(reason: string) {
    this.status = 'error';
    this.samiScanError.emit({ reason });
  }

  private stopCamera() {
    window.clearTimeout(this.timer);
    if (this.stream) this.stream.getTracks().forEach(tr => tr.stop());
    this.stream = undefined;
    if (this.video) this.video.srcObject = null;
  }

  private onFile = (ev: Event) => {
    const f = (ev.target as HTMLInputElement).files && (ev.target as HTMLInputElement).files[0];
    if (f) this.scanImage(f);
    (ev.target as HTMLInputElement).value = '';
  };

  private onManual = (ev: Event) => {
    ev.preventDefault();
    const v = this.manualEl ? this.manualEl.value.trim() : '';
    if (!v) return;
    this.found({ value: v, format: 'manual', source: 'manual' });
    this.manualEl.value = '';
  };

  private message(): string {
    switch (this.status) {
      case 'starting':
        return t('scanStarting');
      case 'scanning':
        return t('scanAim');
      case 'unsupported':
        return t('scanUnsupported');
      case 'denied':
        return t('scanDenied');
      case 'error':
        return t('scanError');
      default:
        return this.last ? t('scanRead', { value: this.last.value }) : t('scanIdle');
    }
  }

  render() {
    const live = this.status === 'scanning' || this.status === 'starting';
    return (
      <Host>
        <section class="sami-scan" aria-label={this.label || t('scanLabel')}>
          <div class={{ 'sami-scan__view': true, 'is-live': live }}>
            <video ref={el => (this.video = el)} class="sami-scan__video" muted playsInline autoPlay aria-hidden="true"></video>
            {live ? <span class="sami-scan__frame" aria-hidden="true"></span> : <sami-icon class="sami-scan__idle" name="qr-code" size={48} aria-hidden="true"></sami-icon>}
          </div>
          <p class={{ 'sami-scan__status': true, [`is-${this.status}`]: true }} role="status" aria-live="polite">
            {this.message()}
          </p>
          <div class="sami-scan__actions">
            {live ? (
              <sami-button variant="secondary" icon="x" label={t('scanStop')} onClick={() => this.stop()}></sami-button>
            ) : (
              <sami-button variant="primary" icon="qr-code" label={t('scanStart')} onClick={() => this.start()}></sami-button>
            )}
            <sami-button variant="secondary" icon="image" label={t('scanFromPhoto')} onClick={() => this.fileEl && this.fileEl.click()}></sami-button>
            <input ref={el => (this.fileEl = el)} class="sami-visually-hidden" type="file" accept="image/*" tabIndex={-1} aria-hidden="true" onChange={this.onFile} />
          </div>
          {this.manual ? (
            <form class="sami-scan__manual" onSubmit={this.onManual}>
              <label class="sami-field__label" htmlFor={`${this.uid}-manual`}>
                {t('scanManual')}
              </label>
              <div class="sami-scan__manual-row">
                <div class="sami-field__control sami-field__control--md sami-scan__manual-control">
                  <input ref={el => (this.manualEl = el)} id={`${this.uid}-manual`} class="sami-field__input" type="text" inputMode="text" autoComplete="off" />
                </div>
                <sami-button variant="secondary" label={t('scanUse')} type="submit"></sami-button>
              </div>
            </form>
          ) : null}
        </section>
      </Host>
    );
  }
}
