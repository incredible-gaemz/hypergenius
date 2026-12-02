// High-resolution (1024x512) cobalt-blue cloud belts, Great Dark Spot, Scooter, and cirrus streaks of Neptune
export const NEPTUNE_W = 1024;
export const NEPTUNE_H = 512;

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

export function buildNeptuneMap() {
  const size = NEPTUNE_W * NEPTUNE_H;
  const band = new Float32Array(size);
  const spot = new Float32Array(size);
  const cirrus = new Float32Array(size);

  for (let y = 0; y < NEPTUNE_H; y++) {
    const latRad = (0.5 - (y + 0.5) / NEPTUNE_H) * Math.PI;
    const latDeg = latRad * 57.2957795;
    const sinLat = Math.sin(latRad);
    const cosLat = Math.cos(latRad);
    const rowOff = y * NEPTUNE_W;

    for (let x = 0; x < NEPTUNE_W; x++) {
      const lonRad = ((x + 0.5) / NEPTUNE_W - 0.5) * Math.PI * 2;
      const lonDeg = lonRad * 57.2957795;

      const vx = cosLat * Math.sin(lonRad);
      const vy = sinLat;
      const vz = cosLat * Math.cos(lonRad);

      const wave = valueNoise2D(lonRad * 3.8 + vx * 2.5 + 9.2, latDeg * 0.24 + 5.1) - 0.5;
      const micro = valueNoise2D(vx * 16.0 + 21.4, vy * 16.0 - vz * 9.1) - 0.5;

      // Deep oceanic cobalt zonal banding (equator & mid-southern bright band, darker polar cap)
      const bandSig = Math.sin((latDeg + wave * 4.5) * 0.16) * 0.52 + micro * 0.26;
      const southDeep = Math.exp(-Math.pow((latDeg + 20) / 14, 2)) * 0.35;
      const polarDark = Math.abs(latDeg) > 62 ? (Math.abs(latDeg) - 62) * 0.025 : 0;

      let bVal = clamp(bandSig + southDeep + polarDark, -1, 1);

      // High-speed stretched methane ice cirrus streaks (~18N, ~22S, ~48S)
      let cVal = 0;
      const streakNoise = valueNoise2D(lonRad * 4.2 + vx * 1.8 + 41.0, latDeg * 0.85 + 7.2);
      if (streakNoise > 0.71 && Math.abs(latDeg) < 60 && Math.abs(latDeg) > 6) {
        cVal = clamp((streakNoise - 0.71) * 3.4, 0, 1);
      }

      // Great Dark Spot (~20S, 24E) + Bright Companion Cirrus on upper rim
      let sVal = 0;
      let dl = lonDeg - 24.0;
      if (dl > 180) dl -= 360;
      if (dl < -180) dl += 360;
      const gdsDist = Math.hypot(dl / 14.5, (latDeg + 20.0) / 8.0);
      if (gdsDist < 1.25) {
        if (gdsDist < 0.92) {
          sVal = clamp(1 - gdsDist / 0.92 + 0.35, 0, 1);
        }
        // Bright icy white companion cloud tucked along north-eastern rim
        if (latDeg > -18.5 && latDeg < -10.5 && dl > -6 && dl < 14 && gdsDist > 0.72) {
          cVal = Math.max(cVal, clamp(1 - Math.abs(gdsDist - 0.96) * 3.2, 0, 1));
        }
      }

      // "Scooter" bright triangular cloud (~42S, -18 lon) + Dark Spot 2 (~54S, 145E)
      let dlS = lonDeg - (-18.0);
      if (dlS > 180) dlS -= 360;
      if (dlS < -180) dlS += 360;
      const scootDist = Math.hypot(dlS / 6.5, (latDeg + 41.5) / 3.2);
      if (scootDist < 1.0) {
        cVal = Math.max(cVal, 1 - scootDist * 0.7);
      }

      let dl2 = lonDeg - 145.0;
      if (dl2 > 180) dl2 -= 360;
      if (dl2 < -180) dl2 += 360;
      const ds2Dist = Math.hypot(dl2 / 9.0, (latDeg + 52.0) / 5.5);
      if (ds2Dist < 1.0) {
        sVal = Math.max(sVal, 0.75 * (1 - ds2Dist * 0.6));
      }

      const idx = rowOff + x;
      band[idx] = bVal;
      spot[idx] = sVal;
      cirrus[idx] = cVal;
    }
  }

  return { band, spot, cirrus, width: NEPTUNE_W, height: NEPTUNE_H };
}
