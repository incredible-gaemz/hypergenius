import { hexToAbgrUint32, PALETTE_BY_ID, type PaletteId } from './palettes';

export interface TopoSettings {
  palette: PaletteId;
  /** CSS pixels per logical pixel-art cell (sharp integer block size) */
  pixelSize: number;
  /** Number of discrete elevation bands / contour intervals */
  levels: number;
  /** Terrain feature zoom (higher = wider/smoother hills, lower = denser) */
  scale: number;
  /** Animation speed multiplier (0 = still) */
  speed: number;
  /** Fill discrete elevation bands with flat stepped colors */
  fill: boolean;
  /** Slowly drift camera across the terrain while morphing */
  drift: boolean;
  /** Allow mouse pointer movement to disturb terrain elevation */
  disturb: boolean;
  /** Strength of mouse elevation disturbance */
  disturbForce: number;
  /** Radius of mouse disturbance in CSS pixels */
  disturbRadius: number;
  /** Deterministic seed for the noise permutation table */
  seed: number;
}

export interface DisturbPoint {
  /** Logical grid X coordinate */
  x: number;
  /** Logical grid Y coordinate */
  y: number;
  /** Signed elevation offset amplitude */
  strength: number;
  /** Influence radius in logical grid cells */
  radius: number;
}

export const DEFAULT_SETTINGS: TopoSettings = {
  palette: 'obsidian',
  pixelSize: 4,
  levels: 10,
  scale: 1.0,
  speed: 0.6,
  fill: false,
  drift: true,
  disturb: true,
  disturbForce: 0.7,
  disturbRadius: 120,
  seed: 1042,
};

export const SETTING_LIMITS = {
  pixelSize: { min: 2, max: 10, step: 1 },
  levels: { min: 4, max: 18, step: 1 },
  scale: { min: 0.5, max: 2.2, step: 0.1 },
  speed: { min: 0, max: 2.5, step: 0.1 },
  disturbForce: { min: 0.1, max: 1.5, step: 0.1 },
  disturbRadius: { min: 50, max: 240, step: 10 },
} as const;

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

export function clampSettings(partial: Partial<TopoSettings>): TopoSettings {
  const palette: PaletteId =
    partial.palette && partial.palette in PALETTE_BY_ID
      ? partial.palette
      : DEFAULT_SETTINGS.palette;

  const pixelSize = Math.round(
    clamp(
      Number.isFinite(partial.pixelSize) ? Number(partial.pixelSize) : DEFAULT_SETTINGS.pixelSize,
      SETTING_LIMITS.pixelSize.min,
      SETTING_LIMITS.pixelSize.max,
    ),
  );

  const levels = Math.round(
    clamp(
      Number.isFinite(partial.levels) ? Number(partial.levels) : DEFAULT_SETTINGS.levels,
      SETTING_LIMITS.levels.min,
      SETTING_LIMITS.levels.max,
    ),
  );

  const scale = Number(
    clamp(
      Number.isFinite(partial.scale) ? Number(partial.scale) : DEFAULT_SETTINGS.scale,
      SETTING_LIMITS.scale.min,
      SETTING_LIMITS.scale.max,
    ).toFixed(2),
  );

  const speed = Number(
    clamp(
      Number.isFinite(partial.speed) ? Number(partial.speed) : DEFAULT_SETTINGS.speed,
      SETTING_LIMITS.speed.min,
      SETTING_LIMITS.speed.max,
    ).toFixed(2),
  );

  const disturbForce = Number(
    clamp(
      Number.isFinite(partial.disturbForce)
        ? Number(partial.disturbForce)
        : DEFAULT_SETTINGS.disturbForce,
      SETTING_LIMITS.disturbForce.min,
      SETTING_LIMITS.disturbForce.max,
    ).toFixed(2),
  );

  const disturbRadius = Math.round(
    clamp(
      Number.isFinite(partial.disturbRadius)
        ? Number(partial.disturbRadius)
        : DEFAULT_SETTINGS.disturbRadius,
      SETTING_LIMITS.disturbRadius.min,
      SETTING_LIMITS.disturbRadius.max,
    ),
  );

  const seed = Number.isFinite(partial.seed)
    ? Math.floor(Math.abs(Number(partial.seed))) % 100000
    : DEFAULT_SETTINGS.seed;

  return {
    palette,
    pixelSize,
    levels,
    scale,
    speed,
    fill: typeof partial.fill === 'boolean' ? partial.fill : DEFAULT_SETTINGS.fill,
    drift: typeof partial.drift === 'boolean' ? partial.drift : DEFAULT_SETTINGS.drift,
    disturb:
      typeof partial.disturb === 'boolean' ? partial.disturb : DEFAULT_SETTINGS.disturb,
    disturbForce,
    disturbRadius,
    seed,
  };
}

/**
 * 12 canonical 3D gradient directions for Simplex noise.
 */
const GRAD3: ReadonlyArray<readonly [number, number, number]> = [
  [1, 1, 0],
  [-1, 1, 0],
  [1, -1, 0],
  [-1, -1, 0],
  [1, 0, 1],
  [-1, 0, 1],
  [1, 0, -1],
  [-1, 0, -1],
  [0, 1, 1],
  [0, -1, 1],
  [0, 1, -1],
  [0, -1, -1],
];

const F3 = 1.0 / 3.0;
const G3 = 1.0 / 6.0;

export interface NoiseTables {
  seed: number;
  perm: Uint8Array;
  permMod12: Uint8Array;
}

/**
 * Builds deterministic permutation tables for fast 3D Simplex noise.
 */
export function createNoiseTables(seed: number): NoiseTables {
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) {
    p[i] = i;
  }

  // Mulberry32 PRNG for clean deterministic shuffles
  let state = (seed | 0) + 0x6d2b79f5;
  for (let i = 255; i > 0; i--) {
    state = Math.imul(state ^ (state >>> 15), state | 1);
    state ^= state + Math.imul(state ^ (state >>> 7), state | 61);
    const r = ((state ^ (state >>> 14)) >>> 0) / 4294967296;
    const j = Math.floor(r * (i + 1));
    const tmp = p[i];
    p[i] = p[j];
    p[j] = tmp;
  }

  const perm = new Uint8Array(512);
  const permMod12 = new Uint8Array(512);
  for (let i = 0; i < 512; i++) {
    perm[i] = p[i & 255];
    permMod12[i] = perm[i] % 12;
  }

  return { seed, perm, permMod12 };
}

/**
 * Evaluates 3D Simplex noise in approximate range [-1, 1].
 */
export function simplex3D(
  tables: NoiseTables,
  xin: number,
  yin: number,
  zin: number,
): number {
  const { perm, permMod12 } = tables;

  const s = (xin + yin + zin) * F3;
  const i = Math.floor(xin + s);
  const j = Math.floor(yin + s);
  const k = Math.floor(zin + s);

  const t = (i + j + k) * G3;
  const x0 = xin - (i - t);
  const y0 = yin - (j - t);
  const z0 = zin - (k - t);

  let i1 = 0;
  let j1 = 0;
  let k1 = 0;
  let i2 = 0;
  let j2 = 0;
  let k2 = 0;

  if (x0 >= y0) {
    if (y0 >= z0) {
      i1 = 1;
      i2 = 1;
      j2 = 1;
    } else if (x0 >= z0) {
      i1 = 1;
      i2 = 1;
      k2 = 1;
    } else {
      k1 = 1;
      i2 = 1;
      k2 = 1;
    }
  } else {
    if (y0 < z0) {
      k1 = 1;
      j2 = 1;
      k2 = 1;
    } else if (x0 < z0) {
      j1 = 1;
      j2 = 1;
      k2 = 1;
    } else {
      j1 = 1;
      i2 = 1;
      j2 = 1;
    }
  }

  const x1 = x0 - i1 + G3;
  const y1 = y0 - j1 + G3;
  const z1 = z0 - k1 + G3;
  const x2 = x0 - i2 + 2.0 * G3;
  const y2 = y0 - j2 + 2.0 * G3;
  const z2 = z0 - k2 + 2.0 * G3;
  const x3 = x0 - 1.0 + 3.0 * G3;
  const y3 = y0 - 1.0 + 3.0 * G3;
  const z3 = z0 - 1.0 + 3.0 * G3;

  const ii = i & 255;
  const jj = j & 255;
  const kk = k & 255;

  let n0 = 0;
  let n1 = 0;
  let n2 = 0;
  let n3 = 0;

  let t0 = 0.6 - x0 * x0 - y0 * y0 - z0 * z0;
  if (t0 > 0) {
    const gi0 = permMod12[ii + perm[jj + perm[kk]]];
    const g0 = GRAD3[gi0];
    t0 *= t0;
    n0 = t0 * t0 * (g0[0] * x0 + g0[1] * y0 + g0[2] * z0);
  }

  let t1 = 0.6 - x1 * x1 - y1 * y1 - z1 * z1;
  if (t1 > 0) {
    const gi1 = permMod12[ii + i1 + perm[jj + j1 + perm[kk + k1]]];
    const g1 = GRAD3[gi1];
    t1 *= t1;
    n1 = t1 * t1 * (g1[0] * x1 + g1[1] * y1 + g1[2] * z1);
  }

  let t2 = 0.6 - x2 * x2 - y2 * y2 - z2 * z2;
  if (t2 > 0) {
    const gi2 = permMod12[ii + i2 + perm[jj + j2 + perm[kk + k2]]];
    const g2 = GRAD3[gi2];
    t2 *= t2;
    n2 = t2 * t2 * (g2[0] * x2 + g2[1] * y2 + g2[2] * z2);
  }

  let t3 = 0.6 - x3 * x3 - y3 * y3 - z3 * z3;
  if (t3 > 0) {
    const gi3 = permMod12[ii + 1 + perm[jj + 1 + perm[kk + 1]]];
    const g3 = GRAD3[gi3];
    t3 *= t3;
    n3 = t3 * t3 * (g3[0] * x3 + g3[1] * y3 + g3[2] * z3);
  }

  return 32.0 * (n0 + n1 + n2 + n3);
}

/**
 * Samples normalized organic topography elevation in [0, 1] using 2-octave fBM.
 */
export function sampleElevation(
  tables: NoiseTables,
  x: number,
  y: number,
  z: number,
): number {
  const n1 = simplex3D(tables, x, y, z);
  const n2 = simplex3D(tables, x * 2.05 + 17.3, y * 2.05 - 9.7, z * 1.15);
  const combined = n1 * 0.72 + n2 * 0.28;
  // Normalize cleanly into [0, 1]
  return clamp((combined + 0.85) / 1.7, 0, 0.9999);
}

export interface PackedPaletteColors {
  background: number;
  minorContour: number;
  majorContour: number;
  bands: Uint32Array;
}

export function packPaletteColors(paletteId: PaletteId): PackedPaletteColors {
  const p = PALETTE_BY_ID[paletteId] ?? PALETTE_BY_ID.obsidian;
  const bands = new Uint32Array(p.bands.length);
  for (let i = 0; i < p.bands.length; i++) {
    bands[i] = hexToAbgrUint32(p.bands[i]);
  }
  return {
    background: hexToAbgrUint32(p.background),
    minorContour: hexToAbgrUint32(p.minorContour),
    majorContour: hexToAbgrUint32(p.majorContour),
    bands,
  };
}

export interface RenderScratch {
  /** Quantized integer elevation band grid of size (width + 1) * (height + 1) */
  bandGrid: Uint8Array;
}

export function createRenderScratch(width: number, height: number): RenderScratch {
  return {
    bandGrid: new Uint8Array((width + 1) * (height + 1)),
  };
}

/**
 * Renders one razor-sharp pixel-art topographic frame directly into a Uint32Array
 * pixel buffer (ABGR little-endian). Every pixel is strictly a discrete palette color
 * with zero anti-aliasing or blending.
 */
export function renderTopographyFrame(
  pixels: Uint32Array,
  width: number,
  height: number,
  time: number,
  settings: TopoSettings,
  tables: NoiseTables,
  scratch?: RenderScratch,
  disturbPoints?: readonly DisturbPoint[],
): void {
  const colors = packPaletteColors(settings.palette);
  const gridW = width + 1;
  const gridH = height + 1;
  const needed = gridW * gridH;
  const bandGrid =
    scratch && scratch.bandGrid.length >= needed
      ? scratch.bandGrid
      : new Uint8Array(needed);

  const levels = settings.levels;
  // Keep physical terrain scale consistent across pixel sizes by multiplying by pixelSize
  const baseFreq = 0.0024 / settings.scale;
  const step = baseFreq * settings.pixelSize;

  const driftX = settings.drift ? time * 0.14 : 0;
  const driftY = settings.drift ? time * 0.07 : 0;
  const z = time * 0.16;

  // Precompute bounding boxes for active disturbance points
  const activeDisturb: Array<{
    x: number;
    y: number;
    r2: number;
    invR2: number;
    strength: number;
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  }> = [];

  if (disturbPoints && disturbPoints.length > 0) {
    for (let i = 0; i < disturbPoints.length; i++) {
      const p = disturbPoints[i];
      if (p.radius > 0 && p.strength !== 0) {
        const r = p.radius;
        activeDisturb.push({
          x: p.x,
          y: p.y,
          r2: r * r,
          invR2: 1 / (r * r),
          strength: p.strength,
          minX: p.x - r,
          maxX: p.x + r,
          minY: p.y - r,
          maxY: p.y + r,
        });
      }
    }
  }

  const hasDisturb = activeDisturb.length > 0;

  // Pass 1: compute quantized integer elevation band for each cell (+1 right/bottom margin)
  for (let y = 0; y < gridH; y++) {
    const ny = y * step + driftY;
    const rowOffset = y * gridW;
    for (let x = 0; x < gridW; x++) {
      const nx = x * step + driftX;
      let elev = sampleElevation(tables, nx, ny, z);

      if (hasDisturb) {
        let offset = 0;
        for (let k = 0; k < activeDisturb.length; k++) {
          const p = activeDisturb[k];
          if (y < p.minY || y > p.maxY || x < p.minX || x > p.maxX) continue;
          const dx = x - p.x;
          const dy = y - p.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < p.r2) {
            const t = 1 - d2 * p.invR2;
            offset += p.strength * t * t;
          }
        }
        if (offset !== 0) {
          elev = clamp(elev + offset, 0, 0.9999);
        }
      }

      bandGrid[rowOffset + x] = Math.floor(elev * levels);
    }
  }

  // Pass 2: sharp 1-pixel contour edge detection + optional flat band fill
  const majorInterval = levels >= 12 ? 4 : 3;
  const bandCount = colors.bands.length;
  const maxBandIdx = Math.max(1, levels - 1);
  const useFill = settings.fill;
  const bgColor = colors.background;
  const minorColor = colors.minorContour;
  const majorColor = colors.majorContour;
  const bandColors = colors.bands;

  for (let y = 0; y < height; y++) {
    const gridRow = y * gridW;
    const nextGridRow = gridRow + gridW;
    const outRow = y * width;

    for (let x = 0; x < width; x++) {
      const cur = bandGrid[gridRow + x];
      const right = bandGrid[gridRow + x + 1];
      const down = bandGrid[nextGridRow + x];

      if (cur !== right || cur !== down) {
        // Determine highest boundary level crossed at this pixel for crisp index lines
        let boundary = cur;
        if (right > boundary) boundary = right;
        if (down > boundary) boundary = down;
        pixels[outRow + x] =
          boundary % majorInterval === 0 ? majorColor : minorColor;
      } else if (useFill) {
        const colorIdx = Math.min(
          bandCount - 1,
          Math.floor((cur / maxBandIdx) * (bandCount - 1)),
        );
        pixels[outRow + x] = bandColors[colorIdx];
      } else {
        pixels[outRow + x] = bgColor;
      }
    }
  }
}
