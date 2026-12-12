/*
  Datos ficticios deterministas para el catálogo de páginas: la misma semilla da
  siempre las mismas filas, así una lista y su detalle cuentan lo mismo.
  Nada de aquí corresponde a personas o empresas reales.
*/
import { COMPANIES, PEOPLE, H, NOW } from '../kit.js';

/** Generador pseudoaleatorio (mulberry32). */
export function rng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: arr => arr[Math.floor(next() * arr.length)],
    money: (lo, hi, dec = 2) => Math.round((lo + next() * (hi - lo)) * 10 ** dec) / 10 ** dec,
    chance: p => next() < p,
  };
}
/** Semilla estable a partir de un texto. */
export const seedOf = s => [...String(s)].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

export const FIRST = ['Lucía', 'Mateo', 'Valeria', 'Diego', 'Camila', 'Andrés', 'Sofía', 'Tomás', 'Renata', 'Joaquín', 'Daniela', 'Gabriel', 'Isabel', 'Martín', 'Paula', 'Nicolás', 'Elena', 'Bruno', 'Ximena', 'Rafael', 'Carla', 'Iván', 'Mariana', 'Emilio'];
export const LAST = ['Paredes', 'Quispe', 'Soto', 'Ramos', 'Rojas', 'Villca', 'Medina', 'Huamán', 'Salazar', 'Cárdenas', 'Flores', 'Mendoza', 'Vargas', 'Castillo', 'Navarro', 'Guzmán', 'Aguilar', 'Rivas', 'Chávez', 'Torres'];
export const CITIES = ['Lima', 'Arequipa', 'Cusco', 'Trujillo', 'Piura', 'Chiclayo', 'Bogotá', 'Quito', 'Santiago', 'Ciudad de México', 'Montevideo', 'Madrid'];
export const TEAMS = ['Ventas', 'Producto', 'Soporte', 'Finanzas', 'Operaciones', 'Marketing', 'Ingeniería', 'Personas'];
export const ROLES = ['Analista', 'Coordinadora', 'Jefe de área', 'Especialista', 'Desarrolladora', 'Diseñador', 'Gerente', 'Asistente', 'Ejecutiva de cuentas', 'Enfermera', 'Médico general'];
export const PRODUCTS = ['Taza de cerámica Norte', 'Mochila urbana 22 L', 'Audífonos inalámbricos Aire', 'Lámpara de escritorio Lumen', 'Zapatillas Ruta', 'Monstera en maceta', 'Botella térmica 750 ml', 'Cuaderno de tapa dura A5', 'Reloj Pulso', 'Set de té Andino', 'Funda de laptop 14"', 'Velas de soya ×3'];
export const PLANS = ['Starter', 'Growth', 'Business', 'Enterprise'];
export const BANKS = ['Banco Andino', 'Banco del Pacífico', 'Caja Sur', 'Banco Central Norte'];
export const ALL_COMPANIES = COMPANIES.concat(['Norte Labs', 'Casa Norte', 'Delta SAC', 'Grupo Andino', 'Pampa Foods', 'Vértice Studio', 'Río Café', 'Kallpa Salud']);

export const person = r => `${r.pick(FIRST)} ${r.pick(LAST)}`;
export const mailOf = (name, domain = 'nortelabs.example') =>
  name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, '.') + '@' + domain;
export const domainOf = company =>
  company
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '') + '.example';
export const phone = r => `+51 9${r.int(10, 99)} ${r.int(100, 999)} ${r.int(100, 999)}`;
/** Fecha ISO hace/en `h` horas (negativo = futuro). */
export const hoursAgo = h => new Date(NOW - h * H).toISOString();
export const daysAgo = d => hoursAgo(d * 24);
export const isoDay = d => new Date(NOW - d * 24 * H).toISOString().slice(0, 10);
export const dateShort = iso => new Date(iso).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });
export const dateTime = iso => new Date(iso).toLocaleString('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
export const usd = (v, dec) =>
  new Intl.NumberFormat('es', { style: 'currency', currency: 'USD', minimumFractionDigits: dec != null ? dec : Math.abs(v) < 1000 ? 2 : 0, maximumFractionDigits: dec != null ? dec : Math.abs(v) < 1000 ? 2 : 0 }).format(v);
export const nf = v => new Intl.NumberFormat('es').format(v);
export const pct = v => new Intl.NumberFormat('es', { style: 'percent', maximumFractionDigits: 1 }).format(v / 100);
export { COMPANIES, PEOPLE };
