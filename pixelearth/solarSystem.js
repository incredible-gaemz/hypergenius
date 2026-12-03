// Pixel-art multi-system space atlas canvas (`440x216`) with rich 3D Bayer-dithered sprites
import { PALETTE_BY_ID } from './palettes.js?v=ow2';
import { STAR_SYSTEMS, SYSTEM_BY_ID } from './systemsData.js?v=ow2';

export const SOLAR_BODIES = STAR_SYSTEMS[0].bodies;
export const UNLOCKED_BODIES = SOLAR_BODIES.filter((b) => b.unlocked);

const SYS_W = 440;
const SYS_H = 216;

const BAYER_4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
];

// Crisp integer pixel bitmap glyphs (3-5px wide x 5px tall)
const GLYPHS = {
  A: { w: 3, rows: [2, 5, 7, 5, 5] },
  B: { w: 3, rows: [6, 5, 6, 5, 6] },
  C: { w: 3, rows: [3, 4, 4, 4, 3] },
  D: { w: 3, rows: [6, 5, 5, 5, 6] },
  E: { w: 3, rows: [7, 4, 6, 4, 7] },
  F: { w: 3, rows: [7, 4, 6, 4, 4] },
  G: { w: 3, rows: [3, 4, 5, 5, 3] },
  H: { w: 3, rows: [5, 5, 7, 5, 5] },
  I: { w: 3, rows: [7, 2, 2, 2, 7] },
  J: { w: 3, rows: [1, 1, 1, 5, 2] },
  K: { w: 3, rows: [5, 5, 6, 5, 5] },
  L: { w: 3, rows: [4, 4, 4, 4, 7] },
  M: { w: 5, rows: [17, 27, 21, 17, 17] },
  N: { w: 4, rows: [9, 13, 11, 9, 9] },
  O: { w: 3, rows: [2, 5, 5, 5, 2] },
  P: { w: 3, rows: [6, 5, 6, 4, 4] },
  Q: { w: 3, rows: [2, 5, 5, 7, 3] },
  R: { w: 3, rows: [6, 5, 6, 5, 5] },
  S: { w: 3, rows: [3, 4, 2, 1, 6] },
  T: { w: 3, rows: [7, 2, 2, 2, 2] },
  U: { w: 3, rows: [5, 5, 5, 5, 7] },
  V: { w: 3, rows: [5, 5, 5, 5, 2] },
  W: { w: 5, rows: [17, 17, 21, 27, 17] },
  X: { w: 3, rows: [5, 5, 2, 5, 5] },
  Y: { w: 3, rows: [5, 5, 2, 2, 2] },
  Z: { w: 3, rows: [7, 1, 2, 4, 7] },
  '0': { w: 3, rows: [7, 5, 5, 5, 7] },
  '1': { w: 3, rows: [2, 6, 2, 2, 7] },
  '2': { w: 3, rows: [7, 1, 7, 4, 7] },
  '3': { w: 3, rows: [7, 1, 7, 1, 7] },
  '4': { w: 3, rows: [5, 5, 7, 1, 1] },
  '5': { w: 3, rows: [7, 4, 7, 1, 7] },
  '6': { w: 3, rows: [7, 4, 7, 5, 7] },
  '7': { w: 3, rows: [7, 1, 1, 2, 2] },
  '8': { w: 3, rows: [7, 5, 7, 5, 7] },
  '9': { w: 3, rows: [7, 5, 7, 1, 7] },
  '-': { w: 3, rows: [0, 0, 7, 0, 0] },
  '.': { w: 1, rows: [0, 0, 0, 0, 1] },
};

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function mixRgb(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function hash2(x, y) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) ^ 0x5bf03635;
  n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
  return (n ^ (n >>> 16)) / 4294967296;
}

function noise2(x, y) {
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

function drawPixelText(ctx, text, cx, y) {
  let totalW = 0;
  for (let i = 0; i < text.length; i++) {
    const g = GLYPHS[text[i]];
    if (g) totalW += g.w + (i + 1 < text.length ? 1 : 0);
    else if (text[i] === ' ') totalW += 2;
  }
  const marginX = 5;
  let curX = clamp(Math.round(cx - totalW * 0.5), marginX, SYS_W - totalW - marginX);
  for (let i = 0; i < text.length; i++) {
    const g = GLYPHS[text[i]];
    if (!g) {
      curX += 2;
      continue;
    }
    for (let row = 0; row < 5; row++) {
      const bits = g.rows[row];
      for (let col = 0; col < g.w; col++) {
        if ((bits >> (g.w - 1 - col)) & 1) {
          ctx.fillRect(curX + col, y + row, 1, 1);
        }
      }
    }
    curX += g.w + 1;
  }
}

export class SolarSystemView {
  constructor(canvas, onSelectBody, onStatusChange) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.canvas.width = SYS_W;
    this.canvas.height = SYS_H;
    this.ctx.imageSmoothingEnabled = false;

    this.onSelectBody = onSelectBody;
    this.onStatusChange = onStatusChange;
    this.hoveredId = null;
    this.activeBody = 'earth';
    this.activeSystem = 'sol';
    this.paletteId = 'normal';
    this.animId = 0;
    this.open = false;
    this.t = 0;
    this.hitTargets = [];

    this.stars = [];
    let s = 44221;
    const rand = () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
    for (let i = 0; i < 165; i++) {
      const tint = rand();
      this.stars.push({
        x: Math.floor(rand() * SYS_W),
        y: Math.floor(rand() * SYS_H),
        bright: 0.25 + rand() * 0.72,
        phase: rand() * Math.PI * 2,
        tint: tint < 0.22 ? 'blue' : tint > 0.8 ? 'warm' : 'white',
      });
    }

    this.beltFlecks = [];
    for (let i = 0; i < 90; i++) {
      this.beltFlecks.push({
        u: rand(),
        angOffset: (rand() - 0.5) * 1.35,
        phase: rand() * Math.PI * 2,
        big: rand() > 0.80,
      });
    }

    this.bindEvents();
  }

  getBodyAtCanvasPoint(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const x = ((clientX - rect.left) / rect.width) * SYS_W;
    const y = ((clientY - rect.top) / rect.height) * SYS_H;

    let best = null;
    let bestDist = Infinity;
    for (const target of this.hitTargets) {
      const dx = x - target.cx;
      const dy = y - target.cy;
      const dist = Math.hypot(dx, dy);
      if (dist <= target.hitR && dist < bestDist) {
        best = target.body;
        bestDist = dist;
      }
    }
    return best;
  }

  bindEvents() {
    this.canvas.addEventListener('pointermove', (e) => {
      const hit = this.getBodyAtCanvasPoint(e.clientX, e.clientY);
      const nextId = hit ? hit.id : null;
      if (nextId !== this.hoveredId) {
        this.hoveredId = nextId;
        this.canvas.style.cursor = hit ? (hit.unlocked ? 'pointer' : 'not-allowed') : 'default';
        this.onStatusChange(hit);
      }
    });

    this.canvas.addEventListener('pointerleave', () => {
      if (this.hoveredId !== null) {
        this.hoveredId = null;
        this.canvas.style.cursor = 'default';
        this.onStatusChange(null);
      }
    });

    this.canvas.addEventListener('click', (e) => {
      const hit = this.getBodyAtCanvasPoint(e.clientX, e.clientY);
      if (!hit) return;
      if (hit.unlocked) {
        this.onSelectBody(hit.id);
      } else {
        this.onStatusChange(hit, true);
      }
    });
  }

  setSystem(systemId) {
    if (!SYSTEM_BY_ID[systemId]) return;
    this.activeSystem = systemId;
    this.hoveredId = null;
    this.canvas.style.cursor = 'default';
    if (this.open) this.draw();
  }

  setState(activeBody, paletteId, systemId = null) {
    this.activeBody = activeBody;
    this.paletteId = paletteId;
    if (systemId && SYSTEM_BY_ID[systemId]) {
      this.activeSystem = systemId;
    }
  }

  start() {
    if (this.open) return;
    this.open = true;
    let last = performance.now();
    const tick = (now) => {
      if (!this.open) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      this.t += dt;
      this.draw();
      this.animId = requestAnimationFrame(tick);
    };
    this.draw();
    this.animId = requestAnimationFrame(tick);
  }

  stop() {
    this.open = false;
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = 0;
    }
  }

  drawPixelCircle(cx, cy, r, fn) {
    const x0 = Math.floor(cx - r);
    const x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r);
    const y1 = Math.ceil(cy + r);
    const rSq = r * r;
    for (let y = y0; y <= y1; y++) {
      if (y < 0 || y >= SYS_H) continue;
      for (let x = x0; x <= x1; x++) {
        if (x < 0 || x >= SYS_W) continue;
        const dx = x - cx;
        const dy = y - cy;
        const dSq = dx * dx + dy * dy;
        if (dSq <= rSq) {
          fn(x, y, dx, dy, Math.sqrt(dSq) / r);
        }
      }
    }
  }

  // Animated 3D granulation, limb darkening, starspots, & prominence arcs
  drawStarSprite(b, cx, cy, dim) {
    const ctx = this.ctx;
    const r = b.radius;
    const col = b.color;
    const core = b.core || [255, 248, 198];
    const shade = b.shade;
    const corona = b.corona || [210, 62, 24];
    const outerR = Math.round(r * 1.38);
    const spin = this.t * 0.45;

    this.drawPixelCircle(cx, cy, outerR, (x, y, dx, dy, radNorm) => {
      const rPx = radNorm * outerR;
      if (rPx <= r) return;
      const d = (rPx - r) / (outerR - r);
      const nx = dx / outerR;
      const ny = dy / outerR;
      const nFlame = noise2(nx * 5.2 + Math.cos(spin) * 1.4, ny * 5.2 + Math.sin(spin) * 1.4);
      const flareLoop = Math.exp(-Math.pow((d - (0.28 + (nFlame - 0.5) * 0.45)) / 0.16, 2)) * clamp((nFlame - 0.52) * 3.0, 0, 1);
      const glow = Math.pow(clamp(1 - d, 0, 1), 1.8) * 0.72 + flareLoop * 0.9;
      const bayer = BAYER_4[(y & 3) * 4 + (x & 3)] / 16 - 0.5;
      if (glow + bayer * 0.25 > 0.20) {
        const c = glow > 0.72 ? col : corona;
        ctxFill(ctx, x, y, c, dim * clamp(glow * 0.95, 0.28, 1.0));
      }
    });

    this.drawPixelCircle(cx, cy, r, (x, y, dx, dy) => {
      const nx = dx / r;
      const ny = dy / r;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const bayer = BAYER_4[(y & 3) * 4 + (x & 3)] / 16 - 0.5;

      const u = nx * Math.cos(spin * 0.6) + nz * Math.sin(spin * 0.6);
      const gran = noise2(u * 4.5 + 8.1, ny * 4.5 - this.t * 0.35);
      const limb = Math.pow(nz, 0.54);
      const heat = clamp(limb * 0.75 + (gran - 0.45) * 0.5 + bayer * 0.16, 0, 1);

      // Prominent magnetic sunspots
      const s1 = Math.hypot(nx - 0.24, ny + 0.18);
      const s2 = Math.hypot(nx + 0.32, ny - 0.28);
      let c;
      if (s1 < 0.16 || s2 < 0.13) {
        c = [48, 12, 10];
      } else if (heat > 0.76) {
        c = core;
      } else if (heat > 0.48) {
        c = col;
      } else {
        c = shade;
      }
      ctxFill(ctx, x, y, c, dim);
    });
  }

  // Shared helper for true continuous 3D-tilted elliptical pixel rings (front/back halves)
  drawMiniRings(cx, cy, r, ringCol, ringDark, isFront, dim, isVertical = false) {
    const ctx = this.ctx;
    if (isVertical) {
      // Uranus tilted vertical ellipse ring
      const rxMax = Math.ceil(r * 0.85);
      const ryMax = Math.ceil(r * 1.65);
      const cosT = Math.cos(0.24);
      const sinT = Math.sin(0.24);
      for (let dy = -ryMax; dy <= ryMax; dy++) {
        for (let dx = -rxMax; dx <= rxMax; dx++) {
          const u = dx * cosT + dy * sinT;
          const v = -dx * sinT + dy * cosT;
          // Back half sits left/behind; front half crosses right/in front
          if (isFront ? u < 0 : u >= 0) continue;
          const dEl = Math.hypot(u / 0.34, v) / r;
          if (dEl < 1.30 || dEl > 1.56) continue;
          if (!isFront && dx * dx + dy * dy <= r * r) continue;
          ctxFill(ctx, cx + dx, cy + dy, ringCol, dim * (isFront ? 0.92 : 0.78));
        }
      }
      return;
    }

    const rxMax = Math.ceil(r * 2.05);
    const ryMax = Math.ceil(r * 0.95);
    const tiltAng = -0.24;
    const cosT = Math.cos(tiltAng);
    const sinT = Math.sin(tiltAng);
    for (let dy = -ryMax; dy <= ryMax; dy++) {
      for (let dx = -rxMax; dx <= rxMax; dx++) {
        const u = dx * cosT - dy * sinT;
        const v = dx * sinT + dy * cosT;
        // Back half is upper arc (v < 0); front half crosses foreground equator (v >= 0)
        if (isFront ? v < 0 : v >= 0) continue;
        const dEl = Math.hypot(u, v / 0.34) / r;
        if (dEl < 1.24 || dEl > 1.96) continue;
        if (dEl > 1.54 && dEl < 1.66) continue; // Cassini Division gap
        if (!isFront && dx * dx + dy * dy <= r * r) continue;

        const ripple = Math.sin(dEl * 28) > 0;
        let base = dEl > 1.66 ? ringDark : (ripple ? ringCol : mixRgb(ringCol, ringDark, 0.45));
        // Subtle planet cast shadow on rear-right wing of rings
        if (!isFront && dx > r * 0.35 && dy < r * 0.25) {
          base = mixRgb(base, [14, 18, 28], 0.65);
        }
        ctxFill(ctx, cx + dx, cy + dy, base, dim);
      }
    }
  }

  drawBlackHoleSprite(b, cx, cy, dim) {
    const ctx = this.ctx;
    const r = b.radius;
    const rxMax = Math.ceil(r * 2.55);
    const ryMax = Math.ceil(r * 1.68);
    const cosT = Math.cos(-0.14);
    const sinT = Math.sin(-0.14);

    // 1. Continuous gravitationally-lensed Einstein halo + rear accretion disk
    for (let dy = -ryMax; dy <= ryMax; dy++) {
      for (let dx = -rxMax; dx <= rxMax; dx++) {
        const px = cx + dx;
        const py = cy + dy;
        if (px < 0 || px >= SYS_W || py < 0 || py >= SYS_H) continue;
        const rSphere = Math.hypot(dx, dy) / r;
        const u = dx * cosT - dy * sinT;
        const v = dx * sinT + dy * cosT;
        const dDisk = Math.hypot(u, v / 0.22) / r;
        const sinTheta = clamp(Math.abs(v) / Math.max(Math.hypot(u, v), 1), 0, 1);
        const haloOuter = 1.12 + 0.54 * Math.pow(sinTheta, 0.72);

        const inHalo = rSphere >= 1.0 && rSphere <= haloOuter;
        const inRearDisk = v <= 0 && dDisk >= 1.12 && dDisk <= 2.48 && rSphere >= 1.0;
        if (!inHalo && !inRearDisk) continue;

        const doppler = clamp(0.84 - (u / (r * 2.2)) * 0.45, 0.34, 1.25);
        let intensity = 0;
        if (inHalo) {
          const tH = (rSphere - 1.0) / (haloOuter - 1.0);
          const lane = 0.72 + 0.28 * Math.sin(tH * 14.0 - this.t * 4.0);
          intensity = Math.max(intensity, (1 - tH * 0.78) * lane * doppler);
        }
        if (inRearDisk) {
          const tD = clamp(1 - (dDisk - 1.12) / 1.36, 0, 1);
          const lane = 0.72 + 0.28 * Math.sin(dDisk * 18.0 - this.t * 4.5);
          intensity = Math.max(intensity, tD * lane * doppler);
        }
        if (intensity < 0.14) continue;
        const col = intensity > 0.92 ? b.core : intensity > 0.62 ? b.color : intensity > 0.34 ? b.rim : b.corona;
        ctxFill(ctx, px, py, col, dim * clamp(intensity * 1.1, 0.28, 1.0));
      }
    }

    // 2. Pitch-black Event Horizon shadow + razor-thin Doppler photon ring
    this.drawPixelCircle(cx, cy, r, (x, y, dx, dy) => {
      const dist = Math.hypot(dx, dy) / r;
      if (dist > 0.92) {
        const doppler = 0.88 - (dx / r) * 0.26;
        return doppler > 0.84 ? b.core : b.color;
      }
      return [4, 5, 10];
    });

    // 3. Foreground relativistic accretion belt sweeping cleanly across equator
    for (let dy = -Math.ceil(r * 0.35); dy <= Math.ceil(r * 0.68); dy++) {
      for (let dx = -rxMax; dx <= rxMax; dx++) {
        const px = cx + dx;
        const py = cy + dy;
        if (px < 0 || px >= SYS_W || py < 0 || py >= SYS_H) continue;
        const u = dx * cosT - dy * sinT;
        const v = dx * sinT + dy * cosT;
        if (v < 0) continue;
        const dDisk = Math.hypot(u, v / 0.22) / r;
        if (dDisk < 1.14 || dDisk > 2.48) continue;
        const doppler = clamp(0.88 - (u / (r * 2.2)) * 0.48, 0.36, 1.25);
        const swirl = 0.68 + 0.32 * Math.sin(dDisk * 19 - this.t * 5.2 + u * 0.12);
        const fade = clamp(1 - (dDisk - 1.14) / 1.34, 0, 1);
        const energy = fade * swirl * doppler + (dDisk < 1.38 ? 0.25 : 0);
        if (energy < 0.16) continue;
        const col = energy > 0.90 ? b.core : energy > 0.56 ? b.color : b.rim;
        ctxFill(ctx, px, py, col, dim);
      }
    }
  }

  drawStationSprite(b, cx, cy, dim) {
    const ctx = this.ctx;
    const cosT = Math.cos(0.45);
    const sinT = Math.sin(0.45);
    const blink = (Math.floor(this.t * 3) & 1) === 0;
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const u = dx * cosT + dy * sinT;
        const v = -dx * sinT + dy * cosT;
        // Cylindrical fuselage + twin solar/hab rings
        const inBody = Math.abs(u) <= 7.5 && Math.abs(v) <= 2.8;
        const inRing1 = Math.abs(Math.abs(u) - 4.2) <= 1.1 && Math.abs(v) <= 5.5;
        if (!inBody && !inRing1) continue;
        let col = v < -0.5 ? b.high : v < 1.2 ? b.color : b.shade;
        if (inBody && Math.abs(v) < 1.0 && (Math.abs(Math.round(u)) % 2 === 0)) col = b.glow || [255, 204, 96];
        ctxFill(ctx, cx + dx, cy + dy, col, dim);
      }
    }
    if (blink) ctxFill(ctx, cx + 6, cy - 4, b.glow || [255, 224, 128], dim);
  }

  drawDysonSprite(b, cx, cy, dim) {
    this.drawStarSprite(b, cx, cy, dim);
    const ctx = this.ctx;
    const r = b.radius;
    const ringR = r + 5;
    const colFrame = [110, 128, 152];
    const colGold = [248, 204, 88];
    const colBeam = b.dyson || [72, 238, 224];
    for (let k = 0; k < 2; k++) {
      const tilt = k === 0 ? 0.42 : -0.58;
      const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
      for (let s = 0; s < 24; s++) {
        const a = (s / 24) * Math.PI * 2 + this.t * (k === 0 ? 0.7 : -0.5);
        const rx = Math.cos(a) * ringR;
        const ry = Math.sin(a) * ringR * 0.44;
        const dx = Math.round(rx * cosT - ry * sinT);
        const dy = Math.round(rx * sinT + ry * cosT);
        const isFront = Math.sin(a) > 0 || Math.hypot(dx, dy) > r + 1;
        if (!isFront) continue;
        const isNode = (s % 4) === 0;
        if (isNode) {
          ctxFill(ctx, cx + dx, cy + dy, colBeam, dim);
          ctxFill(ctx, cx + dx + 1, cy + dy, colGold, dim);
        } else {
          ctxFill(ctx, cx + dx, cy + dy, colFrame, dim * 0.85);
        }
      }
    }
  }

  drawRingworldSprite(b, cx, cy, dim) {
    const ctx = this.ctx;
    const r = b.radius;
    // Glowing mini central star
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4) {
          ctxFill(ctx, cx + dx, cy + dy, dx === 0 && dy === 0 ? [255, 254, 230] : (b.glow || [255, 224, 118]), dim);
        }
      }
    }
    const rxMax = r + 3;
    const ryMax = Math.ceil(r * 0.72);
    for (let dy = -ryMax; dy <= ryMax; dy++) {
      for (let dx = -rxMax; dx <= rxMax; dx++) {
        const dOuter = Math.hypot(dx / rxMax, (dy + 1) / (r * 0.44));
        const dInner = Math.hypot(dx / (rxMax * 0.84), (dy + 1) / (r * 0.32));
        if (dOuter > 1.05 || dInner < 0.90) continue;
        const isBackArch = dy < -1;
        let col;
        if (isBackArch && Math.abs(dy) <= Math.ceil(r * 0.38)) {
          col = ((dx + dy + Math.floor(this.t * 2)) % 5 === 0) ? b.land : b.color;
        } else {
          col = dy < 1 ? (b.ring || [164, 182, 202]) : b.shade;
        }
        ctxFill(ctx, cx + dx, cy + dy, col, dim);
      }
    }
  }

  drawStarworldSprite(b, cx, cy, dim) {
    const ctx = this.ctx;
    const r = b.radius + 1;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const dist = Math.hypot(dx, dy) / r;
        const ang = Math.atan2(dy, dx);
        const edge = 0.56 + 0.44 * Math.pow(Math.abs(Math.cos(4 * ang + this.t * 0.3)), 1.5);
        if (dist > edge) continue;
        let col;
        if (dist < 0.22) col = b.core || [84, 242, 232];
        else if (dist > edge - 0.14) col = [174, 190, 212];
        else col = noise2(dx * 0.35 + 2, dy * 0.35 + 5) > 0.52 ? b.land : b.color;
        ctxFill(ctx, cx + dx, cy + dy, col, dim);
      }
    }
  }

  drawCubeSprite(b, cx, cy, dim) {
    const ctx = this.ctx;
    const h = Math.round(b.radius * 0.85);
    for (let dy = -h - 3; dy <= h + 3; dy++) {
      for (let dx = -h - 3; dx <= h + 3; dx++) {
        // Tilted crisp orthographic square box
        const u = dx * 0.92 + dy * 0.26;
        const v = -dx * 0.26 + dy * 0.92;
        if (Math.abs(u) > h || Math.abs(v) > h) continue;
        const land = noise2(u * 0.28 + this.t * 0.4, v * 0.28 + 3.1) > 0.50;
        const edge = Math.abs(u) > h - 1.2 || Math.abs(v) > h - 1.2;
        const shade = (dx + dy) > 4 ? 0.58 : (dx + dy) < -2 ? 1.0 : 0.82;
        const base = edge ? [174, 218, 255] : land ? (b.land || [74, 168, 76]) : b.color;
        ctxFill(ctx, cx + dx, cy + dy, base, dim * shade);
      }
    }
  }

  drawTorusSprite(b, cx, cy, dim) {
    const ctx = this.ctx;
    const r = b.radius + 1;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy * 1.18) / r;
        if (d > 1.0 || d < 0.34) continue;
        const land = noise2(dx * 0.28 + this.t * 0.45, dy * 0.30 + 6.4) > 0.50;
        const shade = dy > 2 ? 0.55 : dy < -2 ? 1.0 : 0.82;
        const base = land ? (b.land || [74, 168, 76]) : b.color;
        ctxFill(ctx, cx + dx, cy + dy, base, dim * shade);
      }
    }
  }

  // Rich spherical miniature planet art with 4x4 Bayer dithering, clouds, rings & biomes
  drawPlanetSprite(b, cx, cy, dim) {
    const ctx = this.ctx;
    const r = b.radius;
    const spin = this.t * (b.id === 'venus' ? -0.35 : 0.42);
    const cosS = Math.cos(spin);
    const sinS = Math.sin(spin);
    const kind = b.kind || 'rocky';

    // Back half of rings occluded cleanly behind sphere
    if (b.hasRings) {
      this.drawMiniRings(cx, cy, r, b.ring, b.ringDark || b.ring, false, dim, false);
    } else if (b.hasVerticalRing) {
      this.drawMiniRings(cx, cy, r, b.ring || [182, 232, 240], b.shade, false, dim, true);
    }

    // Main 3D spherical miniature planet body
    this.drawPixelCircle(cx, cy, r, (x, y, dx, dy) => {
      const nx = dx / r;
      const ny = dy / r;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const bayer = BAYER_4[(y & 3) * 4 + (x & 3)] / 16 - 0.5;

      // Rotated surface coords (ex, ey, ez)
      const ex = nx * cosS + nz * sinS;
      const ez = -nx * sinS + nz * cosS;
      const ey = -ny;
      const lat = Math.asin(clamp(ey, -1, 1));

      // Fixed left-side star lighting vector (-0.78, -0.32, +0.54)
      const ndotl = clamp((-nx * 0.78 - ny * 0.30 + nz * 0.52), -0.4, 1.0);
      let baseCol = b.color;
      let litBoost = 0;
      let emissive = false;

      if (kind === 'earth') {
        const cont = noise2(ex * 2.4 + 4.2, ey * 2.4 + ez * 1.8 + 7.1);
        const cloud = noise2(ex * 3.1 - this.t * 0.25, ey * 3.8 + ez * 2.2);
        if (Math.abs(ey) > 0.76 + (cont - 0.5) * 0.16) {
          baseCol = [242, 248, 255];
        } else if (cloud > 0.64) {
          baseCol = [248, 252, 255];
        } else if (cont > 0.52) {
          baseCol = cont > 0.64 ? [136, 152, 74] : b.land;
        } else {
          baseCol = cont > 0.44 ? [48, 134, 212] : [22, 68, 136];
        }
      } else if (kind === 'exoearth') {
        const cont = noise2(ex * 2.5 + 8.4, ey * 2.5 + ez * 1.9 + 3.2);
        const cloud = noise2(ex * 3.0 - this.t * 0.22, ey * 3.6 + ez * 2.1);
        if (Math.abs(ey) > 0.78) {
          baseCol = [238, 246, 255];
        } else if (cloud > 0.68) {
          baseCol = [242, 248, 255];
        } else if (cont > 0.50) {
          baseCol = cont > 0.63 ? (b.highLand || b.land) : b.land;
        } else {
          baseCol = cont > 0.42 ? [62, 154, 188] : b.color;
        }
      } else if (kind === 'frozenbay') {
        const n = noise2(nx * 2.8 + 5.2, ny * 2.8 + 1.4);
        const zenith = -nx + (n - 0.5) * 0.36;
        if (zenith > 0.36 && Math.abs(ny) < 0.55) baseCol = b.color;
        else if (zenith > 0.12) baseCol = b.land;
        else baseCol = b.ice;
      } else if (kind === 'cryo') {
        const crack = Math.abs(noise2(ex * 4.2 + 2.1, ey * 4.2 + ez * 3.0) - 0.5);
        baseCol = crack < 0.065 ? b.dark : crack > 0.32 ? b.high : b.color;
      } else if (kind === 'sulfur') {
        const vein = Math.abs(noise2(ex * 4.6 + 6.4, ey * 4.6 + ez * 3.6) - 0.5);
        if (vein < 0.07) {
          baseCol = b.high;
          emissive = true;
        } else {
          baseCol = vein > 0.28 ? b.dark : b.color;
        }
      } else if (kind === 'canyon') {
        const g = noise2(ex * 3.6 + 1.9, ey * 3.6 + ez * 2.8);
        const scarf = Math.abs(ny + 0.08 - (g - 0.5) * 0.3) < 0.08;
        baseCol = scarf ? b.dark : g > 0.60 ? b.high : b.color;
      } else if (kind === 'hotgiant') {
        const bSig = Math.sin(lat * 6.0 + (noise2(ex * 2.8, ey * 4.5) - 0.5) * 1.8);
        if (bSig > 0.42) {
          baseCol = b.glow;
          emissive = true;
        } else {
          baseCol = bSig < -0.2 ? b.band : b.color;
        }
      } else if (kind === 'eyeball') {
        // Sub-stellar ocean eyeball (left-facing warm ocean + coastal crimson land + night glacier!)
        const n = noise2(nx * 2.8 + 2.4, ny * 2.8 + 5.1);
        const zenith = -nx + (n - 0.5) * 0.42;
        if (zenith < -0.05) {
          baseCol = b.ice || [218, 238, 255];
        } else if (zenith < 0.25 || n > 0.62) {
          baseCol = b.land;
        } else {
          baseCol = n > 0.42 ? [54, 128, 198] : b.color;
        }
      } else if (kind === 'twilight') {
        const n = noise2(nx * 3.0 + 9.2, ny * 3.0 + 3.4);
        const zenith = -nx + (n - 0.5) * 0.38;
        if (zenith < -0.15) baseCol = b.ice;
        else if (zenith < 0.16) baseCol = b.melt;
        else baseCol = b.color;
      } else if (kind === 'lava') {
        const crack = Math.abs(noise2(ex * 4.5 + 3.1, ey * 4.5 + ez * 3.2) - 0.5) * 2;
        const nHot = -nx + (noise2(nx * 3.0, ny * 3.0) - 0.5) * 0.35;
        if (nHot > 0.42 || crack < 0.14) {
          baseCol = crack < 0.08 || nHot > 0.62 ? (b.lavaHot || [255, 224, 108]) : b.lava;
          emissive = true;
        } else {
          baseCol = b.color;
        }
      } else if (kind === 'jupiter') {
        const w = (noise2(ex * 2.5 + 5.0, ey * 4.0) - 0.5) * 0.16;
        const bSig = Math.sin((lat * 5.2 + w * 4.0));
        const grsDist = Math.hypot((nx - 0.18) / 0.22, (ny - 0.26) / 0.14);
        if (b.hasSpot && grsDist < 1.0) {
          baseCol = [214, 72, 48];
        } else if (Math.abs(ey) > 0.72) {
          baseCol = b.shade;
        } else if (bSig > 0.35) {
          baseCol = b.bandDark || b.band;
        } else if (bSig > -0.15) {
          baseCol = b.band;
        } else {
          baseCol = b.color;
        }
      } else if (kind === 'saturn') {
        const bSig = Math.sin(lat * 4.6);
        if (Math.abs(ey) > 0.76) baseCol = b.shade;
        else if (bSig > 0.25) baseCol = b.band;
        else baseCol = b.color;
      } else if (kind === 'uranus') {
        baseCol = ny < -0.35 ? (b.high || b.color) : b.color;
      } else if (kind === 'neptune') {
        const bSig = Math.sin(lat * 4.2);
        const cirrus = Math.hypot(nx + 0.18, (ny - 0.25) * 2.2) < 0.22;
        if (cirrus) baseCol = [232, 246, 255];
        else if (bSig < -0.25) baseCol = b.high || b.color;
        else baseCol = b.color;
      } else if (kind === 'cloud') {
        const chev = Math.sin(ex * 3.8 - Math.abs(ey) * 4.2 + (noise2(ex * 2.8, ey * 3.4) - 0.5) * 2.2);
        if (b.id === 'k186_c' && nx > 0.18 && chev < -0.45) {
          baseCol = [255, 134, 42];
          emissive = true;
        } else {
          baseCol = chev > 0.22 ? b.band : chev < -0.35 ? b.shade : b.color;
        }
      } else if (kind === 'mars') {
        const terrain = noise2(ex * 3.2 + 7.1, ey * 3.2 + ez * 2.4);
        const valles = Math.abs(ny + 0.12) < 0.11 && Math.abs(nx - 0.05) < 0.34;
        if (Math.abs(ey) > 0.80) baseCol = [242, 244, 248];
        else if (valles || terrain < 0.34) baseCol = b.dark || b.shade;
        else if (terrain > 0.66) baseCol = b.high || b.color;
        else baseCol = b.color;
      } else if (kind === 'tidal') {
        // Miller's Planet: deep ocean with towering bright megawave crest
        const swell = Math.sin(nx * 4.5 - this.t * 1.4 + ny * 1.2);
        const crest = Math.abs(nx - 0.16 + Math.sin(ny * 3.0) * 0.12) < 0.12;
        if (crest) baseCol = b.high || [210, 246, 255];
        else if (swell > 0.35) baseCol = [42, 138, 212];
        else baseCol = b.color;
      } else if (kind === 'iceclouds') {
        // Mann's Planet: gleaming frozen ammonia clouds & deep blue-slate fissures
        const cSwirl = noise2(ex * 3.0 + 4.1, ey * 4.4 + ez * 2.2);
        const crack = Math.abs(noise2(nx * 4.8 + 1.4, ny * 3.2) - 0.5) < 0.05;
        if (crack) baseCol = b.shade;
        else if (cSwirl > 0.52) baseCol = b.band || [244, 250, 255];
        else baseCol = b.color;
      } else if (kind === 'pluto') {
        const hDist = Math.hypot((nx - 0.06) * 1.1, (ny + 0.08 - Math.abs(nx - 0.06) * 0.45) * 1.2);
        const whale = ny > 0.18 && nx < 0.25;
        if (hDist < 0.44) baseCol = b.high || [248, 238, 228];
        else if (whale) baseCol = b.dark || b.shade;
        else baseCol = b.color;
      } else if (kind === 'magma_ring') {
        // Adranos I: shattered basalt crust split over glowing orange-yellow lava vents
        const r1 = Math.abs(noise2(ex * 4.4 + 2.1, ey * 4.4 + ez * 3.0) - 0.5) * 2;
        const pool = noise2(ex * 2.2 + 5.4, ey * 2.2) < 0.34;
        if (r1 < 0.15 || pool) {
          baseCol = (r1 < 0.07 || pool) ? (b.lavaHot || [255, 228, 124]) : (b.lava || [255, 118, 34]);
          emissive = true;
        } else {
          baseCol = r1 > 0.55 ? b.shade : b.color;
        }
      } else if (kind === 'machine') {
        // Cybernetic Machine World: steel armor plates + neon cyan circuit bus & equatorial trench + amber cores
        const lon = Math.atan2(ex, ez);
        const isTrench = Math.abs(ey) < 0.12;
        const grid = (Math.abs(Math.round(lon * 6)) % 2 === 0 && Math.abs(Math.round(ey * 7)) % 2 === 0);
        const bus = Math.abs(Math.sin(lon * 3.0)) < 0.14 || Math.abs(Math.sin(ey * 6.0)) < 0.12;
        const node = Math.hypot((Math.abs(lon) % 1.04) - 0.52, Math.abs(ey) - 0.42) < 0.14;
        if (node) {
          baseCol = b.coreGlow || [255, 182, 64];
          emissive = true;
        } else if (isTrench || (bus && grid)) {
          baseCol = b.circuit || [56, 238, 214];
          emissive = true;
        } else {
          baseCol = (Math.floor(lon * 3) + Math.floor(ey * 4)) % 2 === 0 ? b.color : b.shade;
        }
      } else if (kind === 'persephone') {
        // Solar Smash Persephone: purple/amethyst continents, deep indigo seas & glowing teal cities/veins
        const cont = 0.5 + 0.25 * Math.sin(ex * 3.0 + ey * 2.1) + (noise2(ex * 2.4 + 3.8, ey * 2.4 + ez * 1.9) - 0.5) * 0.8;
        const vein = Math.abs(noise2(ex * 5.2 + 1.1, ey * 5.2 + ez * 4.2) - 0.5);
        if (cont > 0.50) {
          if (vein < 0.085) {
            baseCol = b.glow || [74, 236, 206];
            emissive = true;
          } else {
            baseCol = b.flora || [168, 72, 224];
          }
        } else {
          baseCol = cont > 0.44 && vein < 0.07 ? (b.glow || [74, 236, 206]) : b.color;
          if (cont > 0.44 && vein < 0.07) emissive = true;
        }
      } else if (kind === 'perchta') {
        // Solar Smash Perchta: diagonal sapphire shear storms, spiral hurricane & cyan polar aurora
        const w = (noise2(ex * 2.8 + 4.1, ey * 4.2) - 0.5) * 0.28;
        const diag = Math.sin(lat * 4.2 + nx * 1.4 + w * 4.0);
        const vx = (nx - 0.16) / 0.26, vy = (ny + 0.12) / 0.18;
        const vr = Math.hypot(vx, vy);
        const arm = vr < 1.0 && Math.sin(Math.atan2(vy, vx) * 2 + vr * 6.5) > 0;
        if (Math.abs(ey) > 0.78 && Math.sin(nx * 5 + this.t) > 0.1) {
          baseCol = [112, 246, 255];
          emissive = true;
        } else {
          baseCol = arm || diag > 0.45 ? (b.band || [186, 232, 255]) : diag < -0.25 ? (b.bandDark || b.shade) : b.color;
        }
      } else if (kind === 'ghost') {
        // Spectral Ghost Planet: glowing phantom turquoise wisps & void seas
        const n = noise2(ex * 3.0 + 6.1, ey * 3.0 + ez * 2.4);
        baseCol = n > 0.58 ? (b.high || [152, 252, 238]) : n > 0.36 ? b.color : (b.dark || b.shade);
        if (n > 0.58) emissive = true;
      } else if (kind === 'crystal') {
        // Nyx Crystal: sharp geometric emerald-cyan facets & bright icy prism highlights
        const f1 = Math.abs(Math.sin(ex * 4.8 + ey * 3.6 + ez * 2.4));
        const f2 = Math.abs(Math.cos(ez * 5.2 - ey * 3.1));
        const edge = Math.min(f1, f2);
        baseCol = edge < 0.16 ? (b.high || [188, 252, 248]) : f1 > f2 ? b.color : (b.dark || b.shade);
      } else if (kind === 'sandstone') {
        // Ember Twin: striated sandstone mesas + golden equatorial sand belt
        const s = Math.sin(ey * 10 + noise2(ex * 3.5, ey * 3.5) * 2.4);
        const gorge = Math.abs(noise2(ex * 4.2 + 2.1, ey * 4.2 + ez * 2.0) - 0.5);
        baseCol = gorge < 0.08 ? b.shade : (Math.abs(ey) < 0.24 || s > 0.45) ? (b.high || [244, 198, 118]) : b.color;
      } else if (kind === 'hearth') {
        // Timber Hearth: pine forests, turquoise geyser craters & warm campfire glow
        const cont = noise2(ex * 3.1 + 1.8, ey * 3.1 + ez * 2.4);
        const gey = Math.hypot(nx - 0.18, ny + 0.14) < 0.24;
        baseCol = gey ? (b.water || [48, 174, 194]) : cont > 0.52 ? (b.high || [128, 92, 64]) : cont > 0.34 ? b.color : (b.water || [48, 174, 194]);
      } else if (kind === 'brittle') {
        // Brittle Hollow: slate-indigo fractured crust with glowing violet hollow fissures
        const rift = Math.abs(noise2(ex * 4.6 + 6.2, ey * 4.6 + ez * 3.1) - 0.5);
        if (rift < 0.085) {
          baseCol = b.glow || [222, 102, 252];
          emissive = true;
        } else {
          baseCol = Math.abs(ey) > 0.72 ? (b.high || [168, 194, 238]) : rift < 0.22 ? b.shade : b.color;
        }
      } else if (kind === 'giants') {
        // Giant's Deep: emerald ocean with swirling cyan cyclone arms
        const vx = (nx + 0.14) / 0.32, vy = (ny - 0.05) / 0.26;
        const vr = Math.hypot(vx, vy);
        const arm = vr < 1.0 && Math.sin(Math.atan2(vy, vx) * 2 + vr * 6.5 - this.t * 2.0) > 0;
        baseCol = arm ? (b.band || [138, 242, 204]) : (noise2(ex * 3.2, ey * 3.2) > 0.62 ? [56, 152, 74] : b.color);
      } else if (kind === 'bramble') {
        // Dark Bramble: frosted thorny shell over dark spore voids & glowing amber angler lure
        const cr = Math.abs(noise2(ex * 4.0 + 9.2, ey * 4.0 + ez * 3.3) - 0.5);
        if (cr < 0.045) {
          baseCol = b.glow || [255, 212, 104];
          emissive = true;
        } else {
          baseCol = cr < 0.15 ? (b.void || [16, 28, 38]) : b.color;
        }
      } else {
        // Rocky cratered sphere
        const cr = noise2(ex * 5.2 + 3.4, ey * 5.2 + ez * 4.1);
        baseCol = cr > 0.64 ? (b.high || b.color) : cr < 0.34 ? b.shade : b.color;
      }

      // 4-step quantized Bayer 3D sphere shading + subtle atmosphere limb scatter
      const darkBase = [12, 16, 26];
      const deepShade = mixRgb(b.shade, darkBase, 0.52);
      let finalCol;
      if (emissive) {
        finalCol = baseCol;
      } else {
        const litVal = clamp(ndotl + 0.18 + litBoost + bayer * 0.24, 0, 1);
        const step = Math.round(litVal * 3) / 3;
        if (step >= 0.85) finalCol = baseCol;
        else if (step >= 0.50) finalCol = mixRgb(b.shade, baseCol, 0.72);
        else if (step >= 0.20) finalCol = mixRgb(deepShade, b.shade, 0.65);
        else finalCol = deepShade;

        if (b.atmos && nz < 0.38 && ndotl > 0.05) {
          finalCol = mixRgb(finalCol, b.atmos, 0.38);
        }
      }

      ctxFill(ctx, x, y, finalCol, dim);
    });

    // Front half of continuous 3D-tilted rings passing in front of sphere
    if (b.hasRings) {
      this.drawMiniRings(cx, cy, r, b.ring, b.ringDark || b.ring, true, dim, false);
    } else if (b.hasVerticalRing) {
      this.drawMiniRings(cx, cy, r, b.ring || [182, 232, 240], b.shade, true, dim, true);
    }

    // Orbiting mini Moon(s)
    if (b.hasMoon) {
      const ma = this.t * 1.45 + b.rx * 5;
      const baseD = b.hasRings ? Math.round(r * 2.15) : r + 6;
      const mx = Math.round(cx + Math.cos(ma) * baseD);
      const my = Math.round(cy + Math.sin(ma) * (b.hasRings ? 5 : 4));
      ctx.fillStyle = b.moonColor || '#dce2ec';
      ctx.fillRect(mx, my, 2, 2);
    } else if (b.moons) {
      for (let m = 0; m < b.moons; m++) {
        const ma = this.t * (1.2 + m * 0.5) + m * 2.2;
        const orbitD = (b.hasRings ? Math.round(r * 2.1) : b.hasVerticalRing ? Math.round(r * 1.75) : r + 5) + m * 3.5;
        const mx = Math.round(cx + Math.cos(ma) * orbitD);
        const my = Math.round(cy + Math.sin(ma) * (3.5 + m * 1.2));
        ctx.fillStyle = m === 0 ? '#e8c474' : '#cbd5e1';
        ctx.fillRect(mx, my, m === 0 ? 2 : 1, m === 0 ? 2 : 1);
      }
    }
  }

  drawOrbitArc(cx, cy, radius, span, color, dashMod = 2) {
    this.ctx.fillStyle = color;
    const steps = Math.max(18, Math.round(radius * 1.1));
    for (let k = 0; k <= steps; k++) {
      if (k % dashMod !== 0) continue;
      const ang = -span + (k / steps) * (span * 2);
      const ax = Math.round(cx + Math.cos(ang) * radius);
      const ay = Math.round(cy + Math.sin(ang) * radius);
      if (ax >= 0 && ax < SYS_W && ay >= 0 && ay < SYS_H) {
        this.ctx.fillRect(ax, ay, 1, 1);
      }
    }
  }

  draw() {
    const ctx = this.ctx;
    const sys = SYSTEM_BY_ID[this.activeSystem] || STAR_SYSTEMS[0];
    const pal = PALETTE_BY_ID[this.paletteId] || PALETTE_BY_ID.normal;
    const [bgR, bgG, bgB] = pal.spaceBg;
    ctx.fillStyle = `rgb(${bgR}, ${bgG}, ${bgB})`;
    ctx.fillRect(0, 0, SYS_W, SYS_H);

    // Twinkling multi-tint pixel starfield
    for (const st of this.stars) {
      const tw = st.bright * (0.65 + 0.35 * Math.sin(this.t * 2.2 + st.phase));
      let sr, sg, sb;
      if (st.tint === 'blue') {
        sr = Math.round(64 + 130 * tw);
        sg = Math.round(92 + 140 * tw);
        sb = Math.round(132 + 123 * tw);
      } else if (st.tint === 'warm') {
        sr = Math.round(128 + 127 * tw);
        sg = Math.round(104 + 122 * tw);
        sb = Math.round(74 + 100 * tw);
      } else {
        const v = Math.round(80 + 165 * tw);
        sr = v;
        sg = v;
        sb = Math.min(255, v + 12);
      }
      ctx.fillStyle = `rgb(${sr}, ${sg}, ${sb})`;
      ctx.fillRect(st.x, st.y, 1, 1);
    }

    const primaryB = sys.binaryHub || sys.bodies[0];
    const hubX = Math.round((primaryB.rx || 0.08) * SYS_W);
    const hubY = Math.round((primaryB.ry || 0.5) * SYS_H);

    const bodyPositions = new Map();
    if (sys.binaryHub) {
      const bx = Math.round(sys.binaryHub.rx * SYS_W);
      const by = Math.round(sys.binaryHub.ry * SYS_H);
      this.drawOrbitArc(bx, by, sys.binaryHub.sep, Math.PI, pal.ui.border, 2);
      ctx.fillStyle = pal.ui.muted;
      ctx.fillRect(bx - 2, by, 5, 1);
      ctx.fillRect(bx, by - 2, 1, 5);
    }

    for (const b of sys.bodies) {
      let cx, cy;
      if (sys.binaryHub && b.binaryIdx !== undefined) {
        const bx = sys.binaryHub.rx * SYS_W;
        const by = sys.binaryHub.ry * SYS_H;
        const ang = this.t * sys.binaryHub.speed + b.binaryIdx * Math.PI;
        cx = Math.round(bx + Math.cos(ang) * sys.binaryHub.sep);
        cy = Math.round(by + Math.sin(ang) * (sys.binaryHub.sep * 0.82));
      } else {
        const bob = b.isStar ? 0 : Math.sin(this.t * 0.9 + b.rx * 12) * 2.0;
        cx = Math.round(b.rx * SYS_W);
        cy = Math.round(b.ry * SYS_H + bob);
      }
      bodyPositions.set(b.id, { cx, cy });
    }

    // Asteroid Belt (fits cleanly between Mars and Jupiter)
    if (sys.belts) {
      for (const belt of sys.belts) {
        const [cr, cg, cb] = belt.color;
        ctx.fillStyle = `rgb(${cr}, ${cg}, ${cb})`;
        const count = Math.min(belt.count, this.beltFlecks.length);
        for (let i = 0; i < count; i++) {
          const f = this.beltFlecks[i];
          const rad = belt.rMin + f.u * (belt.rMax - belt.rMin);
          const ang = f.angOffset * 0.88 + Math.sin(this.t * belt.speed + f.phase) * 0.12;
          const fx = Math.round(hubX + Math.cos(ang) * rad);
          const fy = Math.round(hubY + Math.sin(ang) * rad);
          if (fx >= 0 && fx < SYS_W && fy >= 0 && fy < SYS_H) {
            ctx.fillRect(fx, fy, 1, 1);
            if (f.big && fx + 1 < SYS_W) ctx.fillRect(fx + 1, fy, 1, 1);
          }
        }
      }
    }

    // Dashed orbital arcs
    for (const b of sys.bodies) {
      if (b.id === 'sun' || (b.isStar && b.id !== 'proxima')) continue;
      if (b.id === 'proxima') {
        ctx.fillStyle = pal.ui.border;
        for (let y = 14; y < SYS_H - 14; y += 5) {
          ctx.fillRect(Math.round(SYS_W * 0.575), y, 1, 1);
        }
        continue;
      }
      const parentPos = b.orbitCenter ? bodyPositions.get(b.orbitCenter) : { cx: hubX, cy: hubY };
      const pos = bodyPositions.get(b.id);
      if (!parentPos || !pos) continue;
      const orbitR = Math.hypot(pos.cx - parentPos.cx, pos.cy - parentPos.cy);
      const span = b.orbitCenter ? 0.92 : 0.62;
      this.drawOrbitArc(parentPos.cx, parentPos.cy, orbitR, span, pal.ui.border, 2);
    }

    this.hitTargets = [];

    for (const b of sys.bodies) {
      const pos = bodyPositions.get(b.id);
      if (!pos) continue;
      const { cx, cy } = pos;
      const r = b.radius;
      this.hitTargets.push({ body: b, cx, cy, hitR: Math.max(r + 9, 18) });

      const isSelected = b.id === this.activeBody;
      const isHovered = b.id === this.hoveredId;
      const dim = b.unlocked ? 1.0 : 0.54;

      if (b.hasPlume && !b.isStar) {
        for (let p = 1; p <= 20; p++) {
          const px = cx + r + p;
          const py = cy + Math.round(Math.sin(this.t * 4.5 - p * 0.5) * 1.5);
          if (((px + py + Math.floor(this.t * 8)) & 1) === 0 && px < SYS_W) {
            const fade = clamp(1 - p / 21, 0.15, 1) * dim;
            ctxFill(ctx, px, py, [255, 134, 48], fade);
          }
        }
      }

      if (b.kind === 'blackhole') {
        this.drawBlackHoleSprite(b, cx, cy, dim);
      } else if (b.kind === 'station') {
        this.drawStationSprite(b, cx, cy, dim);
      } else if (b.kind === 'dyson') {
        this.drawDysonSprite(b, cx, cy, dim);
      } else if (b.kind === 'ringworld') {
        this.drawRingworldSprite(b, cx, cy, dim);
      } else if (b.kind === 'starworld') {
        this.drawStarworldSprite(b, cx, cy, dim);
      } else if (b.kind === 'cube') {
        this.drawCubeSprite(b, cx, cy, dim);
      } else if (b.kind === 'torus') {
        this.drawTorusSprite(b, cx, cy, dim);
      } else if (b.isStar) {
        this.drawStarSprite(b, cx, cy, dim);
      } else {
        this.drawPlanetSprite(b, cx, cy, dim);
      }

      if (isSelected || isHovered) {
        const box = r + 5;
        ctx.fillStyle = b.unlocked ? (isSelected ? pal.ui.accent : '#ffffff') : pal.ui.muted;
        ctx.fillRect(cx - box, cy - box, 4, 1);
        ctx.fillRect(cx - box, cy - box, 1, 4);
        ctx.fillRect(cx + box - 3, cy - box, 4, 1);
        ctx.fillRect(cx + box, cy - box, 1, 4);
        ctx.fillRect(cx - box, cy + box, 4, 1);
        ctx.fillRect(cx - box, cy + box - 3, 1, 4);
        ctx.fillRect(cx + box - 3, cy + box, 4, 1);
        ctx.fillRect(cx + box, cy + box - 3, 1, 4);
      }

      if (isSelected) {
        ctx.fillStyle = pal.ui.accent;
      } else if (b.unlocked) {
        ctx.fillStyle = isHovered ? '#ffffff' : pal.ui.text;
      } else {
        ctx.fillStyle = isHovered ? pal.ui.text : pal.ui.muted;
      }
      const placeAbove = sys.binaryHub && b.binaryIdx !== undefined && cy < Math.round(sys.binaryHub.ry * SYS_H);
      const labelY = placeAbove
        ? clamp(cy - r - 11, 5, SYS_H - 9)
        : clamp(cy + r + 7, 5, SYS_H - 9);
      drawPixelText(ctx, b.label || b.name.toUpperCase(), cx, labelY);
    }
  }
}

function ctxFill(ctx, x, y, rgb, mult = 1) {
  ctx.fillStyle = `rgb(${Math.round(rgb[0] * mult)}, ${Math.round(rgb[1] * mult)}, ${Math.round(rgb[2] * mult)})`;
  ctx.fillRect(x, y, 1, 1);
}
