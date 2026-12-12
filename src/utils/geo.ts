/**
 * Proyección Web Mercator (la de OpenStreetMap y casi todos los mapas de teselas).
 * Coordenadas «de mundo» en píxeles para un zoom dado: el mundo mide 256·2^z px.
 */
export const TILE = 256;
const MAX_LAT = 85.05112878;

export function worldSize(zoom: number): number {
  return TILE * Math.pow(2, zoom);
}

export function project(lat: number, lng: number, zoom: number): { x: number; y: number } {
  const ws = worldSize(zoom);
  const la = Math.max(-MAX_LAT, Math.min(MAX_LAT, lat));
  const s = Math.sin((la * Math.PI) / 180);
  return {
    x: ((lng + 180) / 360) * ws,
    y: (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * ws,
  };
}

export function unproject(x: number, y: number, zoom: number): { lat: number; lng: number } {
  const ws = worldSize(zoom);
  const lng = (x / ws) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * y) / ws;
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return { lat: Math.max(-MAX_LAT, Math.min(MAX_LAT, lat)), lng: wrapLng(lng) };
}

export function wrapLng(lng: number): number {
  const w = ((((lng + 180) % 360) + 360) % 360) - 180;
  return w === -180 && lng > 0 ? 180 : w;
}

/** "lat,lng" o [lat, lng] → { lat, lng } (null si no es válido). */
export function parseLatLng(v: unknown): { lat: number; lng: number } | null {
  let a: any = v;
  if (typeof v === 'string') {
    const s = v.trim();
    if (s.charAt(0) === '[') {
      try {
        a = JSON.parse(s);
      } catch (e) {
        return null;
      }
    } else a = s.split(',');
  }
  if (!Array.isArray(a) || a.length < 2) return null;
  const lat = Number(a[0]);
  const lng = Number(a[1]);
  if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { lat, lng };
}

/** Zoom y centro que encuadran todos los puntos en un rectángulo de w×h px con margen. */
export function fitBounds(points: Array<{ lat: number; lng: number }>, w: number, h: number, pad = 48, maxZoom = 16): { lat: number; lng: number; zoom: number } | null {
  if (!points.length || !w || !h) return null;
  if (points.length === 1) return { lat: points[0].lat, lng: points[0].lng, zoom: Math.min(maxZoom, 14) };
  let minLat = 90,
    maxLat = -90,
    minLng = 180,
    maxLng = -180;
  points.forEach(p => {
    minLat = Math.min(minLat, p.lat);
    maxLat = Math.max(maxLat, p.lat);
    minLng = Math.min(minLng, p.lng);
    maxLng = Math.max(maxLng, p.lng);
  });
  let zoom = maxZoom;
  for (; zoom > 1; zoom--) {
    const a = project(maxLat, minLng, zoom);
    const b = project(minLat, maxLng, zoom);
    if (b.x - a.x <= w - pad * 2 && b.y - a.y <= h - pad * 2) break;
  }
  const a = project(maxLat, minLng, zoom);
  const b = project(minLat, maxLng, zoom);
  const c = unproject((a.x + b.x) / 2, (a.y + b.y) / 2, zoom);
  return { lat: c.lat, lng: c.lng, zoom };
}

/** Distancia aproximada en metros (haversine). */
export function distance(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371000;
  const toR = (d: number) => (d * Math.PI) / 180;
  const dLat = toR(b.lat - a.lat);
  const dLng = toR(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Superficie aproximada de un polígono pequeño (ciudad, distrito), en km². */
export function areaKm2(points: Array<{ lat: number; lng: number }>): number {
  if (points.length < 3) return 0;
  const lat0 = (points.reduce((s, p) => s + p.lat, 0) / points.length) * (Math.PI / 180);
  const xy = points.map(p => ({ x: p.lng * 111.32 * Math.cos(lat0), y: p.lat * 110.574 }));
  let a = 0;
  for (let i = 0; i < xy.length; i++) {
    const j = (i + 1) % xy.length;
    a += xy[i].x * xy[j].y - xy[j].x * xy[i].y;
  }
  return Math.abs(a) / 2;
}
