// High-resolution (1024x512) active sunspot groups, umbra/penumbra, and faculae bright regions of the Sun
export const SUN_W = 1024;
export const SUN_H = 512;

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

export function buildSunMap() {
  const size = SUN_W * SUN_H;
  const spot = new Float32Array(size);    // >0.65 = dark umbra, 0.25..0.65 = penumbra filament
  const facula = new Float32Array(size);  // Bright blazing magnetic flare / plage ribbons

  const rowSinLat = new Float32Array(SUN_H);
  const rowCosLat = new Float32Array(SUN_H);
  const colLonD = new Float32Array(SUN_W);

  for (let y = 0; y < SUN_H; y++) {
    const lat = (0.5 - (y + 0.5) / SUN_H) * Math.PI;
    rowSinLat[y] = Math.sin(lat);
    rowCosLat[y] = Math.cos(lat);
  }
  for (let x = 0; x < SUN_W; x++) {
    colLonD[x] = ((x + 0.5) / SUN_W - 0.5) * 360;
  }

  // Generate magnetic sunspot groups along active solar butterfly belts (~+/- 8..28 deg)
  let seed = 577800;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const deg2rad = Math.PI / 180;

  // Curated prominent active region clusters + smaller pores
  const regions = [
    [16.0, 22.0, 6.2],
    [-19.5, -18.0, 7.0],
    [12.0, 88.0, 5.4],
    [-14.0, 134.0, 5.8],
    [22.0, -112.0, 5.0],
    [-24.0, -76.0, 4.6],
    [9.5, -162.0, 5.2],
  ];
  for (let i = 0; i < 16; i++) {
    const hemi = rand() > 0.5 ? 1 : -1;
    regions.push([hemi * (7 + rand() * 24), (rand() - 0.5) * 350, 2.2 + rand() * 2.8]);
  }

  for (const [rLatD, rLonD, rSize] of regions) {
    // Each bipolar sunspot region has a leading large spot, trailing secondary spots & bright plage halo
    const spotsInGroup = [
      [rLatD, rLonD, rSize],
      [rLatD + (rand() - 0.5) * 3.5, rLonD + rSize * 1.45, rSize * 0.62],
      [rLatD - (rand() - 0.5) * 3.0, rLonD + rSize * 0.85, rSize * 0.42],
    ];

    // Plage / bright flare ribbon enclosing the active magnetic region
    const pLat = rLatD * deg2rad;
    const pLon = rLonD * deg2rad;
    const pRad = rSize * 2.5 * deg2rad;
    const sinPL = Math.sin(pLat);
    const cosPL = Math.cos(pLat);
    const dLonB = Math.min(Math.PI, pRad / Math.max(0.25, cosPL));

    const minY = Math.max(0, Math.floor((0.5 - (pLat + pRad) / Math.PI) * SUN_H));
    const maxY = Math.min(SUN_H - 1, Math.ceil((0.5 - (pLat - pRad) / Math.PI) * SUN_H));
    const lonCells = Math.ceil((dLonB / (Math.PI * 2)) * SUN_W) + 2;
    const centerX = Math.floor((pLon / (Math.PI * 2) + 0.5) * SUN_W);

    for (let y = minY; y <= maxY; y++) {
      const sL = rowSinLat[y];
      const cL = rowCosLat[y];
      const rowOff = y * SUN_W;
      for (let ox = -lonCells; ox <= lonCells; ox++) {
        const x = ((centerX + ox) % SUN_W + SUN_W) % SUN_W;
        const dLon = colLonD[x] * deg2rad - pLon;
        const cosD = clamp(sL * sinPL + cL * cosPL * Math.cos(dLon), -1, 1);
        const dist = Math.acos(cosD);
        if (dist > pRad) continue;

        const n = valueNoise2D(x * 0.14 + 3.1, y * 0.14 + 9.2);
        const filament = Math.max(0, 1 - Math.abs(n * 2 - 1) * 2.2);
        const falloff = Math.max(0, 1 - dist / pRad);
        const idx = rowOff + x;
        facula[idx] = Math.max(facula[idx], clamp(filament * falloff * 1.45, 0, 1));
      }
    }

    for (const [sLatD, sLonD, radD] of spotsInGroup) {
      const sLat = sLatD * deg2rad;
      const sLon = sLonD * deg2rad;
      const rad = radD * deg2rad;
      const maxR = rad * 1.55;
      const sinSL = Math.sin(sLat);
      const cosSL = Math.cos(sLat);
      const dLonS = Math.min(Math.PI, maxR / Math.max(0.25, cosSL));

      const sMinY = Math.max(0, Math.floor((0.5 - (sLat + maxR) / Math.PI) * SUN_H));
      const sMaxY = Math.min(SUN_H - 1, Math.ceil((0.5 - (sLat - maxR) / Math.PI) * SUN_H));
      const sLonCells = Math.ceil((dLonS / (Math.PI * 2)) * SUN_W) + 2;
      const sCenterX = Math.floor((sLon / (Math.PI * 2) + 0.5) * SUN_W);

      for (let y = sMinY; y <= sMaxY; y++) {
        const sL = rowSinLat[y];
        const cL = rowCosLat[y];
        const rowOff = y * SUN_W;
        for (let ox = -sLonCells; ox <= sLonCells; ox++) {
          const x = ((sCenterX + ox) % SUN_W + SUN_W) % SUN_W;
          const dLon = colLonD[x] * deg2rad - sLon;
          const cosD = clamp(sL * sinSL + cL * cosSL * Math.cos(dLon), -1, 1);
          const dist = Math.acos(cosD);
          if (dist > maxR) continue;

          const rn = dist / rad;
          const ang = Math.atan2(y - (sMinY + sMaxY) * 0.5, ox);
          const penFibril = (Math.sin(ang * 14 + valueNoise2D(x * 0.25, y * 0.25) * 4) * 0.5 + 0.5) * 0.16;
          const sVal = clamp((1.3 - rn) + penFibril, 0, 1);
          const idx = rowOff + x;
          if (sVal > spot[idx]) spot[idx] = sVal;
        }
      }
    }
  }

  return { spot, facula, width: SUN_W, height: SUN_H };
}
