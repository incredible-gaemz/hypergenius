// Solar Smash 3D Weapons, Planet-Specific Materials & Stellar Supernova Physics

export const DMG_W = 256;
export const DMG_H = 128;

export const WEAPONS = [
  { id: 'orbit', name: 'Orbit', hint: 'Drag to spin planet', continuous: false },
  { id: 'laser', name: 'Laser', hint: 'Hold & sweep magma / heat star', continuous: true },
  { id: 'meteor', name: 'Meteor', hint: 'Click to drop asteroid', continuous: false },
  { id: 'freeze', name: 'Freeze', hint: 'Hold & sweep cryo / shrink star', continuous: true },
];

const STAR_BODIES = new Set(['sun', 't1_star', 'k186_star', 'acen_dyson', 'ex_rigel', 'ow_sun']);
const GAS_BODIES = new Set(['jupiter', 'saturn', 'uranus', 'neptune', 'acen_perchta', 'k186_c']);
const MACHINE_BODIES = new Set(['acen_machine', 'garg_cooper']);
const LAVA_BODIES = new Set(['acen_adranos', 't1_b']);
const CRYSTAL_BODIES = new Set(['adr_nyx', 'pluto', 't1_g', 't1_h', 'garg_mann']);

export function getBodyClass(bodyId) {
  if (STAR_BODIES.has(bodyId)) return 'star';
  if (bodyId === 'bh_gargantua') return 'blackhole';
  if (GAS_BODIES.has(bodyId)) return 'gas';
  if (MACHINE_BODIES.has(bodyId)) return 'machine';
  if (LAVA_BODIES.has(bodyId)) return 'lava';
  if (CRYSTAL_BODIES.has(bodyId)) return 'crystal';
  if (bodyId === 'acen_persephone' || bodyId === 'ow_brittle') return 'persephone';
  if (bodyId === 'ex_ghost') return 'ghost';
  return 'terra';
}

export function getCustomSpinMul(bodyId) {
  if (bodyId === 'garg_cooper') return 0;
  if (bodyId === 'acen_ringworld') return 0.7;
  if (bodyId === 'acen_starworld') return 0.8;
  if (bodyId === 'ex_cube' || bodyId === 'ex_torus') return 1.0;
  return null;
}

export function localPosToDmgUV(bodyId, hx, hy, hz) {
  if (bodyId === 'ex_torus') {
    const phi = Math.atan2(hx, hz);
    const rXZ = Math.hypot(hx, hz);
    const theta = Math.atan2(hy, rXZ - 0.72);
    const texX = ((Math.floor((phi / (Math.PI * 2) + 0.5) * DMG_W) % DMG_W) + DMG_W) % DMG_W;
    const texY = clamp(Math.floor((theta / (Math.PI * 2) + 0.5) * DMG_H), 0, DMG_H - 1);
    return [texX, texY];
  }
  const len = Math.hypot(hx, hy, hz) || 1;
  const latRad = Math.asin(clamp(hy / len, -1, 1));
  const lonRad = Math.atan2(hx / len, hz / len);
  const texX = ((Math.floor((lonRad / (Math.PI * 2) + 0.5) * DMG_W) % DMG_W) + DMG_W) % DMG_W;
  const texY = clamp(Math.floor((0.5 - latRad / Math.PI) * DMG_H), 0, DMG_H - 1);
  return [texX, texY];
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function packABGR(r, g, b) {
  return (255 << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255);
}

class SmashAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseBuf = null;
    this.muted = false;
    this.beamNodes = null;
    this.lastSparkAt = 0;
    this.lastShieldAt = 0;
  }

  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        this.ctx = new AC();
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.knee.value = 18;
        comp.ratio.value = 6;
        comp.attack.value = 0.004;
        comp.release.value = 0.16;
        const gain = this.ctx.createGain();
        gain.gain.value = 0.85;
        comp.connect(gain).connect(this.ctx.destination);
        this.master = comp;

        const nLen = Math.floor(this.ctx.sampleRate * 2.0);
        const buf = this.ctx.createBuffer(1, nLen, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < nLen; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + w * 0.029;
          b1 = 0.985 * b1 + w * 0.032;
          b2 = 0.950 * b2 + w * 0.048;
          d[i] = clamp(w * 0.45 + b0 + b1 + b2, -1, 1);
        }
        this.noiseBuf = buf;
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playLaunch(kind = 'meteor') {
    const ctx = this.ensure();
    if (!ctx || !this.master || !this.noiseBuf) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.Q.value = kind === 'nuke' ? 2.4 : 1.4;
    filt.frequency.setValueAtTime(kind === 'nuke' ? 620 : 340, t);
    filt.frequency.exponentialRampToValueAtTime(kind === 'nuke' ? 2100 : 980, t + 0.28);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.09, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
    src.connect(filt).connect(g).connect(this.master);
    src.start(t);
    src.stop(t + 0.36);

    if (kind === 'nuke') {
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(980, t);
      osc.frequency.exponentialRampToValueAtTime(420, t + 0.32);
      og.gain.setValueAtTime(0.05, t);
      og.gain.exponentialRampToValueAtTime(0.001, t + 0.33);
      osc.connect(og).connect(this.master);
      osc.start(t);
      osc.stop(t + 0.35);
    }
  }

  playBoom(power = 1.0, mode = 'meteor') {
    const ctx = this.ensure();
    if (!ctx || !this.master || !this.noiseBuf) return;
    const t = ctx.currentTime;
    const isHigh = mode === true || mode === 'nuke' || mode === 'supernova';
    const isSuper = mode === 'supernova';
    const p = clamp(power, 0.5, 2.2);

    // 1. Sub-bass planetary seismic punch + rumble tail
    const sub = ctx.createOscillator();
    const subG = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(isSuper ? 140 : isHigh ? 115 : 88 * p, t);
    sub.frequency.exponentialRampToValueAtTime(20, t + 0.62 * p);
    subG.gain.setValueAtTime(0.42 * Math.min(1.4, p), t);
    subG.gain.exponentialRampToValueAtTime(0.001, t + 0.68 * p);
    sub.connect(subG).connect(this.master);
    sub.start(t);
    sub.stop(t + 0.72 * p);

    // 2. Pressure transient punch
    const hit = ctx.createOscillator();
    const hitG = ctx.createGain();
    hit.type = isHigh ? 'triangle' : 'sawtooth';
    hit.frequency.setValueAtTime(isSuper ? 360 : isHigh ? 260 : 175, t);
    hit.frequency.exponentialRampToValueAtTime(32, t + 0.24 * p);
    hitG.gain.setValueAtTime(0.22 * Math.min(1.3, p), t);
    hitG.gain.exponentialRampToValueAtTime(0.001, t + 0.28 * p);
    hit.connect(hitG).connect(this.master);
    hit.start(t);
    hit.stop(t + 0.30 * p);

    // 3. Broadband shockwave roar (reusing pink/white buffer)
    const roar = ctx.createBufferSource();
    roar.buffer = this.noiseBuf;
    roar.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 1.2;
    lp.frequency.setValueAtTime(isSuper ? 3800 : isHigh ? 2600 : 1450, t);
    lp.frequency.exponentialRampToValueAtTime(75, t + 0.65 * p);
    const rg = ctx.createGain();
    rg.gain.setValueAtTime(0.32 * Math.min(1.3, p), t);
    rg.gain.exponentialRampToValueAtTime(0.001, t + 0.78 * p);
    roar.connect(lp).connect(rg).connect(this.master);
    roar.start(t);
    roar.stop(t + 0.82 * p);

    // 4. Crisp staggered crust/debris/crystal crackle pops
    if (p >= 0.85) {
      const cracks = isSuper ? 6 : 4;
      for (let i = 0; i < cracks; i++) {
        const dt = 0.06 + i * 0.085 + Math.random() * 0.04;
        const cSrc = ctx.createBufferSource();
        cSrc.buffer = this.noiseBuf;
        cSrc.loop = true;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.value = mode === 'crystal' ? 7.5 : 3.2;
        bp.frequency.setValueAtTime(mode === 'crystal' ? 2800 + Math.random() * 1400 : 1100 + Math.random() * 1800, t + dt);
        const cg = ctx.createGain();
        cg.gain.setValueAtTime(0.001, t + dt);
        cg.gain.linearRampToValueAtTime(0.085 / (1 + i * 0.35), t + dt + 0.012);
        cg.gain.exponentialRampToValueAtTime(0.001, t + dt + 0.14);
        cSrc.connect(bp).connect(cg).connect(this.master);
        cSrc.start(t + dt);
        cSrc.stop(t + dt + 0.16);
      }
    }
  }

  beamStep(mode = 'laser') {
    const ctx = this.ensure();
    if (!ctx || !this.master || !this.noiseBuf) return;
    const now = performance.now();
    const isFreeze = mode === 'freeze';
    if (!this.beamNodes || this.beamNodes.mode !== mode) {
      this.stopBeam();
      const t = ctx.currentTime;
      const outGain = ctx.createGain();
      outGain.gain.setValueAtTime(0.001, t);
      outGain.gain.setTargetAtTime(isFreeze ? 0.10 : 0.11, t, 0.035);
      outGain.connect(this.master);

      const nSrc = ctx.createBufferSource();
      nSrc.buffer = this.noiseBuf;
      nSrc.loop = true;
      const nFilt = ctx.createBiquadFilter();
      nFilt.type = 'bandpass';
      nFilt.Q.value = isFreeze ? 3.8 : mode === 'ghost' ? 4.5 : 2.2;
      nFilt.frequency.setValueAtTime(isFreeze ? 2350 : mode === 'ghost' ? 760 : 1580, t);
      const nGain = ctx.createGain();
      nGain.gain.value = isFreeze ? 0.55 : 0.48;
      nSrc.connect(nFilt).connect(nGain).connect(outGain);
      nSrc.start(t);

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = isFreeze ? 'sine' : mode === 'ghost' ? 'sine' : 'sawtooth';
      osc2.type = isFreeze ? 'triangle' : 'sawtooth';
      const baseHz = isFreeze ? 340 : mode === 'ghost' ? 210 : mode === 'blackhole' ? 56 : 86;
      osc1.frequency.setValueAtTime(baseHz, t);
      osc2.frequency.setValueAtTime(baseHz * 1.498, t);
      const oFilt = ctx.createBiquadFilter();
      oFilt.type = 'lowpass';
      oFilt.frequency.setValueAtTime(isFreeze ? 1100 : mode === 'ghost' ? 900 : 720, t);
      const oGain = ctx.createGain();
      oGain.gain.value = isFreeze ? 0.22 : 0.36;
      osc1.connect(oFilt);
      osc2.connect(oFilt);
      oFilt.connect(oGain).connect(outGain);
      osc1.start(t);
      osc2.start(t);

      this.beamNodes = { mode, outGain, nSrc, nFilt, osc1, osc2, oFilt };
    }

    // Subtle organic sparkle / crackle modulation while dragging beam
    if (now - this.lastSparkAt > (isFreeze ? 62 : 78)) {
      this.lastSparkAt = now;
      const t = ctx.currentTime;
      const { nFilt, osc1 } = this.beamNodes;
      if (isFreeze) {
        nFilt.frequency.setTargetAtTime(1900 + Math.random() * 1200, t, 0.03);
        const chime = ctx.createOscillator();
        const cg = ctx.createGain();
        chime.type = 'sine';
        chime.frequency.setValueAtTime(1400 + Math.random() * 1450, t);
        chime.frequency.exponentialRampToValueAtTime(920, t + 0.08);
        cg.gain.setValueAtTime(0.032, t);
        cg.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
        chime.connect(cg).connect(this.master);
        chime.start(t);
        chime.stop(t + 0.095);
      } else {
        const jitter = mode === 'blackhole' ? 52 + Math.random() * 14 : 82 + Math.random() * 18;
        osc1.frequency.setTargetAtTime(jitter, t, 0.02);
        nFilt.frequency.setTargetAtTime(1350 + Math.random() * 950, t, 0.025);
      }
    }
  }

  stopBeam() {
    if (!this.beamNodes || !this.ctx) {
      this.beamNodes = null;
      return;
    }
    const nodes = this.beamNodes;
    this.beamNodes = null;
    try {
      const t = this.ctx.currentTime;
      nodes.outGain.gain.cancelScheduledValues(t);
      nodes.outGain.gain.setTargetAtTime(0.0001, t, 0.028);
      setTimeout(() => {
        try { nodes.nSrc.stop(); } catch {}
        try { nodes.osc1.stop(); } catch {}
        try { nodes.osc2.stop(); } catch {}
      }, 120);
    } catch {}
  }

  playShield() {
    const now = performance.now();
    if (now - this.lastShieldAt < 110) return;
    this.lastShieldAt = now;
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    const t = ctx.currentTime;
    [640, 960].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.45, t + 0.05);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, t + 0.22);
      g.gain.setValueAtTime(0.055, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(g).connect(this.master);
      osc.start(t);
      osc.stop(t + 0.25);
    });
  }

  playCollapse() {
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(48, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.42);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(220, t);
    lp.frequency.exponentialRampToValueAtTime(2200, t + 0.42);
    g.gain.setValueAtTime(0.03, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.40);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.44);
    osc.connect(lp).connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + 0.45);
  }

  playVortex(collapse = false) {
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(collapse ? 260 : 54, t);
    osc.frequency.exponentialRampToValueAtTime(collapse ? 22 : 240, t + (collapse ? 0.42 : 0.52));
    gain.gain.setValueAtTime(collapse ? 0.22 : 0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + (collapse ? 0.45 : 0.54));
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2.6;
    filter.frequency.value = collapse ? 320 : 240;
    osc.connect(filter).connect(gain).connect(this.master);
    osc.start(t);
    osc.stop(t + 0.56);
    if (collapse) this.playBoom(1.1, 'vortex');
  }

  playBeam(isFreeze) {
    this.beamStep(isFreeze ? 'freeze' : 'laser');
  }
}

export class WeaponsEngine {
  constructor() {
    this.maps = new Map();
    this.starStates = new Map(); // starBodyId -> { massScale, tempShift, novaState, novaTimer, nebulaR }
    this.bhSurge = 0;
    this.shieldFlash = 0;
    this.projectiles = [];
    this.shockwaves = [];
    this.particles = [];
    this.activeBeam = null;
    this.shakeAmp = 0;
    this.flashAlpha = 0;
    this.audio = new SmashAudio();
    this.onIntegrityChange = null;
  }

  getDamageMap(bodyId, create = false) {
    let m = this.maps.get(bodyId);
    if (!m && create) {
      const size = DMG_W * DMG_H;
      m = {
        burn: new Float32Array(size),
        heat: new Float32Array(size),
        freeze: new Float32Array(size),
        crack: new Float32Array(size),
        hasAny: false,
        intactPct: 100,
        burnRatio: 0,
        freezeRatio: 0,
        heatLevel: 0,
      };
      this.maps.set(bodyId, m);
    }
    return m || null;
  }

  getStarState(bodyId, create = false) {
    if (!STAR_BODIES.has(bodyId)) return null;
    let s = this.starStates.get(bodyId);
    if (!s && create) {
      s = {
        massScale: 1.0,
        tempShift: 0.0, // -1 (shrunk/cold) .. 0 (normal) .. +1.0 (superhot blue hypergiant -> supernova)
        novaState: 'idle', // 'idle' | 'collapse' | 'remnant'
        remnantType: null, // 'neutron' (80%) | 'blackhole' (20%)
        novaTimer: 0,
        nebulaR: 0,
      };
      this.starStates.set(bodyId, s);
    }
    return s || null;
  }

  getIntactPct(bodyId) {
    if (STAR_BODIES.has(bodyId)) {
      const st = this.starStates.get(bodyId);
      if (!st) return 100;
      if (st.novaState === 'remnant' || st.novaState === 'collapse') return 0;
      const dev = Math.max(Math.abs(st.massScale - 1), Math.abs(st.tempShift));
      return clamp(Math.round(100 - dev * 85), 5, 100);
    }
    const m = this.maps.get(bodyId);
    return m ? m.intactPct : 100;
  }

  repairBody(bodyId) {
    this.maps.delete(bodyId);
    const moonPrefix = `${bodyId}::moon_`;
    for (const k of Array.from(this.maps.keys())) {
      if (k.startsWith(moonPrefix)) this.maps.delete(k);
    }
    this.starStates.delete(bodyId);
    this.bhSurge = 0;
    this.shieldFlash = 0;
    this.projectiles = [];
    this.shockwaves = [];
    this.particles = [];
    this.activeBeam = null;
    this.audio.stopBeam();
    this.shakeAmp = 0;
    this.flashAlpha = 0;
    if (this.onIntegrityChange) this.onIntegrityChange(100, bodyId);
  }

  clearTransients() {
    this.projectiles = [];
    this.shockwaves = [];
    this.particles = [];
    this.activeBeam = null;
    this.audio.stopBeam();
    this.shakeAmp = 0;
    this.flashAlpha = 0;
    this.bhSurge = 0;
    this.shieldFlash = 0;
  }

  screenToPlanetHit(screenX, screenY, renderer, state, settings) {
    const rect = renderer.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const px = ((screenX - rect.left) / rect.width) * renderer.bw;
    const py = ((screenY - rect.top) / rect.height) * renderer.bh;

    const cosVY = Math.cos(state.viewYaw), sinVY = Math.sin(state.viewYaw);
    const cosP = Math.cos(state.viewPitch), sinP = Math.sin(state.viewPitch);
    const tiltRad = (settings.tilt * Math.PI) / 180;
    const cosT = Math.cos(tiltRad), sinT = Math.sin(tiltRad);

    const pHit = renderer.lastPlanetHit;
    const { bw, bh, zBuf } = renderer;
    const ixClick = clamp(Math.round(px), 0, bw - 1);
    const iyClick = clamp(Math.round(py), 0, bh - 1);
    const zAtClick = zBuf[iyClick * bw + ixClick];

    // 1. Check visible orbiting moons front-to-back first so moons can be shot directly (even when peeking behind planet)!
    for (const m of renderer.lastMoonHits || []) {
      const dxM = px - m.sx;
      const dyM = -(py - m.sy);
      const padR = Math.max(m.r + 1.5, 4.5);
      if (dxM * dxM + dyM * dyM <= padR * padR) {
        if (pHit && m.z < pHit.z && zAtClick > m.z + 0.08) continue;
        if (m.r >= 4.5 && dxM * dxM + dyM * dyM <= m.r * m.r && zAtClick <= -9.0) continue;
        const nx = clamp(dxM / Math.max(2, m.r), -1, 1);
        const ny = clamp(dyM / Math.max(2, m.r), -1, 1);
        const nz = Math.sqrt(Math.max(0.02, 1 - Math.min(1, nx * nx + ny * ny)));
        const wy1 = ny * cosP + nz * sinP;
        const wz1 = -ny * sinP + nz * cosP;
        const wx = nx * cosVY + wz1 * sinVY;
        const wz = -nx * sinVY + wz1 * cosVY;
        const cosM = m.cosM !== undefined ? m.cosM : 1;
        const sinM = m.sinM !== undefined ? m.sinM : 0;
        const lx = wx * cosM + wz * sinM;
        const lz = -wx * sinM + wz * cosM;
        const len = Math.hypot(lx, wy1, lz) || 1;
        const ex = lx / len, ey = wy1 / len, ez = lz / len;
        const fwy = -sinP, fwz0 = -cosP;
        const fwx = fwz0 * sinVY, fwz = fwz0 * cosVY;
        const flx = fwx * cosM + fwz * sinM;
        const flz = -fwx * sinM + fwz * cosM;
        const chordLen = Math.max(0.08, -2.0 * (ex * flx + ey * fwy + ez * flz));
        const ox = ex + flx * chordLen, oy = ey + fwy * chordLen, oz = ez + flz * chordLen;
        const oL = Math.hypot(ox, oy, oz) || 1;
        return {
          isMoon: true,
          moonIndex: m.index,
          dmgKey: `${state.body}::moon_${m.index}`,
          ex,
          ey,
          ez,
          chordLen,
          exitEx: ox / oL,
          exitEy: oy / oL,
          exitEz: oz / oL,
          bufX: px,
          bufY: py,
        };
      }
    }

    // 2. Otherwise check primary host planet / star / custom 3D body
    if (!pHit) return null;

    const customSpin = getCustomSpinMul(state.body);
    const pR = pHit.r;
    let nx, ny, nz, hitDist = 1.0;

    if (customSpin !== null) {
      const cp = renderer.customPosBuf;
      const ix0 = clamp(Math.round(px), 0, bw - 1);
      const iy0 = clamp(Math.round(py), 0, bh - 1);
      let bestX = ix0, bestY = iy0, bestZ = zBuf[iy0 * bw + ix0];
      if (bestZ <= -10) {
        // Tiny 2px radius snapping for thin edges (Ringworld / Cooper solar panels)
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            const sx = clamp(ix0 + ox, 0, bw - 1);
            const sy = clamp(iy0 + oy, 0, bh - 1);
            const zv = zBuf[sy * bw + sx];
            if (zv > bestZ) {
              bestZ = zv;
              bestX = sx;
              bestY = sy;
            }
          }
        }
      }
      if (bestZ <= -10) return null;
      if (cp) {
        const p3 = (bestY * bw + bestX) * 3;
        const hx = cp[p3], hy = cp[p3 + 1], hz = cp[p3 + 2];
        const hLen = Math.hypot(hx, hy, hz) || 1;
        if (state.body === 'ex_torus') {
          return {
            isMoon: false,
            moonIndex: -1,
            dmgKey: state.body,
            ex: hx,
            ey: hy,
            ez: hz,
            hitDist: 1.0,
            bufX: px,
            bufY: py,
          };
        }
        return {
          isMoon: false,
          moonIndex: -1,
          dmgKey: state.body,
          ex: hx / hLen,
          ey: hy / hLen,
          ez: hz / hLen,
          hitDist: hLen,
          bufX: px,
          bufY: py,
        };
      }
      nx = (bestX + 0.5 - pHit.cx) / pR;
      ny = -(bestY + 0.5 - pHit.cy) / pR;
      nz = bestZ;
      hitDist = Math.hypot(nx, ny, nz) || 1.0;
    } else {
      const dx = px - pHit.cx;
      const dy = -(py - pHit.cy);
      nx = dx / pR;
      ny = dy / pR;
      const rSq = nx * nx + ny * ny;
      if (rSq > 1.02 || zAtClick <= -9.0) return null;
      nz = Math.sqrt(Math.max(0.02, 1 - Math.min(1, rSq)));
    }

    const effSpin = customSpin !== null ? state.earthSpin * customSpin : state.earthSpin;
    const cosS = Math.cos(effSpin), sinS = Math.sin(effSpin);

    const wy1 = ny * cosP + nz * sinP;
    const wz1 = -ny * sinP + nz * cosP;
    const wx = nx * cosVY + wz1 * sinVY;
    const wz = -nx * sinVY + wz1 * cosVY;
    const wy = wy1;

    const ex0 = wx * cosT - wy * sinT;
    const ey = wx * sinT + wy * cosT;
    const ex = ex0 * cosS + wz * sinS;
    const ez = -ex0 * sinS + wz * cosS;
    const len = Math.hypot(ex, ey, ez) || 1;
    const hx = ex / len, hy = ey / len, hz = ez / len;

    // Geometric exit point along camera ray through planet/edge (so edge cuts & through-holes appear on the back side)
    const fwy = -sinP, fwz0 = -cosP;
    const fwx = fwz0 * sinVY, fwz = fwz0 * cosVY;
    const fex0 = fwx * cosT - fwy * sinT;
    const fey = fwx * sinT + fwy * cosT;
    const fex = fex0 * cosS + fwz * sinS;
    const fez = -fex0 * sinS + fwz * cosS;
    const chordLen = Math.max(0.08, -2.0 * (hx * fex + hy * fey + hz * fez));
    const ox = hx + fex * chordLen, oy = hy + fey * chordLen, oz = hz + fez * chordLen;
    const oL = Math.hypot(ox, oy, oz) || 1;

    return {
      isMoon: false,
      moonIndex: -1,
      dmgKey: state.body,
      ex: hx,
      ey: hy,
      ez: hz,
      hitDist,
      chordLen,
      exitEx: ox / oL,
      exitEy: oy / oL,
      exitEz: oz / oL,
      bufX: px,
      bufY: py,
    };
  }

  localToView(ex, ey, ez, state, settings, cx, cy, R, moonHit = null) {
    const cosVY = Math.cos(state.viewYaw), sinVY = Math.sin(state.viewYaw);
    const cosP = Math.cos(state.viewPitch), sinP = Math.sin(state.viewPitch);

    let wx, wy, wz;
    if (moonHit) {
      const cosM = moonHit.cosM !== undefined ? moonHit.cosM : 1;
      const sinM = moonHit.sinM !== undefined ? moonHit.sinM : 0;
      wx = ex * cosM - ez * sinM;
      wz = ex * sinM + ez * cosM;
      wy = ey;
    } else {
      const tiltRad = (settings.tilt * Math.PI) / 180;
      const cosT = Math.cos(tiltRad), sinT = Math.sin(tiltRad);
      const customSpin = getCustomSpinMul(state.body);
      const effSpin = customSpin !== null ? state.earthSpin * customSpin : state.earthSpin;
      const cosS = Math.cos(effSpin), sinS = Math.sin(effSpin);
      const wx0 = ex * cosS - ez * sinS;
      wz = ex * sinS + ez * cosS;
      wx = wx0 * cosT + ey * sinT;
      wy = -wx0 * sinT + ey * cosT;
    }

    const vx = wx * cosVY - wz * sinVY;
    const vz1 = wx * sinVY + wz * cosVY;
    const vy = wy * cosP - vz1 * sinP;
    const vz = wy * sinP + vz1 * cosP;

    const tcX = moonHit ? moonHit.sx : cx;
    const tcY = moonHit ? moonHit.sy : cy;
    const tR = moonHit ? moonHit.r : R;
    const persp = (!moonHit && (state.body === 'ex_cube' || state.body === 'ex_torus' || state.body === 'acen_ringworld' || state.body === 'acen_starworld'))
      ? (4.5 / Math.max(0.25, 4.5 - vz))
      : 1.0;

    return {
      vx,
      vy,
      vz,
      sx: tcX + vx * tR * persp,
      sy: tcY - vy * tR * persp,
    };
  }

  stopBeam() {
    this.activeBeam = null;
    this.audio.stopBeam();
  }

  triggerSupernova(bodyId, st) {
    st.novaState = 'collapse';
    st.novaTimer = 0;
    this.audio.stopBeam();
    this.audio.playCollapse();
    this.shakeAmp = Math.max(this.shakeAmp, 0.032);
    if (this.onIntegrityChange) this.onIntegrityChange(0, bodyId);
  }

  applyStarEnergy(bodyId, deltaTemp, deltaScale, ex, ey, ez) {
    const st = this.getStarState(bodyId, true);
    if (!st || st.novaState !== 'idle') return;
    st.tempShift = clamp(st.tempShift + deltaTemp, -1.0, 1.05);
    st.massScale = clamp(st.massScale + deltaScale, 0.66, 1.85);
    if (this.onIntegrityChange) this.onIntegrityChange(this.getIntactPct(bodyId), bodyId);

    if (st.tempShift >= 0.98 || st.massScale >= 1.80) {
      this.triggerSupernova(bodyId, st);
    } else if (deltaTemp < 0) {
      this.spawnSparks(ex, ey, ez, 4, 'steam');
    } else {
      this.spawnSparks(ex, ey, ez, 4, 'solar');
    }
  }

  stampCrater(bodyId, ex, ey, ez, opts) {
    const {
      rad = 0.22,
      burnAdd = 0.72,
      deepStep = 0,
      maxBurn = 24.0,
      minBurn = 0,
      heatAdd = 0.95,
      freezeAdd = 0,
      crackRad = 0,
      meltFreeze = false,
    } = opts;
    const bClass = getBodyClass(bodyId);
    const dmg = this.getDamageMap(bodyId, true);
    dmg.hasAny = true;
    const { burn, heat, freeze, crack } = dmg;
    const isTorus = bodyId === 'ex_torus';

    const maxRad = Math.max(rad, crackRad);
    let minY = 0;
    let maxY = DMG_H - 1;
    let cLat = 0;
    let cLon = 0;
    if (!isTorus) {
      cLat = Math.asin(clamp(ey, -1, 1));
      cLon = Math.atan2(ex, ez);
      const dLatB = maxRad * 1.15;
      minY = Math.max(0, Math.floor((0.5 - (cLat + dLatB) / Math.PI) * DMG_H));
      maxY = Math.min(DMG_H - 1, Math.ceil((0.5 - (cLat - dLatB) / Math.PI) * DMG_H));
    }

    const effBurn = bClass === 'gas' ? burnAdd * 0.42 : burnAdd;
    const capBurn = bClass === 'gas' ? Math.max(4.5, maxBurn) : maxBurn;
    const effCrack = bClass === 'gas' ? crackRad * 0.85 : crackRad;
    let maxCenterBurn = 0;

    for (let y = minY; y <= maxY; y++) {
      const lat = (0.5 - (y + 0.5) / DMG_H) * Math.PI;
      const theta = ((y + 0.5) / DMG_H - 0.5) * Math.PI * 2;
      const sinLat = Math.sin(lat), cosLat = Math.cos(lat);
      const torR = isTorus ? 0.72 + 0.34 * Math.cos(theta) : 0;
      const torY = isTorus ? 0.34 * Math.sin(theta) : 0;
      const rowOff = y * DMG_W;

      for (let x = 0; x < DMG_W; x++) {
        const lon = ((x + 0.5) / DMG_W - 0.5) * Math.PI * 2;
        let dist;
        let az;
        if (isTorus) {
          const px = torR * Math.sin(lon);
          const pz = torR * Math.cos(lon);
          dist = Math.hypot(px - ex, torY - ey, pz - ez);
          az = lon * 2.0 + theta * 3.0;
        } else {
          const px = cosLat * Math.sin(lon);
          const py = sinLat;
          const pz = cosLat * Math.cos(lon);
          const dot = clamp(px * ex + py * ey + pz * ez, -1, 1);
          dist = Math.acos(dot);
          az = Math.atan2(lon - cLon, lat - cLat);
        }
        if (dist > maxRad) continue;

        const idx = rowOff + x;
        const jag = bClass === 'crystal'
          ? (0.80 + 0.20 * Math.abs(Math.sin(az * 6 + cLon * 4)))
          : (0.84 + 0.16 * Math.sin(az * 7 + cLat * 9) + 0.10 * Math.cos(az * 13 - cLon * 5));

        if (dist <= rad * jag) {
          const t = 1 - dist / (rad * jag);
          if (freezeAdd > 0) {
            freeze[idx] = clamp(freeze[idx] + freezeAdd * Math.sqrt(t), 0, 1);
            heat[idx] = Math.max(0, heat[idx] - t * 0.90);
            burn[idx] = Math.max(0, burn[idx] - t * 0.22);
          } else {
            let nextB = burn[idx];
            if (deepStep > 0) {
              // Continuous uncapped boring: rapid initial surface melt + concentric deep mantle/core excavation
              const baseGain = nextB < 0.85 ? effBurn * Math.pow(t, 0.72) : 0;
              const tCore = Math.max(0, (t - 0.14) / 0.86);
              nextB = Math.min(capBurn, nextB + baseGain + deepStep * (0.42 + 0.58 * tCore) * tCore);
            } else {
              // Additive impact cratering: repeat strikes continue digging deeper through crust, mantle, and core
              const stackMul = nextB < 0.95 ? 1.0 : 0.72;
              nextB = Math.min(capBurn, nextB + effBurn * Math.pow(t, 0.68) * stackMul);
            }
            if (minBurn > 0) {
              nextB = Math.max(nextB, minBurn * Math.pow(t, 0.35));
            }
            burn[idx] = nextB;
            if (t > 0.72 && nextB > maxCenterBurn) maxCenterBurn = nextB;
            heat[idx] = Math.max(heat[idx], clamp(heatAdd * (0.45 + t * 0.75), 0, 1));
            if (meltFreeze) freeze[idx] = Math.max(0, freeze[idx] - t * 1.25);
          }
        }

        if (effCrack > rad && dist <= effCrack) {
          const ct = 1 - dist / effCrack;
          const seam = Math.abs(Math.sin(az * 9 + dist * 16 + cLon * 4));
          if (seam < 0.17) {
            crack[idx] = Math.max(crack[idx], clamp(ct * 1.2, 0, 1));
          }
        }
      }
    }

    let damagedSum = 0;
    let burnSum = 0;
    let freezeSum = 0;
    let heatSum = 0;
    const total = DMG_W * DMG_H;
    for (let i = 0; i < total; i++) {
      const b = clamp(burn[i], 0, 1);
      const f = freeze[i], h = heat[i];
      damagedSum += Math.max(b, f * 0.65, crack[i] * 0.45);
      burnSum += b;
      freezeSum += f;
      heatSum += h;
    }
    dmg.burnRatio = clamp(burnSum / (total * 0.38), 0, 1);
    dmg.freezeRatio = clamp(freezeSum / (total * 0.38), 0, 1);
    dmg.heatLevel = clamp(heatSum / (total * 0.14), 0, 1);
    if (bClass === 'gas' && burnAdd > 0) {
      dmg.gasMass = clamp((dmg.gasMass ?? 1.0) - Math.min(0.0045, effBurn * 0.0022), 0.56, 1.0);
    }
    dmg.intactPct = Math.max(0, Math.round(100 - (damagedSum / (total * 0.56)) * 100));
    if (this.onIntegrityChange) this.onIntegrityChange(dmg.intactPct, bodyId);
    return maxCenterBurn;
  }

  setBeamTarget(props) {
    const cur = this.activeBeam;
    if (cur && cur.kind === props.kind && (cur.moonIndex ?? -1) === (props.moonIndex ?? -1)) {
      this.activeBeam = {
        ...cur,
        ...props,
        dispEx: cur.dispEx !== undefined ? cur.dispEx : props.ex,
        dispEy: cur.dispEy !== undefined ? cur.dispEy : props.ey,
        dispEz: cur.dispEz !== undefined ? cur.dispEz : props.ez,
        dispDist: cur.dispDist !== undefined ? cur.dispDist : (props.hitDist || 1.0),
      };
    } else {
      this.activeBeam = {
        ...props,
        dispEx: props.ex,
        dispEy: props.ey,
        dispEz: props.ez,
        dispDist: props.hitDist || 1.0,
      };
    }
  }

  fireWeapon(weaponId, clientX, clientY, renderer, state, settings, isSubstep = false) {
    if (weaponId === 'orbit') return false;
    const hit = this.screenToPlanetHit(clientX, clientY, renderer, state, settings);
    if (!hit) return false;

    const { ex, ey, ez, isMoon, moonIndex, dmgKey, hitDist = 1.0, chordLen = 2.0, exitEx = -ex, exitEy = -ey, exitEz = -ez } = hit;
    const bodyId = state.body;
    const bClass = isMoon ? 'terra' : getBodyClass(bodyId);
    const wSize = clamp(settings.weaponSize ?? 1.0, 0.4, 3.0);
    const wPower = clamp(settings.weaponStrength ?? 1.0, 0.4, 3.5);
    const wSpeed = clamp(settings.weaponSpeed ?? 1.0, 0.4, 3.0);

    // Special Black Hole Absorption & Gravitational Lensing Physics (including 20% Black Hole supernova remnants!)
    const starStNow = !isMoon && bClass === 'star' ? this.getStarState(bodyId, false) : null;
    const isCollapsedBH = Boolean(starStNow && starStNow.novaState === 'remnant' && starStNow.remnantType === 'blackhole');
    if (!isMoon && (bClass === 'blackhole' || isCollapsedBH)) {
      this.bhSurge = clamp(this.bhSurge + (weaponId === 'meteor' ? 0.65 * wPower : isSubstep ? 0.04 * wPower : 0.16 * wPower), 0, 1.45);
      if (weaponId === 'laser' || weaponId === 'freeze') {
        this.setBeamTarget({ kind: weaponId, bodyClass: 'blackhole', sizeMul: wSize, ex, ey, ez, hitDist: 1.0, moonIndex: -1, until: performance.now() + 125 });
        if (!isSubstep) {
          this.spawnSparks(ex, ey, ez, 4, weaponId === 'freeze' ? 'ice' : 'solar', -1);
          this.audio.beamStep(weaponId === 'freeze' ? 'freeze' : 'blackhole');
        }
      } else {
        this.projectiles.push({
          kind: weaponId,
          bodyId,
          dmgKey,
          moonIndex: -1,
          spaghettify: true,
          sizeMul: wSize,
          powerMul: wPower,
          ex, ey, ez,
          dist: 2.85,
          speed: 4.8 * wSpeed,
          seed: Math.random() * 10,
        });
        this.audio.playLaunch('meteor');
        this.audio.playVortex(false);
      }
      return true;
    }

    // Special Ghost Planet Intangibility Physics (Laser phases right through!)
    if (!isMoon && bClass === 'ghost') {
      if (weaponId === 'laser') {
        this.setBeamTarget({ kind: 'laser', bodyClass: 'ghost', phaseThrough: true, sizeMul: wSize, ex, ey, ez, hitDist: 1.0, moonIndex: -1, until: performance.now() + 125 });
        this.stampCrater(dmgKey, ex, ey, ez, { rad: 0.11 * wSize, burnAdd: 0.35 * wPower, heatAdd: 0.95 });
        if (!isSubstep) {
          this.spawnSparks(ex, ey, ez, 4, 'persephone', -1);
          this.audio.beamStep('ghost');
        }
        return true;
      }
      if (weaponId === 'freeze') {
        this.setBeamTarget({ kind: 'freeze', bodyClass: 'ghost', sizeMul: wSize, ex, ey, ez, hitDist: 1.0, moonIndex: -1, until: performance.now() + 125 });
        this.stampCrater(dmgKey, ex, ey, ez, { rad: 0.16 * wSize, freezeAdd: 0.72 * wPower });
        if (!isSubstep) {
          this.spawnSparks(ex, ey, ez, 5, 'crystal', -1);
          this.audio.beamStep('freeze');
        }
        return true;
      }
      if (weaponId === 'meteor') {
        this.stampCrater(dmgKey, ex, ey, ez, { rad: 0.28 * wSize, burnAdd: 0.60 * wPower, heatAdd: 0.85, crackRad: 0.52 * wSize });
        this.shockwaves.push({ ex, ey, ez, moonIndex: -1, radius: 0.06, maxRadius: 0.78 * wSize, age: 0, life: 0.72, col: [96, 248, 226] });
        this.spawnSparks(ex, ey, ez, 28, 'vortex', -1);
        this.audio.playBoom(1.0, 'ghost');
        return true;
      }
    }

    // Special Stellar Heating (Slow Swell -> Blue Hypergiant -> Supernova) vs Cryo Shrinking + Sunspot Physics
    if (!isMoon && bClass === 'star') {
      this.getStarState(bodyId, true);
      if (weaponId === 'laser') {
        this.setBeamTarget({ kind: 'laser', sizeMul: wSize, ex, ey, ez, hitDist: 1.0, moonIndex: -1, until: performance.now() + 125 });
        if (!isSubstep) {
          this.applyStarEnergy(bodyId, 0.0022 * wPower * wSpeed, 0.0014 * wPower * wSpeed, ex, ey, ez);
          const stMap = this.getDamageMap(dmgKey, false);
          if (stMap && stMap.hasAny) {
            this.stampCrater(dmgKey, ex, ey, ez, { rad: 0.18 * wSize, burnAdd: 0.02, heatAdd: 0, meltFreeze: true });
          }
          this.audio.beamStep('laser');
        }
        return true;
      }
      if (weaponId === 'freeze') {
        this.setBeamTarget({ kind: 'freeze', sizeMul: wSize, ex, ey, ez, hitDist: 1.0, moonIndex: -1, until: performance.now() + 125 });
        if (!isSubstep) this.applyStarEnergy(bodyId, -0.0030 * wPower * wSpeed, -0.0009 * wPower * wSpeed, ex, ey, ez);
        this.stampCrater(dmgKey, ex, ey, ez, { rad: 0.16 * wSize, freezeAdd: 0.48 * wPower });
        if (!isSubstep) this.audio.beamStep('freeze');
        return true;
      }
      if (weaponId === 'meteor') {
        this.projectiles.push({ kind: 'meteor', bodyId, dmgKey, moonIndex: -1, sizeMul: wSize, powerMul: wPower, ex, ey, ez, dist: 2.85, speed: 4.8 * wSpeed, seed: Math.random() * 10 });
        this.audio.playLaunch('meteor');
        return true;
      }
      return false;
    }

    if (!isMoon && bClass === 'machine' && settings.atmos && !isSubstep) {
      this.shieldFlash = Math.min(1.2, this.shieldFlash + (weaponId === 'meteor' ? 0.95 : 0.35));
      this.audio.playShield();
    }

    if (weaponId === 'laser') {
      const nowMs = performance.now();
      const drillDt = isSubstep ? 0 : Math.min(0.08, Math.max(0.008, (nowMs - (this.lastDrillMs || nowMs - 16)) / 1000));
      if (!isSubstep) this.lastDrillMs = nowMs;
      this.setBeamTarget({ kind: 'laser', sizeMul: wSize, ex, ey, ez, hitDist, moonIndex, until: nowMs + 125 });
      const centerBurn = this.stampCrater(dmgKey, ex, ey, ez, {
        rad: (isMoon ? 0.14 : bClass === 'gas' ? 0.15 : 0.105) * wSize,
        burnAdd: (isSubstep ? 0.14 : 0.24) * wPower,
        deepStep: isSubstep ? 0 : 0.48 * drillDt * wPower,
        maxBurn: 24.0,
        heatAdd: 1.0,
        crackRad: (bClass === 'gas' ? 0.21 : 0.12) * wSize,
        meltFreeze: true,
      });
      // Only once excavation actually breaks all the way through the full chord, open the matching exit hole on the far side!
      const isSphereBody = isMoon || getCustomSpinMul(bodyId) === null;
      const exitThresh = isSphereBody ? Math.max(0.65, chordLen / 0.34) : 4.6;
      if (!isSubstep && bClass !== 'gas' && bodyId !== 'ex_torus' && centerBurn >= exitThresh) {
        this.stampCrater(dmgKey, exitEx, exitEy, exitEz, {
          rad: (isMoon ? 0.12 : 0.095) * wSize,
          burnAdd: 0.24 * wPower,
          minBurn: centerBurn,
          maxBurn: 24.0,
          heatAdd: 0.98,
          meltFreeze: true,
        });
      }
      if (!isSubstep) {
        this.spawnSparks(ex * hitDist, ey * hitDist, ez * hitDist, 6, bClass === 'crystal' ? 'crystal' : bClass === 'machine' ? 'spark' : 'fire', moonIndex);
        this.shakeAmp = Math.max(this.shakeAmp, 0.008 * Math.min(2.0, wPower));
        this.audio.beamStep('laser');
      }
      return true;
    }

    if (weaponId === 'freeze') {
      this.setBeamTarget({ kind: 'freeze', sizeMul: wSize, ex, ey, ez, hitDist, moonIndex, until: performance.now() + 125 });
      this.stampCrater(dmgKey, ex, ey, ez, {
        rad: (isMoon ? 0.22 : bClass === 'gas' ? 0.18 : 0.145) * wSize,
        freezeAdd: (isSubstep ? 0.40 : 0.62) * wPower,
      });
      if (!isSubstep) {
        this.spawnSparks(ex * hitDist, ey * hitDist, ez * hitDist, 6, bClass === 'lava' ? 'steam' : 'ice', moonIndex);
        this.audio.beamStep('freeze');
      }
      return true;
    }

    if (weaponId === 'meteor') {
      this.projectiles.push({
        kind: 'meteor', bodyId, dmgKey, moonIndex, isMoon, sizeMul: wSize, powerMul: wPower,
        ex, ey, ez, hitDist, chordLen, exitEx, exitEy, exitEz, dist: 2.95, speed: 4.7 * wSpeed, seed: Math.random() * 10
      });
      this.audio.playLaunch('meteor');
      return true;
    }

    return false;
  }

  detonate(proj) {
    const {
      bodyId, dmgKey, moonIndex = -1, isMoon = false, ex, ey, ez, hitDist = 1.0,
      sizeMul = 1.0, powerMul = 1.0, chordLen = 2.0, exitEx = -ex, exitEy = -ey, exitEz = -ez
    } = proj;
    const bClass = isMoon ? 'terra' : getBodyClass(bodyId);
    const targetKey = dmgKey || bodyId;

    if (!isMoon && bClass === 'star') {
      this.applyStarEnergy(bodyId, 0.095 * powerMul, 0.058 * powerMul, ex, ey, ez);
      this.shockwaves.push({ ex, ey, ez, moonIndex: -1, radius: 0.06, maxRadius: 0.65 * sizeMul, age: 0, life: 0.55, col: [140, 232, 255] });
      this.shakeAmp = Math.max(this.shakeAmp, 0.038 * Math.min(2.0, powerMul));
      this.audio.playBoom(1.15, true);
      return;
    }

    const shockCol = bClass === 'crystal'
      ? [164, 248, 255]
      : bClass === 'persephone'
        ? [216, 132, 255]
        : bClass === 'machine'
          ? [86, 244, 224]
          : [255, 224, 128];

    const sparkKind = bClass === 'crystal' ? 'crystal' : bClass === 'persephone' ? 'persephone' : bClass === 'machine' ? 'spark' : 'meteor';

    const centerBurn = this.stampCrater(targetKey, ex, ey, ez, {
      rad: (isMoon ? 0.46 : 0.31) * sizeMul,
      burnAdd: 1.05 * powerMul,
      maxBurn: 24.0,
      heatAdd: 1.0,
      crackRad: (isMoon ? 0.72 : 0.52) * sizeMul,
      meltFreeze: true,
    });
    if (bClass !== 'gas' && bodyId !== 'ex_torus' && (isMoon || getCustomSpinMul(bodyId) === null) && centerBurn * 0.34 >= chordLen) {
      this.stampCrater(targetKey, exitEx, exitEy, exitEz, {
        rad: (isMoon ? 0.36 : 0.24) * sizeMul,
        burnAdd: centerBurn * 0.92,
        minBurn: centerBurn,
        maxBurn: 24.0,
        heatAdd: 0.92,
        meltFreeze: true,
      });
    }
    this.shockwaves.push({ ex, ey, ez, hitDist, moonIndex, radius: 0.05, maxRadius: 0.72 * sizeMul, age: 0, life: 0.68, col: shockCol });
    this.shockwaves.push({ ex, ey, ez, hitDist, moonIndex, radius: 0.02, maxRadius: 0.44 * sizeMul, age: 0, life: 0.48, col: [255, 148, 52] });
    this.spawnSparks(ex * hitDist, ey * hitDist, ez * hitDist, Math.round(44 * Math.min(1.6, 0.6 + 0.4 * sizeMul)), sparkKind, moonIndex);
    this.shakeAmp = Math.max(this.shakeAmp, 0.052 * Math.min(2.0, powerMul));
    this.flashAlpha = Math.max(this.flashAlpha, 0.36);
    this.audio.playBoom(1.24, sparkKind === 'crystal' ? 'crystal' : 'meteor');
  }

  spawnSparks(ex, ey, ez, count, mode, moonIndex = -1) {
    const ax = Math.abs(ey) < 0.9 ? 0 : 1;
    const ay = Math.abs(ey) < 0.9 ? 1 : 0;
    let tx = -ez * ay, ty = ez * ax, tz = ex * ay - ey * ax;
    const tL = Math.hypot(tx, ty, tz) || 1;
    tx /= tL; ty /= tL; tz /= tL;
    const bx = ey * tz - ez * ty, by = ez * tx - ex * tz, bz = ex * ty - ey * tx;

    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spread = mode === 'nuke' ? 0.4 + Math.random() * 0.95 : mode === 'supernova' ? 1.1 + Math.random() * 1.4 : 0.6 + Math.random() * 1.15;
      const out = mode === 'nuke' ? (0.45 + Math.random() * 0.85) : mode === 'supernova' ? (1.1 + Math.random() * 1.9) : (0.30 + Math.random() * 0.70);
      const ca = Math.cos(a) * spread, sa = Math.sin(a) * spread;
      const vx = ex * out + (tx * ca + bx * sa) * (mode === 'supernova' ? 1.1 : 0.48);
      const vy = ey * out + (ty * ca + by * sa) * (mode === 'supernova' ? 1.1 : 0.48);
      const vz = ez * out + (tz * ca + bz * sa) * (mode === 'supernova' ? 1.1 : 0.48);

      let col;
      if (mode === 'ice' || mode === 'crystal') col = Math.random() > 0.4 ? [196, 246, 255] : [86, 206, 252];
      else if (mode === 'steam') col = [232, 242, 252];
      else if (mode === 'spark') col = Math.random() > 0.4 ? [76, 244, 224] : [255, 198, 72];
      else if (mode === 'persephone') col = Math.random() > 0.45 ? [216, 128, 255] : [76, 244, 212];
      else if (mode === 'supernova') col = i % 3 === 0 ? [255, 254, 232] : i % 3 === 1 ? [96, 234, 255] : [248, 128, 255];
      else if (mode === 'nuke') col = i % 3 === 0 ? [255, 252, 224] : i % 3 === 1 ? [255, 168, 56] : [186, 178, 172];
      else if (mode === 'vortex') col = Math.random() > 0.45 ? [88, 244, 232] : [192, 118, 252];
      else if (mode === 'solar') col = Math.random() > 0.4 ? [255, 248, 196] : [128, 228, 255];
      else col = Math.random() > 0.4 ? [255, 226, 112] : [255, 108, 34];

      this.particles.push({
        ex: ex * 1.01,
        ey: ey * 1.01,
        ez: ez * 1.01,
        vx, vy, vz,
        age: 0,
        life: mode === 'supernova' ? 1.4 + Math.random() * 1.0 : mode === 'nuke' ? 0.95 + Math.random() * 0.55 : 0.45 + Math.random() * 0.50,
        col,
        size: (mode === 'nuke' || mode === 'supernova') && i % 2 === 0 ? 2 : 1,
        noGravity: mode === 'supernova',
        moonIndex,
      });
    }
  }

  step(dt, bodyId) {
    const d = Math.min(0.05, dt);
    if (this.activeBeam) {
      if (performance.now() > this.activeBeam.until) {
        this.activeBeam = null;
        this.audio.stopBeam();
      } else {
        const b = this.activeBeam;
        const sm = 1 - Math.exp(-32 * d);
        b.dispEx += (b.ex - b.dispEx) * sm;
        b.dispEy += (b.ey - b.dispEy) * sm;
        b.dispEz += (b.ez - b.dispEz) * sm;
        b.dispDist += ((b.hitDist || 1.0) - b.dispDist) * sm;
      }
    }

    if (this.bhSurge > 0) this.bhSurge = Math.max(0, this.bhSurge - d * 0.42);
    if (this.shieldFlash > 0) this.shieldFlash = Math.max(0, this.shieldFlash - d * 1.8);

    // Step Stellar Supernova Sequence!
    const st = this.getStarState(bodyId, false);
    if (st) {
      if (st.novaState === 'collapse') {
        st.novaTimer += d;
        st.massScale = Math.max(0.18, st.massScale - d * 1.45);
        if (st.novaTimer >= 0.88) {
          st.novaState = 'remnant';
          st.remnantType = Math.random() < 0.20 ? 'blackhole' : 'neutron';
          st.novaTimer = 0;
          st.massScale = st.remnantType === 'blackhole' ? 0.85 : 0.22; // 20% Black Hole, 80% Neutron Pulsar
          st.nebulaR = 0.28;
          this.flashAlpha = 0.92;
          this.shakeAmp = 0.092;
          this.audio.playBoom(2.0, 'supernova');
          for (let k = 0; k < 7; k++) {
            const theta = Math.random() * Math.PI * 2;
            const z = Math.random() * 2 - 1;
            const r = Math.sqrt(Math.max(0, 1 - z * z));
            this.spawnSparks(Math.cos(theta) * r, z, Math.sin(theta) * r, 16, 'supernova');
          }
        }
      } else if (st.novaState === 'remnant') {
        st.novaTimer += d;
        // Fast blast expansion that decelerates and slowly fades away over ~9 seconds
        const expRate = Math.max(0.12, 1.35 * Math.exp(-st.novaTimer * 0.36));
        st.nebulaR = Math.min(3.4, st.nebulaR + d * expRate);
      }
    }

    // Step all active damage maps for heat cooling + gradual gas storm dispersal
    for (const [mKey, dmg] of this.maps.entries()) {
      if (!dmg.hasAny) continue;
      if (mKey !== bodyId && !mKey.startsWith(`${bodyId}::moon_`)) continue;
      const { burn, heat, freeze, crack } = dmg;
      const isGas = mKey === bodyId && getBodyClass(bodyId) === 'gas';
      const coolFactor = Math.pow(0.84, d * 6);
      const gasBurnHeal = isGas ? Math.pow(0.92, d) : 1;
      const gasFreezeHeal = isGas ? Math.pow(0.96, d) : 1;
      const gasCrackHeal = isGas ? Math.pow(0.88, d) : 1;
      dmg.heatLevel = (dmg.heatLevel || 0) * coolFactor;
      if (isGas) {
        dmg.burnRatio = (dmg.burnRatio || 0) * gasBurnHeal;
        dmg.freezeRatio = (dmg.freezeRatio || 0) * gasFreezeHeal;
      }
      for (let i = 0; i < heat.length; i++) {
        if (heat[i] > 0.005) heat[i] *= coolFactor;
        else heat[i] = 0;
        if (isGas) {
          if (burn[i] > 0.008) burn[i] *= gasBurnHeal; else burn[i] = 0;
          if (freeze[i] > 0.008) freeze[i] *= gasFreezeHeal; else freeze[i] = 0;
          if (crack[i] > 0.008) crack[i] *= gasCrackHeal; else crack[i] = 0;
        }
      }
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.dist -= p.speed * d;
      if (p.spaghettify) {
        // Swirl azimuthally into black hole photon sphere
        const ang = d * 3.8 / Math.max(0.4, p.dist);
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = p.ex * ca - p.ez * sa;
        const nz = p.ex * sa + p.ez * ca;
        p.ex = nx; p.ez = nz;
      }
      if (Math.random() < 0.78) {
        const px = p.ex * p.dist, py = p.ey * p.dist, pz = p.ez * p.dist;
        this.particles.push({
          ex: px, ey: py, ez: pz,
          vx: (Math.random() - 0.5) * 0.18,
          vy: (Math.random() - 0.5) * 0.18,
          vz: (Math.random() - 0.5) * 0.18,
          age: 0,
          life: 0.25,
          col: p.spaghettify ? [128, 244, 255] : p.kind === 'nuke' ? [220, 236, 255] : [255, 152, 48],
          size: 1,
          moonIndex: p.moonIndex,
        });
      }
      const targetR = p.spaghettify ? 0.42 : (p.hitDist || 1.0) + 0.01;
      if (p.dist <= targetR) {
        if (p.spaghettify) {
          this.bhSurge = clamp(this.bhSurge + 0.85, 0, 1.5);
          this.spawnSparks(p.ex * 0.45, p.ey * 0.45, p.ez * 0.45, 28, 'solar', -1);
          this.audio.playBoom(1.0, true);
        } else {
          this.detonate(p);
        }
        this.projectiles.splice(i, 1);
      }
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.age += d;
      const t = s.age / s.life;
      if (t >= 1) this.shockwaves.splice(i, 1);
      else s.radius = s.maxRadius * (1 - Math.pow(1 - t, 2.2));
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.age += d;
      if (pt.age >= pt.life) {
        this.particles.splice(i, 1);
        continue;
      }
      if (!pt.noGravity) {
        const rLen = Math.hypot(pt.ex, pt.ey, pt.ez) || 1;
        pt.vx -= (pt.ex / rLen) * 0.55 * d;
        pt.vy -= (pt.ey / rLen) * 0.55 * d;
        pt.vz -= (pt.ez / rLen) * 0.55 * d;
      }
      pt.ex += pt.vx * d;
      pt.ey += pt.vy * d;
      pt.ez += pt.vz * d;
    }

    this.shakeAmp *= Math.pow(0.06, d);
    if (this.shakeAmp < 0.0004) this.shakeAmp = 0;
    this.flashAlpha *= Math.pow(0.02, d);
    if (this.flashAlpha < 0.01) this.flashAlpha = 0;
  }

  getShakeOffset() {
    if (this.shakeAmp <= 0) return { x: 0, y: 0 };
    return {
      x: (Math.random() - 0.5) * 2 * this.shakeAmp,
      y: (Math.random() - 0.5) * 2 * this.shakeAmp,
    };
  }

  overlayEffects(renderer, state, settings) {
    const { bw, bh, u32, zBuf } = renderer;
    const pHit = renderer.lastPlanetHit;
    if (!pHit) return;
    const cx = pHit.cx, cy = pHit.cy, R = pHit.r;

    const plot = (px, py, zVal, rgb, alpha = 1) => {
      const ix = Math.round(px);
      const iy = Math.round(py);
      if (ix < 0 || ix >= bw || iy < 0 || iy >= bh) return;
      const idx = iy * bw + ix;
      if (zVal < zBuf[idx] - 0.03) return;
      if (alpha >= 0.96) {
        u32[idx] = packABGR(rgb[0], rgb[1], rgb[2]);
      } else {
        const cur = u32[idx];
        const br = cur & 255, bg = (cur >>> 8) & 255, bb = (cur >>> 16) & 255;
        u32[idx] = packABGR(
          Math.round(br + (rgb[0] - br) * alpha),
          Math.round(bg + (rgb[1] - bg) * alpha),
          Math.round(bb + (rgb[2] - bb) * alpha)
        );
      }
    };

    const drawDisk = (px, py, zVal, rad, rgb, alpha = 1) => {
      const ir = Math.ceil(rad);
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          if (dx * dx + dy * dy <= rad * rad) plot(px + dx, py + dy, zVal, rgb, alpha);
        }
      }
    };

    // Volumetric Supernova Remnant Nebula Shell, Blast Shock Flash & Pulsar Polar Jets (smoothly fades over ~9s)
    const st = this.getStarState(state.body, false);
    if (st && st.novaState === 'remnant') {
      const nebFade = clamp(1 - Math.max(0, st.novaTimer - 2.6) / 6.4, 0, 1);
      const isNeutron = st.remnantType !== 'blackhole';
      if (nebFade > 0.015 || isNeutron) {
        const baseR = Math.max(12, Math.min(bw, bh) * 0.36 * settings.zoom);
        const nebOuter = baseR * st.nebulaR * 1.18;
        const nebInner = baseR * Math.max(0.24, st.nebulaR * 0.34);
        const boundR = nebFade > 0.015 ? nebOuter : baseR * 1.45;
        const minX = Math.max(0, Math.floor(cx - boundR));
        const maxX = Math.min(bw - 1, Math.ceil(cx + boundR));
        const minY = Math.max(0, Math.floor(cy - boundR));
        const maxY = Math.min(bh - 1, Math.ceil(cy + boundR));
        const jetAng = state.time * 2.8 + state.viewYaw * 0.7;
        const jx = Math.cos(jetAng), jy = Math.sin(jetAng);
        const blastPulse = clamp(1 - st.novaTimer / 1.45, 0, 1);
        const jetStrength = isNeutron ? clamp(0.32 + nebFade * 0.56, 0.32, 0.88) : 0;

        const lerp3 = (a, b, t) => [
          a[0] + (b[0] - a[0]) * t,
          a[1] + (b[1] - a[1]) * t,
          a[2] + (b[2] - a[2]) * t,
        ];
        const cCore = [205, 248, 255];
        const cInner = [76, 218, 255];
        const cMid = [196, 88, 248];
        const cOuter = [255, 134, 52];

        for (let py = minY; py <= maxY; py++) {
          const dy = py + 0.5 - cy;
          const rowOff = py * bw;
          for (let px = minX; px <= maxX; px++) {
            if (zBuf[rowOff + px] > 0.05) continue;
            const dx = px + 0.5 - cx;
            const r = Math.hypot(dx, dy);
            if (r < baseR * 0.22 || r > boundR) continue;

            // 1. Relativistic sweeping Pulsar Jets (Neutron Star remnant only)
            let jetFade = 0;
            if (isNeutron && r < baseR * 1.55) {
              const perp = Math.abs(dx * -jy + dy * jx);
              jetFade = Math.exp(-r / (baseR * 0.92)) * Math.max(0, 1 - perp / (2.0 + r * 0.045)) * jetStrength;
            }

            // 2. Smooth turbulent volumetric Nebula shell + initial blast wave ring
            let shellAlpha = 0;
            let shellCol = cInner;
            if (nebFade > 0.015 && r >= nebInner * 0.55 && r <= nebOuter) {
              const a = Math.atan2(dy, dx);
              const wisp1 = Math.sin(a * 3.0 - state.time * 0.45 + Math.cos(a * 2.0) * 1.2);
              const wisp2 = Math.cos(a * 5.0 + state.time * 0.32 - (r / Math.max(12, nebOuter)) * 4.5);
              const nWarp = wisp1 * 0.14 + wisp2 * 0.09;
              const normR = (r - nebInner * (0.78 + nWarp)) / Math.max(8, nebOuter - nebInner);
              if (normR >= 0 && normR <= 1) {
                const env = Math.pow(Math.sin(normR * Math.PI), 0.78);
                const clump = clamp(0.52 + 0.28 * Math.sin(a * 4 + normR * 5 + state.time * 0.6) + 0.22 * Math.cos(dx * 0.07 - dy * 0.06), 0.14, 1.0);
                const shockRing = Math.exp(-Math.pow((normR - 0.86) * 8.5, 2)) * blastPulse;
                shellAlpha = (env * clump * 0.54 + shockRing * 0.58) * nebFade;
                if (normR < 0.25) shellCol = lerp3(cCore, cInner, normR / 0.25);
                else if (normR < 0.60) shellCol = lerp3(cInner, cMid, (normR - 0.25) / 0.35);
                else shellCol = lerp3(cMid, cOuter, (normR - 0.60) / 0.40);
                if (shockRing > 0.2) shellCol = lerp3(shellCol, [255, 248, 214], clamp(shockRing * 0.7, 0, 0.8));
              }
            }

            const dither = (((px * 3 + py * 5) & 3) / 4 - 0.5) * 0.10;
            const totA = clamp(Math.max(shellAlpha, jetFade) + dither, 0, 0.88);
            if (totA <= 0.06) continue;
            const col = jetFade > shellAlpha ? [178, 246, 255] : shellCol;
            const cur = u32[rowOff + px];
            const br = cur & 255, bg = (cur >>> 8) & 255, bb = (cur >>> 16) & 255;
            u32[rowOff + px] = packABGR(
              Math.round(br + (col[0] - br) * totA),
              Math.round(bg + (col[1] - bg) * totA),
              Math.round(bb + (col[2] - bb) * totA)
            );
          }
        }
      }
    }

    const getMoonHit = (idx) => (idx >= 0 && renderer.lastMoonHits)
      ? renderer.lastMoonHits.find((h) => h.index === idx) || null
      : null;

    const surfaceZ = (v, mHit) => (mHit
      ? (mHit.zCenter !== undefined ? mHit.zCenter : mHit.z - (mHit.rUnit || 0.1)) + v.vz * (mHit.rUnit || 0.15)
      : v.vz);

    for (const s of this.shockwaves) {
      const mHit = getMoonHit(s.moonIndex ?? -1);
      const fade = 1 - s.age / s.life;
      const steps = 64;
      const sl = Math.hypot(s.ex, s.ey, s.ez) || 1;
      const nx = s.ex / sl, ny = s.ey / sl, nz = s.ez / sl;
      const ax = Math.abs(ny) < 0.9 ? 0 : 1, ay = Math.abs(ny) < 0.9 ? 1 : 0;
      let tx = -nz * ay, ty = nz * ax, tz = nx * ay - ny * ax;
      const tl = Math.hypot(tx, ty, tz) || 1;
      tx /= tl; ty /= tl; tz /= tl;
      const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx;
      const cosA = Math.cos(s.radius), sinA = Math.sin(s.radius);

      const sDist = s.hitDist || 1.02;
      const isRawTorus = mHit === null && state.body === 'ex_torus';
      for (let k = 0; k < steps; k++) {
        const a = (k / steps) * Math.PI * 2;
        const ca = Math.cos(a) * sinA, sa = Math.sin(a) * sinA;
        const px = isRawTorus ? (s.ex + tx * ca + bx * sa) : ((nx * cosA + tx * ca + bx * sa) * sDist);
        const py = isRawTorus ? (s.ey + ty * ca + by * sa) : ((ny * cosA + ty * ca + by * sa) * sDist);
        const pz = isRawTorus ? (s.ez + tz * ca + bz * sa) : ((nz * cosA + tz * ca + bz * sa) * sDist);
        const v = this.localToView(px, py, pz, state, settings, cx, cy, R, mHit);
        if (v.vz > -0.15) drawDisk(v.sx, v.sy, surfaceZ(v, mHit) + 0.06, 1.5, s.col, fade * 0.92);
      }
    }

    for (const p of this.projectiles) {
      const mHit = getMoonHit(p.moonIndex ?? -1);
      const v = this.localToView(p.ex * p.dist, p.ey * p.dist, p.ez * p.dist, state, settings, cx, cy, R, mHit);
      const pSz = Math.sqrt(p.sizeMul || 1);
      const isNuke = p.kind === 'nuke';
      const col = isNuke ? [255, 252, 236] : [255, 206, 108];
      const halo = isNuke ? [255, 118, 48] : [238, 72, 24];
      const zP = surfaceZ(v, mHit) + 0.14;
      drawDisk(v.sx, v.sy, zP, (p.kind === 'meteor' ? 5.2 : 3.8) * pSz, halo, 0.72);
      drawDisk(v.sx, v.sy, zP + 0.05, (p.kind === 'meteor' ? 2.8 : 2.1) * pSz, col, 1.0);
    }

    if (this.activeBeam) {
      const b = this.activeBeam;
      const mHit = getMoonHit(b.moonIndex ?? -1);
      const bSz = Math.sqrt(b.sizeMul || 1);
      const bxD = b.dispEx !== undefined ? b.dispEx : b.ex;
      const byD = b.dispEy !== undefined ? b.dispEy : b.ey;
      const bzD = b.dispEz !== undefined ? b.dispEz : b.ez;
      const bD = b.dispDist !== undefined ? b.dispDist : (b.hitDist || 1.0);
      const v = this.localToView(bxD * bD, byD * bD, bzD * bD, state, settings, cx, cy, R, mHit);
      const startX = -12, startY = Math.round(bh * 0.16);
      const endX = v.sx, endY = v.sy;
      const dx = endX - startX, dy = endY - startY;
      const isGhostPhase = Boolean(b.phaseThrough);
      const isBH = b.bodyClass === 'blackhole';
      const beamZ = mHit ? surfaceZ(v, mHit) + 0.14 : 5.0;

      const outerCol = isGhostPhase
        ? [72, 248, 224]
        : b.kind === 'freeze' ? [48, 176, 255] : [255, 68, 38];
      const midCol = isGhostPhase
        ? [154, 255, 242]
        : b.kind === 'freeze' ? [136, 226, 255] : [255, 174, 72];
      const coreCol = isGhostPhase
        ? [235, 255, 252]
        : b.kind === 'freeze' ? [236, 252, 255] : [255, 252, 220];

      if (isBH) {
        // Gravitationally lensed arc bending into the photon sphere
        const steps = 48;
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const bend = Math.pow(t, 2.2);
          const bx = startX + dx * t + (cx - endX) * bend * 0.42;
          const by = startY + dy * t + (cy - endY) * bend * 0.42;
          drawDisk(bx, by, 5, 3.6 * bSz, outerCol, 0.36);
          drawDisk(bx, by, 5.1, 2.0 * bSz, midCol, 0.85);
          drawDisk(bx, by, 5.2, 0.95 * bSz, coreCol, 1.0);
        }
      } else {
        const totalLen = isGhostPhase ? 1.92 : 1.0; // Phases straight through hollow Ghost planet!
        const steps = Math.max(28, Math.ceil(Math.hypot(dx, dy) * totalLen * 0.85));
        for (let s = 0; s <= steps; s++) {
          const t = (s / steps) * totalLen;
          const bx = startX + dx * t;
          const by = startY + dy * t;
          const alphaScale = t > 1.0 ? 0.52 : 0.38;
          const bZ = t > 1.0 ? -1.5 : beamZ;
          drawDisk(bx, by, bZ, 3.8 * bSz, outerCol, alphaScale);
          drawDisk(bx, by, bZ + 0.04, 2.1 * bSz, midCol, t > 1.0 ? 0.72 : 0.90);
          drawDisk(bx, by, bZ + 0.08, 0.95 * bSz, coreCol, t > 1.0 ? 0.80 : 1.0);
          if (b.kind === 'freeze' && s % 6 === 0) {
            const perpLen = Math.hypot(dx, dy) || 1;
            const nx = -dy / perpLen, ny = dx / perpLen;
            const sw = Math.sin(t * 26 + state.time * 16) * 4.5 * bSz;
            drawDisk(bx + nx * sw, by + ny * sw, bZ + 0.10, 1.3 * bSz, [215, 248, 255], 0.85);
          }
        }
        // Impact corona + star flare spikes
        drawDisk(endX, endY, beamZ + 0.12, 7.2 * bSz, outerCol, 0.38);
        drawDisk(endX, endY, beamZ + 0.14, 4.4 * bSz, midCol, 0.78);
        drawDisk(endX, endY, beamZ + 0.16, 2.2 * bSz, coreCol, 1.0);
        if (isGhostPhase) {
          const exitX = startX + dx * 1.65, exitY = startY + dy * 1.65;
          drawDisk(exitX, exitY, -1.2, 4.2 * bSz, outerCol, 0.55);
        }
      }
    }

    for (const pt of this.particles) {
      const mHit = getMoonHit(pt.moonIndex ?? -1);
      const fade = 1 - pt.age / pt.life;
      const v = this.localToView(pt.ex, pt.ey, pt.ez, state, settings, cx, cy, R, mHit);
      drawDisk(v.sx, v.sy, surfaceZ(v, mHit) + 0.10, pt.size, pt.col, clamp(fade * 1.2, 0.1, 1.0));
    }

    if (this.flashAlpha > 0.02) {
      const f = this.flashAlpha;
      for (let i = 0; i < u32.length; i++) {
        const c = u32[i];
        const r = c & 255, g = (c >>> 8) & 255, bl = (c >>> 16) & 255;
        u32[i] = packABGR(
          Math.round(r + (255 - r) * f),
          Math.round(g + (250 - g) * f),
          Math.round(bl + (225 - bl) * f)
        );
      }
    }
  }
}
