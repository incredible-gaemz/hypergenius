// Pixel-art multi-system space atlas canvas & interactive picker
import { PALETTE_BY_ID } from './palettes.js';
import { STAR_SYSTEMS, SYSTEM_BY_ID } from './systemsData.js';

export const SOLAR_BODIES = STAR_SYSTEMS[0].bodies;
export const UNLOCKED_BODIES = SOLAR_BODIES.filter((b) => b.unlocked);

const SYS_W = 300;
const SYS_H = 148;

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

function drawPixelText(ctx, text, cx, y) {
  let totalW = 0;
  for (let i = 0; i < text.length; i++) {
    const g = GLYPHS[text[i]];
    if (g) totalW += g.w + (i + 1 < text.length ? 1 : 0);
    else if (text[i] === ' ') totalW += 2;
  }
  const marginX = 4;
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
    this.activeSystem = 'sol';
    this.paletteId = 'earth';
    this.animId = 0;
    this.open = false;
    this.t = 0;
    this.hitTargets = [];

    // Deterministic background stars & nebula clouds per star seed
    this.stars = [];
    let s = 44221;
    const rand = () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
    for (let i = 0; i < 120; i++) {
      const tint = rand();
      this.stars.push({
        x: Math.floor(rand() * SYS_W),
        y: Math.floor(rand() * SYS_H),
        bright: 0.25 + rand() * 0.72,
        phase: rand() * Math.PI * 2,
        tint: tint < 0.22 ? 'blue' : tint > 0.8 ? 'warm' : 'white',
      });
    }

    // Deterministic asteroid belt flecks
    this.beltFlecks = [];
    for (let i = 0; i < 90; i++) {
      this.beltFlecks.push({
        u: rand(),
        angOffset: (rand() - 0.5) * 1.4,
        phase: rand() * Math.PI * 2,
        big: rand() > 0.82,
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

  drawStarPixelDisk(b, cx, cy, dim) {
    const r = b.radius;
    const col = b.color;
    const core = b.core || [255, 242, 166];
    const shade = b.shade;
    const corona = b.corona || [145, 58, 16];
    const pulse = Math.sin(this.t * 3.2 + (b.binaryIdx || 0)) > 0 ? 1 : 0;
    const haloR = r + 3 + pulse;

    // Animated stippled circular stellar corona + tiny erupting flare loops
    this.drawPixelCircle(cx, cy, haloR, (x, y, dx, dy, radNorm) => {
      const ang = Math.atan2(dy, dx);
      const flare = Math.sin(ang * 5 + this.t * 2.1 + r) > 0.65;
      if ((radNorm > 0.72 && ((x + y) & 1) === 0) || (flare && radNorm > 0.80 && ((x ^ y) & 1) === 0)) {
        ctxFill(this.ctx, x, y, corona, dim * (flare ? 0.92 : 0.72));
      }
    });

    // Multi-zone photosphere + dark boiling sunspots
    this.drawPixelCircle(cx, cy, r, (x, y, dx, dy, radNorm) => {
      const gran = ((x * 5 ^ y * 7) + Math.floor(this.t * 4)) & 7;
      const spot = r >= 10 && Math.abs(dx - 2) <= 1 && Math.abs(dy + 2) <= 1;
      let c;
      if (spot) c = [92, 18, 10];
      else if (radNorm > 0.76) c = shade;
      else if (radNorm > 0.42 || gran === 0) c = col;
      else c = core;
      ctxFill(this.ctx, x, y, c, dim);
    });
  }

  drawOrbitArc(cx, cy, radius, span, color, dashMod = 2) {
    this.ctx.fillStyle = color;
    const steps = Math.max(12, Math.round(radius * 1.15));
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
    const pal = PALETTE_BY_ID[this.paletteId] || PALETTE_BY_ID.earth;
    const [bgR, bgG, bgB] = pal.spaceBg;
    ctx.fillStyle = `rgb(${bgR}, ${bgG}, ${bgB})`;
    ctx.fillRect(0, 0, SYS_W, SYS_H);

    // Subtle twinkling multi-tint pixel starfield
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

    // Compute body positions (supporting single stars, binary pairs, & Proxima subsystem)
    const bodyPositions = new Map();
    if (sys.binaryHub) {
      const bx = Math.round(sys.binaryHub.rx * SYS_W);
      const by = Math.round(sys.binaryHub.ry * SYS_H);
      this.drawOrbitArc(bx, by, sys.binaryHub.sep, Math.PI, pal.ui.border, 2);
      ctx.fillStyle = pal.ui.muted;
      ctx.fillRect(bx - 1, by, 3, 1);
      ctx.fillRect(bx, by - 1, 1, 3);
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
        const bob = b.isStar ? 0 : Math.sin(this.t * 0.9 + b.rx * 12) * 1.5;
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
        for (let y = 10; y < SYS_H - 10; y += 4) {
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

    // Render every body
    for (const b of sys.bodies) {
      const pos = bodyPositions.get(b.id);
      if (!pos) continue;
      const { cx, cy } = pos;
      const r = b.radius;
      this.hitTargets.push({ body: b, cx, cy, hitR: Math.max(r + 7, 13) });

      const isSelected = b.id === this.activeBody;
      const isHovered = b.id === this.hoveredId;
      const dim = b.unlocked ? 1.0 : 0.48;

      if (b.id === 'sun' || b.isStar) {
        this.drawStarPixelDisk(b, cx, cy, dim);
      } else {
        // Swept volcanic gas plume away from star (55 Cancri e "Janssen" comet-like outgassing!)
        if (b.hasPlume) {
          for (let p = 1; p <= 14; p++) {
            const px = cx + r + p;
            const py = cy + Math.round(Math.sin(this.t * 4.5 - p * 0.6) * 1.1);
            if (((px + py + Math.floor(this.t * 8)) & 1) === 0 && px < SYS_W) {
              const fade = clamp(1 - p / 15, 0.15, 1);
              ctxFill(ctx, px, py, [255, 134, 48], fade);
            }
          }
        }

        // Back half of Saturn / Kepler-16b horizontal rings OR Uranus vertical tilted ringlet
        if (b.hasRings) {
          const rw = r + 7;
          ctxFillColor(ctx, b.ring, dim);
          for (let rx = -rw; rx <= rw; rx++) {
            const ry = Math.round(rx * -0.28);
            if (Math.abs(rx) > r - 1) {
              ctx.fillRect(cx + rx, cy + ry, 1, 1);
              ctx.fillRect(cx + rx, cy + ry + 1, 1, 1);
            }
          }
        } else if (b.hasVerticalRing) {
          ctxFillColor(ctx, b.ring || [166, 224, 232], dim * 0.85);
          for (let ry = -r - 4; ry <= r + 4; ry++) {
            const rx = Math.round(ry * 0.25);
            if (Math.abs(ry) > r - 1) {
              ctx.fillRect(cx + rx, cy + ry, 1, 1);
            }
          }
        }

        // Shaded Planet Disk
        this.drawPixelCircle(cx, cy, r, (x, y, dx, dy) => {
          const ndotl = clamp((-dx / r) * 0.8 + (-dy / r) * 0.25 + 0.35, 0, 1);
          let c = ndotl > 0.32 ? b.color : b.shade;

          if (b.land && ((x * 3 + y * 5) & 7) < 3 && ndotl > 0.3) {
            c = b.land;
          } else if (b.band && ((y + cx) & 3) === 0 && ndotl > 0.28) {
            c = b.band;
          } else if ((b.id === 'mercury' || b.id === 't1_h') && ((x * 7 ^ y * 11) & 7) === 0) {
            c = b.shade;
          } else if (b.lava && ((x * 3 ^ y * 5) & 7) === 0) {
            c = b.lava;
          } else if (b.id === 'pluto' && Math.abs(dx - 1) <= 1 && Math.abs(dy) <= 1 && ndotl > 0.25) {
            c = [248, 240, 232]; // Tiny Tombaugh Heart dot on Pluto icon
          }
          if (b.hasSpot && Math.abs(dx - 2) <= 2 && Math.abs(dy - 3) <= 1 && ndotl > 0.25) {
            c = [214, 78, 52];
          }

          ctxFill(ctx, x, y, c, dim);
        });

        // Front edge of horizontal rings or vertical Uranus ring
        if (b.hasRings) {
          const rw = r + 7;
          ctxFillColor(ctx, b.ring, dim);
          for (let rx = -rw; rx <= rw; rx++) {
            const ry = Math.round(rx * -0.28);
            if (rx >= -r + 2 && rx <= r - 2) {
              ctx.fillRect(cx + rx, cy + ry + 2, 1, 1);
            }
          }
        } else if (b.hasVerticalRing) {
          ctxFillColor(ctx, b.ring || [166, 224, 232], dim);
          for (let ry = -r + 2; ry <= r - 2; ry++) {
            ctx.fillRect(cx + Math.round(ry * 0.25), cy + ry, 1, 1);
          }
        }

        // Orbiting tiny Moon(s)
        if (b.hasMoon) {
          const ma = this.t * 1.45 + b.rx * 5;
          const mx = Math.round(cx + Math.cos(ma) * (r + 5));
          const my = Math.round(cy + Math.sin(ma) * 3);
          ctx.fillStyle = b.moonColor || '#d6dce6';
          ctx.fillRect(mx, my, 2, 2);
        } else if (b.moons) {
          for (let m = 0; m < b.moons; m++) {
            const ma = this.t * (1.2 + m * 0.5) + m * 2.4;
            const orbitD = r + 4 + m * 3;
            const mx = Math.round(cx + Math.cos(ma) * orbitD);
            const my = Math.round(cy + Math.sin(ma) * (2.5 + m));
            ctx.fillStyle = m === 0 ? '#e8c474' : '#cbd5e1';
            ctx.fillRect(mx, my, 1, 1);
          }
        }
      }

      // Selection / Hover Pixel Corner Brackets
      if (isSelected || isHovered) {
        const box = r + 4;
        ctx.fillStyle = b.unlocked ? (isSelected ? pal.ui.accent : '#ffffff') : pal.ui.muted;
        ctx.fillRect(cx - box, cy - box, 3, 1);
        ctx.fillRect(cx - box, cy - box, 1, 3);
        ctx.fillRect(cx + box - 2, cy - box, 3, 1);
        ctx.fillRect(cx + box, cy - box, 1, 3);
        ctx.fillRect(cx - box, cy + box, 3, 1);
        ctx.fillRect(cx - box, cy + box - 2, 1, 3);
        ctx.fillRect(cx + box - 2, cy + box, 3, 1);
        ctx.fillRect(cx + box, cy + box - 2, 1, 3);
      }

      // Crisp pixel label (put top star label above when binary stars orbit around shared hub)
      ctx.fillStyle = isSelected ? pal.ui.accent : isHovered ? '#ffffff' : pal.ui.text;
      const placeAbove = sys.binaryHub && b.binaryIdx !== undefined && cy < Math.round(sys.binaryHub.ry * SYS_H);
      const labelY = placeAbove
        ? clamp(cy - r - 9, 4, SYS_H - 7)
        : clamp(cy + r + 5, 4, SYS_H - 7);
      drawPixelText(ctx, b.label || b.name.toUpperCase(), cx, labelY);
    }
  }
}

function ctxFill(ctx, x, y, rgb, mult = 1) {
  ctx.fillStyle = `rgb(${Math.round(rgb[0] * mult)}, ${Math.round(rgb[1] * mult)}, ${Math.round(rgb[2] * mult)})`;
  ctx.fillRect(x, y, 1, 1);
}

function ctxFillColor(ctx, rgb, mult = 1) {
  ctx.fillStyle = `rgb(${Math.round(rgb[0] * mult)}, ${Math.round(rgb[1] * mult)}, ${Math.round(rgb[2] * mult)})`;
}
