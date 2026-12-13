/**
 * Atajos de teclado escritos como "mod+k" (mod = ⌘ en Mac, Ctrl en el resto), el formato de
 * sami-kbd. ariaShortcut() los pasa al de aria-keyshortcuts: "Meta+K Control+K".
 */
const ARIA_NAMES: Record<string, string> = { shift: 'Shift', alt: 'Alt', enter: 'Enter', esc: 'Escape' };

export function ariaShortcut(shortcut?: string): string | undefined {
  if (!shortcut) return undefined;
  const keys = shortcut
    .split('+')
    .map(k => k.trim())
    .filter(Boolean);
  if (!keys.length) return undefined;
  const isMod = (k: string) => k.toLowerCase() === 'mod';
  const rest = keys.filter(k => !isMod(k)).map(k => ARIA_NAMES[k.toLowerCase()] || (k.length === 1 ? k.toUpperCase() : k));
  if (!keys.some(isMod)) return rest.join('+');
  return ['Meta', 'Control'].map(m => [m].concat(rest).join('+')).join(' ');
}
