// Solar Smash 3D Weapons, Planet-Specific Materials & Stellar Supernova Physics

export const DMG_W = 256;
export const DMG_H = 128;

export const WEAPONS = [
  { id: 'orbit', name: 'Orbit', hint: 'Drag to spin planet', continuous: false },
  { id: 'laser', name: 'Laser', hint: 'Hold & sweep magma / heat star', continuous: true },
  { id: 'meteor', name: 'Meteor', hint: 'Click to drop asteroid', continuous: false },
  { id: 'nuke', name: 'Nuke', hint: 'Click for nuclear blast', continuous: false },
  { id: 'freeze', name: 'Freeze', hint: 'Hold & sweep cryo / shrink star', continuous: true },
  { id: 'drill', name: 'Drill', hint: 'Click to burrow into core', continuous: false },
];

const STAR_BODIES = new Set(['sun', 't1_star', 'k186_star', 'acen_dyson', 'ex_rigel']);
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
  if (bodyId === 'acen_persephone') return 'persephone';
  if (bodyId === 'ex_ghost') return 'ghost';
  return 'terra';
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

  playDrillTick() {
    const ctx = this.ensure();
    if (!ctx || !this.master || !this.noiseBuf) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(118 + Math.random() * 24, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.09);
    og.gain.setValueAtTime(0.11, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.10);
    osc.connect(og).connect(this.master);
    osc.start(t);
    osc.stop(t + 0.11);

    const n = ctx.createBufferSource();
    n.buffer = this.noiseBuf;
    n.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 2.8;
    bp.frequency.setValueAtTime(920 + Math.random() * 450, t);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.065, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
    n.connect(bp).connect(ng).connect(this.master);
    n.start(t);
    n.stop(t + 0.095);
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
    this.drills = [];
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
    this.drills = [];
    this.activeBeam = null;
    this.audio.stopBeam();
    this.shakeAmp = 0;
    this.flashAlpha = 0;
    if (this.onIntegrityChange) this.onIntegrityChange(100);
  }

  clearTransients() {
    this.projectiles = [];
    this.shockwaves = [];
    this.particles = [];
    this.drills = [];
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

    // 1. Check visible orbiting moons front-to-back first so moons can be shot directly!
    for (const m of renderer.lastMoonHits || []) {
      const dxM = px - m.sx;
      const dyM = -(py - m.sy);
      const padR = Math.max(m.r + 1.5, 4.5);
      if (dxM * dxM + dyM * dyM <= padR * padR) {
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
        return {
          isMoon: true,
          moonIndex: m.index,
          dmgKey: `${state.body}::moon_${m.index}`,
          ex: lx / len,
          ey: wy1 / len,
          ez: lz / len,
          bufX: px,
          bufY: py,
        };
      }
    }

    // 2. Otherwise check primary host planet / star
    const pHit = renderer.lastPlanetHit;
    if (!pHit) return null;

    const dx = px - pHit.cx;
    const dy = -(py - pHit.cy);
    const pR = pHit.r;
    const nx = dx / pR;
    const ny = dy / pR;
    const rSq = nx * nx + ny * ny;
    if (rSq > 1.08) return null;

    const nz = Math.sqrt(Math.max(0.02, 1 - Math.min(1, rSq)));
    const cosS = Math.cos(state.earthSpin), sinS = Math.sin(state.earthSpin);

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
    return {
      isMoon: false,
      moonIndex: -1,
      dmgKey: state.body,
      ex: ex / len,
      ey: ey / len,
      ez: ez / len,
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
      const cosS = Math.cos(state.earthSpin), sinS = Math.sin(state.earthSpin);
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

    return {
      vx,
      vy,
      vz,
      sx: tcX + vx * tR,
      sy: tcY - vy * tR,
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
    if (this.onIntegrityChange) this.onIntegrityChange(0);
  }

  applyStarEnergy(bodyId, deltaTemp, deltaScale, ex, ey, ez) {
    const st = this.getStarState(bodyId, true);
    if (!st || st.novaState !== 'idle') return;
    st.tempShift = clamp(st.tempShift + deltaTemp, -1.0, 1.05);
    st.massScale = clamp(st.massScale + deltaScale, 0.36, 1.68);
    if (this.onIntegrityChange) this.onIntegrityChange(this.getIntactPct(bodyId));

    if (st.tempShift >= 0.98 || st.massScale >= 1.62) {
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
      maxBurn = 1.0,
      heatAdd = 0.95,
      freezeAdd = 0,
      crackRad = 0,
      meltFreeze = false,
    } = opts;
    const bClass = getBodyClass(bodyId);
    const dmg = this.getDamageMap(bodyId, true);
    dmg.hasAny = true;
    const { burn, heat, freeze, crack } = dmg;

    const maxRad = Math.max(rad, crackRad);
    const cLat = Math.asin(clamp(ey, -1, 1));
    const cLon = Math.atan2(ex, ez);
    const dLatB = maxRad * 1.15;
    const minY = Math.max(0, Math.floor((0.5 - (cLat + dLatB) / Math.PI) * DMG_H));
    const maxY = Math.min(DMG_H - 1, Math.ceil((0.5 - (cLat - dLatB) / Math.PI) * DMG_H));

    // Planet-specific material multiplier
    const effBurn = bClass === 'gas' ? burnAdd * 0.65 : burnAdd;
    const capBurn = bClass === 'gas' ? 1.0 : maxBurn;
    const effCrack = bClass === 'gas' ? 0 : crackRad;

    for (let y = minY; y <= maxY; y++) {
      const lat = (0.5 - (y + 0.5) / DMG_H) * Math.PI;
      const sinLat = Math.sin(lat), cosLat = Math.cos(lat);
      const rowOff = y * DMG_W;

      for (let x = 0; x < DMG_W; x++) {
        const lon = ((x + 0.5) / DMG_W - 0.5) * Math.PI * 2;
        const px = cosLat * Math.sin(lon);
        const py = sinLat;
        const pz = cosLat * Math.cos(lon);
        const dot = clamp(px * ex + py * ey + pz * ez, -1, 1);
        const dist = Math.acos(dot);
        if (dist > maxRad) continue;

        const idx = rowOff + x;
        const az = Math.atan2(lon - cLon, lat - cLat);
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
            const added = effBurn * Math.pow(t, 0.72);
            const localCap = 0.85 + t * Math.max(0.15, capBurn - 0.85);
            burn[idx] = Math.min(localCap, burn[idx] + added);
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
    dmg.intactPct = Math.max(0, Math.round(100 - (damagedSum / (total * 0.56)) * 100));
    if (this.onIntegrityChange) this.onIntegrityChange(dmg.intactPct);
  }

  fireWeapon(weaponId, clientX, clientY, renderer, state, settings) {
    if (weaponId === 'orbit') return false;
    const hit = this.screenToPlanetHit(clientX, clientY, renderer, state, settings);
    if (!hit) return false;

    const { ex, ey, ez, isMoon, moonIndex, dmgKey } = hit;
    const bodyId = state.body;
    const bClass = isMoon ? 'terra' : getBodyClass(bodyId);

    // Special Black Hole Absorption & Gravitational Lensing Physics
    if (!isMoon && bClass === 'blackhole') {
      this.bhSurge = clamp(this.bhSurge + (weaponId === 'nuke' || weaponId === 'meteor' ? 0.65 : 0.16), 0, 1.45);
      if (weaponId === 'laser' || weaponId === 'freeze') {
        this.activeBeam = { kind: weaponId, bodyClass: 'blackhole', ex, ey, ez, moonIndex: -1, until: performance.now() + 115 };
        this.spawnSparks(ex, ey, ez, 4, weaponId === 'freeze' ? 'ice' : 'solar', -1);
        this.audio.beamStep(weaponId === 'freeze' ? 'freeze' : 'blackhole');
      } else {
        this.projectiles.push({
          kind: weaponId === 'drill' ? 'drill' : weaponId,
          bodyId,
          dmgKey,
          moonIndex: -1,
          spaghettify: true,
          ex, ey, ez,
          dist: 2.85,
          speed: weaponId === 'drill' ? 5.6 : 4.8,
          seed: Math.random() * 10,
        });
        this.audio.playLaunch(weaponId === 'nuke' ? 'nuke' : 'meteor');
        this.audio.playVortex(false);
      }
      return true;
    }

    // Special Ghost Planet Intangibility Physics (Laser phases right through!)
    if (!isMoon && bClass === 'ghost') {
      if (weaponId === 'laser') {
        this.activeBeam = { kind: 'laser', bodyClass: 'ghost', phaseThrough: true, ex, ey, ez, moonIndex: -1, until: performance.now() + 115 };
        this.stampCrater(dmgKey, ex, ey, ez, { rad: 0.11, burnAdd: 0.35, heatAdd: 0.95 });
        this.spawnSparks(ex, ey, ez, 4, 'persephone', -1);
        this.audio.beamStep('ghost');
        return true;
      }
      if (weaponId === 'freeze') {
        // Cryo Freeze condenses phantom mist into solid glowing cyan crystal patches!
        this.activeBeam = { kind: 'freeze', bodyClass: 'ghost', ex, ey, ez, moonIndex: -1, until: performance.now() + 115 };
        this.stampCrater(dmgKey, ex, ey, ez, { rad: 0.16, freezeAdd: 0.72 });
        this.spawnSparks(ex, ey, ez, 5, 'crystal', -1);
        this.audio.beamStep('freeze');
        return true;
      }
      if (weaponId === 'meteor' || weaponId === 'nuke' || weaponId === 'drill') {
        // Phasing shock ripples
        this.stampCrater(dmgKey, ex, ey, ez, { rad: 0.28, burnAdd: 0.60, heatAdd: 0.85, crackRad: 0.52 });
        this.shockwaves.push({ ex, ey, ez, moonIndex: -1, radius: 0.06, maxRadius: 0.78, age: 0, life: 0.72, col: [96, 248, 226] });
        this.spawnSparks(ex, ey, ez, 28, 'vortex', -1);
        this.audio.playBoom(1.0, 'ghost');
        return true;
      }
    }

    // Special Stellar Heating (Grow -> Blue -> Supernova) vs Cryo Shrinking Physics
    if (!isMoon && bClass === 'star') {
      const st = this.getStarState(bodyId, true);
      if (weaponId === 'laser') {
        this.activeBeam = { kind: 'laser', ex, ey, ez, moonIndex: -1, until: performance.now() + 115 };
        this.applyStarEnergy(bodyId, 0.042, 0.028, ex, ey, ez);
        this.audio.beamStep('laser');
        return true;
      }
      if (weaponId === 'freeze') {
        this.activeBeam = { kind: 'freeze', ex, ey, ez, moonIndex: -1, until: performance.now() + 115 };
        this.applyStarEnergy(bodyId, -0.044, -0.028, ex, ey, ez);
        this.audio.beamStep('freeze');
        return true;
      }
      if (weaponId === 'meteor' || weaponId === 'nuke') {
        this.projectiles.push({ kind: weaponId, bodyId, dmgKey, moonIndex: -1, ex, ey, ez, dist: 2.85, speed: weaponId === 'nuke' ? 6.0 : 4.6, seed: Math.random() * 10 });
        this.audio.playLaunch(weaponId);
        return true;
      }
      if (weaponId === 'drill') {
        if (st.novaState === 'idle') this.triggerSupernova(bodyId, st);
        return true;
      }
      return false;
    }

    if (!isMoon && bClass === 'machine' && settings.atmos) {
      this.shieldFlash = Math.min(1.2, this.shieldFlash + (weaponId === 'meteor' || weaponId === 'nuke' || weaponId === 'drill' ? 0.95 : 0.35));
      this.audio.playShield();
    }

    if (weaponId === 'laser') {
      this.activeBeam = { kind: 'laser', ex, ey, ez, moonIndex, until: performance.now() + 115 };
      this.stampCrater(dmgKey, ex, ey, ez, {
        rad: isMoon ? 0.14 : 0.088,
        burnAdd: 0.22,
        maxBurn: 2.35,
        heatAdd: 1.0,
        meltFreeze: true,
      });
      this.spawnSparks(ex, ey, ez, 6, bClass === 'crystal' ? 'crystal' : bClass === 'machine' ? 'spark' : 'fire', moonIndex);
      this.shakeAmp = Math.max(this.shakeAmp, 0.008);
      this.audio.beamStep('laser');
      return true;
    }

    if (weaponId === 'freeze') {
      this.activeBeam = { kind: 'freeze', ex, ey, ez, moonIndex, until: performance.now() + 115 };
      this.stampCrater(dmgKey, ex, ey, ez, {
        rad: isMoon ? 0.22 : 0.145,
        freezeAdd: 0.62,
      });
      this.spawnSparks(ex, ey, ez, 6, bClass === 'lava' ? 'steam' : 'ice', moonIndex);
      this.audio.beamStep('freeze');
      return true;
    }

    if (weaponId === 'meteor') {
      this.projectiles.push({ kind: 'meteor', bodyId, dmgKey, moonIndex, isMoon, ex, ey, ez, dist: 2.95, speed: 4.5, seed: Math.random() * 10 });
      this.audio.playLaunch('meteor');
      return true;
    }

    if (weaponId === 'nuke') {
      this.projectiles.push({ kind: 'nuke', bodyId, dmgKey, moonIndex, isMoon, ex, ey, ez, dist: 2.65, speed: 5.9, seed: Math.random() * 10 });
      this.audio.playLaunch('nuke');
      return true;
    }

    if (weaponId === 'drill') {
      this.projectiles.push({ kind: 'drill', bodyId, dmgKey, moonIndex, isMoon, ex, ey, ez, dist: 2.75, speed: 5.4, seed: Math.random() * 10 });
      this.audio.playLaunch('nuke');
      return true;
    }

    return false;
  }

  detonate(proj) {
    const { kind, bodyId, dmgKey, moonIndex = -1, isMoon = false, ex, ey, ez } = proj;
    const bClass = isMoon ? 'terra' : getBodyClass(bodyId);
    const targetKey = dmgKey || bodyId;

    if (!isMoon && bClass === 'star') {
      this.applyStarEnergy(bodyId, kind === 'nuke' ? 0.34 : 0.24, kind === 'nuke' ? 0.22 : 0.16, ex, ey, ez);
      this.shockwaves.push({ ex, ey, ez, moonIndex: -1, radius: 0.06, maxRadius: 0.65, age: 0, life: 0.55, col: [140, 232, 255] });
      this.shakeAmp = Math.max(this.shakeAmp, 0.038);
      this.audio.playBoom(1.15, true);
      return;
    }

    const shockCol = bClass === 'crystal'
      ? [164, 248, 255]
      : bClass === 'persephone'
        ? [216, 132, 255]
        : bClass === 'machine'
          ? [86, 244, 224]
          : kind === 'nuke' ? [255, 246, 178] : [255, 198, 92];

    const sparkKind = bClass === 'crystal' ? 'crystal' : bClass === 'persephone' ? 'persephone' : bClass === 'machine' ? 'spark' : kind;

    if (kind === 'meteor') {
      this.stampCrater(targetKey, ex, ey, ez, {
        rad: isMoon ? 0.42 : 0.28,
        burnAdd: 0.94,
        heatAdd: 1.0,
        crackRad: isMoon ? 0.68 : 0.48,
        meltFreeze: true,
      });
      this.shockwaves.push({ ex, ey, ez, moonIndex, radius: 0.05, maxRadius: 0.60, age: 0, life: 0.65, col: shockCol });
      this.spawnSparks(ex, ey, ez, 38, sparkKind, moonIndex);
      this.shakeAmp = Math.max(this.shakeAmp, 0.044);
      this.flashAlpha = Math.max(this.flashAlpha, 0.25);
      this.audio.playBoom(1.15, sparkKind === 'crystal' ? 'crystal' : 'meteor');
    } else if (kind === 'nuke') {
      this.stampCrater(targetKey, ex, ey, ez, {
        rad: isMoon ? 0.52 : 0.35,
        burnAdd: 1.0,
        maxBurn: 1.35,
        heatAdd: 1.0,
        crackRad: isMoon ? 0.80 : 0.56,
        meltFreeze: true,
      });
      this.shockwaves.push({ ex, ey, ez, moonIndex, radius: 0.06, maxRadius: 0.92, age: 0, life: 0.82, col: shockCol });
      this.shockwaves.push({ ex, ey, ez, moonIndex, radius: 0.02, maxRadius: 0.54, age: 0, life: 0.52, col: [255, 168, 62] });
      this.spawnSparks(ex, ey, ez, 54, 'nuke', moonIndex);
      this.shakeAmp = Math.max(this.shakeAmp, 0.064);
      this.flashAlpha = Math.max(this.flashAlpha, 0.58);
      this.audio.playBoom(1.38, 'nuke');
    } else if (kind === 'drill') {
      this.stampCrater(targetKey, ex, ey, ez, {
        rad: isMoon ? 0.19 : 0.125,
        burnAdd: 0.65,
        maxBurn: 1.5,
        heatAdd: 0.95,
        meltFreeze: true,
      });
      this.drills.push({ bodyId, dmgKey, moonIndex, isMoon, ex, ey, ez, age: 0, life: 3.8, tickAcc: 0, depth: 0.1 });
      this.shockwaves.push({ ex, ey, ez, moonIndex, radius: 0.03, maxRadius: 0.34, age: 0, life: 0.42, col: [255, 186, 86] });
      this.spawnSparks(ex, ey, ez, 20, sparkKind, moonIndex);
      this.shakeAmp = Math.max(this.shakeAmp, 0.026);
      this.audio.playDrillTick();
    }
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
    if (this.activeBeam && performance.now() > this.activeBeam.until) {
      this.activeBeam = null;
      this.audio.stopBeam();
    }

    if (this.bhSurge > 0) this.bhSurge = Math.max(0, this.bhSurge - d * 0.42);
    if (this.shieldFlash > 0) this.shieldFlash = Math.max(0, this.shieldFlash - d * 1.8);

    // Step Stellar Supernova Sequence!
    const st = this.getStarState(bodyId, false);
    if (st) {
      if (st.novaState === 'collapse') {
        st.novaTimer += d;
        st.massScale = Math.max(0.18, st.massScale - d * 3.4);
        if (st.novaTimer >= 0.42) {
          st.novaState = 'remnant';
          st.novaTimer = 0;
          st.massScale = 0.22; // Dense Pulsar / Neutron core
          st.nebulaR = 0.35;
          this.flashAlpha = 0.88;
          this.shakeAmp = 0.085;
          this.audio.playBoom(1.9, 'supernova');
          for (let k = 0; k < 6; k++) {
            const theta = Math.random() * Math.PI * 2;
            const z = Math.random() * 2 - 1;
            const r = Math.sqrt(Math.max(0, 1 - z * z));
            this.spawnSparks(Math.cos(theta) * r, z, Math.sin(theta) * r, 16, 'supernova');
          }
        }
      } else if (st.novaState === 'remnant') {
        st.novaTimer += d;
        st.nebulaR = Math.min(2.6, st.nebulaR + d * 0.85);
      }
    }

    // Step all active damage maps for heat cooling + gas self-healing
    for (const [mKey, dmg] of this.maps.entries()) {
      if (!dmg.hasAny) continue;
      if (mKey !== bodyId && !mKey.startsWith(`${bodyId}::moon_`)) continue;
      const { burn, heat, crack } = dmg;
      const isGas = mKey === bodyId && getBodyClass(bodyId) === 'gas';
      const coolFactor = Math.pow(0.84, d * 6);
      const gasHeal = isGas ? Math.pow(0.68, d * 2.5) : 1;
      dmg.heatLevel = (dmg.heatLevel || 0) * coolFactor;
      if (isGas) dmg.burnRatio = (dmg.burnRatio || 0) * gasHeal;
      for (let i = 0; i < heat.length; i++) {
        if (heat[i] > 0.005) heat[i] *= coolFactor;
        else heat[i] = 0;
        if (isGas && burn[i] > 0) {
          burn[i] *= gasHeal;
          if (burn[i] < 0.01) burn[i] = 0;
        }
        if (isGas && crack[i] > 0) crack[i] = 0;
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
      if (p.dist <= (p.spaghettify ? 0.42 : 1.01)) {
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

    for (let i = this.drills.length - 1; i >= 0; i--) {
      const dr = this.drills[i];
      dr.age += d;
      dr.tickAcc += d;
      dr.depth = clamp(dr.age / dr.life, 0.08, 1.0);
      const tKey = dr.dmgKey || dr.bodyId;
      // Continuous geyser of sparks and hot ejecta blasting up out of the borehole
      if (Math.random() < 0.82) {
        const surf = 1.02 - dr.depth * 0.25;
        this.particles.push({
          ex: dr.ex * surf,
          ey: dr.ey * surf,
          ez: dr.ez * surf,
          vx: dr.ex * (0.95 + Math.random() * 0.85) + (Math.random() - 0.5) * 0.45,
          vy: dr.ey * (0.95 + Math.random() * 0.85) + (Math.random() - 0.5) * 0.45,
          vz: dr.ez * (0.95 + Math.random() * 0.85) + (Math.random() - 0.5) * 0.45,
          age: 0,
          life: 0.44,
          col: Math.random() > 0.4 ? [255, 220, 128] : [255, 112, 34],
          size: Math.random() > 0.65 ? 2 : 1,
          moonIndex: dr.moonIndex,
        });
      }
      // Step-by-step slow deep burrowing pulse every ~0.18s
      if (dr.tickAcc >= 0.18) {
        dr.tickAcc -= 0.18;
        this.stampCrater(tKey, dr.ex, dr.ey, dr.ez, {
          rad: (dr.isMoon ? 0.20 : 0.115) + dr.depth * (dr.isMoon ? 0.12 : 0.075),
          burnAdd: 0.28,
          maxBurn: 2.45,
          heatAdd: 0.95,
          crackRad: dr.depth > 0.55 ? (dr.isMoon ? 0.54 : 0.36) : 0,
          meltFreeze: true,
        });
        this.shakeAmp = Math.max(this.shakeAmp, 0.015 + dr.depth * 0.015);
        this.audio.playDrillTick();
      }
      // Core Breach Detonation when drill reaches planetary core!
      if (dr.age >= dr.life) {
        this.stampCrater(tKey, dr.ex, dr.ey, dr.ez, {
          rad: dr.isMoon ? 0.44 : 0.28,
          burnAdd: 1.25,
          maxBurn: 2.5,
          heatAdd: 1.0,
          crackRad: dr.isMoon ? 0.88 : 0.68,
          meltFreeze: true,
        });
        this.shockwaves.push({ ex: dr.ex, ey: dr.ey, ez: dr.ez, moonIndex: dr.moonIndex, radius: 0.04, maxRadius: 0.96, age: 0, life: 0.84, col: [255, 214, 118] });
        this.shockwaves.push({ ex: dr.ex, ey: dr.ey, ez: dr.ez, moonIndex: dr.moonIndex, radius: 0.02, maxRadius: 0.58, age: 0, life: 0.54, col: [255, 96, 36] });
        this.spawnSparks(dr.ex, dr.ey, dr.ez, 56, 'nuke', dr.moonIndex);
        this.audio.playBoom(1.52, 'nuke');
        this.shakeAmp = Math.max(this.shakeAmp, 0.068);
        this.flashAlpha = Math.max(this.flashAlpha, 0.52);
        this.drills.splice(i, 1);
      }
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

    // Volumetric Supernova Remnant Nebula Shell & Relativistic Pulsar Polar Jets
    const st = this.getStarState(state.body, false);
    if (st && st.novaState === 'remnant') {
      const baseR = Math.max(12, Math.min(bw, bh) * 0.36 * settings.zoom);
      const nebOuter = baseR * st.nebulaR * 1.15;
      const nebInner = baseR * Math.max(0.28, st.nebulaR * 0.38);
      const minX = Math.max(0, Math.floor(cx - nebOuter));
      const maxX = Math.min(bw - 1, Math.ceil(cx + nebOuter));
      const minY = Math.max(0, Math.floor(cy - nebOuter));
      const maxY = Math.min(bh - 1, Math.ceil(cy + nebOuter));
      const nebCols = [[76, 224, 255], [208, 92, 248], [255, 138, 62]];
      const jetAng = state.time * 2.8 + state.viewYaw * 0.7;
      const jx = Math.cos(jetAng), jy = Math.sin(jetAng);

      for (let py = minY; py <= maxY; py++) {
        const dy = py + 0.5 - cy;
        const rowOff = py * bw;
        for (let px = minX; px <= maxX; px++) {
          if (zBuf[rowOff + px] > 0.05) continue;
          const dx = px + 0.5 - cx;
          const r = Math.hypot(dx, dy);
          if (r < baseR * 0.22 || r > nebOuter) continue;

          // 1. Relativistic sweeping Pulsar Jets
          const par = dx * jx + dy * jy;
          const perp = Math.abs(dx * -jy + dy * jx);
          const jetFade = Math.exp(-r / (baseR * 1.2)) * Math.max(0, 1 - perp / (2.2 + r * 0.05));

          // 2. Filamentary Nebula Shell
          let shellAlpha = 0;
          let shellCol = nebCols[0];
          if (r >= nebInner * 0.65 && r <= nebOuter) {
            const a = Math.atan2(dy, dx);
            const wob = Math.sin(a * 5 + state.time * 0.6) * 0.14 + Math.cos(a * 9 - state.time * 0.4) * 0.08;
            const normR = (r - nebInner * (0.85 + wob)) / Math.max(8, nebOuter - nebInner);
            if (normR >= 0 && normR <= 1) {
              const band = Math.sin(normR * Math.PI);
              const filament = 0.55 + 0.45 * Math.sin(a * 11 + normR * 7 + state.time);
              shellAlpha = band * filament * 0.44;
              shellCol = normR < 0.36 ? nebCols[0] : normR < 0.72 ? nebCols[1] : nebCols[2];
            }
          }

          const dither = (((px * 3 + py * 5) & 3) / 4 - 0.5) * 0.12;
          const totA = clamp(Math.max(shellAlpha, jetFade * 0.78) + dither, 0, 0.85);
          if (totA <= 0.08) continue;
          const col = jetFade * 0.78 > shellAlpha ? [172, 244, 255] : shellCol;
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

    const getMoonHit = (idx) => (idx >= 0 && renderer.lastMoonHits)
      ? renderer.lastMoonHits.find((h) => h.index === idx) || null
      : null;

    for (const s of this.shockwaves) {
      const mHit = getMoonHit(s.moonIndex ?? -1);
      const fade = 1 - s.age / s.life;
      const steps = 64;
      const ax = Math.abs(s.ey) < 0.9 ? 0 : 1, ay = Math.abs(s.ey) < 0.9 ? 1 : 0;
      let tx = -s.ez * ay, ty = s.ez * ax, tz = s.ex * ay - s.ey * ax;
      const tl = Math.hypot(tx, ty, tz) || 1;
      tx /= tl; ty /= tl; tz /= tl;
      const bx = s.ey * tz - s.ez * ty, by = s.ez * tx - s.ex * tz, bz = s.ex * ty - s.ey * tx;
      const cosA = Math.cos(s.radius), sinA = Math.sin(s.radius);

      for (let k = 0; k < steps; k++) {
        const a = (k / steps) * Math.PI * 2;
        const ca = Math.cos(a) * sinA, sa = Math.sin(a) * sinA;
        const px = s.ex * cosA + tx * ca + bx * sa;
        const py = s.ey * cosA + ty * ca + by * sa;
        const pz = s.ez * cosA + tz * ca + bz * sa;
        const v = this.localToView(px * 1.02, py * 1.02, pz * 1.02, state, settings, cx, cy, R, mHit);
        if (v.vz > -0.15) drawDisk(v.sx, v.sy, v.vz + 0.1 + (mHit ? mHit.z : 0), 1.5, s.col, fade * 0.92);
      }
    }

    for (const p of this.projectiles) {
      const mHit = getMoonHit(p.moonIndex ?? -1);
      const v = this.localToView(p.ex * p.dist, p.ey * p.dist, p.ez * p.dist, state, settings, cx, cy, R, mHit);
      const isDrill = p.kind === 'drill';
      const isNuke = p.kind === 'nuke';
      const col = isDrill ? [182, 248, 255] : isNuke ? [255, 252, 236] : [255, 206, 108];
      const halo = isDrill ? [64, 198, 255] : isNuke ? [255, 118, 48] : [238, 72, 24];
      const zP = v.vz + 0.5 + (mHit ? mHit.z : 0);
      drawDisk(v.sx, v.sy, zP, p.kind === 'meteor' ? 5.2 : 3.8, halo, 0.72);
      drawDisk(v.sx, v.sy, zP + 0.05, p.kind === 'meteor' ? 2.8 : 2.1, col, 1.0);
    }

    for (const dr of this.drills) {
      const mHit = getMoonHit(dr.moonIndex ?? -1);
      const depthDist = 1.03 - dr.depth * 0.44;
      const v = this.localToView(dr.ex * depthDist, dr.ey * depthDist, dr.ez * depthDist, state, settings, cx, cy, R, mHit);
      if (v.vz < -0.15) continue;
      const zOff = (mHit ? mHit.z : 0) + v.vz;
      const baseR = mHit ? mHit.r : R;
      const pulse = 0.8 + 0.2 * Math.sin(dr.age * 28);
      const rPod = Math.max(2.6, baseR * 0.055 * (1 - dr.depth * 0.35));
      drawDisk(v.sx, v.sy, zOff + 0.45, rPod * 1.9 * pulse, [255, 112, 32], 0.75);
      drawDisk(v.sx, v.sy, zOff + 0.50, rPod, [255, 244, 178], 1.0);
      drawDisk(v.sx, v.sy, zOff + 0.52, Math.max(1.2, rPod * 0.48), [128, 248, 255], 1.0);
    }

    if (this.activeBeam) {
      const b = this.activeBeam;
      const mHit = getMoonHit(b.moonIndex ?? -1);
      const v = this.localToView(b.ex, b.ey, b.ez, state, settings, cx, cy, R, mHit);
      const startX = -12, startY = Math.round(bh * 0.16);
      const endX = v.sx, endY = v.sy;
      const dx = endX - startX, dy = endY - startY;
      const isGhostPhase = Boolean(b.phaseThrough);
      const isBH = b.bodyClass === 'blackhole';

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
          drawDisk(bx, by, 5, 3.6, outerCol, 0.36);
          drawDisk(bx, by, 5.1, 2.0, midCol, 0.85);
          drawDisk(bx, by, 5.2, 0.95, coreCol, 1.0);
        }
      } else {
        const totalLen = isGhostPhase ? 1.92 : 1.0; // Phases straight through hollow Ghost planet!
        const steps = Math.max(28, Math.ceil(Math.hypot(dx, dy) * totalLen * 0.85));
        for (let s = 0; s <= steps; s++) {
          const t = (s / steps) * totalLen;
          const bx = startX + dx * t;
          const by = startY + dy * t;
          const alphaScale = t > 1.0 ? 0.52 : 0.38;
          drawDisk(bx, by, t > 1.0 ? -1.5 : 5, 3.8, outerCol, alphaScale);
          drawDisk(bx, by, t > 1.0 ? -1.4 : 5.1, 2.1, midCol, t > 1.0 ? 0.72 : 0.90);
          drawDisk(bx, by, t > 1.0 ? -1.3 : 5.2, 0.95, coreCol, t > 1.0 ? 0.80 : 1.0);
          if (b.kind === 'freeze' && s % 6 === 0) {
            const perpLen = Math.hypot(dx, dy) || 1;
            const nx = -dy / perpLen, ny = dx / perpLen;
            const sw = Math.sin(t * 26 + state.time * 16) * 4.5;
            drawDisk(bx + nx * sw, by + ny * sw, 5.3, 1.3, [215, 248, 255], 0.85);
          }
        }
        // Impact corona + star flare spikes
        drawDisk(endX, endY, 5.4, 7.2, outerCol, 0.38);
        drawDisk(endX, endY, 5.5, 4.4, midCol, 0.78);
        drawDisk(endX, endY, 5.8, 2.2, coreCol, 1.0);
        if (isGhostPhase) {
          const exitX = startX + dx * 1.65, exitY = startY + dy * 1.65;
          drawDisk(exitX, exitY, -1.2, 4.2, outerCol, 0.55);
        }
      }
    }

    for (const pt of this.particles) {
      const mHit = getMoonHit(pt.moonIndex ?? -1);
      const fade = 1 - pt.age / pt.life;
      const v = this.localToView(pt.ex, pt.ey, pt.ez, state, settings, cx, cy, R, mHit);
      drawDisk(v.sx, v.sy, v.vz + 0.25 + (mHit ? mHit.z : 0), pt.size, pt.col, clamp(fade * 1.2, 0.1, 1.0));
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
