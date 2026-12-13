/**
 * Enlaces para compartir y contactar (WhatsApp, redes, correo).
 *
 *   import { shareUrl, openShare, nativeShare, registerShareNetwork } from '@jersson-arrivasplata-rojas/sami';
 *   openShare('linkedin', 'https://norte.example/blog/1');            // ventana emergente
 *   await nativeShare({ url, title: 'Norte Labs' }, 'whatsapp');       // menú del sistema o WhatsApp
 *   registerShareNetwork('reddit', { label: 'Reddit', icon: 'globe',
 *     build: (url, text) => `https://www.reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(text)}` });
 *
 * Las redes registradas también aparecen en <sami-share networks="whatsapp,reddit">.
 */
import { copyText } from './clipboard';

export type ShareNetwork = 'whatsapp' | 'facebook' | 'x' | 'linkedin' | 'telegram' | 'email' | 'copy';

export interface ShareNetworkDef {
  /** Nombre visible (en sami-share). */
  label: string;
  /** Icono de sami-icon. */
  icon?: string;
  /** Arma el enlace a partir de la dirección y el texto. */
  build: (url: string, text: string) => string;
}

const BUILT_IN: ShareNetwork[] = ['whatsapp', 'facebook', 'x', 'linkedin', 'telegram', 'email', 'copy'];
const CUSTOM: Record<string, ShareNetworkDef> = {};

/** Añade una red (o reemplaza una de serie) para shareUrl, openShare y sami-share. */
export function registerShareNetwork(name: string, def: ShareNetworkDef): void {
  CUSTOM[String(name).trim().toLowerCase()] = def;
}

/** Redes disponibles: las de serie y las registradas. */
export function shareNetworks(): string[] {
  return (BUILT_IN as string[]).concat(Object.keys(CUSTOM).filter(k => BUILT_IN.indexOf(k as ShareNetwork) < 0));
}

/** Red registrada con `registerShareNetwork()` (o `null`). */
export function customShareNetwork(name: string): ShareNetworkDef | null {
  return CUSTOM[String(name).toLowerCase()] || null;
}

/** Enlace para compartir en cada red. */
export function shareUrl(net: ShareNetwork | string, url: string, text = ''): string {
  const custom = customShareNetwork(net);
  if (custom) return custom.build(url, text || '');
  const u = encodeURIComponent(url);
  const tx = encodeURIComponent(text);
  switch (net) {
    case 'whatsapp':
      return `https://wa.me/?text=${encodeURIComponent(text ? `${text} ${url}` : url)}`;
    case 'facebook':
      return `https://www.facebook.com/sharer/sharer.php?u=${u}`;
    case 'x':
      return `https://x.com/intent/post?url=${u}${text ? `&text=${tx}` : ''}`;
    case 'linkedin':
      return `https://www.linkedin.com/sharing/share-offsite/?url=${u}`;
    case 'telegram':
      return `https://t.me/share/url?url=${u}${text ? `&text=${tx}` : ''}`;
    case 'email':
      return `mailto:?subject=${tx}&body=${encodeURIComponent(text ? `${text}\n\n${url}` : url)}`;
    default:
      return url;
  }
}

export interface OpenShareOptions {
  /** Tamaño de la ventana emergente. */
  width?: number;
  height?: number;
  /** Abre en una pestaña nueva en vez de una ventana emergente. */
  tab?: boolean;
  /** Con `copy`: aviso al copiar (por defecto, sí). */
  toast?: boolean | string;
}

const here = () => (typeof location !== 'undefined' ? location.href : '');

/**
 * Comparte en una red: abre una ventana emergente centrada (correo y
 * WhatsApp en la app), o copia el enlace con `copy`. Devuelve `true` si se abrió o copió.
 */
export async function openShare(net: ShareNetwork | string, url: string = here(), text = '', opts: OpenShareOptions = {}): Promise<boolean> {
  if (net === 'copy') return copyText(url, { toast: opts.toast === undefined ? true : opts.toast });
  if (typeof window === 'undefined') return false;
  const href = shareUrl(net, url, text);
  if (/^mailto:/i.test(href)) {
    window.location.href = href;
    return true;
  }
  // Con «noopener» window.open devuelve null aunque abra: no se puede saber si un bloqueador lo impidió
  if (opts.tab || net === 'whatsapp') {
    window.open(href, '_blank', 'noopener,noreferrer');
    return true;
  }
  const w = opts.width || 600;
  const hgt = opts.height || 560;
  const left = Math.max(0, ((window.outerWidth || w) - w) / 2 + (window.screenX || 0));
  const top = Math.max(0, ((window.outerHeight || hgt) - hgt) / 2 + (window.screenY || 0));
  window.open(href, 'sami-share', `noopener,noreferrer,width=${w},height=${hgt},left=${Math.round(left)},top=${Math.round(top)}`);
  return true;
}

export interface NativeShareData {
  url?: string;
  title?: string;
  text?: string;
  files?: File[];
}

/** ¿El navegador tiene menú de compartir del sistema (y acepta estos datos)? */
export function canNativeShare(data?: NativeShareData): boolean {
  const nav: any = typeof navigator !== 'undefined' ? navigator : null;
  if (!nav || typeof nav.share !== 'function') return false;
  if (data && data.files && data.files.length) return typeof nav.canShare === 'function' && nav.canShare({ files: data.files });
  return true;
}

/**
 * Menú de compartir del sistema; si no existe, usa `fallback` (una red o `copy`).
 * Devuelve `native`, `fallback`, `cancelled` (el usuario lo cerró) o `unsupported`.
 */
export async function nativeShare(data: NativeShareData = {}, fallback?: ShareNetwork | string): Promise<'native' | 'fallback' | 'cancelled' | 'unsupported'> {
  const url = data.url || here();
  if (canNativeShare(data)) {
    try {
      await (navigator as any).share({ ...data, url });
      return 'native';
    } catch (e) {
      if (e && (e as any).name === 'AbortError') return 'cancelled';
    }
  }
  if (!fallback) return 'unsupported';
  return (await openShare(fallback, url, data.text || data.title || '')) ? 'fallback' : 'unsupported';
}

/** Enlace de WhatsApp con el mensaje ya escrito. */
export function whatsappUrl(phone: string, message = ''): string {
  const digits = String(phone || '').replace(/\D/g, '');
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}

/** Oculta los últimos dígitos: «+51 987 654 321» → «+51 987 ••• •••». */
export function maskPhone(phone: string, visible = 6): string {
  let seen = 0;
  const total = (phone.match(/\d/g) || []).length;
  return phone.replace(/\d/g, d => (++seen > Math.min(visible, total - 3) ? '•' : d));
}
