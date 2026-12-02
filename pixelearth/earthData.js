// High-Detail Earth Geography & Elevation Generator (1024x512 equirectangular, zero external dependencies)
// Rasterizes continents, islands, inland lakes/seas, coral shelves, mountain ridges,
// desert belts, Nile river oasis, and night city-light clusters.

export const MAP_W = 1024;
export const MAP_H = 512;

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
  // North & Central America (detailed bays, peninsulas, Aleutians, Baja, Florida, Maritime)
  [
    [-168, 65.5], [-164, 68], [-156.5, 71.3], [-146, 70.2], [-136, 69.5], [-126, 70],
    [-116, 69], [-104, 68.8], [-94, 68.5], [-86, 67.5], [-82, 63], [-79, 60.5],
    [-81.5, 55.5], [-80, 51.2], [-77.5, 53], [-77, 58.5], [-75.5, 62.2],
    [-66.5, 60.2], [-64, 58], [-61.5, 53.5], [-55.6, 52], [-53, 47], [-59, 46.5],
    [-64.5, 44.5], [-66.5, 45.2], [-70.2, 43.5], [-70, 41.8], [-74, 40.5],
    [-75.5, 38], [-76.2, 35.5], [-80.8, 32], [-80.1, 25.4], [-81.7, 25.8],
    [-82.8, 28.5], [-85, 29.8], [-89, 30.1], [-94.5, 29.5], [-97.3, 26.1],
    [-97.1, 22], [-95.5, 18.8], [-91.5, 18.4], [-90.4, 21.1], [-87.1, 21.4],
    [-88.2, 16.2], [-84, 15.6], [-83.2, 11.2], [-79.5, 9.2], [-77.8, 8.2],
    [-78.2, 7.2], [-81.2, 8.1], [-84.8, 10], [-87.5, 12.6], [-91, 14],
    [-94.5, 16], [-101, 17.5], [-105.5, 20.5], [-106.5, 23.5], [-110.5, 27],
    [-114.5, 31.6], [-112.5, 28], [-110, 23.1], [-111.5, 24.5], [-114.8, 28.2],
    [-117.1, 32.5], [-120.6, 34.5], [-122.5, 37.8], [-124.4, 40.4], [-124.2, 46.2],
    [-124.7, 48.4], [-128.5, 51.5], [-131.5, 54.8], [-135.5, 57.5], [-139, 59.5],
    [-147, 60.5], [-151.5, 59.2], [-156, 56.5], [-163, 55], [-161, 58.6],
    [-165.8, 60.5], [-162, 63.5], [-166.5, 64.5]
  ],
  // Newfoundland & Nova Scotia / Vancouver / Aleutian fragments
  [[-59, 47.6], [-56, 51.5], [-52.7, 47.5], [-55.8, 46.8]],
  [[-128, 50.8], [-125, 49], [-123.5, 48.5], [-126, 49.8]],
  [[-174, 52.2], [-166, 54.1], [-165, 53.5], [-173, 51.6]],
  // Baffin, Victoria, Banks & Ellesmere Islands
  [[-86, 72.5], [-77, 73.2], [-68, 70.5], [-61.8, 66.2], [-65, 62.8], [-73.5, 64.2], [-78.5, 67.5], [-85, 70.2]],
  [[-118.5, 72.6], [-104, 72.5], [-104.5, 68.8], [-116.5, 69]],
  [[-125, 74], [-119, 74.2], [-120, 71.5], [-125, 72]],
  [[-88, 82.8], [-62, 82.6], [-74, 77], [-86, 76.8]],
  // Caribbean: Cuba, Hispaniola, Jamaica, Puerto Rico, Bahamas hint
  [[-84.9, 22.1], [-79.2, 23.1], [-74.1, 20.2], [-77.8, 19.9], [-83.8, 21.4]],
  [[-74.3, 19.8], [-68.4, 18.9], [-69.2, 18.1], [-74, 18.3]],
  [[-78.4, 18.3], [-76.2, 18], [-76.8, 17.7], [-78.3, 18]],
  [[-67.3, 18.5], [-65.6, 18.4], [-65.8, 17.9], [-67.2, 18]],
  // Greenland
  [
    [-55, 60], [-43.8, 59.8], [-39, 65], [-32.5, 68.2], [-21.5, 70.8],
    [-18.5, 76.5], [-12.5, 81.5], [-31, 83.4], [-53, 82.2], [-69.5, 77.5],
    [-59, 74], [-53, 70], [-51.8, 65]
  ],
  // Iceland
  [[-24.2, 66.2], [-13.6, 66.3], [-13.8, 63.6], [-23.4, 63.9]],
  // South America
  [
    [-77.8, 9.2], [-74.5, 11.1], [-71.2, 12.2], [-69.5, 10.6], [-64.5, 10.2],
    [-60, 8.8], [-53.5, 5.2], [-49.2, 0.5], [-43, -2.6], [-35.2, -5.8],
    [-34.8, -9.5], [-38.8, -14.8], [-40.8, -21.8], [-44, -23], [-48.2, -26.5],
    [-51.8, -32.2], [-54.8, -34.8], [-57.5, -37.2], [-62, -40], [-65.2, -43.5],
    [-66.4, -47.5], [-68.4, -52.2], [-66.8, -55], [-71.8, -54.2], [-74.8, -48.5],
    [-74.2, -41.5], [-72, -34], [-71.4, -24.5], [-70.4, -18.2], [-76.5, -14],
    [-80.6, -5.8], [-81.2, -4.2], [-79.8, -1.8], [-78.8, 3.2], [-77.4, 6.8]
  ],
  // Falklands
  [[-61.2, -51.4], [-57.8, -51.6], [-58.2, -52.3], [-61, -52.1]],
  // Great Britain & Ireland
  [[-5.8, 58.6], [-2.0, 57.6], [-2.2, 55.8], [0.2, 53.5], [1.7, 52.5], [1.3, 51.2], [-5.2, 50.1], [-4.4, 53.1], [-5.1, 55.8]],
  [[-10.2, 54.4], [-6.1, 55.2], [-6.1, 52.1], [-9.9, 51.6]],
  // Africa
  [
    [-5.8, 35.9], [3.2, 36.8], [10.4, 37.2], [11.8, 33.2], [19.8, 31.4],
    [25.5, 31.6], [32.4, 31.2], [35.2, 27.2], [38.2, 20.5], [43.3, 12.6],
    [51.3, 11.9], [48.8, 5.2], [41.5, -1.5], [40.2, -10.2], [35.8, -18.2],
    [33.1, -25.9], [28.2, -32.8], [18.4, -34.4], [15.1, -26.2], [12.1, -16.2],
    [12.2, -5.4], [9.4, 3.2], [5.5, 4.4], [-4.2, 5.1], [-12.2, 8.2],
    [-17.4, 14.8], [-16.6, 21.8], [-10.2, 29.8]
  ],
  // Madagascar
  [[49.3, -12.0], [50.4, -15.6], [47.6, -24.8], [44.2, -25.1], [43.5, -20.0], [46.8, -14.2]],
  // Eurasia Mainland (Europe, Mediterranean coast, Levant, Arabia, India, SE Asia, China, Korea, Kamchatka, Arctic Russia)
  [
    [-9.4, 37.0], [-9.3, 42.9], [-2.0, 43.4], [-4.6, 48.2], [2.2, 51.0],
    [8.2, 54.1], [8.5, 57.1], [10.6, 56.2], [12.2, 55.3], [14.2, 53.9],
    [19.2, 54.4], [21.2, 58.6], [28.4, 60.1], [21.5, 65.5], [17.8, 62.2],
    [11.2, 59.0], [5.1, 60.4], [10.2, 65.2], [18.5, 69.6], [28.5, 71.1],
    [32.5, 69.2], [40.2, 67.2], [45.5, 68.2], [57.5, 69.5], [68.5, 72.4],
    [74.5, 73.1], [88.5, 74.2], [104.2, 77.4], [122.5, 73.3], [140.5, 72.4],
    [162.5, 70.1], [178.5, 66.2], [170.5, 60.4], [162.2, 56.1], [156.6, 51.0],
    [161.4, 59.5], [145.8, 59.3], [137.8, 55.2], [141.2, 47.5], [134.8, 43.2],
    [129.2, 38.0], [129.1, 35.1], [126.4, 34.7], [126.2, 39.2], [122.4, 39.2],
    [118.2, 39.0], [121.6, 36.8], [121.8, 31.2], [120.2, 26.2], [114.2, 22.3],
    [109.2, 20.4], [106.6, 20.8], [109.3, 13.0], [105.0, 8.7], [100.4, 13.4],
    [103.8, 1.4], [101.8, 2.2], [98.8, 8.2], [97.4, 16.3], [92.2, 21.4],
    [87.2, 21.5], [80.2, 13.0], [77.6, 8.1], [72.8, 18.8], [69.0, 22.3],
    [62.0, 25.2], [56.2, 26.5], [51.6, 24.4], [56.2, 25.4], [59.8, 22.4],
    [53.4, 16.5], [43.5, 12.7], [39.5, 19.2], [34.8, 29.4], [35.8, 36.2],
    [27.1, 37.2], [23.7, 38.0], [22.4, 36.6], [20.6, 39.5], [18.4, 40.2],
    [16.1, 38.1], [13.8, 40.8], [12.3, 41.9], [9.2, 44.3], [4.5, 43.3],
    [0.2, 39.2], [-5.4, 36.0]
  ],
  // Novaya Zemlya, Sicily, Sardinia, Corsica, Crete, Sri Lanka, Hainan
  [[52.5, 71.0], [58, 76.2], [66, 76.8], [57, 71.5]],
  [[12.4, 38.1], [15.6, 38.2], [15.1, 36.7], [12.5, 37.5]],
  [[8.2, 41.2], [9.8, 41.2], [9.5, 39.0], [8.3, 39.2]],
  [[8.6, 42.9], [9.5, 42.9], [9.3, 41.4], [8.8, 41.6]],
  [[23.6, 35.6], [26.3, 35.3], [26.0, 35.0], [23.6, 35.2]],
  [[79.9, 9.8], [81.8, 7.6], [80.4, 5.9], [79.7, 7.9]],
  [[108.6, 19.8], [111.0, 20.1], [109.7, 18.2], [108.6, 18.7]],
  // Sakhalin & Japan (Kyushu, Honshu, Hokkaido)
  [[141.8, 54.0], [143.6, 51.2], [142.2, 46.2], [141.7, 48.8]],
  [[130.0, 31.4], [131.6, 33.9], [135.8, 34.6], [140.8, 36.0], [141.6, 41.2], [139.6, 41.1], [137.0, 37.1], [132.0, 34.4], [129.8, 33.4]],
  [[139.9, 41.6], [145.6, 43.3], [142.4, 45.4], [141.2, 43.8]],
  // Taiwan & Philippines
  [[120.2, 22.0], [121.9, 25.1], [121.4, 22.7]],
  [[119.9, 18.5], [122.4, 16.0], [124.0, 12.6], [120.4, 13.5]],
  [[122.0, 9.2], [126.4, 8.6], [125.5, 5.5], [122.0, 6.8]],
  // Sumatra, Java, Borneo, Sulawesi, New Guinea
  [[95.3, 5.6], [99.6, 2.0], [105.8, -5.8], [103.5, -5.6], [96.9, 1.5]],
  [[105.4, -6.1], [114.5, -7.8], [114.2, -8.6], [106.0, -7.4]],
  [[108.9, 1.5], [117.6, 6.9], [118.9, 1.0], [116.1, -3.6], [110.0, -2.9]],
  [[118.9, 1.3], [125.1, 1.6], [122.6, -4.9], [119.2, -5.5]],
  [[130.8, -1.4], [141.2, -2.5], [150.6, -10.5], [143.2, -8.8], [136.0, -5.0], [131.8, -3.5]],
  // Australia & Tasmania
  [
    [114.0, -22.0], [122.2, -17.1], [130.2, -12.1], [136.2, -12.2], [136.0, -15.2],
    [141.2, -17.2], [142.5, -10.8], [145.6, -15.2], [150.6, -22.2], [153.6, -28.0],
    [150.1, -37.2], [145.2, -38.5], [138.2, -35.6], [134.2, -33.2], [128.0, -32.0],
    [121.0, -34.0], [115.0, -34.3], [113.8, -28.0]
  ],
  [[144.8, -40.8], [148.3, -41.2], [147.2, -43.5], [145.2, -42.5]],
  // New Zealand & Pacific / Atlantic Islands (Hawaii, Svalbard, Cyprus)
  [[172.7, -34.4], [178.5, -37.7], [175.4, -41.5], [174.0, -39.0]],
  [[171.5, -40.9], [174.2, -41.7], [168.5, -46.6], [166.4, -45.6]],
  [[-156.2, 20.3], [-154.8, 19.6], [-155.8, 18.9], [-156.4, 19.8]],
  [[11.0, 79.8], [24.0, 80.2], [21.5, 76.8], [13.5, 77.2]],
  [[32.2, 35.4], [34.6, 35.6], [34.0, 34.7], [32.3, 34.8]],
  // Antarctica
  [
    [-180, -78], [-155, -78], [-135, -74], [-100, -73], [-75, -72],
    [-62, -63.5], [-56.8, -63.6], [-61, -74], [-45, -78], [-25, -75],
    [0, -70], [35, -69], [68, -68], [95, -66], [135, -66],
    [168, -71], [165, -77], [180, -78], [180, -90], [-180, -90]
  ]
];

const WATER_CARVEOUTS = [
  // Black Sea
  [[27.8, 42.0], [30.2, 46.2], [36.2, 45.6], [41.6, 41.8], [36.0, 41.0], [29.8, 41.1]],
  // Caspian Sea
  [[47.0, 46.2], [53.2, 46.0], [54.2, 36.8], [49.0, 37.2], [47.8, 41.5]],
  // Lake Baikal
  [[105.5, 55.2], [109.5, 55.4], [107.8, 52.0], [103.8, 51.8]],
  // Lake Victoria
  [[31.8, -0.3], [34.4, -0.4], [34.1, -2.9], [31.7, -2.5]],
  // Great Lakes (Superior + Michigan/Huron + Erie/Ontario)
  [[-92.1, 48.2], [-84.8, 47.4], [-84.6, 46.5], [-91.2, 46.8]],
  [[-87.8, 45.6], [-83.8, 45.9], [-81.2, 44.2], [-83.0, 42.4], [-87.5, 41.8]],
  // Red Sea & Persian Gulf carveouts for sharper Arabian Peninsula & Sinai
  [[32.3, 30.0], [34.9, 29.4], [43.3, 12.7], [41.5, 12.1], [35.0, 24.6]],
  [[48.2, 30.3], [56.2, 26.6], [55.2, 24.4], [49.4, 27.1]],
];

const MOUNTAIN_RIDGES = [
  [72, 36, 98, 29, 9.5, 1.0],      // Himalayas
  [78, 32, 95, 34, 8, 0.9],        // Tibetan Plateau
  [68, 36, 76, 42, 6, 0.85],       // Pamirs / Tian Shan
  [-77, 8, -70, -18, 6.2, 0.92],   // Northern Andes
  [-70, -18, -72, -50, 5.2, 0.88], // Southern Andes
  [-124, 58, -108, 40, 8, 0.84],   // Rockies
  [-108, 40, -102, 22, 6, 0.72],   // Sierra Madre
  [6, 45.5, 16, 47.5, 4.2, 0.8],   // Alps
  [40, 43.5, 49, 40.5, 4, 0.72],   // Caucasus
  [36, 13, 41, 6, 5.5, 0.74],      // Ethiopian Highlands
  [58, 66, 60, 54, 4, 0.6],        // Urals
  [-45, 78, -42, 66, 10, 0.75],    // Greenland Ice Dome
  [-5, 31.5, 4, 35, 3.5, 0.65],    // Atlas Mountains
];

const DESERT_ZONES = [
  [12, 23, 28, 10, 1.0],     // Sahara
  [46, 24, 14, 9, 0.98],     // Arabian Desert
  [61, 39, 12, 6, 0.82],     // Karakum / Iran
  [88, 42, 16, 6, 0.88],     // Gobi / Taklamakan
  [131, -24, 14, 7.5, 0.92], // Outback
  [-111, 31, 8, 6, 0.86],    // Sonoran / Mojave
  [18, -23, 6.5, 7, 0.82],   // Namib / Kalahari
  [-69.5, -23, 3.2, 8, 0.8], // Atacama
];

const CITY_CLUSTERS = [
  [-74, 40.7, 3.8, 1.0], [-77, 38.9, 2.8, 0.9], [-87.6, 41.8, 3.2, 0.9],
  [-80.2, 25.8, 2.4, 0.8], [-95.4, 29.7, 2.8, 0.85], [-118.2, 34.0, 3.4, 0.95],
  [-122.4, 37.7, 2.6, 0.85], [-99.1, 19.4, 3.2, 0.95], [-46.6, -23.5, 3.6, 0.95],
  [-58.4, -34.6, 3.0, 0.85], [-0.1, 51.5, 3.8, 1.0], [2.3, 48.8, 3.6, 0.95],
  [6.0, 50.8, 3.6, 0.95], [-3.7, 40.4, 2.8, 0.85], [12.5, 41.9, 3.0, 0.85],
  [31.2, 30.0, 3.8, 1.0], [32.0, 26.5, 1.8, 0.8], [29.0, 41.0, 2.8, 0.85],
  [37.6, 55.7, 3.6, 0.95], [3.4, 6.5, 2.4, 0.8], [28.0, -26.2, 2.6, 0.8],
  [55.3, 25.2, 2.8, 0.85], [46.7, 24.7, 2.6, 0.8], [77.2, 28.6, 4.0, 1.0],
  [72.8, 19.0, 3.4, 0.95], [88.3, 22.5, 3.0, 0.85], [100.5, 13.7, 3.0, 0.85],
  [103.8, 1.3, 2.8, 0.9], [106.8, -6.2, 3.2, 0.9], [116.4, 39.9, 4.2, 1.0],
  [121.5, 31.2, 4.2, 1.0], [113.3, 23.1, 4.0, 1.0], [127.0, 37.5, 3.4, 0.95],
  [139.7, 35.7, 4.2, 1.0], [151.2, -33.8, 2.6, 0.85], [145.0, -37.8, 2.4, 0.8],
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
  return Math.hypot(px - (x1 + t * vx), py - (y1 + t * vy));
}

export function buildEarthMap() {
  const total = MAP_W * MAP_H;
  const land = new Uint8Array(total);
  const elev = new Float32Array(total);
  const biome = new Uint8Array(total);
  const city = new Float32Array(total);

  const landBoxes = prepPolygons(LAND_POLYGONS);
  const waterBoxes = prepPolygons(WATER_CARVEOUTS);

  // Step 1: Rasterize polygons per scanline with latitude row culling for speed
  for (let py = 0; py < MAP_H; py++) {
    const latBase = 90 - ((py + 0.5) / MAP_H) * 180;
    const activeLand = [];
    for (let p = 0; p < landBoxes.length; p++) {
      const box = landBoxes[p];
      if (latBase >= box.minY - 2 && latBase <= box.maxY + 2) {
        activeLand.push(box);
      }
    }
    if (activeLand.length === 0) continue;

    const poleFade = Math.max(0.2, Math.cos((latBase * Math.PI) / 180));
    const rowOff = py * MAP_W;

    for (let px = 0; px < MAP_W; px++) {
      const lonBase = ((px + 0.5) / MAP_W) * 360 - 180;
      const warpLon = (fbm2D(px * 0.055, py * 0.055, 2) - 0.5) * 2.6 * poleFade;
      const warpLat = (fbm2D(px * 0.055 + 41.3, py * 0.055 + 19.7, 2) - 0.5) * 1.9;

      const lon = lonBase + warpLon;
      const lat = latBase + warpLat;

      let isLand = false;
      for (let p = 0; p < activeLand.length; p++) {
        if (pointInBoxedPoly(lon, lat, activeLand[p])) {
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

      land[rowOff + px] = isLand ? 1 : 0;
    }
  }

  // Step 2: Distance-to-coast chamfer passes
  const distToWater = new Float32Array(total);
  const distToLand = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    distToWater[i] = land[i] ? 99 : 0;
    distToLand[i] = land[i] ? 0 : 99;
  }

  for (let y = 0; y < MAP_H; y++) {
    const r = y * MAP_W;
    const rU = Math.max(0, y - 1) * MAP_W;
    for (let x = 0; x < MAP_W; x++) {
      const i = r + x;
      const xL = (x - 1 + MAP_W) % MAP_W;
      distToWater[i] = Math.min(distToWater[i], distToWater[r + xL] + 1, distToWater[rU + x] + 1);
      distToLand[i] = Math.min(distToLand[i], distToLand[r + xL] + 1, distToLand[rU + x] + 1);
    }
  }

  for (let y = MAP_H - 1; y >= 0; y--) {
    const r = y * MAP_W;
    const rD = Math.min(MAP_H - 1, y + 1) * MAP_W;
    for (let x = MAP_W - 1; x >= 0; x--) {
      const i = r + x;
      const xR = (x + 1) % MAP_W;
      distToWater[i] = Math.min(distToWater[i], distToWater[r + xR] + 1, distToWater[rD + x] + 1);
      distToLand[i] = Math.min(distToLand[i], distToLand[r + xR] + 1, distToLand[rD + x] + 1);
    }
  }

  // Step 3: Rich elevation, coral shelves, deserts, Nile valley & forest biomes
  for (let py = 0; py < MAP_H; py++) {
    const lat = 90 - ((py + 0.5) / MAP_H) * 180;
    const absLat = Math.abs(lat);
    const rowOff = py * MAP_W;

    for (let px = 0; px < MAP_W; px++) {
      const lon = ((px + 0.5) / MAP_W) * 360 - 180;
      const i = rowOff + px;

      const detail = fbm2D(px * 0.04, py * 0.04, 3);
      const ridgeNoise = fbm2D(px * 0.09 + 77.2, py * 0.09 + 31.4, 3);
      const micro = fbm2D(px * 0.16 + 12.4, py * 0.16 + 7.1, 2);

      if (!land[i]) {
        const shelf = distToLand[i];
        elev[i] = -Math.min(1, shelf / 22);
        if (lat > 77 + detail * 6 || lat < -71 + detail * 4) {
          biome[i] = BIOME_ICE;
        } else if (shelf <= 5.2 + detail * 2.8) {
          biome[i] = BIOME_SHALLOW_OCEAN;
        } else {
          biome[i] = BIOME_DEEP_OCEAN;
        }
        continue;
      }

      // Land elevation
      let e = Math.min(0.36, distToWater[i] / 50) + (detail - 0.42) * 0.34;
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

      // Arid belts with wind-carved sand dune ripples
      const wLon = lon + (detail - 0.5) * 12;
      const wLat = lat + (micro - 0.5) * 8;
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
      const dune = Math.sin(wLon * 1.4 + wLat * 0.9 + ridgeNoise * 3.2) * 0.08;
      desertVal += (ridgeNoise - 0.5) * 0.28 + dune;

      // Nile green oasis corridor & desert mask
      const isNile = lat > 18 && lat < 31.2 && Math.abs(lon - (31.5 + Math.sin(lat * 0.35) * 0.8)) < 1.3;
      const warpedAbsLat = absLat + (detail - 0.5) * 12;

      if (lat < -65 + detail * 5 || (lat > 67 + detail * 6 && lon > -62 && lon < -14)) {
        biome[i] = BIOME_ICE;
      } else if (warpedAbsLat > 73 && e > 0.45) {
        biome[i] = BIOME_ICE;
      } else if (warpedAbsLat > 58) {
        biome[i] = e > 0.70 ? BIOME_MOUNTAIN : BIOME_TUNDRA;
      } else if (e > 0.64) {
        biome[i] = e > 0.85 ? BIOME_ICE : BIOME_MOUNTAIN;
      } else if (!isNile && desertVal > 0.42) {
        biome[i] = BIOME_DESERT;
      } else if (distToWater[i] <= 2.2 && absLat < 45 && e < 0.16) {
        biome[i] = BIOME_BEACH;
      } else {
        const tropicalBelt = Math.max(0, 1 - Math.abs(lat + (micro - 0.5) * 10) / 28);
        const humid = 0.28 + tropicalBelt * 0.45 + micro * 0.4 - desertVal * 0.35;
        biome[i] = humid > 0.56 || isNile ? BIOME_FOREST : BIOME_GRASS;
      }
    }
  }

  // Step 4: Night-side city lights
  for (let c = 0; c < CITY_CLUSTERS.length; c++) {
    const [clon, clat, radDeg, bright] = CITY_CLUSTERS[c];
    const cx = Math.floor(((clon + 180) / 360) * MAP_W);
    const cy = Math.floor(((90 - clat) / 180) * MAP_H);
    const rPx = Math.ceil((radDeg / 180) * MAP_H) + 3;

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
          const core = d < 2.2 ? 1 : (1 - d / rPx) * (n > 0.32 ? n : 0);
          city[i] = Math.min(1, Math.max(city[i], core * bright));
        }
      }
    }
  }

  return { width: MAP_W, height: MAP_H, land, elev, biome, city };
}
