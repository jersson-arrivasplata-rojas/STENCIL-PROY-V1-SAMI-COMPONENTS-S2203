import { setLocale } from './i18n';
import { BASE_TONES, isStatus, registerStatus, resolveTone, STATUS_CATEGORIES, statusBusy, statusDef, statusIcon, statusLabel, statusList, statusUrgent } from './status';
import { hasIcon } from './icons';

describe('status', () => {
  afterEach(() => setLocale('es'));

  it('cada categoría trae los estados pedidos', () => {
    expect(STATUS_CATEGORIES.severity).toEqual(['success', 'warning', 'danger', 'info', 'critical', 'neutral']);
    expect(STATUS_CATEGORIES.operation).toEqual(['pending', 'processing', 'completed', 'failed', 'cancelled']);
    expect(STATUS_CATEGORIES.interaction).toEqual(['confirmation', 'loading', 'disabled']);
    expect(STATUS_CATEGORIES.availability).toEqual(['online', 'offline', 'maintenance', 'degraded']);
    expect(STATUS_CATEGORIES.novelty).toEqual(['new', 'updated', 'deprecated', 'experimental']);
    expect(STATUS_CATEGORIES.security).toEqual(['secure', 'unauthorized', 'forbidden', 'expired']);
  });

  it('todo estado tiene un tono base, un icono que existe y su nombre en es/en/pt', () => {
    statusList().forEach(name => {
      const d = statusDef(name)!;
      expect(BASE_TONES).toContain(d.tone);
      expect(hasIcon(d.icon)).toBe(true);
      ['es', 'en', 'pt'].forEach(lang => {
        setLocale(lang);
        const label = statusLabel(name);
        expect(label).not.toBe(d.label);
        expect(label.length).toBeGreaterThan(1);
      });
    });
  });

  it('resuelve estados a tonos y respeta los tonos que tiene cada componente', () => {
    expect(resolveTone('processing')).toBe('info');
    expect(resolveTone('forbidden')).toBe('danger');
    expect(resolveTone('experimental')).toBe('discovery');
    expect(resolveTone('error')).toBe('danger');
    expect(resolveTone('accent')).toBe('accent');
    expect(resolveTone('inventado', 'accent')).toBe('accent');
    expect(resolveTone(undefined)).toBe('neutral');
    // Componente sin «critical» ni «discovery»
    const allowed = ['accent', 'success', 'warning', 'danger'];
    expect(resolveTone('critical', 'accent', allowed)).toBe('danger');
    expect(resolveTone('experimental', 'accent', allowed)).toBe('accent');
    expect(resolveTone('offline', 'accent', allowed)).toBe('accent');
  });

  it('urgentes, en curso e iconos', () => {
    expect(statusUrgent('critical')).toBe(true);
    expect(statusUrgent('failed')).toBe(true);
    expect(statusUrgent('warning')).toBe(false);
    expect(statusBusy('processing')).toBe(true);
    expect(statusBusy('loading')).toBe(true);
    expect(statusBusy('completed')).toBe(false);
    expect(statusIcon('offline')).toBe('wifi-off');
    expect(isStatus('accent')).toBe(false);
    expect(isStatus('Pending')).toBe(true);
  });

  it('registerStatus añade un estado propio a su categoría', () => {
    registerStatus('draft', { tone: 'neutral', icon: 'pencil', label: 'Borrador', category: 'operation' });
    expect(resolveTone('draft')).toBe('neutral');
    expect(statusLabel('draft')).toBe('Borrador');
    expect(statusList('operation')).toContain('draft');
  });
});
