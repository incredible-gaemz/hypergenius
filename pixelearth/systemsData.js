// Multi-star system definitions for the PixelEarth System Atlas

export const STAR_SYSTEMS = [
  {
    id: 'sol',
    name: 'Sol',
    label: 'Sol',
    title: 'Solar System',
    belts: [
      // Fits cleanly in the gap between Mars (orbit ~157+9=166px) and Jupiter (orbit ~202-16=186px)
      { rMin: 172, rMax: 179, count: 64, color: [128, 124, 118], speed: 0.08 },
    ],
    bodies: [
      { id: 'sun', kind: 'star', name: 'Sun', label: 'SUN', unlocked: true, isStar: true, tag: 'G2V Star', rx: 0.070, ry: 0.50, radius: 24, color: [255, 206, 76], core: [255, 248, 198], shade: [224, 82, 22], corona: [248, 134, 34] },
      { id: 'mercury', kind: 'rocky', name: 'Mercury', label: 'MERCURY', unlocked: true, tag: 'Rocky', rx: 0.175, ry: 0.41, radius: 7, color: [182, 176, 168], high: [224, 218, 210], shade: [82, 78, 76] },
      { id: 'venus', kind: 'cloud', name: 'Venus', label: 'VENUS', unlocked: true, tag: 'Thick Clouds', rx: 0.250, ry: 0.63, radius: 10, color: [238, 204, 126], band: [252, 232, 176], shade: [148, 98, 46], atmos: [255, 224, 148] },
      { id: 'earth', kind: 'earth', name: 'Earth', label: 'EARTH', unlocked: true, tag: 'Ocean World', rx: 0.335, ry: 0.37, radius: 10, color: [42, 126, 208], land: [78, 158, 74], shade: [14, 42, 92], atmos: [108, 196, 255], hasMoon: true, moonColor: '#dce2ec' },
      { id: 'mars', kind: 'mars', name: 'Mars', label: 'MARS', unlocked: true, tag: 'Desert', rx: 0.420, ry: 0.64, radius: 9, color: [212, 98, 56], high: [238, 138, 86], dark: [118, 52, 36], shade: [94, 34, 22], atmos: [236, 138, 92] },
      { id: 'jupiter', kind: 'jupiter', name: 'Jupiter', label: 'JUPITER', unlocked: true, tag: 'Gas Giant', rx: 0.525, ry: 0.39, radius: 16, color: [232, 204, 168], band: [176, 98, 54], bandDark: [128, 66, 38], shade: [92, 54, 36], atmos: [238, 206, 158], hasSpot: true, moons: 3 },
      { id: 'saturn', kind: 'saturn', name: 'Saturn', label: 'SATURN', unlocked: true, tag: 'Ringed Giant', rx: 0.645, ry: 0.62, radius: 13, color: [236, 212, 156], band: [192, 154, 96], ring: [228, 206, 158], ringDark: [164, 142, 102], shade: [118, 92, 58], atmos: [238, 214, 158], hasRings: true, moons: 2 },
      { id: 'uranus', kind: 'uranus', name: 'Uranus', label: 'URANUS', unlocked: true, tag: 'Ice Giant', rx: 0.755, ry: 0.38, radius: 10, color: [132, 224, 234], high: [196, 246, 252], ring: [182, 232, 240], shade: [48, 118, 136], atmos: [148, 236, 246], hasVerticalRing: true },
      { id: 'neptune', kind: 'neptune', name: 'Neptune', label: 'NEPTUNE', unlocked: true, tag: 'Ice Giant', rx: 0.850, ry: 0.62, radius: 10, color: [62, 122, 238], high: [108, 168, 255], shade: [22, 46, 124], atmos: [96, 158, 255] },
      { id: 'pluto', kind: 'pluto', name: 'Pluto', label: 'PLUTO', unlocked: true, tag: 'Dwarf Planet', rx: 0.940, ry: 0.42, radius: 6, color: [196, 152, 126], dark: [98, 54, 46], high: [248, 238, 228], shade: [82, 48, 40], atmos: [168, 202, 244], hasMoon: true, moonColor: '#c29486' },
    ],
  },
  {
    id: 'trappist',
    name: 'TRAPPIST-1',
    label: 'Trappist-1',
    title: 'TRAPPIST-1',
    bodies: [
      { id: 't1_star', kind: 'star', name: 'TRAPPIST-1', label: 'T1 STAR', unlocked: true, isStar: true, tag: 'M8V Red Dwarf', rx: 0.085, ry: 0.50, radius: 19, color: [234, 68, 32], core: [255, 206, 118], shade: [134, 18, 16], corona: [212, 44, 22] },
      { id: 't1_b', kind: 'lava', name: 'TRAPPIST-1b', label: '1B', unlocked: true, tag: 'Magma World', rx: 0.215, ry: 0.39, radius: 9, color: [86, 62, 58], shade: [32, 22, 26], lava: [255, 168, 48], lavaHot: [255, 232, 124], atmos: [242, 86, 42] },
      { id: 't1_c', kind: 'mars', name: 'TRAPPIST-1c', label: '1C', unlocked: true, tag: 'Scorched Crust', rx: 0.315, ry: 0.62, radius: 9, color: [196, 114, 68], high: [244, 194, 112], dark: [94, 48, 38], shade: [68, 32, 26], atmos: [236, 134, 78] },
      { id: 't1_d', kind: 'twilight', name: 'TRAPPIST-1d', label: '1D', unlocked: true, tag: 'Twilight Ring', rx: 0.430, ry: 0.40, radius: 8, color: [204, 122, 72], melt: [62, 126, 168], ice: [208, 228, 248], shade: [46, 68, 118], atmos: [216, 146, 124] },
      { id: 't1_e', kind: 'eyeball', name: 'TRAPPIST-1e', label: '1E', unlocked: true, tag: 'Eyeball Ocean', rx: 0.555, ry: 0.61, radius: 10, color: [42, 104, 174], land: [152, 68, 68], ice: [218, 238, 255], shade: [24, 52, 98], atmos: [218, 128, 114] },
      { id: 't1_f', kind: 'eyeball', name: 'TRAPPIST-1f', label: '1F', unlocked: true, tag: 'Frozen Sea', rx: 0.680, ry: 0.39, radius: 10, color: [54, 126, 176], land: [122, 152, 184], ice: [224, 242, 255], shade: [26, 58, 106], atmos: [164, 212, 248] },
      { id: 't1_g', kind: 'pluto', name: 'TRAPPIST-1g', label: '1G', unlocked: true, tag: 'Cryo Shell', rx: 0.805, ry: 0.62, radius: 10, color: [176, 198, 222], high: [232, 244, 255], dark: [86, 118, 148], shade: [64, 82, 112], atmos: [148, 206, 244] },
      { id: 't1_h', kind: 'rocky', name: 'TRAPPIST-1h', label: '1H', unlocked: true, tag: 'Snowball', rx: 0.915, ry: 0.43, radius: 7, color: [198, 214, 232], high: [240, 248, 255], shade: [82, 98, 124], atmos: [176, 214, 248] },
    ],
  },
  {
    id: 'alphacen',
    name: 'Alpha Cen',
    label: 'Alpha Cen',
    title: 'Alpha Centauri',
    binaryHub: { rx: 0.155, ry: 0.50, sep: 32, speed: 0.85 },
    bodies: [
      { id: 'acen_a', kind: 'star', name: 'Alpha Cen A', label: 'CEN A', unlocked: false, isStar: true, binaryIdx: 0, tag: 'G2V Star', rx: 0.120, ry: 0.42, radius: 18, color: [255, 220, 96], core: [255, 248, 206], shade: [232, 128, 32], corona: [248, 168, 48] },
      { id: 'acen_b', kind: 'star', name: 'Alpha Cen B', label: 'CEN B', unlocked: false, isStar: true, binaryIdx: 1, tag: 'K1V Star', rx: 0.165, ry: 0.62, radius: 14, color: [248, 148, 56], core: [255, 218, 134], shade: [192, 68, 22], corona: [224, 96, 28] },
      { id: 'acen_ab_cand', kind: 'jupiter', name: 'Alpha Cen Ab', label: 'CEN AB', unlocked: false, tag: 'Warm Giant', rx: 0.395, ry: 0.41, radius: 13, color: [216, 174, 122], band: [164, 108, 66], bandDark: [122, 74, 46], shade: [92, 62, 42], moons: 2 },
      { id: 'proxima', kind: 'star', name: 'Proxima Cen', label: 'PROXIMA', unlocked: false, isStar: true, tag: 'Red Dwarf', rx: 0.720, ry: 0.48, radius: 13, color: [236, 72, 34], core: [255, 182, 92], shade: [138, 22, 14], corona: [184, 34, 18] },
      { id: 'prox_d', kind: 'rocky', name: 'Proxima d', label: 'PROX D', unlocked: false, orbitCenter: 'proxima', tag: 'Rocky', rx: 0.835, ry: 0.34, radius: 6, color: [186, 128, 106], high: [220, 164, 142], shade: [78, 44, 36] },
      { id: 'prox_b', kind: 'eyeball', name: 'Proxima b', label: 'PROX B', unlocked: false, orbitCenter: 'proxima', tag: 'Habitable', rx: 0.905, ry: 0.64, radius: 10, color: [62, 138, 172], land: [168, 92, 68], ice: [220, 236, 248], shade: [22, 42, 68], hasMoon: true, moonColor: '#d2c8c4' },
    ],
  },
  {
    id: 'kepler186',
    name: 'Kepler-186',
    label: 'Kepler-186',
    title: 'Kepler-186',
    bodies: [
      { id: 'k186_star', kind: 'star', name: 'Kepler-186', label: 'K-186', unlocked: false, isStar: true, tag: 'M1V Star', rx: 0.085, ry: 0.50, radius: 22, color: [246, 116, 46], core: [255, 214, 126], shade: [176, 44, 18], corona: [214, 68, 24] },
      { id: 'k186_b', kind: 'rocky', name: 'Kepler-186b', label: '186B', unlocked: false, tag: 'Rocky', rx: 0.245, ry: 0.42, radius: 7, color: [178, 134, 112], high: [214, 168, 146], shade: [82, 54, 46] },
      { id: 'k186_c', kind: 'cloud', name: 'Kepler-186c', label: '186C', unlocked: false, tag: 'Cloudy', rx: 0.380, ry: 0.62, radius: 9, color: [218, 168, 108], band: [244, 206, 148], shade: [112, 74, 42] },
      { id: 'k186_d', kind: 'mars', name: 'Kepler-186d', label: '186D', unlocked: false, tag: 'Super-Earth', rx: 0.525, ry: 0.39, radius: 10, color: [188, 116, 84], high: [224, 152, 114], dark: [116, 62, 46], shade: [94, 48, 36] },
      { id: 'k186_e', kind: 'rocky', name: 'Kepler-186e', label: '186E', unlocked: false, tag: 'Rocky', rx: 0.675, ry: 0.61, radius: 9, color: [148, 154, 146], high: [192, 198, 188], shade: [68, 72, 78] },
      { id: 'k186_f', kind: 'earth', name: 'Kepler-186f', label: '186F', unlocked: false, tag: 'Temperate', rx: 0.855, ry: 0.44, radius: 10, color: [52, 126, 194], land: [168, 86, 62], shade: [20, 44, 86], atmos: [164, 198, 232], hasMoon: true, moonColor: '#d0d6e0' },
    ],
  },
  {
    id: 'cancri55',
    name: '55 Cancri',
    label: '55 Cancri',
    title: '55 Cancri',
    bodies: [
      { id: 'cnc_star', kind: 'star', name: 'Copernicus', label: '55 CNC', unlocked: false, isStar: true, tag: 'G8V Star', rx: 0.080, ry: 0.50, radius: 24, color: [255, 198, 68], core: [255, 240, 178], shade: [224, 88, 22], corona: [248, 134, 34] },
      { id: 'cnc_e', kind: 'lava', name: 'Janssen', label: 'JANSSEN', unlocked: false, tag: 'Lava', rx: 0.215, ry: 0.44, radius: 9, color: [96, 42, 34], shade: [34, 16, 18], lava: [255, 138, 34], lavaHot: [255, 224, 108], hasPlume: true },
      { id: 'cnc_b', kind: 'jupiter', name: 'Galileo', label: 'GALILEO', unlocked: false, tag: 'Hot Giant', rx: 0.365, ry: 0.62, radius: 15, color: [232, 146, 86], band: [176, 68, 36], bandDark: [126, 44, 24], shade: [102, 38, 24] },
      { id: 'cnc_c', kind: 'jupiter', name: 'Brahe', label: 'BRAHE', unlocked: false, tag: 'Gas Giant', rx: 0.520, ry: 0.38, radius: 12, color: [216, 196, 138], band: [154, 128, 78], bandDark: [118, 94, 58], shade: [94, 78, 52] },
      { id: 'cnc_f', kind: 'jupiter', name: 'Harriot', label: 'HARRIOT', unlocked: false, tag: 'Gas Giant', rx: 0.700, ry: 0.58, radius: 13, color: [118, 186, 206], band: [74, 136, 168], bandDark: [48, 96, 124], shade: [38, 74, 98], moons: 2 },
      { id: 'cnc_d', kind: 'neptune', name: 'Lipperhey', label: 'LIPPERHEY', unlocked: false, tag: 'Outer Giant', rx: 0.875, ry: 0.42, radius: 15, color: [106, 146, 224], high: [154, 188, 248], shade: [30, 48, 102], moons: 2 },
    ],
  },
  {
    id: 'kepler16',
    name: 'Kepler-16',
    label: 'Kepler-16',
    title: 'Kepler-16 Binary',
    binaryHub: { rx: 0.145, ry: 0.50, sep: 26, speed: 1.35 },
    bodies: [
      { id: 'k16_a', kind: 'star', name: 'Kepler-16A', label: 'STAR A', unlocked: false, isStar: true, binaryIdx: 0, tag: 'K-Dwarf', rx: 0.115, ry: 0.43, radius: 17, color: [255, 168, 62], core: [255, 234, 152], shade: [204, 74, 22], corona: [238, 108, 32] },
      { id: 'k16_b', kind: 'star', name: 'Kepler-16B', label: 'STAR B', unlocked: false, isStar: true, binaryIdx: 1, tag: 'Red Dwarf', rx: 0.165, ry: 0.59, radius: 12, color: [232, 74, 38], core: [255, 176, 92], shade: [142, 22, 16], corona: [188, 36, 20] },
      { id: 'k16_planet', kind: 'saturn', name: 'Kepler-16b', label: '16B', unlocked: false, tag: 'Ringed Giant', rx: 0.540, ry: 0.46, radius: 14, color: [212, 198, 168], band: [152, 134, 114], ring: [188, 212, 232], ringDark: [122, 142, 168], shade: [82, 76, 72], hasRings: true, moons: 2 },
      { id: 'k16_outer', kind: 'neptune', name: 'Kepler-16c', label: '16C', unlocked: false, tag: 'Ice Giant', rx: 0.835, ry: 0.56, radius: 10, color: [116, 176, 232], high: [164, 214, 255], shade: [38, 72, 134], hasMoon: true, moonColor: '#dce6f4' },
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
