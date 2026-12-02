// Pixel-art interactive Solar System orrery canvas & body registry
import { PALETTE_BY_ID } from './palettes.js';

export const SOLAR_BODIES = [
  { id: 'sun', name: 'Sun', unlocked: true, rx: 0.070, ry: 0.50, radius: 17, color: [255, 204, 72], shade: [232, 94, 24] },
  { id: 'mercury', name: 'Mercury', unlocked: true, rx: 0.175, ry: 0.41, radius: 5, color: [176, 170, 162], shade: [82, 78, 76] },
  { id: 'venus', name: 'Venus', unlocked: true, rx: 0.250, ry: 0.63, radius: 7, color: [242, 212, 134], shade: [164, 114, 58] },
  { id: 'earth', name: 'Earth', unlocked: true, rx: 0.335, ry: 0.37, radius: 7, color: [48, 134, 212], land: [82, 162, 76], shade: [16, 46, 98], hasMoon: true },
  { id: 'mars', name: 'Mars', unlocked: true, rx: 0.420, ry: 0.64, radius: 6, color: [216, 98, 56], shade: [118, 42, 26] },
  { id: 'jupiter', name: 'Jupiter', unlocked: true, rx: 0.525, ry: 0.39, radius: 11, color: [222, 184, 138], band: [168, 96, 56], shade: [108, 66, 46], hasSpot: true },
  { id: 'saturn', name: 'Saturn', unlocked: true, rx: 0.645, ry: 0.62, radius: 9, color: [232, 206, 148], ring: [212, 190, 142], shade: [126, 102, 68], hasRings: true },
  { id: 'uranus', name: 'Uranus', unlocked: true, rx: 0.755, ry: 0.38, radius: 7, color: [136, 224, 234], shade: [56, 128, 142] },
  { id: 'neptune', name: 'Neptune', unlocked: true, rx: 0.850, ry: 0.62, radius: 7, color: [68, 128, 242], shade: [24, 50, 128] },
  { id: 'pluto', name: 'Pluto', unlocked: true, rx: 0.940, ry: 0.42, radius: 4, color: [228, 210, 194], shade: [110, 66, 52] },
];

export const UNLOCKED_BODIES = SOLAR_BODIES.filter((b) => b.unlocked);

const SYS_W = 300;
const SYS_H = 148;

// Override M and N distinctly in crisp integer bitmasks
const GLYPHS = {
  A: { w: 3, rows: [2, 5, 7, 5, 5] },
  C: { w: 3, rows: [3, 4, 4, 4, 3] },
  E: { w: 3, rows: [7, 4, 6, 4, 7] },
  H: { w: 3, rows: [5, 5, 7, 5, 5] },
  I: { w: 3, rows: [7, 2, 2, 2, 7] },
  J: { w: 3, rows: [1, 1, 1, 5, 2] },
  L: { w: 3, rows: [4, 4, 4, 4, 7] },
  M: { w: 5, rows: [17, 27, 21, 17, 17] },
  N: { w: 4, rows: [9, 13, 11, 9, 9] },
  O: { w: 3, rows: [2, 5, 5, 5, 2] },
  P: { w: 3, rows: [6, 5, 6, 4, 4] },
  R: { w: 3, rows: [6, 5, 6, 5, 5] },
  S: { w: 3, rows: [3, 4, 2, 1, 6] },
  T: { w: 3, rows: [7, 2, 2, 2, 2] },
  U: { w: 3, rows: [5, 5, 5, 5, 7] },
  V: { w: 3, rows: [5, 5, 5, 5, 2] },
  Y: { w: 3, rows: [5, 5, 2, 2, 2] },
};

function drawPixelText(ctx, text, cx, y) {
  let totalW = 0;
  for (let i = 0; i < text.length; i++) {
    const g = GLYPHS[text[i]];
    if (g) totalW += g.w + (i + 1 < text.length ? 1 : 0);
  }
  let curX = Math.round(cx - totalW * 0.5);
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

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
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
    this.paletteId = 'earth';
    this.animId = 0;
    this.open = false;
    this.t = 0;
    this.hitTargets = [];

    // Deterministic background stars for map canvas
    this.stars = [];
    let s = 44221;
    const rand = () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
    for (let i = 0; i < 95; i++) {
      this.stars.push({
        x: Math.floor(rand() * SYS_W),
        y: Math.floor(rand() * SYS_H),
        bright: 0.25 + rand() * 0.6,
        phase: rand() * Math.PI * 2,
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

  setState(activeBody, paletteId) {
    this.activeBody = activeBody;
    this.paletteId = paletteId;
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

  draw() {
    const ctx = this.ctx;
    const pal = PALETTE_BY_ID[this.paletteId] || PALETTE_BY_ID.earth;
    const [bgR, bgG, bgB] = pal.spaceBg;
    ctx.fillStyle = `rgb(${bgR}, ${bgG}, ${bgB})`;
    ctx.fillRect(0, 0, SYS_W, SYS_H);

    // Subtle twinkling starfield
    for (const st of this.stars) {
      const tw = st.bright * (0.65 + 0.35 * Math.sin(this.t * 2.2 + st.phase));
      const v = Math.round(80 + 165 * tw);
      ctx.fillStyle = `rgb(${v}, ${v}, ${Math.min(255, v + 12)})`;
      ctx.fillRect(st.x, st.y, 1, 1);
    }

    const sunBody = SOLAR_BODIES[0];
    const sunCx = Math.round(sunBody.rx * SYS_W);
    const sunCy = Math.round(sunBody.ry * SYS_H);

    // Draw dashed curved orbital arcs around Sun
    ctx.fillStyle = pal.ui.border;
    for (let i = 1; i < SOLAR_BODIES.length; i++) {
      const b = SOLAR_BODIES[i];
      const px = Math.round(b.rx * SYS_W);
      const py = Math.round(b.ry * SYS_H);
      const orbitR = Math.hypot(px - sunCx, py - sunCy);
      const span = 0.62;
      const steps = Math.round(orbitR * 1.15);
      for (let k = 0; k <= steps; k++) {
        if ((k & 1) === 1) continue;
        const ang = -span + (k / steps) * (span * 2);
        const ax = Math.round(sunCx + Math.cos(ang) * orbitR);
        const ay = Math.round(sunCy + Math.sin(ang) * orbitR);
        if (ax >= 0 && ax < SYS_W && ay >= 0 && ay < SYS_H) {
          ctx.fillRect(ax, ay, 1, 1);
        }
      }
    }

    this.hitTargets = [];

    for (const b of SOLAR_BODIES) {
      // Gentle orbital drift along vertical arc for alive pixel motion
      const bob = b.id === 'sun' ? 0 : Math.sin(this.t * 0.9 + b.rx * 12) * 1.5;
      const cx = Math.round(b.rx * SYS_W);
      const cy = Math.round(b.ry * SYS_H + bob);
      const r = b.radius;
      this.hitTargets.push({ body: b, cx, cy, hitR: Math.max(r + 8, 14) });

      const isSelected = b.id === this.activeBody;
      const isHovered = b.id === this.hoveredId;
      const dim = b.unlocked ? 1.0 : 0.48;

      if (b.id === 'sun') {
        // Pure circular pixel disk + subtle animated circular corona halo (never a square rect)
        const pulse = Math.sin(this.t * 3.0) > 0 ? 1 : 0;
        const haloR = r + 2 + pulse;
        this.drawPixelCircle(cx, cy, haloR, (x, y, dx, dy, radNorm) => {
          if (radNorm > 0.78 && ((x + y) & 1) === 0) {
            ctx.fillStyle = `rgb(${Math.round(135 * dim)}, ${Math.round(54 * dim)}, ${Math.round(14 * dim)})`;
            ctx.fillRect(x, y, 1, 1);
          }
        });

        this.drawPixelCircle(cx, cy, r, (x, y, dx, dy, radNorm) => {
          const edge = radNorm > 0.72;
          const col = edge ? b.shade : radNorm > 0.38 ? b.color : [255, 242, 166];
          ctx.fillStyle = `rgb(${Math.round(col[0] * dim)}, ${Math.round(col[1] * dim)}, ${Math.round(col[2] * dim)})`;
          ctx.fillRect(x, y, 1, 1);
        });
      } else {
        // Back half of Saturn rings
        if (b.hasRings) {
          ctx.fillStyle = `rgb(${Math.round(b.ring[0] * dim)}, ${Math.round(b.ring[1] * dim)}, ${Math.round(b.ring[2] * dim)})`;
          for (let rx = -r - 7; rx <= r + 7; rx++) {
            const ry = Math.round(rx * -0.28);
            if (Math.abs(rx) > r - 1) {
              ctx.fillRect(cx + rx, cy + ry, 1, 1);
              ctx.fillRect(cx + rx, cy + ry + 1, 1, 1);
            }
          }
        }

        // Planet sphere shaded from Sun on the left (-x)
        this.drawPixelCircle(cx, cy, r, (x, y, dx, dy) => {
          const ndotl = clamp((-dx / r) * 0.8 + (-dy / r) * 0.25 + 0.35, 0, 1);
          let c = ndotl > 0.32 ? b.color : b.shade;

          if (b.land && ((x * 3 + y * 5) & 7) < 3 && ndotl > 0.3) {
            c = b.land;
          } else if (b.band && ((y + cx) & 3) === 0 && ndotl > 0.28) {
            c = b.band;
          } else if (b.id === 'mercury' && ((x * 7 ^ y * 11) & 7) === 0) {
            c = b.shade;
          }
          if (b.hasSpot && Math.abs(dx - 2) <= 2 && Math.abs(dy - 3) <= 1 && ndotl > 0.25) {
            c = [214, 78, 52];
          }

          ctx.fillStyle = `rgb(${Math.round(c[0] * dim)}, ${Math.round(c[1] * dim)}, ${Math.round(c[2] * dim)})`;
          ctx.fillRect(x, y, 1, 1);
        });

        // Earth's orbiting pixel Moon
        if (b.hasMoon) {
          const ma = this.t * 1.4;
          const mx = Math.round(cx + Math.cos(ma) * (r + 5));
          const my = Math.round(cy + Math.sin(ma) * 3);
          ctx.fillStyle = '#d6dce6';
          ctx.fillRect(mx, my, 2, 2);
        }

        // Front edge of Saturn rings
        if (b.hasRings) {
          ctx.fillStyle = `rgb(${Math.round(b.ring[0] * dim)}, ${Math.round(b.ring[1] * dim)}, ${Math.round(b.ring[2] * dim)})`;
          for (let rx = -r - 7; rx <= r + 7; rx++) {
            const ry = Math.round(rx * -0.28);
            if (rx >= -r + 2 && rx <= r - 2) {
              ctx.fillRect(cx + rx, cy + ry + 2, 1, 1);
            }
          }
        }
      }

      // Selection / Hover Pixel Corner Brackets for unlocked or hovered bodies
      if (isSelected || isHovered) {
        const box = r + 4;
        ctx.fillStyle = b.unlocked ? (isSelected ? pal.ui.accent : '#ffffff') : pal.ui.muted;
        // Top-left
        ctx.fillRect(cx - box, cy - box, 3, 1);
        ctx.fillRect(cx - box, cy - box, 1, 3);
        // Top-right
        ctx.fillRect(cx + box - 2, cy - box, 3, 1);
        ctx.fillRect(cx + box, cy - box, 1, 3);
        // Bottom-left
        ctx.fillRect(cx - box, cy + box, 3, 1);
        ctx.fillRect(cx - box, cy + box - 2, 1, 3);
        // Bottom-right
        ctx.fillRect(cx + box - 2, cy + box, 3, 1);
        ctx.fillRect(cx + box, cy + box - 2, 1, 3);
      }

      // Crisp integer bitmap label directly below planet
      if (isSelected) {
        ctx.fillStyle = pal.ui.accent;
      } else if (b.unlocked) {
        ctx.fillStyle = isHovered ? '#ffffff' : pal.ui.text;
      } else {
        ctx.fillStyle = isHovered ? pal.ui.text : pal.ui.muted;
      }
      const labelY = clamp(cy + r + 6, 4, SYS_H - 7);
      drawPixelText(ctx, b.name.toUpperCase(), cx, labelY);
    }
  }
}
