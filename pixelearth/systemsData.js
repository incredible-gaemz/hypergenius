// Multi-star system definitions for the PixelEarth System Atlas & Exoplanet presets

export const STAR_SYSTEMS = [
  {
    id: 'sol',
    name: 'Sol',
    label: 'Sol',
    title: 'Solar System',
    belts: [
      // Fits cleanly in the gap between Mars (orbit ~107+6=113px) and Jupiter (orbit ~138-11=127px)
      { rMin: 118, rMax: 123, count: 56, color: [116, 114, 110], speed: 0.08 },
    ],
    bodies: [
      { id: 'sun', name: 'Sun', label: 'SUN', unlocked: true, rx: 0.070, ry: 0.50, radius: 17, color: [255, 204, 72], shade: [232, 94, 24] },
      { id: 'mercury', name: 'Mercury', label: 'MERCURY', unlocked: true, rx: 0.175, ry: 0.41, radius: 5, color: [176, 170, 162], shade: [82, 78, 76] },
      { id: 'venus', name: 'Venus', label: 'VENUS', unlocked: true, rx: 0.250, ry: 0.63, radius: 7, color: [242, 212, 134], shade: [164, 114, 58] },
      { id: 'earth', name: 'Earth', label: 'EARTH', unlocked: true, rx: 0.335, ry: 0.37, radius: 7, color: [48, 134, 212], land: [82, 162, 76], shade: [16, 46, 98], hasMoon: true, moonColor: '#d6dce6' },
      { id: 'mars', name: 'Mars', label: 'MARS', unlocked: true, rx: 0.420, ry: 0.64, radius: 6, color: [216, 98, 56], shade: [118, 42, 26] },
      { id: 'jupiter', name: 'Jupiter', label: 'JUPITER', unlocked: true, rx: 0.525, ry: 0.39, radius: 11, color: [222, 184, 138], band: [168, 96, 56], shade: [108, 66, 46], hasSpot: true },
      { id: 'saturn', name: 'Saturn', label: 'SATURN', unlocked: true, rx: 0.645, ry: 0.62, radius: 9, color: [232, 206, 148], ring: [212, 190, 142], shade: [126, 102, 68], hasRings: true },
      { id: 'uranus', name: 'Uranus', label: 'URANUS', unlocked: true, rx: 0.755, ry: 0.38, radius: 7, color: [136, 224, 234], shade: [56, 128, 142] },
      { id: 'neptune', name: 'Neptune', label: 'NEPTUNE', unlocked: true, rx: 0.850, ry: 0.62, radius: 7, color: [68, 128, 242], shade: [24, 50, 128] },
      { id: 'pluto', name: 'Pluto', label: 'PLUTO', unlocked: true, rx: 0.940, ry: 0.42, radius: 4, color: [228, 210, 194], shade: [110, 66, 52] },
    ],
  },
  {
    id: 'trappist',
    name: 'TRAPPIST-1',
    label: 'Trappist-1',
    title: 'TRAPPIST-1',
    bodies: [
      {
        id: 't1_star', name: 'TRAPPIST-1', label: 'T1 STAR', unlocked: true, isStar: true, tag: 'Red Dwarf',
        rx: 0.085, ry: 0.50, radius: 13, color: [238, 84, 38], core: [255, 198, 104], shade: [148, 24, 16], corona: [182, 38, 18],
        exo: { base: 'sun', tint: [246, 78, 36], zoom: 0.78, spin: 0.55 },
      },
      {
        id: 't1_b', name: 'TRAPPIST-1b', label: '1B', unlocked: true, tag: 'Lava',
        rx: 0.215, ry: 0.39, radius: 6, color: [132, 62, 54], shade: [46, 22, 24], lava: [255, 118, 38],
        exo: { base: 'venus', venusClouds: false, tint: [224, 86, 48] },
      },
      {
        id: 't1_c', name: 'TRAPPIST-1c', label: '1C', unlocked: true, tag: 'Rocky',
        rx: 0.315, ry: 0.62, radius: 6, color: [198, 128, 86], shade: [92, 46, 30],
        exo: { base: 'mars', tint: [212, 124, 78], marsDust: 10 },
      },
      {
        id: 't1_d', name: 'TRAPPIST-1d', label: '1D', unlocked: true, tag: 'Twilight',
        rx: 0.430, ry: 0.40, radius: 5, color: [164, 142, 128], shade: [54, 72, 98],
        exo: { base: 'mars', tint: [188, 126, 118], iceCaps: true },
      },
      {
        id: 't1_e', name: 'TRAPPIST-1e', label: '1E', unlocked: true, tag: 'Ocean',
        rx: 0.555, ry: 0.61, radius: 7, color: [52, 124, 198], land: [164, 98, 72], shade: [16, 36, 72],
        exo: { base: 'earth', tint: [226, 178, 164], seaLevel: 4, clouds: true },
      },
      {
        id: 't1_f', name: 'TRAPPIST-1f', label: '1F', unlocked: true, tag: 'Ocean Ice',
        rx: 0.680, ry: 0.39, radius: 7, color: [98, 168, 218], land: [214, 232, 246], shade: [28, 62, 108],
        exo: { base: 'earth', tint: [196, 222, 255], seaLevel: 8, iceCaps: true },
      },
      {
        id: 't1_g', name: 'TRAPPIST-1g', label: '1G', unlocked: true, tag: 'Frozen',
        rx: 0.805, ry: 0.62, radius: 7, color: [172, 192, 212], shade: [78, 92, 114],
        exo: { base: 'pluto', tint: [188, 210, 236], plutoFrost: true },
      },
      {
        id: 't1_h', name: 'TRAPPIST-1h', label: '1H', unlocked: true, tag: 'Ice World',
        rx: 0.915, ry: 0.43, radius: 5, color: [204, 218, 234], shade: [92, 108, 132],
        exo: { base: 'mercury', tint: [196, 220, 248], mercuryRays: true },
      },
    ],
  },
  {
    id: 'alphacen',
    name: 'Alpha Cen',
    label: 'Alpha Cen',
    title: 'Alpha Centauri',
    binaryHub: { rx: 0.155, ry: 0.50, sep: 22, speed: 0.85 },
    bodies: [
      {
        id: 'acen_a', name: 'Alpha Cen A', label: 'CEN A', unlocked: true, isStar: true, binaryIdx: 0, tag: 'G2V Star',
        rx: 0.120, ry: 0.42, radius: 13, color: [255, 220, 96], core: [255, 248, 206], shade: [232, 128, 32], corona: [248, 168, 48],
        exo: { base: 'sun', tint: [255, 226, 110], zoom: 0.82 },
      },
      {
        id: 'acen_b', name: 'Alpha Cen B', label: 'CEN B', unlocked: true, isStar: true, binaryIdx: 1, tag: 'K1V Star',
        rx: 0.165, ry: 0.62, radius: 10, color: [248, 148, 56], core: [255, 218, 134], shade: [192, 68, 22], corona: [224, 96, 28],
        exo: { base: 'sun', tint: [248, 138, 48], zoom: 0.78 },
      },
      {
        id: 'acen_ab_cand', name: 'Alpha Cen Ab', label: 'CEN AB', unlocked: true, tag: 'Warm Giant',
        rx: 0.395, ry: 0.41, radius: 9, color: [216, 174, 122], band: [164, 108, 66], shade: [92, 62, 42], moons: 1,
        exo: { base: 'saturn', tint: [228, 186, 132], saturnRings: false },
      },
      {
        id: 'proxima', name: 'Proxima Cen', label: 'PROXIMA', unlocked: true, isStar: true, tag: 'Red Dwarf',
        rx: 0.720, ry: 0.48, radius: 9, color: [236, 72, 34], core: [255, 182, 92], shade: [138, 22, 14], corona: [184, 34, 18],
        exo: { base: 'sun', tint: [242, 68, 34], zoom: 0.76, spin: 0.65 },
      },
      {
        id: 'prox_d', name: 'Proxima d', label: 'PROX D', unlocked: true, orbitCenter: 'proxima', tag: 'Rocky',
        rx: 0.835, ry: 0.34, radius: 4, color: [186, 128, 106], shade: [78, 44, 36],
        exo: { base: 'mercury', tint: [214, 138, 114], mercuryRays: true },
      },
      {
        id: 'prox_b', name: 'Proxima b', label: 'PROX B', unlocked: true, orbitCenter: 'proxima', tag: 'Ocean World',
        rx: 0.905, ry: 0.64, radius: 7, color: [62, 138, 172], land: [168, 92, 68], shade: [22, 42, 68], hasMoon: true, moonColor: '#d2c8c4',
        exo: { base: 'earth', tint: [236, 162, 142], seaLevel: 2, clouds: true },
      },
    ],
  },
  {
    id: 'kepler186',
    name: 'Kepler-186',
    label: 'Kepler-186',
    title: 'Kepler-186',
    bodies: [
      {
        id: 'k186_star', name: 'Kepler-186', label: 'K-186', unlocked: true, isStar: true, tag: 'M1V Star',
        rx: 0.085, ry: 0.50, radius: 15, color: [246, 116, 46], core: [255, 214, 126], shade: [176, 44, 18], corona: [214, 68, 24],
        exo: { base: 'sun', tint: [250, 112, 44], zoom: 0.80 },
      },
      {
        id: 'k186_b', name: 'Kepler-186b', label: '186B', unlocked: true, tag: 'Rocky',
        rx: 0.245, ry: 0.42, radius: 5, color: [178, 134, 112], shade: [82, 54, 46],
        exo: { base: 'mercury', tint: [216, 152, 122] },
      },
      {
        id: 'k186_c', name: 'Kepler-186c', label: '186C', unlocked: true, tag: 'Cloudy',
        rx: 0.380, ry: 0.62, radius: 6, color: [218, 168, 108], shade: [112, 74, 42],
        exo: { base: 'venus', tint: [236, 164, 96], venusClouds: true },
      },
      {
        id: 'k186_d', name: 'Kepler-186d', label: '186D', unlocked: true, tag: 'Super-Earth',
        rx: 0.525, ry: 0.39, radius: 7, color: [188, 116, 84], shade: [94, 48, 36],
        exo: { base: 'mars', tint: [216, 132, 92], marsDust: 36 },
      },
      {
        id: 'k186_e', name: 'Kepler-186e', label: '186E', unlocked: true, tag: 'Rocky',
        rx: 0.675, ry: 0.61, radius: 6, color: [148, 154, 146], shade: [68, 72, 78],
        exo: { base: 'pluto', tint: [198, 168, 152], plutoFrost: false },
      },
      {
        id: 'k186_f', name: 'Kepler-186f', label: '186F', unlocked: true, tag: 'Temperate',
        rx: 0.855, ry: 0.44, radius: 7, color: [52, 126, 194], land: [168, 86, 62], shade: [20, 44, 86], hasMoon: true, moonColor: '#d0d6e0',
        exo: { base: 'earth', tint: [222, 162, 144], seaLevel: 0, clouds: true },
      },
    ],
  },
  {
    id: 'cancri55',
    name: '55 Cancri',
    label: '55 Cancri',
    title: '55 Cancri',
    bodies: [
      {
        id: 'cnc_star', name: 'Copernicus', label: '55 CNC', unlocked: true, isStar: true, tag: 'G8V Star',
        rx: 0.080, ry: 0.50, radius: 17, color: [255, 198, 68], core: [255, 240, 178], shade: [224, 88, 22], corona: [248, 134, 34],
        exo: { base: 'sun', tint: [255, 196, 64], zoom: 0.82 },
      },
      {
        id: 'cnc_e', name: 'Janssen', label: 'JANSSEN', unlocked: true, tag: 'Lava',
        rx: 0.215, ry: 0.44, radius: 6, color: [96, 42, 34], shade: [34, 16, 18], lava: [255, 138, 34], hasPlume: true,
        exo: { base: 'venus', venusClouds: false, tint: [255, 112, 34], spin: 0.45 },
      },
      {
        id: 'cnc_b', name: 'Galileo', label: 'GALILEO', unlocked: true, tag: 'Hot Giant',
        rx: 0.365, ry: 0.62, radius: 10, color: [232, 146, 86], band: [176, 68, 36], shade: [102, 38, 24],
        exo: { base: 'jupiter', tint: [248, 148, 86], spin: 0.85 },
      },
      {
        id: 'cnc_c', name: 'Brahe', label: 'BRAHE', unlocked: true, tag: 'Gas Giant',
        rx: 0.520, ry: 0.38, radius: 8, color: [216, 196, 138], band: [154, 128, 78], shade: [94, 78, 52],
        exo: { base: 'saturn', tint: [222, 198, 138], saturnRings: false },
      },
      {
        id: 'cnc_f', name: 'Harriot', label: 'HARRIOT', unlocked: true, tag: 'Gas Giant',
        rx: 0.700, ry: 0.58, radius: 9, color: [118, 186, 206], band: [74, 136, 168], shade: [38, 74, 98], moons: 2,
        exo: { base: 'jupiter', tint: [128, 196, 218], jupiterStorms: false },
      },
      {
        id: 'cnc_d', name: 'Lipperhey', label: 'LIPPERHEY', unlocked: true, tag: 'Outer Giant',
        rx: 0.875, ry: 0.42, radius: 11, color: [106, 146, 224], band: [64, 96, 178], shade: [30, 48, 102], moons: 1,
        exo: { base: 'neptune', tint: [112, 152, 232] },
      },
    ],
  },
  {
    id: 'kepler16',
    name: 'Kepler-16',
    label: 'Kepler-16',
    title: 'Kepler-16 Binary',
    binaryHub: { rx: 0.145, ry: 0.50, sep: 18, speed: 1.35 },
    bodies: [
      {
        id: 'k16_a', name: 'Kepler-16A', label: 'STAR A', unlocked: true, isStar: true, binaryIdx: 0, tag: 'K-Dwarf',
        rx: 0.115, ry: 0.43, radius: 12, color: [255, 168, 62], core: [255, 234, 152], shade: [204, 74, 22], corona: [238, 108, 32],
        exo: { base: 'sun', tint: [255, 168, 64], zoom: 0.80 },
      },
      {
        id: 'k16_b', name: 'Kepler-16B', label: 'STAR B', unlocked: true, isStar: true, binaryIdx: 1, tag: 'Red Dwarf',
        rx: 0.165, ry: 0.59, radius: 8, color: [232, 74, 38], core: [255, 176, 92], shade: [142, 22, 16], corona: [188, 36, 20],
        exo: { base: 'sun', tint: [238, 72, 38], zoom: 0.76 },
      },
      {
        id: 'k16_planet', name: 'Kepler-16b', label: '16B', unlocked: true, tag: 'Ringed Giant',
        rx: 0.540, ry: 0.46, radius: 10, color: [212, 198, 168], band: [152, 134, 114], ring: [188, 212, 232], shade: [82, 76, 72], hasRings: true, moons: 2,
        exo: { base: 'saturn', tint: [192, 208, 232], saturnRings: true },
      },
      {
        id: 'k16_outer', name: 'Kepler-16c', label: '16C', unlocked: true, tag: 'Ice Giant',
        rx: 0.835, ry: 0.56, radius: 7, color: [116, 176, 232], shade: [38, 72, 134], hasMoon: true, moonColor: '#dce6f4',
        exo: { base: 'neptune', tint: [122, 186, 240] },
      },
    ],
  },
];

export const SYSTEM_BY_ID = Object.fromEntries(STAR_SYSTEMS.map((s) => [s.id, s]));

export const ALL_BODY_DEFS = {};
for (const sys of STAR_SYSTEMS) {
  for (const b of sys.bodies) {
    ALL_BODY_DEFS[b.id] = { ...b, systemId: sys.id, systemName: sys.name };
  }
}
