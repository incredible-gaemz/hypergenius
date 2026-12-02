// High-resolution (1024x512) procedural atmospheric bands, festoons, White Ovals, and Great Red Spot of Jupiter
export const JUPITER_W = 1024;
export const JUPITER_H = 512;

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

function fbm3D(vx, vy, vz) {
  const n1 = valueNoise2D(vx * 4.5 + vz * 2.5 + 11.2, vy * 8.5 - vz * 1.8 + 4.1);
  const n2 = valueNoise2D(vx * 11.0 - vy * 3.2 + 27.4, vz * 11.0 + vx * 4.6 + 18.7);
  const n3 = valueNoise2D(vy * 22.0 + vz * 9.0 + 49.0, vx * 22.0 - vy * 6.4 + 31.3);
  return n1 * 0.52 + n2 * 0.32 + n3 * 0.16;
}

// Jovian zonal latitude bands profile [-90..+90 deg] -> belt intensity (-1 cream zone .. +1 dark brown belt)
function bandProfile(latDeg, wave) {
  const l = latDeg + wave * 3.4;
  // North/South Polar Regions (> 58 deg) -> cool muted dusky hood
  if (Math.abs(l) > 58) {
    return 0.35 + (Math.abs(l) - 58) * 0.015;
  }
  // North & South Equatorial Belts (NEB: +7..+19, SEB: -21..-8)
  const neb = Math.exp(-Math.pow((l - 13.5) / 5.5, 2));
  const seb = Math.exp(-Math.pow((l + 15.0) / 6.2, 2));
  // North & South Temperate Belts
  const ntb = Math.exp(-Math.pow((l - 29.0) / 3.4, 2)) * 0.72;
  const stb = Math.exp(-Math.pow((l + 30.0) / 3.6, 2)) * 0.76;
  const nntb = Math.exp(-Math.pow((l - 43.0) / 3.2, 2)) * 0.55;
  const sstb = Math.exp(-Math.pow((l + 44.0) / 3.5, 2)) * 0.58;

  // Bright zones in between belts
  const ez = Math.exp(-Math.pow(l / 6.2, 2)) * 0.85;
  const ntz = Math.exp(-Math.pow((l - 22.5) / 4.2, 2)) * 0.78;
  const stz = Math.exp(-Math.pow((l + 23.0) / 4.2, 2)) * 0.75;

  return clamp((neb + seb + ntb + stb + nntb + sstb) - (ez + ntz + stz), -1, 1);
}

// Oval storms [latDeg, lonDeg, rLat, rLon, type] (type 2 = Great Red Spot, 1 = White Oval BA/string)
const STORMS = [
  [-21.5, 32.0, 6.8, 13.5, 2],   // Great Red Spot (oval collar & red anticyclone!)
  [-32.5, -18.0, 3.2, 5.2, 1],   // Oval BA (Red Spot Jr / White Oval)
  [-33.5, 86.0, 2.5, 4.0, 1],    // Southern String of Pearls white ovals
  [-34.0, 118.0, 2.4, 3.8, 1],
  [-33.0, 152.0, 2.5, 4.0, 1],
  [-33.5, -112.0, 2.5, 4.0, 1],
  [21.0, -68.0, 2.8, 5.0, 1],    // Northern bright barge/oval
];

export function buildJupiterMap() {
  const size = JUPITER_W * JUPITER_H;
  // band: -1..+1 (cream zone to dark belt), storm: 0..1 (GRS/white storms), festoon: 0..1 (bluish plumes)
  const band = new Float32Array(size);
  const storm = new Float32Array(size);
  const festoon = new Float32Array(size);

  for (let y = 0; y < JUPITER_H; y++) {
    const latRad = (0.5 - (y + 0.5) / JUPITER_H) * Math.PI;
    const latDeg = latRad * 57.2957795;
    const sinLat = Math.sin(latRad);
    const cosLat = Math.cos(latRad);
    const rowOff = y * JUPITER_W;

    for (let x = 0; x < JUPITER_W; x++) {
      const lonRad = ((x + 0.5) / JUPITER_W - 0.5) * Math.PI * 2;
      const lonDeg = lonRad * 57.2957795;

      const vx = cosLat * Math.sin(lonRad);
      const vy = sinLat;
      const vz = cosLat * Math.cos(lonRad);

      // Zonal streaky shear + Kelvin-Helmholtz wave ripples along belt boundaries
      const stretchLon = lonRad * 3.0;
      const shearNoise = valueNoise2D(stretchLon + vx * 3.0 + 12.0, latDeg * 0.25 + 8.0) - 0.5;
      const fineEddy = fbm3D(vx * 2.2, vy * 4.5, vz * 2.2) - 0.5;

      let b = bandProfile(latDeg, shearNoise * 1.45 + fineEddy * 0.9);
      b = clamp(b + fineEddy * 0.38, -1, 1);

      // Equatorial Zone blue-grey hot spots / trailing festoons just south of NEB (~3..8 deg)
      let fVal = 0;
      if (latDeg > 1.5 && latDeg < 9.5) {
        const festWave = Math.sin(lonRad * 11.0 + shearNoise * 4.0);
        if (festWave > 0.35) {
          const latMask = Math.exp(-Math.pow((latDeg - 5.2 + (festWave - 0.35) * 3.0) / 2.2, 2));
          fVal = clamp((festWave - 0.35) * 1.6 * latMask, 0, 1);
        }
      }

      // Stamp Storms (Great Red Spot + White Ovals)
      let sVal = 0;
      for (let i = 0; i < STORMS.length; i++) {
        const [sLat, sLon, rLat, rLon, type] = STORMS[i];
        let dl = lonDeg - sLon;
        if (dl > 180) dl -= 360;
        if (dl < -180) dl += 360;
        const dlat = latDeg - sLat;
        if (Math.abs(dlat) > rLat * 1.6 || Math.abs(dl) > rLon * 1.6) continue;

        const r = Math.hypot(dl / rLon, dlat / rLat);
        if (type === 2) {
          // Great Red Spot: bright cream collar ring around oval brick-red swirling vortex!
          if (r < 1.38) {
            if (r < 0.88) {
              // Inside red vortex with subtle spiral eddy ring
              const swirl = Math.sin(r * 10.0 + Math.atan2(dlat / rLat, dl / rLon) * 2.0) * 0.14;
              sVal = clamp(0.76 + swirl + (1 - r / 0.88) * 0.24, 0.55, 1.0);
            } else {
              // Bright cream hollow surrounding GRS
              const ringT = (r - 0.88) / 0.5;
              b = clamp(b - (1 - ringT) * 1.15, -1, 1);
            }
          }
        } else if (r < 1.05) {
          // Bright White Oval storm
          b = clamp(b - (1 - r / 1.05) * 1.1, -1, 1);
        }
      }

      const idx = rowOff + x;
      band[idx] = b;
      storm[idx] = sVal;
      festoon[idx] = fVal;
    }
  }

  return { band, storm, festoon, width: JUPITER_W, height: JUPITER_H };
}
