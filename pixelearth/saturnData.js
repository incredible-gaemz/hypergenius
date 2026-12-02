// High-resolution (1024x512) atmospheric bands, Ribbon Wave, Great White Spot, and North Polar Hexagon of Saturn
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

      const ripple = valueNoise2D(lonRad * 4.2 + vx * 2.8 + 14.0, latDeg * 0.28 + 3.0) - 0.5;
      const micro = valueNoise2D(vx * 20.0 + 31.2, vy * 20.0 - vz * 10.4) - 0.5;
      // Planetary wavy ribbon jet at ~+47 deg N
      const ribbonLat = latDeg + ripple * 2.2 + Math.exp(-Math.pow((latDeg - 47) / 6, 2)) * Math.sin(lonRad * 5.0) * 1.8;

      const eqZone = Math.exp(-Math.pow(ribbonLat / 10.5, 2)) * 0.88;
      const neb = Math.exp(-Math.pow((ribbonLat - 17.5) / 5.8, 2)) * 0.68;
      const seb = Math.exp(-Math.pow((ribbonLat + 18.0) / 6.0, 2)) * 0.70;
      const ntb = Math.exp(-Math.pow((ribbonLat - 34.0) / 4.8, 2)) * 0.56;
      const stb = Math.exp(-Math.pow((ribbonLat + 35.0) / 5.0, 2)) * 0.58;
      const ntz = Math.exp(-Math.pow((ribbonLat - 25.5) / 3.8, 2)) * 0.45;
      const stz = Math.exp(-Math.pow((ribbonLat + 26.5) / 4.0, 2)) * 0.46;
      const subPol = Math.exp(-Math.pow((Math.abs(ribbonLat) - 52.0) / 7.5, 2)) * 0.65;
      const fineFilament = Math.sin(ribbonLat * 0.95 + ripple * 3.5) * 0.14;

      let bVal = (neb + seb + ntb + stb + subPol) - (eqZone + ntz + stz) + micro * 0.28 + fineFilament;

      // Pale Great White Spot storm ribbon at +33N
      let dl = lonRad - 0.65;
      if (dl > Math.PI) dl -= Math.PI * 2;
      if (dl < -Math.PI) dl += Math.PI * 2;
      const spotR = Math.hypot(dl / 0.22, (latDeg - 33.0) / 4.2);
      if (spotR < 1.0) {
        bVal -= (1 - spotR) * 0.95;
      }

      // Saturn's iconic North Polar Hexagon vortex wave (~74-78 deg N) + central eye swirl
      let pVal = 0;
      const hexRadius = 75.5 + Math.cos(lonRad * 6.0) * 2.2;
      if (latDeg > hexRadius) {
        const edgeBand = Math.abs(latDeg - hexRadius) < 1.6 ? 0.32 : 0;
        pVal = clamp((latDeg - hexRadius) / 5.0 + 0.48 - edgeBand, 0, 1);
      } else if (latDeg < -72.0) {
        pVal = clamp((-latDeg - 72.0) / 8.5 + 0.34, 0, 1);
      }

      const idx = rowOff + x;
      band[idx] = clamp(bVal, -1, 1);
      polar[idx] = pVal;
    }
  }

  return { band, polar, width: SATURN_W, height: SATURN_H };
}
