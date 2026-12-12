import { maskPhone, shareUrl, whatsappUrl } from './links';

describe('links', () => {
  it('arma enlaces para compartir', () => {
    expect(shareUrl('whatsapp', 'https://n.example/x', 'Mira')).toBe('https://wa.me/?text=' + encodeURIComponent('Mira https://n.example/x'));
    expect(shareUrl('facebook', 'https://n.example/x')).toContain('sharer.php?u=' + encodeURIComponent('https://n.example/x'));
    expect(shareUrl('email', 'https://n.example/x', 'Hola')).toMatch(/^mailto:\?subject=Hola/);
  });

  it('WhatsApp usa solo dígitos', () => {
    expect(whatsappUrl('+51 900-000-123', 'Hola')).toBe('https://wa.me/51900000123?text=Hola');
  });

  it('oculta los últimos dígitos del teléfono', () => {
    expect(maskPhone('+51 987 654 321')).toBe('+51 987 6•• •••');
  });
});
