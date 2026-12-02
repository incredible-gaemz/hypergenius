// High-resolution (1024x512) icy cyan atmospheric bands, polar hood, and bright methane clouds of Uranus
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
      const vx = cosLat * Math.sin(lonRad);
      const vy = sinLat;
      const vz = cosLat * Math.cos(lonRad);

      const n = valueNoise2D(vx * 7.5 + vz * 3.0 + 11.1, vy * 7.5 - vx * 2.4 + 6.7) - 0.5;
      const micro = valueNoise2D(vx * 18.0 + 4.2, vy * 18.0 + vz * 12.0) - 0.5;

      // Subtle icy aquamarine zonal striping + brighter polar hood (north/south asymmetry like Voyager/JWST)
      let bVal = Math.sin((latDeg + n * 4.5) * 0.14) * 0.28 + micro * 0.18;
      if (latDeg > 42) {
        // Bright pale polar cap hood
        bVal -= clamp((latDeg - 42) / 36, 0, 1) * 0.65;
      } else if (latDeg < -55) {
        bVal += clamp((-latDeg - 55) / 30, 0, 1) * 0.25;
      }

      // Bright high-altitude methane storm flecks (bright wispy spots around mid-latitudes)
      const cSpot = valueNoise2D(lonRad * 4.8 + vx * 3.2 + 23.0, latDeg * 0.35 + 14.0);
      let cVal = 0;
      if (cSpot > 0.72 && Math.abs(latDeg) > 15 && Math.abs(latDeg) < 62) {
        cVal = clamp((cSpot - 0.72) * 3.6, 0, 1);
      }

      const idx = rowOff + x;
      band[idx] = clamp(bVal, -1, 1);
      cloud[idx] = cVal;
    }
  }

  return { band, cloud, width: URANUS_W, height: URANUS_H };
}
