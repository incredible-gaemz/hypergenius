// Dedicated high-resolution (1024x512) procedural maps for the TRAPPIST-1 ultra-cool red dwarf system
export const T1_W = 1024;
export const T1_H = 512;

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

function fbm3D(vx, vy, vz, scale = 1.0) {
  const s = scale;
  const n1 = valueNoise2D(vx * 4.8 * s + vz * 2.6 * s + 5.1, vy * 4.8 * s - vz * 2.1 * s + 11.7);
  const n2 = valueNoise2D(vx * 11.0 * s - vy * 3.8 * s + 23.4, vz * 11.0 * s + vx * 4.4 * s + 7.2);
  const n3 = valueNoise2D(vy * 24.0 * s + vz * 7.5 * s + 47.0, vx * 24.0 * s - vy * 6.5 * s + 19.8);
  const n4 = valueNoise2D(vx * 48.0 * s + vy * 15.0 * s + 81.2, vz * 48.0 * s - vx * 14.0 * s + 33.1);
  return n1 * 0.45 + n2 * 0.28 + n3 * 0.17 + n4 * 0.10;
}

function stampCraters(elev, rowSinLat, rowCosLat, colLonD, count, seedStart, callback = null) {
  let seed = seedStart;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const deg2rad = Math.PI / 180;

  for (let i = 0; i < count; i++) {
    const cLat = Math.asin(rand() * 1.9 - 0.95);
    const cLon = (rand() - 0.5) * Math.PI * 1.96;
    const radDeg = rand() > 0.87 ? 4.4 + rand() * 4.2 : rand() > 0.45 ? 2.0 + rand() * 2.2 : 1.0 + rand() * 1.0;
    const rad = radDeg * deg2rad;
    const maxR = rad * 1.48;
    const sinCL = Math.sin(cLat);
    const cosCL = Math.cos(cLat);
    const dLonB = Math.min(Math.PI, maxR / Math.max(0.22, cosCL));

    const minY = Math.max(0, Math.floor((0.5 - (cLat + maxR) / Math.PI) * T1_H));
    const maxY = Math.min(T1_H - 1, Math.ceil((0.5 - (cLat - maxR) / Math.PI) * T1_H));
    const lonCells = Math.ceil((dLonB / (Math.PI * 2)) * T1_W) + 2;
    const centerX = Math.floor((cLon / (Math.PI * 2) + 0.5) * T1_W);

    for (let y = minY; y <= maxY; y++) {
      const sL = rowSinLat[y];
      const cL = rowCosLat[y];
      const rowOff = y * T1_W;
      for (let ox = -lonCells; ox <= lonCells; ox++) {
        const x = ((centerX + ox) % T1_W + T1_W) % T1_W;
        const dLon = colLonD[x] * deg2rad - cLon;
        const cosD = clamp(sL * sinCL + cL * cosCL * Math.cos(dLon), -1, 1);
        const dist = Math.acos(cosD);
        if (dist > maxR) continue;
        const rn = dist / rad;
        const idx = rowOff + x;
        if (rn < 1.0) {
          elev[idx] = clamp(elev[idx] - (0.14 + radDeg * 0.014) * (1 - rn * rn), 0.04, 1.0);
          if (radDeg > 4.0 && rn < 0.24) {
            elev[idx] = clamp(elev[idx] + 0.09 * (1 - rn / 0.24), 0.04, 1.0);
          }
          if (callback) callback(idx, rn, true);
        } else {
          const t = (rn - 1.0) / 0.48;
          const rim = Math.exp(-t * t * 5.0);
          elev[idx] = clamp(elev[idx] + 0.11 * rim, 0.04, 1.0);
          if (callback) callback(idx, rn, false);
        }
      }
    }
  }
}

function makeTrigTables() {
  const rowSinLat = new Float32Array(T1_H);
  const rowCosLat = new Float32Array(T1_H);
  const rowLatD = new Float32Array(T1_H);
  const colLonD = new Float32Array(T1_W);
  const colCosLon = new Float32Array(T1_W);
  const colSinLon = new Float32Array(T1_W);
  for (let y = 0; y < T1_H; y++) {
    const lat = (0.5 - (y + 0.5) / T1_H) * Math.PI;
    rowSinLat[y] = Math.sin(lat);
    rowCosLat[y] = Math.cos(lat);
    rowLatD[y] = lat * 57.2957795;
  }
  for (let x = 0; x < T1_W; x++) {
    const lon = ((x + 0.5) / T1_W - 0.5) * Math.PI * 2;
    colLonD[x] = lon * 57.2957795;
    colCosLon[x] = Math.cos(lon);
    colSinLon[x] = Math.sin(lon);
  }
  return { rowSinLat, rowCosLat, rowLatD, colLonD, colCosLon, colSinLon };
}

// 1. TRAPPIST-1 M8V Ultra-Cool Red Dwarf Star: huge starspot complexes + raging flare plages
export function buildTrappistStarMap() {
  const size = T1_W * T1_H;
  const spot = new Float32Array(size);
  const facula = new Float32Array(size);
  const { rowSinLat, rowCosLat, colLonD } = makeTrigTables();

  let seed = 880108;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const deg2rad = Math.PI / 180;

  // M-dwarfs host massive polar/high-latitude & mid-belt magnetic starspot groups
  const groups = [
    [24.0, 18.0, 11.5],
    [-22.0, -28.0, 10.2],
    [14.0, 118.0, 9.6],
    [-30.0, 152.0, 10.8],
    [32.0, -104.0, 9.4],
    [68.0, 40.0, 12.0],
    [-64.0, -120.0, 11.2],
  ];
  for (let i = 0; i < 18; i++) {
    groups.push([(rand() - 0.5) * 116, (rand() - 0.5) * 352, 3.0 + rand() * 4.5]);
  }

  for (const [gLatD, gLonD, gSize] of groups) {
    const spots = [
      [gLatD, gLonD, gSize],
      [gLatD + (rand() - 0.5) * 5, gLonD + gSize * 1.35, gSize * 0.65],
      [gLatD - (rand() - 0.5) * 4, gLonD - gSize * 0.9, gSize * 0.48],
    ];

    const pLat = gLatD * deg2rad;
    const pLon = gLonD * deg2rad;
    const pRad = gSize * 2.3 * deg2rad;
    const sinPL = Math.sin(pLat);
    const cosPL = Math.cos(pLat);
    const dLonB = Math.min(Math.PI, pRad / Math.max(0.22, cosPL));
    const minY = Math.max(0, Math.floor((0.5 - (pLat + pRad) / Math.PI) * T1_H));
    const maxY = Math.min(T1_H - 1, Math.ceil((0.5 - (pLat - pRad) / Math.PI) * T1_H));
    const lonCells = Math.ceil((dLonB / (Math.PI * 2)) * T1_W) + 2;
    const centerX = Math.floor((pLon / (Math.PI * 2) + 0.5) * T1_W);

    for (let y = minY; y <= maxY; y++) {
      const sL = rowSinLat[y];
      const cL = rowCosLat[y];
      const rowOff = y * T1_W;
      for (let ox = -lonCells; ox <= lonCells; ox++) {
        const x = ((centerX + ox) % T1_W + T1_W) % T1_W;
        const dLon = colLonD[x] * deg2rad - pLon;
        const cosD = clamp(sL * sinPL + cL * cosPL * Math.cos(dLon), -1, 1);
        const dist = Math.acos(cosD);
        if (dist > pRad) continue;
        const n = valueNoise2D(x * 0.11 + 6.1, y * 0.11 + 14.2);
        const rib = Math.max(0, 1 - Math.abs(n * 2 - 1) * 1.9);
        const idx = rowOff + x;
        facula[idx] = Math.max(facula[idx], clamp(rib * (1 - dist / pRad) * 1.6, 0, 1));
      }
    }

    for (const [sLatD, sLonD, radD] of spots) {
      const sLat = sLatD * deg2rad;
      const sLon = sLonD * deg2rad;
      const rad = radD * deg2rad;
      const maxR = rad * 1.5;
      const sinSL = Math.sin(sLat);
      const cosSL = Math.cos(sLat);
      const dLonS = Math.min(Math.PI, maxR / Math.max(0.22, cosSL));
      const sMinY = Math.max(0, Math.floor((0.5 - (sLat + maxR) / Math.PI) * T1_H));
      const sMaxY = Math.min(T1_H - 1, Math.ceil((0.5 - (sLat - maxR) / Math.PI) * T1_H));
      const sLonCells = Math.ceil((dLonS / (Math.PI * 2)) * T1_W) + 2;
      const sCenterX = Math.floor((sLon / (Math.PI * 2) + 0.5) * T1_W);

      for (let y = sMinY; y <= sMaxY; y++) {
        const sL = rowSinLat[y];
        const cL = rowCosLat[y];
        const rowOff = y * T1_W;
        for (let ox = -sLonCells; ox <= sLonCells; ox++) {
          const x = ((sCenterX + ox) % T1_W + T1_W) % T1_W;
          const dLon = colLonD[x] * deg2rad - sLon;
          const cosD = clamp(sL * sinSL + cL * cosSL * Math.cos(dLon), -1, 1);
          const dist = Math.acos(cosD);
          if (dist > maxR) continue;
          const rn = dist / rad;
          const ang = Math.atan2(y - (sMinY + sMaxY) * 0.5, ox);
          const fibril = (Math.sin(ang * 12 + valueNoise2D(x * 0.22, y * 0.22) * 4) * 0.5 + 0.5) * 0.16;
          const val = clamp((1.3 - rn) + fibril, 0, 1);
          const idx = rowOff + x;
          if (val > spot[idx]) spot[idx] = val;
        }
      }
    }
  }

  return { spot, facula, width: T1_W, height: T1_H, isRedDwarf: true };
}

// 2. TRAPPIST-1b: Tidally locked magma ocean sub-stellar hemisphere, drifting obsidian crust plates & glowing lava fractures
export function buildTrappist1bMap() {
  const size = T1_W * T1_H;
  const elev = new Float32Array(size);
  const lava = new Float32Array(size);
  const { rowSinLat, rowCosLat, rowLatD, colLonD, colCosLon, colSinLon } = makeTrigTables();

  for (let y = 0; y < T1_H; y++) {
    const sinLat = rowSinLat[y];
    const cosLat = rowCosLat[y];
    const rowOff = y * T1_W;

    for (let x = 0; x < T1_W; x++) {
      const vx = cosLat * colSinLon[x];
      const vy = sinLat;
      const vz = cosLat * colCosLon[x];

      // Domain-warped tectonic plate cracks across entire crust
      const n = fbm3D(vx, vy, vz, 1.0);
      const warpX = vx + (n - 0.5) * 0.24;
      const warpY = vy + (n - 0.5) * 0.24;
      const warpZ = vz + (n - 0.5) * 0.24;
      const crack1 = Math.abs(valueNoise2D(warpX * 13.0 + 3.1, warpY * 13.0 + warpZ * 9.2) - 0.5) * 2;
      const crack2 = Math.abs(valueNoise2D(warpZ * 21.0 - 7.4, warpX * 18.0 - warpY * 8.1) - 0.5) * 2;
      const fissure = clamp(Math.max(1 - crack1 * 6.8, (1 - crack2 * 8.2) * 0.85), 0, 1);

      // Sub-stellar bullseye centered at (lon=0, lat=0) -> cosAngle = vz
      const substellar = clamp(vz * 0.92 + (n - 0.5) * 0.36, -1, 1);
      let lVal = fissure * (0.58 + 0.42 * clamp(substellar + 0.45, 0, 1));
      let h = 0.56 + (n - 0.5) * 0.36 - fissure * 0.24;

      if (substellar > 0.36) {
        // Boiling sub-stellar magma sea broken by floating dark basalt slag islands!
        const slagNoise = fbm3D(vx * 2.4 + 4.1, vy * 2.4 - 1.7, vz * 2.4, 1.4);
        const slag = clamp((slagNoise - 0.47) * 5.2, 0, 1);
        const pool = clamp((substellar - 0.36) * 2.4, 0, 1);
        lVal = Math.max(lVal, pool * (1 - slag * 0.88));
        h = 0.20 + slag * 0.34;
      }

      const idx = rowOff + x;
      elev[idx] = clamp(h, 0.05, 1.0);
      lava[idx] = clamp(lVal, 0, 1);
    }
  }

  stampCraters(elev, rowSinLat, rowCosLat, colLonD, 160, 110022, (idx, rn, inside) => {
    if (!inside && lava[idx] < 0.25) lava[idx] = clamp(lava[idx] + 0.08, 0, 1);
  });

  return { elev, lava, width: T1_W, height: T1_H };
}

// 3. TRAPPIST-1c: Scorched volcanic silicate world with dark flood-basalt basins, calderas & sulfur vents
export function buildTrappist1cMap() {
  const size = T1_W * T1_H;
  const elev = new Float32Array(size);
  const dark = new Float32Array(size);
  const rays = new Float32Array(size);
  const { rowSinLat, rowCosLat, rowLatD, colLonD, colCosLon, colSinLon } = makeTrigTables();

  // Select sulfur volcanic vents [latDeg, lonDeg, radDeg]
  const vents = [
    [-6.0, 22.0, 4.5],
    [18.0, -34.0, 5.2],
    [-24.0, -78.0, 4.2],
    [12.0, 108.0, 5.0],
    [-16.0, 152.0, 4.6],
  ];

  for (let y = 0; y < T1_H; y++) {
    const sinLat = rowSinLat[y];
    const cosLat = rowCosLat[y];
    const latD = rowLatD[y];
    const rowOff = y * T1_W;

    for (let x = 0; x < T1_W; x++) {
      const lonD = colLonD[x];
      const vx = cosLat * colSinLon[x];
      const vy = sinLat;
      const vz = cosLat * colCosLon[x];

      const n = fbm3D(vx, vy, vz, 1.15);
      const ridge = Math.abs(valueNoise2D(vx * 16 + 4.1, vy * 16 - vz * 10) - 0.5) * 2;
      const scarp = ridge < 0.08 ? (0.08 - ridge) * 2.5 : 0;

      const dBasalt = clamp((0.55 - n) * 2.2 + (vz > 0.25 ? 0.14 : -0.08), 0.05, 0.95);
      let canyon = 0;
      if (Math.abs(latD + 8 + (n - 0.5) * 8) < 4.5 && lonD > -36 && lonD < 48) {
        canyon = Math.exp(-Math.pow((latD + 8 + (n - 0.5) * 6) / 2.2, 2)) * 0.28;
      }

      let sulfur = scarp > 0.07 ? clamp((scarp - 0.07) * 5.0, 0, 0.72) : 0;
      for (let i = 0; i < vents.length; i++) {
        const [vLat, vLon, vRad] = vents[i];
        let dl = lonD - vLon;
        if (dl > 180) dl -= 360;
        if (dl < -180) dl += 360;
        const dist = Math.hypot(dl * cosLat, latD - vLat) / vRad;
        if (dist < 2.2) {
          sulfur = Math.max(sulfur, clamp((1.5 - dist * 0.7) * (n + 0.15), 0, 1));
        }
      }

      const idx = rowOff + x;
      elev[idx] = clamp(0.48 + (n - 0.5) * 0.38 + scarp - canyon, 0.05, 1.0);
      dark[idx] = clamp(dBasalt + canyon * 1.1, 0.04, 0.96);
      rays[idx] = sulfur;
    }
  }

  stampCraters(elev, rowSinLat, rowCosLat, colLonD, 280, 110033, (idx, rn, inside) => {
    if (inside) {
      dark[idx] = clamp(dark[idx] + 0.10 * (1 - rn), 0.04, 0.96);
    }
  });

  return { elev, dark, rays, width: T1_W, height: T1_H };
}

// 4. TRAPPIST-1d: Eyeball-terminator world (parched sunside desert, emerald/gold terminator rivers & deep blue nightside glaciers)
export function buildTrappist1dMap() {
  const size = T1_W * T1_H;
  const elev = new Float32Array(size);
  const zone = new Float32Array(size); // >0.65 scorched desert, 0.22..0.65 twilight oasis/rock, -0.3..+0.22 twilight ocean/river, <-0.3 glacier ice
  const { rowSinLat, rowCosLat, colLonD, colCosLon, colSinLon } = makeTrigTables();

  for (let y = 0; y < T1_H; y++) {
    const sinLat = rowSinLat[y];
    const cosLat = rowCosLat[y];
    const rowOff = y * T1_W;

    for (let x = 0; x < T1_W; x++) {
      const vx = cosLat * colSinLon[x];
      const vy = sinLat;
      const vz = cosLat * colCosLon[x];

      const n = fbm3D(vx, vy, vz, 1.05);
      const coastWarp = (n - 0.5) * 0.36;
      // Stellar zenith angle cos(theta) = vz (+1 faces star, 0 is terminator ring, -1 is frozen anti-stellar side)
      const zenith = vz + coastWarp;
      const rEdge = Math.abs(valueNoise2D(vx * 20 + 2.5, vy * 20 - vz * 12) - 0.5);

      let h = 0.50 + (n - 0.5) * 0.34;
      let zVal = zenith;

      // Meltwater rivers & lakes etched into the terminator twilight ring (-0.18 < zenith < +0.26)
      if (zenith > -0.18 && zenith < 0.26 && rEdge < 0.09) {
        h -= 0.16;
        zVal = -0.15; // Carve twilight river channel
      }

      const idx = rowOff + x;
      elev[idx] = clamp(h, 0.05, 1.0);
      zone[idx] = clamp(zVal, -1.0, 1.0);
    }
  }

  stampCraters(elev, rowSinLat, rowCosLat, colLonD, 210, 110044);

  return { elev, zone, width: T1_W, height: T1_H };
}

// 5. TRAPPIST-1e: Temperate ocean eyeball world (sunlit open ocean + coastal islands + global night-hemisphere sea-ice shell)
export function buildTrappist1eMap() {
  const size = T1_W * T1_H;
  const elev = new Float32Array(size);
  const land = new Uint8Array(size);
  const ice = new Uint8Array(size);
  const { rowSinLat, rowCosLat, colCosLon, colSinLon } = makeTrigTables();

  for (let y = 0; y < T1_H; y++) {
    const sinLat = rowSinLat[y];
    const cosLat = rowCosLat[y];
    const rowOff = y * T1_W;

    for (let x = 0; x < T1_W; x++) {
      const vx = cosLat * colSinLon[x];
      const vy = sinLat;
      const vz = cosLat * colCosLon[x];

      const n = fbm3D(vx, vy, vz, 1.0);
      const nFine = valueNoise2D(vx * 18 + 9.1, vy * 18 + vz * 14);
      const zenith = vz + (n - 0.5) * 0.34;

      let h = 0.32 + (n - 0.42) * 0.65 + (nFine - 0.5) * 0.14;
      let isLand = 0;
      let isIce = 0;

      // Frozen glacial shell covering the anti-stellar night hemisphere (zenith < -0.12)
      if (zenith < -0.12) {
        isIce = 1;
        h = 0.62 + (n - 0.5) * 0.24;
      } else {
        // Warm sub-stellar sea (center open water, broken archipelago ring further out!)
        const islandBias = clamp((0.55 - zenith) * 0.22, -0.08, 0.22);
        const seaCheck = n + islandBias * 0.65 + (nFine - 0.5) * 0.18;
        if (seaCheck > 0.59 && zenith < 0.72) {
          isLand = 1;
          h = clamp(0.42 + (seaCheck - 0.59) * 1.4, 0.42, 0.96);
        } else {
          h = clamp(0.14 + n * 0.20, 0.04, 0.36);
        }
      }

      const idx = rowOff + x;
      elev[idx] = h;
      land[idx] = isLand;
      ice[idx] = isIce;
    }
  }

  return { elev, land, ice, width: T1_W, height: T1_H };
}

// 6. TRAPPIST-1f: Frozen Sea-Ice Eyeball with cracked sub-stellar turquoise leads, floating icebergs & glacial night crust
export function buildTrappist1fMap() {
  const size = T1_W * T1_H;
  const elev = new Float32Array(size);
  const iceState = new Float32Array(size); // <0 = deep ocean lead, 0..0.55 = slate thin sea-ice, >0.55 = thick white glacier
  const { rowSinLat, rowCosLat, colLonD, colCosLon, colSinLon } = makeTrigTables();

  for (let y = 0; y < T1_H; y++) {
    const sinLat = rowSinLat[y];
    const cosLat = rowCosLat[y];
    const rowOff = y * T1_W;

    for (let x = 0; x < T1_W; x++) {
      const vx = cosLat * colSinLon[x];
      const vy = sinLat;
      const vz = cosLat * colCosLon[x];

      const n = fbm3D(vx, vy, vz, 1.1);
      const lead = Math.abs(valueNoise2D(vx * 18.0 + 4.1, vy * 18.0 - vz * 11.2) - 0.5) * 2;
      const zenith = vz + (n - 0.5) * 0.34;

      let sVal;
      let h = 0.52 + (n - 0.5) * 0.28;
      if (zenith > 0.32 && n < 0.56) {
        // Sub-stellar open frigid sea + floating fragmented ice floes
        sVal = -0.55 + (n - 0.35) * 1.4;
        h = 0.16;
      } else if (zenith > -0.05 && lead < 0.11) {
        // Dark oceanic tectonic cracks/leads through sea ice
        sVal = -0.35;
        h = 0.24;
      } else {
        sVal = clamp(0.42 + (0.4 - zenith) * 0.45 + (n - 0.5) * 0.4, 0.15, 1.0);
        h = 0.56 + (n - 0.5) * 0.30;
      }

      const idx = rowOff + x;
      elev[idx] = clamp(h, 0.05, 1.0);
      iceState[idx] = clamp(sVal, -1, 1);
    }
  }

  stampCraters(elev, rowSinLat, rowCosLat, colLonD, 140, 110055);
  return { elev, iceState, width: T1_W, height: T1_H };
}

// 7. TRAPPIST-1g: Cryo-tectonic ice shell crisscrossed by Europa-like chaos lineae ridges & dark blue impact basins
export function buildTrappist1gMap() {
  const size = T1_W * T1_H;
  const elev = new Float32Array(size);
  const lineae = new Float32Array(size);
  const chaos = new Float32Array(size);
  const { rowSinLat, rowCosLat, colLonD, colCosLon, colSinLon } = makeTrigTables();

  for (let y = 0; y < T1_H; y++) {
    const sinLat = rowSinLat[y];
    const cosLat = rowCosLat[y];
    const rowOff = y * T1_W;

    for (let x = 0; x < T1_W; x++) {
      const vx = cosLat * colSinLon[x];
      const vy = sinLat;
      const vz = cosLat * colCosLon[x];

      const n = fbm3D(vx, vy, vz, 1.1);
      const l1 = Math.abs(Math.sin((vx * 6.5 + vy * 3.8) + n * 3.2));
      const l2 = Math.abs(Math.cos((vz * 7.2 - vy * 4.4) + n * 2.8));
      const l3 = Math.abs(Math.sin((vx * 11.0 - vz * 9.5) + n * 4.1));
      const ridge = clamp(Math.max(1 - l1 * 12, 1 - l2 * 13, (1 - l3 * 14) * 0.75), 0, 1);

      const idx = rowOff + x;
      lineae[idx] = ridge;
      chaos[idx] = clamp((n - 0.45) * 2.1, -1, 1);
      elev[idx] = clamp(0.48 + (n - 0.5) * 0.30 + ridge * 0.16, 0.05, 1.0);
    }
  }

  stampCraters(elev, rowSinLat, rowCosLat, colLonD, 180, 110066, (idx, rn, inside) => {
    if (inside) chaos[idx] = clamp(chaos[idx] - 0.35 * (1 - rn), -1, 1);
  });

  return { elev, lineae, chaos, width: T1_W, height: T1_H };
}

// 8. TRAPPIST-1h: Outer icy dwarf snowball world with frost caps, dark cosmic tholin stains & dense cratered ice regolith
export function buildTrappist1hMap() {
  const size = T1_W * T1_H;
  const elev = new Float32Array(size);
  const tone = new Float32Array(size);
  const { rowSinLat, rowCosLat, rowLatD, colLonD, colCosLon, colSinLon } = makeTrigTables();

  for (let y = 0; y < T1_H; y++) {
    const sinLat = rowSinLat[y];
    const cosLat = rowCosLat[y];
    const latD = rowLatD[y];
    const rowOff = y * T1_W;

    for (let x = 0; x < T1_W; x++) {
      const vx = cosLat * colSinLon[x];
      const vy = sinLat;
      const vz = cosLat * colCosLon[x];

      const n = fbm3D(vx, vy, vz, 1.2);
      const polarFrost = Math.abs(latD) + (n - 0.5) * 20 > 54 ? 0.24 : 0;
      const idx = rowOff + x;
      elev[idx] = clamp(0.48 + (n - 0.5) * 0.38, 0.05, 1.0);
      tone[idx] = clamp(0.32 + n * 0.52 + polarFrost, 0.05, 0.98);
    }
  }

  stampCraters(elev, rowSinLat, rowCosLat, colLonD, 310, 110077, (idx, rn, inside) => {
    if (!inside) {
      const rim = Math.exp(-Math.pow((rn - 1.0) / 0.42, 2) * 4.5);
      tone[idx] = clamp(tone[idx] + rim * 0.22, 0.05, 0.98);
    }
  });

  return { elev, tone, width: T1_W, height: T1_H };
}
