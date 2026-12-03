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
      { id: 'uranus', kind: 'uranus', name: 'Uranus', label: 'URANUS', unlocked: true, tag: 'Ice Giant', rx: 0.755, ry: 0.38, radius: 10, color: [132, 224, 234], high: [196, 246, 252], ring: [182, 232, 240], shade: [48, 118, 136], atmos: [148, 236, 246], hasVerticalRing: true, moons: 2 },
      { id: 'neptune', kind: 'neptune', name: 'Neptune', label: 'NEPTUNE', unlocked: true, tag: 'Ice Giant', rx: 0.850, ry: 0.62, radius: 10, color: [62, 122, 238], high: [108, 168, 255], shade: [22, 46, 124], atmos: [96, 158, 255], hasMoon: true, moonColor: '#e8d6d4' },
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
      { id: 't1_c', kind: 'sulfur', name: 'TRAPPIST-1c', label: '1C', unlocked: true, tag: 'Scorched Crust', rx: 0.315, ry: 0.62, radius: 9, color: [196, 114, 68], high: [248, 208, 114], dark: [84, 42, 34], shade: [68, 32, 26], atmos: [236, 134, 78] },
      { id: 't1_d', kind: 'twilight', name: 'TRAPPIST-1d', label: '1D', unlocked: true, tag: 'Twilight Ring', rx: 0.430, ry: 0.40, radius: 8, color: [204, 122, 72], melt: [62, 126, 168], ice: [208, 228, 248], shade: [46, 68, 118], atmos: [216, 146, 124] },
      { id: 't1_e', kind: 'eyeball', name: 'TRAPPIST-1e', label: '1E', unlocked: true, tag: 'Eyeball Ocean', rx: 0.555, ry: 0.61, radius: 10, color: [42, 104, 174], land: [152, 68, 68], ice: [218, 238, 255], shade: [24, 52, 98], atmos: [218, 128, 114] },
      { id: 't1_f', kind: 'frozenbay', name: 'TRAPPIST-1f', label: '1F', unlocked: true, tag: 'Frozen Sea', rx: 0.680, ry: 0.39, radius: 10, color: [38, 96, 158], land: [122, 156, 188], ice: [226, 244, 255], shade: [22, 48, 92], atmos: [164, 212, 248] },
      { id: 't1_g', kind: 'cryo', name: 'TRAPPIST-1g', label: '1G', unlocked: true, tag: 'Cryo Shell', rx: 0.805, ry: 0.62, radius: 10, color: [176, 198, 222], high: [232, 244, 255], dark: [128, 66, 64], shade: [64, 82, 112], atmos: [148, 206, 244] },
      { id: 't1_h', kind: 'rocky', name: 'TRAPPIST-1h', label: '1H', unlocked: true, tag: 'Snowball', rx: 0.915, ry: 0.43, radius: 7, color: [198, 214, 232], high: [240, 248, 255], shade: [82, 98, 124], atmos: [176, 214, 248] },
    ],
  },
  {
    id: 'alphacen',
    name: 'Alpha Cen',
    label: 'Alpha Cen',
    title: 'Alpha Centauri',
    bodies: [
      { id: 'acen_dyson', kind: 'dyson', name: 'Dyson Swarm', label: 'DYSON', unlocked: true, isStar: true, tag: 'Megastructure', rx: 0.085, ry: 0.50, radius: 20, color: [255, 168, 56], core: [255, 242, 184], shade: [198, 48, 20], corona: [248, 98, 34], dyson: [72, 238, 224] },
      { id: 'acen_adranos', kind: 'lava', name: 'Adranos', label: 'ADRANOS', unlocked: true, tag: 'Volcanic World', rx: 0.235, ry: 0.39, radius: 10, color: [52, 30, 32], shade: [22, 14, 18], lava: [255, 118, 34], lavaHot: [255, 232, 126] },
      { id: 'acen_persephone', kind: 'persephone', name: 'Persephone', label: 'PERSEPHONE', unlocked: true, tag: 'Purple World', rx: 0.370, ry: 0.63, radius: 11, color: [30, 44, 112], flora: [176, 78, 232], glow: [74, 236, 206], shade: [14, 18, 48], atmos: [184, 118, 248], hasMoon: true, moonColor: '#d8b4fe' },
      { id: 'acen_machine', kind: 'machine', name: 'Machine World', label: 'MACHINA', unlocked: true, tag: 'Cyber World', rx: 0.505, ry: 0.40, radius: 11, color: [72, 86, 104], circuit: [56, 238, 214], coreGlow: [255, 182, 64], shade: [24, 30, 42], hasMoon: true, moonColor: '#56e8d4' },
      { id: 'acen_perchta', kind: 'perchta', name: 'Perchta', label: 'PERCHTA', unlocked: true, tag: 'Azure Giant', rx: 0.640, ry: 0.61, radius: 13, color: [48, 122, 214], band: [186, 232, 255], bandDark: [24, 62, 134], shade: [16, 36, 84], atmos: [132, 204, 252], moons: 2 },
      { id: 'acen_ringworld', kind: 'ringworld', name: 'Ringworld', label: 'RINGWORLD', unlocked: true, tag: 'Habitat Ring', rx: 0.775, ry: 0.39, radius: 12, color: [56, 152, 212], land: [72, 178, 86], ring: [164, 182, 202], shade: [48, 58, 76], glow: [255, 224, 118] },
      { id: 'acen_starworld', kind: 'starworld', name: 'Starworld', label: 'STARWORLD', unlocked: true, tag: 'Star Habitat', rx: 0.905, ry: 0.62, radius: 12, color: [42, 128, 206], land: [78, 184, 88], core: [84, 242, 232], shade: [20, 52, 98] },
    ],
  },
  {
    id: 'kepler186',
    name: 'Kepler-186',
    label: 'Kepler-186',
    title: 'Kepler-186',
    bodies: [
      { id: 'k186_star', kind: 'star', name: 'Kepler-186', label: 'K-186', unlocked: true, isStar: true, tag: 'M1V Star', rx: 0.085, ry: 0.50, radius: 22, color: [246, 116, 46], core: [255, 214, 126], shade: [176, 44, 18], corona: [214, 68, 24] },
      { id: 'k186_b', kind: 'rocky', name: 'Kepler-186b', label: '186B', unlocked: true, tag: 'Rocky', rx: 0.245, ry: 0.42, radius: 7, color: [178, 134, 112], high: [214, 168, 146], shade: [82, 54, 46] },
      { id: 'k186_c', kind: 'cloud', name: 'Kepler-186c', label: '186C', unlocked: true, tag: 'Cloudy', rx: 0.380, ry: 0.62, radius: 9, color: [218, 168, 108], band: [244, 206, 148], shade: [112, 74, 42] },
      { id: 'k186_d', kind: 'canyon', name: 'Kepler-186d', label: '186D', unlocked: true, tag: 'Super-Earth', rx: 0.525, ry: 0.39, radius: 10, color: [188, 112, 78], high: [232, 158, 112], dark: [92, 44, 34], shade: [78, 38, 32] },
      { id: 'k186_e', kind: 'rocky', name: 'Kepler-186e', label: '186E', unlocked: true, tag: 'Rocky', rx: 0.675, ry: 0.61, radius: 9, color: [148, 154, 146], high: [192, 198, 188], shade: [68, 72, 78] },
      { id: 'k186_f', kind: 'exoearth', name: 'Kepler-186f', label: '186F', unlocked: true, tag: 'Temperate', rx: 0.855, ry: 0.44, radius: 10, color: [36, 98, 168], land: [164, 78, 62], highLand: [194, 146, 106], shade: [20, 44, 86], atmos: [164, 198, 232], hasMoon: true, moonColor: '#d0d6e0' },
    ],
  },
  {
    id: 'gargantua',
    name: 'Gargantua',
    label: 'Gargantua',
    title: 'Gargantua · Interstellar',
    bodies: [
      { id: 'bh_gargantua', kind: 'blackhole', name: 'Gargantua', label: 'GARGANTUA', unlocked: true, isStar: true, tag: 'Black Hole', rx: 0.145, ry: 0.50, radius: 19, color: [255, 166, 48], core: [255, 246, 204], rim: [255, 118, 28], corona: [188, 62, 16] },
      { id: 'garg_miller', kind: 'tidal', name: "Miller's Planet", label: 'MILLER', unlocked: true, tag: 'Tidal Ocean', rx: 0.390, ry: 0.38, radius: 11, color: [24, 98, 174], high: [182, 238, 255], shade: [10, 32, 74], atmos: [142, 212, 255] },
      { id: 'garg_mann', kind: 'iceclouds', name: "Mann's Planet", label: 'MANN', unlocked: true, tag: 'Frozen Clouds', rx: 0.565, ry: 0.64, radius: 11, color: [204, 224, 242], band: [244, 250, 255], shade: [78, 102, 134], atmos: [182, 218, 248] },
      { id: 'garg_edmunds', kind: 'exoearth', name: "Edmunds' Planet", label: 'EDMUNDS', unlocked: true, tag: 'Desert Oasis', rx: 0.745, ry: 0.40, radius: 12, color: [38, 126, 152], land: [164, 94, 56], highLand: [214, 148, 96], shade: [22, 52, 76], atmos: [174, 218, 232], hasMoon: true, moonColor: '#d4c6b8' },
      { id: 'garg_cooper', kind: 'station', name: 'Cooper Station', label: 'COOPER', unlocked: true, tag: 'O’Neill Habitat', rx: 0.900, ry: 0.61, radius: 8, color: [192, 204, 218], high: [246, 248, 255], shade: [82, 92, 112], glow: [255, 204, 96] },
    ],
  },
  {
    id: 'outerwilds',
    name: 'Outer Wilds',
    label: 'Outer Wilds',
    title: 'Hearthian System · Outer Wilds',
    bodies: [
      { id: 'ow_sun', kind: 'star', name: 'Hearthian Sun', label: 'SUN', unlocked: true, isStar: true, tag: 'Amber Star', rx: 0.085, ry: 0.50, radius: 22, color: [252, 168, 52], core: [255, 248, 204], shade: [204, 62, 18], corona: [248, 124, 34] },
      { id: 'ow_ember', kind: 'sandstone', name: 'Ember Twin', label: 'TWINS', unlocked: true, tag: 'Hourglass Twins', rx: 0.255, ry: 0.40, radius: 9, color: [198, 94, 54], high: [244, 198, 118], dark: [98, 38, 28], shade: [84, 34, 24], atmos: [238, 148, 92], hasMoon: true, moonColor: '#f4c676' },
      { id: 'ow_hearth', kind: 'hearth', name: 'Timber Hearth', label: 'HEARTH', unlocked: true, tag: 'Geyser World', rx: 0.415, ry: 0.62, radius: 10, color: [48, 128, 72], water: [48, 174, 194], high: [128, 92, 64], shade: [22, 54, 48], atmos: [108, 204, 238], hasMoon: true, moonColor: '#cbd5e1' },
      { id: 'ow_brittle', kind: 'brittle', name: 'Brittle Hollow', label: 'BRITTLE', unlocked: true, tag: 'Hollow Crust', rx: 0.575, ry: 0.39, radius: 10, color: [68, 74, 112], glow: [222, 102, 252], high: [168, 194, 238], shade: [28, 30, 54], atmos: [146, 128, 242], hasMoon: true, moonColor: '#ff7a2e' },
      { id: 'ow_giants', kind: 'giants', name: "Giant's Deep", label: 'GIANTS', unlocked: true, tag: 'Cyclone Sea', rx: 0.745, ry: 0.61, radius: 13, color: [24, 114, 98], band: [138, 242, 204], bandDark: [10, 56, 54], shade: [10, 44, 46], atmos: [72, 224, 182], hasMoon: true, moonColor: '#cbd5e1' },
      { id: 'ow_bramble', kind: 'bramble', name: 'Dark Bramble', label: 'BRAMBLE', unlocked: true, tag: 'Spore Void', rx: 0.905, ry: 0.43, radius: 11, color: [128, 148, 164], void: [16, 28, 38], glow: [255, 212, 104], shade: [48, 60, 76], atmos: [114, 168, 176] },
    ],
  },
  {
    id: 'exotic',
    name: 'Exotic',
    label: 'Exotic',
    title: 'Exotic Worlds',
    bodies: [
      { id: 'ex_rigel', kind: 'star', name: 'Rigel', label: 'RIGEL', unlocked: true, isStar: true, tag: 'O-Type Star', rx: 0.085, ry: 0.50, radius: 22, color: [96, 208, 255], core: [244, 252, 255], shade: [36, 98, 224], corona: [56, 168, 255] },
      { id: 'ex_cube', kind: 'cube', name: 'Cube World', label: 'CUBE', unlocked: true, tag: 'Cubic Earth', rx: 0.270, ry: 0.40, radius: 11, color: [42, 118, 196], land: [74, 168, 76], shade: [18, 44, 82], atmos: [120, 196, 255] },
      { id: 'ex_torus', kind: 'torus', name: 'Donut World', label: 'DONUT', unlocked: true, tag: 'Torus Earth', rx: 0.465, ry: 0.62, radius: 12, color: [42, 118, 196], land: [74, 168, 76], shade: [18, 44, 82], atmos: [120, 196, 255] },
      { id: 'adr_nyx', kind: 'crystal', name: 'Nyx Crystal', label: 'NYX', unlocked: true, tag: 'Diamond World', rx: 0.665, ry: 0.39, radius: 11, color: [48, 146, 152], high: [188, 252, 248], dark: [18, 46, 62], ring: [128, 238, 224], ringDark: [56, 128, 134], shade: [14, 34, 48], hasRings: true, moons: 2 },
      { id: 'ex_ghost', kind: 'ghost', name: 'Ghost World', label: 'GHOST', unlocked: true, tag: 'Spectral World', rx: 0.865, ry: 0.60, radius: 11, color: [24, 148, 142], high: [152, 252, 238], dark: [10, 32, 44], shade: [8, 22, 34], atmos: [96, 248, 224] },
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
