// High-resolution (1024x512) atmospheric bands, storms, and north polar hexagon of Saturn
export const SATURN_W = 1024;
export const SATURN_H = 512;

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

export function buildSaturnMap() {
  const size = SATURN_W * SATURN_H;
  const band = new Float32Array(size);
  const polar = new Float32Array(size);

  for (let y = 0; y < SATURN_H; y++) {
    const latRad = (0.5 - (y + 0.5) / SATURN_H) * Math.PI;
    const latDeg = latRad * 57.2957795;
    const sinLat = Math.sin(latRad);
    const cosLat = Math.cos(latRad);
    const rowOff = y * SATURN_W;

    for (let x = 0; x < SATURN_W; x++) {
      const lonRad = ((x + 0.5) / SATURN_W - 0.5) * Math.PI * 2;
      const vx = cosLat * Math.sin(lonRad);
      const vy = sinLat;
      const vz = cosLat * Math.cos(lonRad);

      // Subtle silky zonal flow ripples (softer contrast than Jupiter)
      const ripple = valueNoise2D(lonRad * 3.5 + vx * 2.5 + 14.0, latDeg * 0.22 + 3.0) - 0.5;
      const micro = valueNoise2D(vx * 14.0 + 31.2, vy * 14.0 - vz * 8.4) - 0.5;
      const l = latDeg + ripple * 2.0;

      // Multi-belt creamy gold -> muted amber honey bands
      const eqZone = Math.exp(-Math.pow(l / 11.0, 2)) * 0.85;
      const neb = Math.exp(-Math.pow((l - 17.5) / 6.2, 2)) * 0.65;
      const seb = Math.exp(-Math.pow((l + 18.0) / 6.5, 2)) * 0.68;
      const ntb = Math.exp(-Math.pow((l - 34.0) / 5.0, 2)) * 0.52;
      const stb = Math.exp(-Math.pow((l + 35.0) / 5.2, 2)) * 0.55;
      const ntz = Math.exp(-Math.pow((l - 25.5) / 4.0, 2)) * 0.42;
      const stz = Math.exp(-Math.pow((l + 26.5) / 4.2, 2)) * 0.44;
      const subPol = Math.exp(-Math.pow((Math.abs(l) - 52.0) / 8.0, 2)) * 0.62;

      let bVal = (neb + seb + ntb + stb + subPol) - (eqZone + ntz + stz) + micro * 0.24;

      // Occasional pale Great White Spot ribbon storm at +33N
      let dl = lonRad - 0.65;
      if (dl > Math.PI) dl -= Math.PI * 2;
      if (dl < -Math.PI) dl += Math.PI * 2;
      const spotR = Math.hypot(dl / 0.16, (latDeg - 33.0) / 3.8);
      if (spotR < 1.0) {
        bVal -= (1 - spotR) * 0.85;
      }

      // Saturn's iconic North Polar Hexagon vortex wave (~74-78 deg N) & south polar hood
      let pVal = 0;
      const hexRadius = 75.5 + Math.cos(lonRad * 6.0) * 2.1;
      if (latDeg > hexRadius) {
        pVal = clamp((latDeg - hexRadius) / 5.5 + 0.45, 0, 1);
      } else if (latDeg < -72.0) {
        pVal = clamp((-latDeg - 72.0) / 9.0 + 0.3, 0, 1);
      }

      const idx = rowOff + x;
      band[idx] = clamp(bVal, -1, 1);
      polar[idx] = pVal;
    }
  }

  return { band, polar, width: SATURN_W, height: SATURN_H };
}
