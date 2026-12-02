// Authentic Earth Geography & Elevation Generator (zero external dependencies)
// Generates a crisp 512x256 equirectangular terrain grid from real world landmass, sea carve-out,
// mountain range, desert belt, and night city-light coordinates.

export const MAP_W = 512;
export const MAP_H = 256;

export const BIOME_DEEP_OCEAN = 0;
export const BIOME_SHALLOW_OCEAN = 1;
export const BIOME_BEACH = 2;
export const BIOME_GRASS = 3;
export const BIOME_FOREST = 4;
export const BIOME_DESERT = 5;
export const BIOME_MOUNTAIN = 6;
export const BIOME_TUNDRA = 7;
export const BIOME_ICE = 8;

const LAND_POLYGONS = [
  // North & Central America
  [
    [-168, 65], [-163, 70], [-156, 71], [-141, 70], [-130, 70], [-120, 69],
    [-108, 69], [-96, 69], [-88, 68], [-82, 63], [-79, 60], [-81, 55],
    [-80, 51], [-76, 54], [-78, 59], [-76, 62], [-66, 60], [-62, 54],
    [-56, 52], [-53, 47], [-60, 46], [-65, 44], [-67, 45], [-70, 42],
    [-74, 40], [-76, 36], [-81, 31], [-80, 25], [-82, 26], [-84, 30],
    [-89, 30], [-95, 29], [-97, 26], [-96, 19], [-91, 18], [-90, 21],
    [-87, 21], [-88, 16], [-84, 15], [-83, 10], [-78, 9], [-78, 7],
    [-81, 8], [-85, 10], [-90, 14], [-94, 16], [-104, 19], [-106, 23],
    [-110, 25], [-114, 31], [-111, 24], [-110, 23], [-115, 28], [-117, 32],
    [-121, 35], [-124, 40], [-124, 48], [-128, 51], [-134, 56], [-138, 59],
    [-147, 60], [-152, 59], [-157, 56], [-163, 55], [-161, 59], [-166, 61],
    [-166, 64]
  ],
  // Baffin, Victoria & Ellesmere Arctic Islands
  [[-85, 72], [-77, 73], [-68, 70], [-62, 66], [-65, 63], [-73, 64], [-78, 67], [-84, 70]],
  [[-118, 72], [-104, 72], [-104, 69], [-116, 69]],
  [[-86, 82], [-64, 82], [-76, 77], [-86, 77]],
  // Cuba & Hispaniola
  [[-85, 22], [-79, 23], [-74, 20], [-78, 20], [-84, 21]],
  [[-74, 19], [-68, 19], [-69, 18], [-74, 18]],
  // Greenland
  [
    [-55, 60], [-44, 60], [-39, 65], [-33, 68], [-22, 71], [-19, 76],
    [-14, 81], [-30, 83], [-52, 82], [-68, 77], [-60, 74], [-53, 70],
    [-52, 65]
  ],
  // Iceland
  [[-24, 66], [-14, 66], [-14, 64], [-23, 64]],
  // South America
  [
    [-78, 9], [-74, 11], [-70, 12], [-65, 10], [-60, 9], [-53, 5],
    [-49, 0], [-42, -3], [-35, -6], [-35, -10], [-39, -15], [-41, -22],
    [-48, -26], [-52, -32], [-56, -35], [-58, -38], [-64, -42], [-66, -47],
    [-68, -52], [-67, -55], [-72, -54], [-75, -48], [-74, -41], [-72, -34],
    [-71, -24], [-70, -18], [-76, -14], [-80, -6], [-81, -4], [-79, 2],
    [-77, 6]
  ],
  // Great Britain & Ireland
  [[-6, 58], [-2, 58], [1.6, 52.5], [1, 51], [-5, 50], [-4, 53], [-5, 56]],
  [[-10, 54], [-6, 55], [-6, 52], [-10, 52]],
  // Africa
  [
    [-6, 36], [3, 37], [10, 37], [12, 33], [20, 32], [25, 31.5],
    [32.5, 31], [35, 27], [38, 20], [43, 12], [51, 12], [49, 6],
    [41, -2], [40, -10], [36, -18], [33, -26], [28, -33], [18.5, -34.5],
    [15, -26], [12, -16], [12, -5], [9, 3], [5, 5], [-4, 5],
    [-12, 8], [-17, 15], [-16, 22], [-10, 30]
  ],
  // Madagascar
  [[49, -12], [50.5, -16], [47.5, -25], [44, -25], [44, -18], [47, -14]],
  // Eurasia Mainland
  [
    [-9, 37], [-9, 43], [-2, 43.5], [-4, 48], [2, 51], [8, 54],
    [9, 57], [11, 55], [14, 54], [19, 54], [21, 59], [28, 60],
    [22, 65], [18, 62], [11, 59], [5, 60], [10, 65], [18, 69],
    [28, 71], [32, 69], [40, 67], [46, 68], [58, 69], [68, 72],
    [74, 73], [88, 74], [104, 77], [122, 73], [140, 72], [162, 70],
    [178, 66], [170, 60], [162, 56], [156, 51], [161, 59], [146, 59],
    [138, 55], [141, 47], [134, 43], [129, 38], [129, 35], [126, 36],
    [126, 39], [122, 39], [118, 39], [121, 36], [121, 31], [120, 26],
    [114, 22], [109, 20], [106, 21], [109, 13], [105, 9], [100, 13],
    [104, 2], [102, 2], [99, 8], [97, 16], [92, 21], [87, 21],
    [80, 13], [78, 8], [73, 18], [69, 22], [62, 25], [56, 26],
    [52, 24], [56, 25], [59, 22], [53, 16], [44, 13], [40, 18],
    [35, 29], [36, 36], [27, 37], [24, 38], [21, 37], [18, 40],
    [15, 38], [12, 42], [9, 44], [4, 43], [0, 39], [-5, 36]
  ],
  // Sicily & Sri Lanka
  [[12, 38], [15.5, 38], [15, 36.7], [12.5, 37.5]],
  [[80, 9.7], [81.8, 7.5], [80.4, 5.9], [79.7, 7.8]],
  // Japan
  [[130, 31.5], [131.5, 34], [136, 34.8], [140.5, 36], [141.5, 41], [139.5, 41], [137, 37], [132, 34.5], [130, 33.5]],
  [[140, 42], [145.5, 43.5], [142.5, 45.3], [140, 43.5]],
  // Taiwan & Philippines
  [[120.2, 22], [121.9, 25.1], [121.4, 22.7]],
  [[120, 18.5], [122.4, 16], [124, 12.5], [120.5, 13.5]],
  [[122, 9], [126.3, 8.5], [125.5, 5.6], [122.2, 6.8]],
  // Sumatra, Java, Borneo, Sulawesi, New Guinea
  [[95.3, 5.5], [99.5, 2], [105.8, -5.8], [103.5, -5.5], [97, 1.5]],
  [[105.5, -6.2], [114.4, -7.8], [114.2, -8.5], [106, -7.4]],
  [[109, 1.5], [117.5, 6.8], [118.8, 1], [116, -3.5], [110, -2.8]],
  [[119, 1.2], [125, 1.5], [122.5, -4.8], [119.3, -5.4]],
  [[131, -1.5], [141, -2.5], [150.5, -10.5], [143, -8.8], [136, -5], [132, -3.5]],
  // Australia & Tasmania
  [
    [114, -22], [122, -17], [130, -12], [136, -12], [136, -15], [141, -17],
    [142.5, -11], [145.5, -15], [150.5, -22], [153.5, -28], [150, -37],
    [145, -38.5], [138, -35.5], [134, -33], [128, -32], [121, -34],
    [115, -34.3], [114, -28]
  ],
  [[144.8, -40.8], [148.2, -41.2], [147.2, -43.5], [145.2, -42.5]],
  // New Zealand
  [[172.8, -34.5], [178.4, -37.7], [175.4, -41.4], [174, -39]],
  [[171.5, -41], [174.2, -41.7], [168.5, -46.6], [166.5, -45.5]],
  // Antarctica
  [
    [-180, -78], [-155, -78], [-135, -74], [-100, -73], [-75, -72],
    [-62, -64], [-57, -64], [-61, -74], [-45, -78], [-25, -75],
    [0, -70], [35, -69], [68, -68], [95, -66], [135, -66],
    [168, -71], [165, -77], [180, -78], [180, -90], [-180, -90]
  ]
];

const WATER_CARVEOUTS = [
  [[27.8, 42], [30, 46], [36, 45.5], [41.5, 42], [36, 41], [30, 41]],
  [[47, 46], [53, 46], [54, 37], [49, 37], [48, 41]],
  [[-92, 48], [-84, 47], [-82, 43], [-87, 42], [-88, 46]]
];

// Ridge-based mountain spines: [lon1, lat1, lon2, lat2, widthDeg, intensity]
const MOUNTAIN_RIDGES = [
  [72, 36, 98, 29, 9, 1.0],       // Himalayas / Tibet
  [78, 32, 95, 34, 8, 0.9],       // Tibetan Plateau
  [-77, 8, -70, -18, 6.5, 0.9],   // Northern/Central Andes
  [-70, -18, -72, -50, 5.5, 0.85],// Southern Andes
  [-124, 58, -108, 40, 8, 0.82],  // Canadian & US Rockies
  [-108, 40, -102, 22, 6, 0.7],   // Colorado Rockies / Sierra Madre
  [6, 45.5, 16, 47.5, 4.5, 0.78], // European Alps
  [40, 43.5, 49, 40.5, 4, 0.72],  // Caucasus
  [36, 13, 41, 6, 5.5, 0.72],     // Ethiopian Highlands
  [58, 66, 60, 54, 4, 0.58],      // Ural Mountains
  [-45, 78, -42, 66, 10, 0.75],   // Greenland Ice Dome
];

// Major Arid Belts: [lon, lat, rxDeg, ryDeg, strength]
const DESERT_ZONES = [
  [12, 23, 28, 10, 1.0],    // Sahara (spans Atlantic to Red Sea)
  [46, 24, 14, 9, 0.98],    // Arabian Desert
  [61, 39, 12, 6, 0.82],    // Karakum / Iran
  [88, 42, 16, 6, 0.88],    // Gobi / Taklamakan
  [131, -24, 14, 7.5, 0.92],// Australian Outback
  [-111, 31, 8, 6, 0.86],   // Sonoran / Mojave / Chihuahua
  [18, -23, 6.5, 7, 0.82],  // Namib / Kalahari
  [-69.5, -23, 3.2, 8, 0.8],// Atacama
];

const CITY_CLUSTERS = [
  [-74, 40.7, 4.2, 1.0], [-77, 38.9, 3.0, 0.85], [-87.6, 41.8, 3.5, 0.9],
  [-80.2, 25.8, 2.5, 0.75], [-95.4, 29.7, 3.0, 0.8], [-118.2, 34.0, 3.6, 0.95],
  [-122.4, 37.7, 2.8, 0.85], [-99.1, 19.4, 3.5, 0.9], [-46.6, -23.5, 3.8, 0.95],
  [-58.4, -34.6, 3.2, 0.85], [-0.1, 51.5, 4.0, 1.0], [2.3, 48.8, 3.8, 0.95],
  [6.0, 50.8, 3.8, 0.95], [-3.7, 40.4, 2.8, 0.8], [12.5, 41.9, 3.2, 0.85],
  [31.2, 30.0, 4.0, 1.0], [29.0, 41.0, 3.0, 0.85], [37.6, 55.7, 3.8, 0.95],
  [3.4, 6.5, 2.6, 0.75], [28.0, -26.2, 2.8, 0.8], [55.3, 25.2, 3.0, 0.85],
  [46.7, 24.7, 2.8, 0.8], [77.2, 28.6, 4.4, 1.0], [72.8, 19.0, 3.8, 0.95],
  [88.3, 22.5, 3.2, 0.85], [100.5, 13.7, 3.2, 0.85], [103.8, 1.3, 3.0, 0.85],
  [106.8, -6.2, 3.4, 0.9], [116.4, 39.9, 4.5, 1.0], [121.5, 31.2, 4.5, 1.0],
  [113.3, 23.1, 4.2, 1.0], [127.0, 37.5, 3.6, 0.95], [139.7, 35.7, 4.4, 1.0],
  [151.2, -33.8, 2.8, 0.8], [145.0, -37.8, 2.5, 0.75]
];

function hash2(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smoothNoise2D(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm2D(x, y, octaves = 3) {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += smoothNoise2D(x * freq, y * freq) * amp;
    freq *= 2.05;
    amp *= 0.5;
  }
  return val;
}

// Compute tight AABBs so pointInPoly skips 95% of checks quickly
function prepPolygons(polys) {
  return polys.map((poly) => {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let i = 0; i < poly.length; i++) {
      const [x, y] = poly[i];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    return { poly, minX, minY, maxX, maxY };
  });
}

function pointInBoxedPoly(lon, lat, item) {
  if (lon < item.minX || lon > item.maxX || lat < item.minY || lat > item.maxY) {
    return false;
  }
  const poly = item.poly;
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersect =
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const wx = px - x1;
  const wy = py - y1;
  const lenSq = vx * vx + vy * vy;
  const t = lenSq > 0 ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / lenSq)) : 0;
  const cx = x1 + t * vx;
  const cy = y1 + t * vy;
  return Math.hypot(px - cx, py - cy);
}

export function buildEarthMap() {
  const total = MAP_W * MAP_H;
  const land = new Uint8Array(total);
  const elev = new Float32Array(total);
  const biome = new Uint8Array(total);
  const city = new Float32Array(total);

  const landBoxes = prepPolygons(LAND_POLYGONS);
  const waterBoxes = prepPolygons(WATER_CARVEOUTS);

  // Step 1: Rasterize continents & islands
  for (let py = 0; py < MAP_H; py++) {
    const latBase = 90 - ((py + 0.5) / MAP_H) * 180;
    for (let px = 0; px < MAP_W; px++) {
      const lonBase = ((px + 0.5) / MAP_W) * 360 - 180;
      const idx = py * MAP_W + px;

      const poleFade = Math.max(0.2, Math.cos((latBase * Math.PI) / 180));
      const warpLon = (fbm2D(px * 0.11, py * 0.11, 2) - 0.5) * 3.0 * poleFade;
      const warpLat = (fbm2D(px * 0.11 + 41.3, py * 0.11 + 19.7, 2) - 0.5) * 2.2;

      const lon = lonBase + warpLon;
      const lat = latBase + warpLat;

      let isLand = false;
      for (let p = 0; p < landBoxes.length; p++) {
        if (pointInBoxedPoly(lon, lat, landBoxes[p])) {
          isLand = true;
          break;
        }
      }

      if (isLand) {
        for (let w = 0; w < waterBoxes.length; w++) {
          if (pointInBoxedPoly(lonBase, latBase, waterBoxes[w])) {
            isLand = false;
            break;
          }
        }
      }

      land[idx] = isLand ? 1 : 0;
    }
  }

  // Step 2: Coastal distance passes
  const distToWater = new Float32Array(total);
  const distToLand = new Float32Array(total);

  for (let i = 0; i < total; i++) {
    distToWater[i] = land[i] ? 99 : 0;
    distToLand[i] = land[i] ? 0 : 99;
  }

  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const i = y * MAP_W + x;
      const xL = (x - 1 + MAP_W) % MAP_W;
      const yU = Math.max(0, y - 1);
      distToWater[i] = Math.min(distToWater[i], distToWater[y * MAP_W + xL] + 1, distToWater[yU * MAP_W + x] + 1);
      distToLand[i] = Math.min(distToLand[i], distToLand[y * MAP_W + xL] + 1, distToLand[yU * MAP_W + x] + 1);
    }
  }

  for (let y = MAP_H - 1; y >= 0; y--) {
    for (let x = MAP_W - 1; x >= 0; x--) {
      const i = y * MAP_W + x;
      const xR = (x + 1) % MAP_W;
      const yD = Math.min(MAP_H - 1, y + 1);
      distToWater[i] = Math.min(distToWater[i], distToWater[y * MAP_W + xR] + 1, distToWater[yD * MAP_W + x] + 1);
      distToLand[i] = Math.min(distToLand[i], distToLand[y * MAP_W + xR] + 1, distToLand[yD * MAP_W + x] + 1);
    }
  }

  // Step 3: Natural elevation ridges, organic deserts & biomes
  for (let py = 0; py < MAP_H; py++) {
    const lat = 90 - ((py + 0.5) / MAP_H) * 180;
    const absLat = Math.abs(lat);

    for (let px = 0; px < MAP_W; px++) {
      const lon = ((px + 0.5) / MAP_W) * 360 - 180;
      const i = py * MAP_W + px;

      const detail = fbm2D(px * 0.08, py * 0.08, 3);
      const ridgeNoise = fbm2D(px * 0.16 + 77.2, py * 0.16 + 31.4, 3);
      const micro = fbm2D(px * 0.25 + 12.4, py * 0.25 + 7.1, 2);

      if (!land[i]) {
        const shelf = distToLand[i];
        elev[i] = -Math.min(1, shelf / 12);
        if (lat > 77 + detail * 6 || lat < -71 + detail * 4) {
          biome[i] = BIOME_ICE;
        } else if (shelf <= 3.2 + detail * 1.6) {
          biome[i] = BIOME_SHALLOW_OCEAN;
        } else {
          biome[i] = BIOME_DEEP_OCEAN;
        }
        continue;
      }

      // Land elevation modulated by ridge noise
      let e = Math.min(0.36, distToWater[i] / 26) + (detail - 0.42) * 0.34;
      for (let m = 0; m < MOUNTAIN_RIDGES.length; m++) {
        const [x1, y1, x2, y2, width, str] = MOUNTAIN_RIDGES[m];
        const d = distToSegment(lon, lat, x1, y1, x2, y2);
        if (d < width) {
          const factor = 1 - d / width;
          const rocky = 0.45 + ridgeNoise * 0.85;
          e += factor * factor * str * 0.68 * rocky;
        }
      }
      e = Math.max(0.02, Math.min(1, e));
      elev[i] = e;

      // Arid regions warped with noise so desert borders look natural
      const wLon = lon + (detail - 0.5) * 14;
      const wLat = lat + (micro - 0.5) * 9;
      let desertVal = 0;
      for (let dz = 0; dz < DESERT_ZONES.length; dz++) {
        const [dlon0, dlat0, rx, ry, str] = DESERT_ZONES[dz];
        let dlon = wLon - dlon0;
        if (dlon > 180) dlon -= 360;
        if (dlon < -180) dlon += 360;
        const dlat = wLat - dlat0;
        const nDist = Math.sqrt((dlon / rx) ** 2 + (dlat / ry) ** 2);
        if (nDist < 1) {
          desertVal = Math.max(desertVal, (1 - nDist * nDist) * str);
        }
      }
      desertVal += (ridgeNoise - 0.5) * 0.32;

      // Smooth noise-warped climate zones
      const warpedAbsLat = absLat + (detail - 0.5) * 12;

      if (lat < -65 + detail * 5 || (lat > 67 + detail * 6 && lon > -62 && lon < -14)) {
        biome[i] = BIOME_ICE;
      } else if (warpedAbsLat > 73 && e > 0.45) {
        biome[i] = BIOME_ICE;
      } else if (warpedAbsLat > 58) {
        biome[i] = e > 0.72 ? BIOME_MOUNTAIN : BIOME_TUNDRA;
      } else if (e > 0.65) {
        biome[i] = e > 0.88 ? BIOME_ICE : BIOME_MOUNTAIN;
      } else if (desertVal > 0.42) {
        biome[i] = BIOME_DESERT;
      } else if (distToWater[i] <= 1.2 && absLat < 45 && e < 0.16) {
        biome[i] = BIOME_BEACH;
      } else {
        // Organic tropical rainbelt & temperate woodlands
        const tropicalBelt = Math.max(0, 1 - Math.abs(lat + (micro - 0.5) * 10) / 28);
        const humid = 0.28 + tropicalBelt * 0.45 + micro * 0.4 - desertVal * 0.35;
        biome[i] = humid > 0.58 ? BIOME_FOREST : BIOME_GRASS;
      }
    }
  }

  // Step 4: Night-side city lights
  for (let c = 0; c < CITY_CLUSTERS.length; c++) {
    const [clon, clat, radDeg, bright] = CITY_CLUSTERS[c];
    const cx = Math.floor(((clon + 180) / 360) * MAP_W);
    const cy = Math.floor(((90 - clat) / 180) * MAP_H);
    const rPx = Math.ceil((radDeg / 180) * MAP_H) + 2;

    for (let dy = -rPx; dy <= rPx; dy++) {
      const py = cy + dy;
      if (py < 0 || py >= MAP_H) continue;
      for (let dx = -rPx; dx <= rPx; dx++) {
        const px = (cx + dx + MAP_W) % MAP_W;
        const i = py * MAP_W + px;
        if (!land[i]) continue;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d <= rPx) {
          const n = hash2(px * 13 + 7, py * 17 + 3);
          const core = d < 1.5 ? 1 : (1 - d / rPx) * (n > 0.35 ? n : 0);
          city[i] = Math.min(1, Math.max(city[i], core * bright));
        }
      }
    }
  }

  return { width: MAP_W, height: MAP_H, land, elev, biome, city };
}
