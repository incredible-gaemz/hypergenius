export type PaletteId = 'obsidian' | 'paper' | 'moss' | 'sand' | 'blueprint';

export interface TopoPalette {
  id: PaletteId;
  name: string;
  mode: 'dark' | 'light';
  swatch: string;
  swatchAccent: string;
  background: string;
  minorContour: string;
  majorContour: string;
  /** Vertical 3D layer riser color when Fill is off */
  wall: string;
  /** Vertical 3D layer riser color when Fill is on */
  wallFill: string;
  /** Discrete flat elevation band colors from low to high when Fill is enabled */
  bands: readonly string[];
  /** Adaptive UI surface tokens for the hover sidebar */
  ui: {
    panelBg: string;
    panelBorder: string;
    textPrimary: string;
    textMuted: string;
    accent: string;
    accentText: string;
    track: string;
    controlBg: string;
    controlHoverBg: string;
    handleBg: string;
    handleBar: string;
  };
}

export const PALETTES: readonly TopoPalette[] = [
  {
    id: 'obsidian',
    name: 'Dark',
    mode: 'dark',
    swatch: '#111416',
    swatchAccent: '#7C8B94',
    background: '#0F1214',
    minorContour: '#2E373F',
    majorContour: '#7C8E99',
    wall: '#192026',
    wallFill: '#07090B',
    bands: [
      '#0C0E10',
      '#101316',
      '#14181C',
      '#181E23',
      '#1D242A',
      '#222B32',
      '#28323A',
    ],
    ui: {
      panelBg: 'rgba(15, 18, 20, 0.94)',
      panelBorder: '#2A3238',
      textPrimary: '#E6ECEF',
      textMuted: '#8D9BA4',
      accent: '#E6ECEF',
      accentText: '#0F1214',
      track: '#2C353C',
      controlBg: '#191E22',
      controlHoverBg: '#232A30',
      handleBg: 'rgba(15, 18, 20, 0.86)',
      handleBar: '#8D9BA4',
    },
  },
  {
    id: 'paper',
    name: 'Paper',
    mode: 'light',
    swatch: '#F2EFE9',
    swatchAccent: '#2A2D2B',
    background: '#F3F0EA',
    minorContour: '#C8C3B8',
    majorContour: '#3A3D39',
    wall: '#DDD8CE',
    wallFill: '#C5BFB2',
    bands: [
      '#E2DDD3',
      '#E7E3DA',
      '#ECE8E0',
      '#F1EDE6',
      '#F5F2EC',
      '#F9F7F3',
      '#FCFAF7',
    ],
    ui: {
      panelBg: 'rgba(243, 240, 234, 0.95)',
      panelBorder: '#D2CCC0',
      textPrimary: '#1D201D',
      textMuted: '#63665E',
      accent: '#1D201D',
      accentText: '#F3F0EA',
      track: '#CBC5B8',
      controlBg: '#E7E3DA',
      controlHoverBg: '#DCD7CC',
      handleBg: 'rgba(243, 240, 234, 0.9)',
      handleBar: '#4F534C',
    },
  },
  {
    id: 'moss',
    name: 'Moss',
    mode: 'dark',
    swatch: '#131C16',
    swatchAccent: '#7CA382',
    background: '#111813',
    minorContour: '#243528',
    majorContour: '#6F9976',
    wall: '#1B281F',
    wallFill: '#080D09',
    bands: [
      '#0D130F',
      '#111914',
      '#152018',
      '#1A271E',
      '#203025',
      '#273A2D',
      '#2F4536',
    ],
    ui: {
      panelBg: 'rgba(17, 24, 19, 0.94)',
      panelBorder: '#293B2E',
      textPrimary: '#E3EEE5',
      textMuted: '#88A38E',
      accent: '#A4C9AA',
      accentText: '#111813',
      track: '#2B3E30',
      controlBg: '#19241C',
      controlHoverBg: '#223126',
      handleBg: 'rgba(17, 24, 19, 0.86)',
      handleBar: '#88A38E',
    },
  },
  {
    id: 'sand',
    name: 'Sand',
    mode: 'light',
    swatch: '#EDE4D3',
    swatchAccent: '#7A5434',
    background: '#EFE7D8',
    minorContour: '#CBBBA1',
    majorContour: '#755033',
    wall: '#DED2BD',
    wallFill: '#C2B196',
    bands: [
      '#DFD2BC',
      '#E4D9C5',
      '#E9DFCE',
      '#EFE6D6',
      '#F4ECDF',
      '#F8F2E8',
      '#FBF7F0',
    ],
    ui: {
      panelBg: 'rgba(239, 231, 216, 0.95)',
      panelBorder: '#CFC0A8',
      textPrimary: '#2D2118',
      textMuted: '#735D4B',
      accent: '#6E4A2E',
      accentText: '#FBF7F0',
      track: '#CBBBA1',
      controlBg: '#E4D9C5',
      controlHoverBg: '#D9CCB4',
      handleBg: 'rgba(239, 231, 216, 0.9)',
      handleBar: '#6E4A2E',
    },
  },
  {
    id: 'blueprint',
    name: 'Slate',
    mode: 'dark',
    swatch: '#111927',
    swatchAccent: '#6D93C4',
    background: '#0F1622',
    minorContour: '#22334C',
    majorContour: '#6890C4',
    wall: '#182436',
    wallFill: '#070B13',
    bands: [
      '#0C111B',
      '#101725',
      '#141E30',
      '#19263B',
      '#1F2F48',
      '#253856',
      '#2C4264',
    ],
    ui: {
      panelBg: 'rgba(15, 22, 34, 0.94)',
      panelBorder: '#24354F',
      textPrimary: '#E3ECF8',
      textMuted: '#869FBF',
      accent: '#8CB4E8',
      accentText: '#0F1622',
      track: '#273A57',
      controlBg: '#172233',
      controlHoverBg: '#1F2E44',
      handleBg: 'rgba(15, 22, 34, 0.86)',
      handleBar: '#869FBF',
    },
  },
] as const;

export const PALETTE_BY_ID: Record<PaletteId, TopoPalette> = PALETTES.reduce(
  (acc, p) => {
    acc[p.id] = p;
    return acc;
  },
  {} as Record<PaletteId, TopoPalette>,
);

/**
 * Converts a #RRGGBB hex string into a little-endian ABGR Uint32 value
 * suitable for direct writes to Canvas ImageData Uint32Array views.
 */
export function hexToAbgrUint32(hex: string): number {
  const clean = hex.startsWith('#') ? hex.slice(1) : hex;
  const r = parseInt(clean.slice(0, 2), 16) & 0xff;
  const g = parseInt(clean.slice(2, 4), 16) & 0xff;
  const b = parseInt(clean.slice(4, 6), 16) & 0xff;
  return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
}
