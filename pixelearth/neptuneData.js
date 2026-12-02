// High-resolution (1024x512) supersonic cobalt cloud belts, Great Dark Spot vortex, Scooter & stretched cirrus of Neptune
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

      const wave = valueNoise2D(lonRad * 4.5 + vx * 2.8 + 9.2, latDeg * 0.30 + 5.1) - 0.5;
      const micro = valueNoise2D(vx * 22.0 + 21.4, vy * 22.0 - vz * 11.1) - 0.5;
      const filament = Math.sin(latDeg * 0.52 + wave * 3.8 + lonRad * 2.0) * 0.16;

      // Deep oceanic cobalt zonal banding + crisp supersonic wind striations
      const bandSig = Math.sin((latDeg + wave * 4.5) * 0.18) * 0.54 + micro * 0.30 + filament;
      const southDeep = Math.exp(-Math.pow((latDeg + 20) / 14, 2)) * 0.36;
      const eqBright = -Math.exp(-Math.pow(latDeg / 7.5, 2)) * 0.32;
      const polarDark = Math.abs(latDeg) > 60 ? (Math.abs(latDeg) - 60) * 0.025 : 0;

      let bVal = clamp(bandSig + southDeep + eqBright + polarDark, -1, 1);

      // Supersonic stretched methane ice cirrus ribbons (~16N, ~12S, ~26S, ~48S)
      let cVal = 0;
      const streakNoise = valueNoise2D(lonRad * 3.8 + vx * 2.2 + 41.0, latDeg * 1.15 + 7.2);
      const ribbonLat = Math.sin(latDeg * 0.36 + wave * 2.5);
      if (streakNoise > 0.68 && ribbonLat > 0.2 && Math.abs(latDeg) < 60) {
        cVal = clamp((streakNoise - 0.68) * 3.4, 0, 1);
      }

      // Great Dark Spot (~20S, 24E) with vortex collar & bright companion cirrus clouds
      let sVal = 0;
      let dl = lonDeg - 24.0;
      if (dl > 180) dl -= 360;
      if (dl < -180) dl += 360;
      const gdsDist = Math.hypot(dl / 14.5, (latDeg + 20.0) / 8.0) + (wave * 0.08);
      if (gdsDist < 1.32) {
        if (gdsDist < 0.94) {
          const swirl = Math.sin(gdsDist * 11.0 + Math.atan2((latDeg + 20) / 8.0, dl / 14.5) * 2.0) * 0.14;
          sVal = clamp(1 - gdsDist / 0.94 + 0.38 + swirl, 0, 1);
        } else {
          // Pale bright vortex shear collar rim
          bVal = clamp(bVal - (1 - (gdsDist - 0.94) / 0.38) * 0.45, -1, 1);
        }
        // Bright icy white companion cloud tucked along north-eastern rim + tail
        if (latDeg > -19.0 && latDeg < -10.0 && dl > -8 && dl < 16 && gdsDist > 0.70) {
          cVal = Math.max(cVal, clamp(1 - Math.abs(gdsDist - 0.96) * 3.0, 0, 1));
        }
      }

      // "Scooter" bright cloud (~41.5S, -18 lon) & Dark Spot 2 (~52S, 145E) + bright southern eye cloud
      let dlS = lonDeg - (-18.0);
      if (dlS > 180) dlS -= 360;
      if (dlS < -180) dlS += 360;
      const scootDist = Math.hypot(dlS / 7.2, (latDeg + 41.5) / 3.4);
      if (scootDist < 1.0) {
        cVal = Math.max(cVal, 1 - scootDist * 0.65);
      }

      let dl2 = lonDeg - 145.0;
      if (dl2 > 180) dl2 -= 360;
      if (dl2 < -180) dl2 += 360;
      const ds2Dist = Math.hypot(dl2 / 9.2, (latDeg + 52.0) / 5.5);
      if (ds2Dist < 1.0) {
        sVal = Math.max(sVal, 0.80 * (1 - ds2Dist * 0.55));
        if (ds2Dist < 0.32) cVal = Math.max(cVal, 0.65); // Bright core spot inside DS2
      }

      const idx = rowOff + x;
      band[idx] = bVal;
      spot[idx] = sVal;
      cirrus[idx] = cVal;
    }
  }

  return { band, spot, cirrus, width: NEPTUNE_W, height: NEPTUNE_H };
}
