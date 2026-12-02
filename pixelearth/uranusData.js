// High-resolution (1024x512) icy cyan zonal bands, North Polar Collar, and methane storm wisps of Uranus
export const URANUS_W = 1024;
export const URANUS_H = 512;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2D(x, y) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) ^ 0x5bf03635;
  n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
  return (n ^ (n >>> 16)) / 4294967296;
}

function valueNoise2D(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2D(xi, yi);
  const b = hash2D(xi + 1, yi);
  const c = hash2D(xi, yi + 1);
  const d = hash2D(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

// Curated discrete bright methane storm clouds seen by Hubble & JWST [latDeg, lonDeg, rLat, rLon]
const METHANE_CLOUDS = [
  [36.0, 28.0, 3.2, 8.5],
  [28.0, -72.0, 2.8, 7.0],
  [44.0, 128.0, 3.0, 9.2],
  [-32.0, -142.0, 2.6, 6.8],
  [18.0, -16.0, 2.4, 7.6],
  [-22.0, 84.0, 2.5, 6.4],
];

export function buildUranusMap() {
  const size = URANUS_W * URANUS_H;
  const band = new Float32Array(size);
  const cloud = new Float32Array(size);

  for (let y = 0; y < URANUS_H; y++) {
    const latRad = (0.5 - (y + 0.5) / URANUS_H) * Math.PI;
    const latDeg = latRad * 57.2957795;
    const sinLat = Math.sin(latRad);
    const cosLat = Math.cos(latRad);
    const rowOff = y * URANUS_W;

    for (let x = 0; x < URANUS_W; x++) {
      const lonRad = ((x + 0.5) / URANUS_W - 0.5) * Math.PI * 2;
      const lonDeg = lonRad * 57.2957795;
      const vx = cosLat * Math.sin(lonRad);
      const vy = sinLat;
      const vz = cosLat * Math.cos(lonRad);

      const n = valueNoise2D(vx * 7.5 + vz * 3.0 + 11.1, vy * 7.5 - vx * 2.4 + 6.7) - 0.5;
      const micro = valueNoise2D(vx * 22.0 + 4.2, vy * 22.0 + vz * 14.0) - 0.5;
      const fineZone = Math.sin((latDeg + n * 4.2) * 0.24) * 0.34;
      const eqGlow = -Math.exp(-Math.pow(latDeg / 16.0, 2)) * 0.22;
      const midBelt = Math.exp(-Math.pow((Math.abs(latDeg) - 28.0) / 8.0, 2)) * 0.32;

      // Distinctive Voyager/JWST North Polar Hood + bright edge Collar (~38..62N)
      let bVal = fineZone + eqGlow + midBelt + micro * 0.22;
      if (latDeg > 38) {
        const collar = Math.exp(-Math.pow((latDeg - 44.0) / 5.5, 2)) * 0.42;
        bVal -= clamp((latDeg - 38) / 34, 0, 1) * 0.68 + collar;
      } else if (latDeg < -50) {
        bVal += clamp((-latDeg - 50) / 28, 0, 1) * 0.34;
      }

      // Bright high-altitude methane wispy storm arcs & spots
      const cSpot = valueNoise2D(lonRad * 5.2 + vx * 3.4 + 23.0, latDeg * 0.45 + 14.0);
      let cVal = 0;
      if (cSpot > 0.70 && Math.abs(latDeg) > 12 && Math.abs(latDeg) < 62) {
        cVal = clamp((cSpot - 0.70) * 3.5, 0, 1);
      }

      for (let i = 0; i < METHANE_CLOUDS.length; i++) {
        const [mLat, mLon, rLat, rLon] = METHANE_CLOUDS[i];
        let dl = lonDeg - mLon;
        if (dl > 180) dl -= 360;
        if (dl < -180) dl += 360;
        const r = Math.hypot(dl / rLon, (latDeg - mLat) / rLat);
        if (r < 1.0) {
          cVal = Math.max(cVal, clamp(1 - r * 0.8 + micro * 0.35, 0, 1));
        }
      }

      const idx = rowOff + x;
      band[idx] = clamp(bVal, -1, 1);
      cloud[idx] = cVal;
    }
  }

  return { band, cloud, width: URANUS_W, height: URANUS_H };
}
