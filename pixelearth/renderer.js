import {
  BIOME_BEACH,
  BIOME_DEEP_OCEAN,
  BIOME_DESERT,
  BIOME_FOREST,
  BIOME_GRASS,
  BIOME_ICE,
  BIOME_MOUNTAIN,
  BIOME_SHALLOW_OCEAN,
  BIOME_TUNDRA,
  MAP_H,
  MAP_W,
} from './earthData.js';
import { PALETTE_BY_ID } from './palettes.js';

// 4x4 Ordered Bayer Dithering Matrix (0..15)
const BAYER_4X4 = new Float32Array([
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
]);

// Prebuilt 3D value noise permutation table for seamless spherical clouds
const PERM = new Uint8Array(512);
const VAL3D = new Float32Array(256);
(function initNoise() {
  let s = 133791;
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) {
    p[i] = i;
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    VAL3D[i] = (s & 0xffff) / 65535;
  }
  for (let i = 255; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = p[i];
    p[i] = p[j];
    p[j] = tmp;
  }
  for (let i = 0; i < 512; i++) {
    PERM[i] = p[i & 255];
  }
})();

function noise3D(x, y, z) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);

  const xf = x - xi;
  const yf = y - yi;
  const zf = z - zi;

  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const w = zf * zf * (3 - 2 * zf);

  const X = xi & 255;
  const Y = yi & 255;
  const Z = zi & 255;

  const A = PERM[X] + Y;
  const AA = PERM[A & 255] + Z;
  const AB = PERM[(A + 1) & 255] + Z;
  const B = PERM[(X + 1) & 255] + Y;
  const BA = PERM[B & 255] + Z;
  const BB = PERM[(B + 1) & 255] + Z;

  const v000 = VAL3D[PERM[AA & 255]];
  const v100 = VAL3D[PERM[BA & 255]];
  const v010 = VAL3D[PERM[AB & 255]];
  const v110 = VAL3D[PERM[BB & 255]];
  const v001 = VAL3D[PERM[(AA + 1) & 255]];
  const v101 = VAL3D[PERM[(BA + 1) & 255]];
  const v011 = VAL3D[PERM[(AB + 1) & 255]];
  const v111 = VAL3D[PERM[(BB + 1) & 255]];

  const x00 = v000 + u * (v100 - v000);
  const x10 = v010 + u * (v110 - v010);
  const x01 = v001 + u * (v101 - v001);
  const x11 = v011 + u * (v111 - v011);

  const y0 = x00 + v * (x10 - x00);
  const y1 = x01 + v * (x11 - x01);

  return y0 + w * (y1 - y0);
}

function fbmCloud3D(x, y, z, detail) {
  // Slight domain warp for realistic swirling trade-wind weather fronts
  const wx = noise3D(x * 1.35 + 14.2, y * 1.35 - 5.1, z * 1.35 + 8.7) - 0.5;
  const wz = noise3D(x * 1.35 - 9.4, y * 1.35 + 11.3, z * 1.35 - 3.2) - 0.5;
  const sx = x + wx * 0.85;
  const sy = y + (wx - wz) * 0.35;
  const sz = z + wz * 0.85;

  let sum = noise3D(sx, sy, sz) * 0.58;
  if (detail >= 2) {
    sum += noise3D(sx * 2.25 + 7.1, sy * 2.25 - 3.4, sz * 2.25 + 1.9) * 0.28;
  }
  if (detail >= 3) {
    sum += noise3D(sx * 4.6 - 11.3, sy * 4.6 + 5.7, sz * 4.6 - 6.2) * 0.16;
  }
  return sum;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function packABGR(r, g, b) {
  return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
}

export class EarthRenderer {
  constructor(canvas, earthMap) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.ctx.imageSmoothingEnabled = false;
    this.earthMap = earthMap;

    this.bw = 0;
    this.bh = 0;
    this.imageData = null;
    this.u32 = null;

    // Generate 520 deterministic 3D unit-sphere stars
    this.stars = [];
    let s = 90210;
    const rand = () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
    for (let i = 0; i < 520; i++) {
      const z = rand() * 2 - 1;
      const theta = rand() * Math.PI * 2;
      const r = Math.sqrt(Math.max(0, 1 - z * z));
      const hueType = rand();
      this.stars.push({
        x: Math.cos(theta) * r,
        y: Math.sin(theta) * r,
        z,
        bright: 0.35 + rand() * 0.65,
        phase: rand() * Math.PI * 2,
        speed: 1.2 + rand() * 3.5,
        big: rand() > 0.91,
        tint: hueType < 0.2 ? 'blue' : hueType > 0.85 ? 'warm' : 'white',
      });
    }
  }

  ensureBuffer(viewW, viewH, pixelSize) {
    const bw = Math.max(48, Math.ceil(viewW / pixelSize));
    const bh = Math.max(48, Math.ceil(viewH / pixelSize));
    if (bw !== this.bw || bh !== this.bh || !this.imageData) {
      this.bw = bw;
      this.bh = bh;
      this.canvas.width = bw;
      this.canvas.height = bh;
      this.ctx.imageSmoothingEnabled = false;
      this.imageData = this.ctx.createImageData(bw, bh);
      this.u32 = new Uint32Array(this.imageData.data.buffer);
    }
  }

  getBiomeColor(b, p, elev, seaLevel) {
    // Sea level shifts coastal flood/reveal dynamically
    if (b === BIOME_DEEP_OCEAN || b === BIOME_SHALLOW_OCEAN) {
      if (seaLevel < -0.02 && elev > seaLevel) {
        return elev - seaLevel < 0.05 ? p.beach : p.grass;
      }
      return elev > seaLevel - 0.25 ? p.shallowOcean : p.deepOcean;
    }
    if (b === BIOME_ICE) return p.ice;
    if (seaLevel > 0.02 && elev < seaLevel) {
      return elev > seaLevel - 0.08 ? p.shallowOcean : p.deepOcean;
    }
    switch (b) {
      case BIOME_BEACH:
        return p.beach;
      case BIOME_GRASS:
        return p.grass;
      case BIOME_FOREST:
        return p.forest;
      case BIOME_DESERT:
        return p.desert;
      case BIOME_MOUNTAIN:
        return p.mountain;
      case BIOME_TUNDRA:
        return p.tundra;
      default:
        return p.grass;
    }
  }

  drawStars(pal, settings, rotYaw, rotPitch, time) {
    const count = clamp(settings.starCount, 0, this.stars.length);
    if (!settings.stars || count === 0) return;

    const { bw, bh, u32 } = this;
    // Stars sit on an outer celestial sphere tilted cleanly with camera pitch + slow yaw
    const cosY = Math.cos(rotYaw * 0.35);
    const sinY = Math.sin(rotYaw * 0.35);
    const cosP = Math.cos(rotPitch * 0.75);
    const sinP = Math.sin(rotPitch * 0.75);
    const halfW = bw * 0.5;
    const halfH = bh * 0.5;
    const scale = Math.max(bw, bh) * 0.65;
    const [bgR, bgG, bgB] = pal.spaceBg;
    const isMonochrome = pal.id === 'dmg';

    for (let i = 0; i < count; i++) {
      const st = this.stars[i];
      // Rotate by star yaw around Y
      const x1 = st.x * cosY - st.z * sinY;
      const z1 = st.x * sinY + st.z * cosY;
      // Rotate by pitch around X
      const y2 = st.y * cosP - z1 * sinP;
      const z2 = st.y * sinP + z1 * cosP;

      if (z2 <= 0.05) continue;

      const sx = Math.round(halfW + (x1 / (z2 + 0.55)) * scale);
      const sy = Math.round(halfH - (y2 / (z2 + 0.55)) * scale);

      if (sx < 0 || sx >= bw || sy < 0 || sy >= bh) continue;

      let tw = st.bright;
      if (settings.twinkle) {
        tw *= 0.65 + 0.35 * Math.sin(time * st.speed + st.phase);
      }

      let sr, sg, sb;
      if (isMonochrome) {
        const fg = st.bright > 0.7 ? pal.ice : pal.tundra;
        sr = fg[0];
        sg = fg[1];
        sb = fg[2];
      } else if (st.tint === 'blue') {
        sr = Math.round(bgR + (178 - bgR) * tw);
        sg = Math.round(bgG + (218 - bgG) * tw);
        sb = Math.round(bgB + (255 - bgB) * tw);
      } else if (st.tint === 'warm') {
        sr = Math.round(bgR + (255 - bgR) * tw);
        sg = Math.round(bgG + (222 - bgG) * tw);
        sb = Math.round(bgB + (168 - bgB) * tw);
      } else {
        sr = Math.round(bgR + (248 - bgR) * tw);
        sg = Math.round(bgG + (250 - bgG) * tw);
        sb = Math.round(bgB + (255 - bgB) * tw);
      }

      u32[sy * bw + sx] = packABGR(sr, sg, sb);

      // Subtle 1px cross glint for bright stars
      if (st.big && tw > 0.72) {
        const dimCol = packABGR(
          Math.round((sr + bgR) * 0.5),
          Math.round((sg + bgG) * 0.5),
          Math.round((sb + bgB) * 0.5)
        );
        if (sx > 0) u32[sy * bw + (sx - 1)] = dimCol;
        if (sx + 1 < bw) u32[sy * bw + (sx + 1)] = dimCol;
        if (sy > 0) u32[(sy - 1) * bw + sx] = dimCol;
        if (sy + 1 < bh) u32[(sy + 1) * bw + sx] = dimCol;
      }
    }
  }

  drawMoon(pal, settings, sunVec, moonPos, R) {
    const { bw, bh, u32 } = this;
    const moonR = Math.max(4, Math.round(R * 0.19));
    const mCx = Math.round(moonPos.sx);
    const mCy = Math.round(moonPos.sy);

    const minX = Math.max(0, mCx - moonR);
    const maxX = Math.min(bw - 1, mCx + moonR);
    const minY = Math.max(0, mCy - moonR);
    const maxY = Math.min(bh - 1, mCy + moonR);
    if (minX > maxX || minY > maxY) return;

    const moonRSq = moonR * moonR;
    const [lr, lg, lb] = pal.moonLight;
    const [dr, dg, db] = pal.moonDark;
    const [nr, ng, nb] = pal.nightTint;
    const [sunX, sunY, sunZ] = sunVec;

    for (let py = minY; py <= maxY; py++) {
      const ny = -(py + 0.5 - mCy) / moonR;
      const py4 = (py & 3) * 4;
      for (let px = minX; px <= maxX; px++) {
        const nx = (px + 0.5 - mCx) / moonR;
        const rSq = nx * nx + ny * ny;
        if (rSq > 1) continue;

        const nz = Math.sqrt(1 - rSq);
        // Deterministic pixel crater maria pattern
        const craterNoise = noise3D(nx * 3.8 + 4.2, ny * 3.8 - 2.1, nz * 3.8 + 9.4);
        const baseColor = craterNoise > 0.53 ? [dr, dg, db] : [lr, lg, lb];

        let shade = 1.0;
        if (settings.lighting) {
          const ndotl = nx * sunX + ny * sunY + nz * sunZ;
          const dither = settings.dither ? (BAYER_4X4[py4 + (px & 3)] / 16 - 0.5) * 0.14 : 0;
          const lit = clamp((ndotl + 0.12) * 1.15 + dither, 0, 1);
          const steps = Math.max(2, settings.shadingBands - 1);
          shade = Math.round(lit * steps) / steps;
        }

        const r = Math.round(nr + (baseColor[0] - nr) * shade);
        const g = Math.round(ng + (baseColor[1] - ng) * shade);
        const b = Math.round(nb + (baseColor[2] - nb) * shade);
        u32[py * bw + px] = packABGR(r, g, b);
      }
    }
  }

  render(state, settings, viewW, viewH) {
    this.ensureBuffer(viewW, viewH, settings.pixelSize);
    const { bw, bh, u32, earthMap } = this;
    const pal = PALETTE_BY_ID[settings.palette] || PALETTE_BY_ID.earth;

    // 1. Fill crisp space void
    const bgPacked = packABGR(pal.spaceBg[0], pal.spaceBg[1], pal.spaceBg[2]);
    u32.fill(bgPacked);

    const cx = bw * 0.5;
    const cy = bh * 0.5;
    const R = Math.max(12, Math.min(bw, bh) * 0.36 * settings.zoom);

    // Sun direction vector from angle
    const sunRad = (settings.sunAngle * Math.PI) / 180;
    const sxRaw = Math.sin(sunRad) * 0.92;
    const syRaw = 0.28;
    const szRaw = Math.cos(sunRad) * 0.92;
    const sLen = Math.hypot(sxRaw, syRaw, szRaw) || 1;
    const sunX = sxRaw / sLen;
    const sunY = syRaw / sLen;
    const sunZ = szRaw / sLen;

    // Earth camera & axis orientation
    const yaw = state.yaw;
    const pitch = state.pitch;
    const tiltRad = (settings.tilt * Math.PI) / 180;

    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    const cosT = Math.cos(tiltRad);
    const sinT = Math.sin(tiltRad);
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);

    // 2. Render 3D Starfield
    this.drawStars(pal, settings, yaw, pitch, state.time);

    // Compute orbiting Moon position in view space
    let moonPos = null;
    if (settings.moon) {
      const mAng = state.moonAngle;
      const orbitDist = R * 1.62;
      // Tilted orbit plane
      const mx0 = Math.cos(mAng) * orbitDist;
      const mz0 = Math.sin(mAng) * orbitDist;
      const my0 = Math.sin(mAng) * orbitDist * 0.18;
      // Rotate by pitch around X so orbit tilts with camera
      const my1 = my0 * cosP - mz0 * sinP;
      const mz1 = my0 * sinP + mz0 * cosP;
      moonPos = {
        sx: cx + mx0,
        sy: cy - my1,
        sz: mz1,
      };
    }

    // Draw Moon behind Earth if behind
    if (moonPos && moonPos.sz < 0) {
      this.drawMoon(pal, settings, [sunX, sunY, sunZ], moonPos, R);
    }

    // Transform Sun vector into Earth-local coords for cloud shadows
    const sunY1 = sunY * cosP + sunZ * sinP;
    const sunZ1 = -sunY * sinP + sunZ * cosP;
    const sunX2 = sunX * cosT - sunY1 * sinT;
    const sunY2 = sunX * sinT + sunY1 * cosT;
    const sunEx = sunX2 * cosY + sunZ1 * sinY;
    const sunEz = -sunX2 * sinY + sunZ1 * cosY;
    const sunEy = sunY2;

    // Cloud drift trig (longitudinal drift around Earth's Y axis)
    const cloudCos = Math.cos(state.cloudDrift);
    const cloudSin = Math.sin(state.cloudDrift);
    const cloudThreshold = 0.84 - (settings.cloudCover / 100) * 0.54;
    const cloudScale = 3.1;

    // Precompute bounding box for Earth + atmosphere rim
    const atmosPad = settings.atmos ? Math.max(2, Math.round(R * 0.06)) : 0;
    const outerR = R + atmosPad;
    const outerRSq = outerR * outerR;
    const RSq = R * R;

    const minX = Math.max(0, Math.floor(cx - outerR));
    const maxX = Math.min(bw - 1, Math.ceil(cx + outerR));
    const minY = Math.max(0, Math.floor(cy - outerR));
    const maxY = Math.min(bh - 1, Math.ceil(cy + outerR));

    const { land, elev, biome, city } = earthMap;
    const seaShift = settings.seaLevel * 0.015;
    const bands = Math.max(2, settings.shadingBands);

    // 3. Per-pixel 3D Raycasted Sphere + Atmosphere + Volumetric Clouds
    for (let py = minY; py <= maxY; py++) {
      const dy = -(py + 0.5 - cy); // +Y up on screen
      const dySq = dy * dy;
      const py4 = (py & 3) * 4;
      const rowOffset = py * bw;

      for (let px = minX; px <= maxX; px++) {
        const dx = px + 0.5 - cx;
        const rSq = dx * dx + dySq;
        if (rSq > outerRSq) continue;

        const bayer = BAYER_4X4[py4 + (px & 3)] / 16 - 0.5;

        // Outer Crisp Pixel Atmosphere Halo
        if (rSq > RSq) {
          if (!settings.atmos) continue;
          const dist = Math.sqrt(rSq) - R;
          const rimFactor = 1 - dist / atmosPad;
          const limbx = dx / R;
          const limby = dy / R;
          const limbNdotL = settings.lighting
            ? clamp((limbx * sunX + limby * sunY) * 0.7 + 0.55, 0.08, 1)
            : 0.85;

          const glow = rimFactor * limbNdotL;
          if (glow + bayer * 0.25 > 0.28) {
            const blend = clamp(glow * 0.72, 0.18, 0.88);
            const [ar, ag, ab] = pal.atmos;
            const [sr, sg, sb] = pal.spaceBg;
            u32[rowOffset + px] = packABGR(
              Math.round(sr + (ar - sr) * blend),
              Math.round(sg + (ag - sg) * blend),
              Math.round(sb + (ab - sb) * blend)
            );
          }
          continue;
        }

        // Inside Earth sphere
        const nx = dx / R;
        const ny = dy / R;
        const nz = Math.sqrt(Math.max(0, 1 - (dx * dx + dySq) / RSq));

        // Rotate view normal -> Earth-local unit sphere (ex, ey, ez)
        const y1 = ny * cosP + nz * sinP;
        const z1 = -ny * sinP + nz * cosP;
        const x2 = nx * cosT - y1 * sinT;
        const y2 = nx * sinT + y1 * cosT;

        const ex = x2 * cosY + z1 * sinY;
        const ez = -x2 * sinY + z1 * cosY;
        const ey = y2;

        // Equirectangular lat/lon lookup
        const latRad = Math.asin(clamp(ey, -1, 1));
        const lonRad = Math.atan2(ex, ez);

        const latDeg = latRad * 57.2957795;
        const u = (lonRad / (Math.PI * 2) + 0.5) * MAP_W;
        const v = (0.5 - latRad / Math.PI) * MAP_H;

        const texX = ((Math.floor(u) % MAP_W) + MAP_W) % MAP_W;
        const texY = clamp(Math.floor(v), 0, MAP_H - 1);
        const texIdx = texY * MAP_W + texX;

        const b = biome[texIdx];
        const eVal = elev[texIdx];
        const isWater = (b === BIOME_DEEP_OCEAN || b === BIOME_SHALLOW_OCEAN)
          ? !(seaShift < -0.02 && eVal > seaShift)
          : (seaShift > 0.02 && eVal < seaShift);

        // Dynamic Polar Ice override
        let surfColor;
        if (!settings.iceCaps && b === BIOME_ICE && Math.abs(latDeg) > 66) {
          surfColor = land[texIdx] ? pal.tundra : pal.deepOcean;
        } else {
          surfColor = this.getBiomeColor(b, pal, eVal, seaShift);
        }

        let r = surfColor[0];
        let g = surfColor[1];
        let bl = surfColor[2];

        // Terrain micro-relief hillshade (subtle contrast using neighboring height)
        if (!isWater && settings.lighting) {
          const texXR = (texX + 1) % MAP_W;
          const texYD = Math.min(MAP_H - 1, texY + 1);
          const slope = (eVal - elev[texY * MAP_W + texXR]) * 2.2 + (eVal - elev[texYD * MAP_W + texX]) * 1.4;
          const relShift = clamp(slope * 42, -24, 24);
          r = clamp(r + relShift, 0, 255);
          g = clamp(g + relShift, 0, 255);
          bl = clamp(bl + relShift, 0, 255);
        }

        // Lat/Lon Graticule Grid overlay on sphere surface
        if (settings.grid) {
          const lonDeg = lonRad * 57.2957795;
          const isEq = Math.abs(latDeg) < 0.7 || Math.abs(lonDeg) < 0.7;
          const modLat = Math.abs(((latDeg + 180) % 15) - 7.5);
          const modLon = Math.abs(((lonDeg + 360) % 15) - 7.5);
          if (isEq || modLat < 0.35 || (Math.abs(latDeg) < 82 && modLon < 0.35 / Math.max(0.25, Math.cos(latRad)))) {
            const gMix = isEq ? 0.55 : 0.32;
            r = Math.round(r + (pal.gridColor[0] - r) * gMix);
            g = Math.round(g + (pal.gridColor[1] - g) * gMix);
            bl = Math.round(bl + (pal.gridColor[2] - bl) * gMix);
          }
        }

        // Direct Sunlight & Terminator
        const ndotl = nx * sunX + ny * sunY + nz * sunZ;

        // Ocean sunlit specular sparkle
        if (isWater && settings.lighting && ndotl > 0.65) {
          const spec = clamp((ndotl - 0.65) * 2.8, 0, 1);
          if (spec + bayer * 0.45 > 0.58) {
            r = Math.min(255, r + 48);
            g = Math.min(255, g + 68);
            bl = Math.min(255, bl + 78);
          }
        }

        // Cloud layer evaluation in 3D spherical coordinates
        let cloudDensity = 0;
        let cloudShadowed = false;
        if (settings.clouds && settings.cloudCover > 0) {
          const cxRotated = ex * cloudCos + ez * cloudSin;
          const czRotated = -ex * cloudSin + ez * cloudCos;
          const rawC = fbmCloud3D(cxRotated * cloudScale, ey * cloudScale, czRotated * cloudScale, settings.cloudDetail);
          const ditheredC = rawC + bayer * 0.09;
          if (ditheredC > cloudThreshold) {
            cloudDensity = clamp((rawC - cloudThreshold + 0.08) * 3.4, 0, 1);
          } else if (settings.cloudShadows && settings.lighting && ndotl > 0.05) {
            // Check shadow shifted toward sun direction
            const sxEx = ex + sunEx * 0.045;
            const syEy = ey + sunEy * 0.045;
            const szEz = ez + sunEz * 0.045;
            const scx = sxEx * cloudCos + szEz * cloudSin;
            const scz = -sxEx * cloudSin + szEz * cloudCos;
            const shC = fbmCloud3D(scx * cloudScale, syEy * cloudScale, scz * cloudScale, 1);
            if (shC > cloudThreshold + 0.02) {
              cloudShadowed = true;
            }
          }
        }

        if (cloudShadowed) {
          r = Math.round(r * 0.7);
          g = Math.round(g * 0.72);
          bl = Math.round(bl * 0.78);
        }

        // Apply Lighting, Sunset Terminator & Night City Lights
        const ditherOffset = settings.dither ? bayer * (1.1 / bands) : 0;

        if (settings.lighting) {
          // Rim fresnel subtle atmospheric blue scattering on day edges
          const rim = 1 - nz;
          if (settings.atmos && rim > 0.62 && ndotl > -0.1) {
            const fres = clamp((rim - 0.62) * 1.45 * clamp(ndotl + 0.35, 0, 1), 0, 0.55);
            r = Math.round(r + (pal.atmos[0] - r) * fres);
            g = Math.round(g + (pal.atmos[1] - g) * fres);
            bl = Math.round(bl + (pal.atmos[2] - bl) * fres);
          }

          // Quantized sunlit intensity
          const litRaw = clamp((ndotl + 0.08) * 1.08, 0, 1);
          const litQ = clamp(Math.round((litRaw + ditherOffset) * bands) / bands, 0, 1);

          // Sunset tint along twilight terminator
          const inTerminator = ndotl > -0.14 && ndotl < 0.16;

          if (cloudDensity > 0.25) {
            // Crisp pixel cloud over surface
            const cloudIsHigh = cloudDensity > 0.55;
            const cBase = cloudIsHigh ? pal.cloudLight : pal.cloudDark;
            let cr = cBase[0];
            let cg = cBase[1];
            let cb = cBase[2];

            if (inTerminator && pal.id !== 'dmg') {
              const tStrength = (1 - Math.abs(ndotl - 0.01) / 0.15) * 0.55;
              cr = Math.round(cr + (pal.sunset[0] - cr) * tStrength);
              cg = Math.round(cg + (pal.sunset[1] - cg) * tStrength);
              cb = Math.round(cb + (pal.sunset[2] - cb) * tStrength);
            }

            const cLit = 0.06 + litQ * 0.94;
            r = Math.round(pal.nightTint[0] + (cr - pal.nightTint[0]) * cLit);
            g = Math.round(pal.nightTint[1] + (cg - pal.nightTint[1]) * cLit);
            bl = Math.round(pal.nightTint[2] + (cb - pal.nightTint[2]) * cLit);
          } else {
            // Surface lighting
            const surfLit = 0.04 + litQ * 0.96;
            r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * surfLit);
            g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * surfLit);
            bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * surfLit);

            // Night-Side City Lights (only on dark side where clouds aren't dense)
            if (settings.cityLights && ndotl < 0.06) {
              const cLight = city[texIdx];
              if (cLight > 0.12) {
                const nightFade = clamp((-ndotl + 0.06) * 5.0, 0, 1);
                const glow = clamp(cLight * nightFade * 1.15, 0, 1);
                if (glow + bayer * 0.18 > 0.2) {
                  r = Math.round(r + (pal.cityLight[0] - r) * glow);
                  g = Math.round(g + (pal.cityLight[1] - g) * glow);
                  bl = Math.round(bl + (pal.cityLight[2] - bl) * glow);
                }
              }
            }
          }
        } else {
          // Flat unlit mode: still show crisp clouds if enabled
          if (cloudDensity > 0.3) {
            const cBase = cloudDensity > 0.58 ? pal.cloudLight : pal.cloudDark;
            r = cBase[0];
            g = cBase[1];
            bl = cBase[2];
          }
        }

        u32[rowOffset + px] = packABGR(r, g, bl);
      }
    }

    // Draw Moon in front of Earth if in front
    if (moonPos && moonPos.sz >= 0) {
      this.drawMoon(pal, settings, [sunX, sunY, sunZ], moonPos, R);
    }

    this.ctx.putImageData(this.imageData, 0, 0);
  }
}
