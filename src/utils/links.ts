/** Enlaces para compartir y contactar (WhatsApp, redes, correo). */

export type ShareNetwork = 'whatsapp' | 'facebook' | 'x' | 'linkedin' | 'telegram' | 'email' | 'copy';

/** Enlace para compartir en cada red. */
export function shareUrl(net: ShareNetwork, url: string, text = ''): string {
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
