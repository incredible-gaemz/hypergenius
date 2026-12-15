import{n as e}from"./rolldown-runtime-Dl_DZoUm.js";import{a as t,c as n,d as r,l as i,n as a,o,s,t as c,u as l}from"./src-DknUkV3B.js";import{n as u,r as d,t as f}from"./vendor-react-5FdOYYSF.js";import{$ as p,At as m,B as h,C as g,Ct as _,Dt as v,Et as y,Ft as b,G as x,H as S,It as C,L as w,Lt as T,Mt as E,Nt as D,Ot as O,Pt as k,Q as A,Rt as j,St as M,Tt as N,V as ee,W as te,Y as P,Z as F,_ as ne,_t as re,a as ie,at as I,b as ae,bt as oe,c as se,ct as ce,d as le,dt as ue,et as de,ft as fe,g as pe,i as me,jt as he,kt as ge,l as _e,m as ve,n as ye,nt as L,o as be,r as xe,s as Se,t as Ce,u as we,ut as Te,vt as Ee,w as De,wt as Oe,xt as ke,yt as Ae}from"./celestial-catalog-CFBUplQp.js";import{$ as je,A as Me,B as Ne,C as Pe,Ct as R,D as Fe,E as Ie,G as z,H as Le,I as Re,J as ze,K as Be,L as B,M as Ve,Mt as He,N as Ue,Nt as V,Ot as We,P as Ge,Q as Ke,S as qe,St as Je,T as Ye,Tt as H,V as Xe,W as Ze,X as Qe,Y as $e,Z as et,_t as tt,at as U,bt as nt,ct as rt,d as it,dt as at,et as ot,f as st,gt as ct,h as lt,it as ut,m as dt,mt as ft,nt as pt,ot as mt,p as ht,pt as gt,q as _t,rt as vt,u as yt,v as bt,w as xt,xt as St,y as Ct,yt as wt}from"./planet-shaders-BMRKKZuO.js";import{a as Tt,i as Et,n as Dt}from"./planet-biomes-Xjcl5ZvD.js";import{_ as Ot,a as kt,c as At,d as jt,f as Mt,g as Nt,h as Pt,i as Ft,l as It,m as Lt,n as Rt,o as zt,p as Bt,r as Vt,s as Ht,t as Ut,u as Wt,v as Gt}from"./vendor-firebase-eqDWCfOv.js";var Kt=u(),W=e(d(),1),G=f(),qt=class extends W.Component{constructor(...e){super(...e),this.state={hasError:!1,message:``},this.handleReset=()=>{this.setState({hasError:!1,message:``})},this.handleReload=()=>{window.location.reload()}}static getDerivedStateFromError(e){return{hasError:!0,message:e instanceof Error&&e.message?e.message:`An unexpected graphics or runtime error interrupted the explorer.`}}componentDidCatch(e,t){}render(){return this.state.hasError?(0,G.jsx)(`div`,{className:`w-screen h-screen bg-[#010205] text-[#edf2fa] flex items-center justify-center p-6`,children:(0,G.jsxs)(`div`,{role:`alert`,className:`pixel-dialog p-6 max-w-md w-full text-center space-y-4`,children:[(0,G.jsxs)(`div`,{className:`space-y-1.5`,children:[(0,G.jsx)(`h1`,{className:`font-pixel text-xs text-[#ffe39c]`,children:`SIGNAL LOST`}),(0,G.jsx)(`p`,{className:`text-xs text-[#c7daf5] leading-relaxed`,children:`The 3D cosmos renderer hit an unexpected issue and paused to keep your browser stable.`}),(0,G.jsx)(`p`,{className:`font-mono-num text-[11px] text-[#83a3cf] break-words`,children:this.state.message})]}),(0,G.jsxs)(`div`,{className:`flex items-center justify-center gap-2 pt-1`,children:[(0,G.jsx)(`button`,{type:`button`,onClick:this.handleReset,className:`pixel-btn text-[#9cd2ff]`,children:`Retry Explorer`}),(0,G.jsx)(`button`,{type:`button`,onClick:this.handleReload,className:`pixel-btn`,children:`Reload Page`})]})]})}):this.props.children}},Jt=Math.PI/180,Yt=180/Math.PI,Xt=85.05112878;function K(e,t,n){return Math.max(t,Math.min(n,e))}function Zt(e){let t=((e+180)%360+360)%360-180;return t===-180&&e>0&&(t=180),t}function Qt(e,t){let n=K(e,-90,90)*Jt,r=t*Jt,i=Math.cos(n);return{x:i*Math.cos(r),y:Math.sin(n),z:-i*Math.sin(r)}}function $t(e,t,n){let r=Math.hypot(e,t,n)||1,i=K(t/r,-1,1);return{lat:Math.asin(i)*Yt,lng:Math.atan2(-n/r,e/r)*Yt}}function en(e){let t=K(e,-85.05112878,Xt)*Jt;return(1-Math.log(Math.tan(t)+1/Math.cos(t))/Math.PI)*.5}function tn(e){let t=Math.PI-2*Math.PI*K(e,0,1);return Math.atan(.5*(Math.exp(t)-Math.exp(-t)))*Yt}var nn=`
  vec3 srgbToLinear(vec3 c) {
    return pow(max(c, vec3(0.0)), vec3(2.2));
  }

  vec3 linearToSrgb(vec3 c) {
    return pow(max(c, vec3(0.0)), vec3(1.0 / 2.2));
  }

  vec3 acesFilm(vec3 x) {
    const float a = 2.51;
    const float b = 0.03;
    const float c = 2.43;
    const float d = 0.59;
    const float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  float screenDither(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z) - 0.5;
  }
`,rn=`
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,an=`
  precision highp float;

  uniform sampler2D uMilkyWayMap;
  uniform float uHasMilkyWayTex;
  uniform float uIntensity;
  uniform vec3 uSpaceBg;

  varying vec3 vDir;

  const float PI = 3.14159265359;

  ${nn}

  float mwHash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  vec2 mwHash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
  }

  float mwHash31(vec3 p) {
    p = fract(p * vec3(443.8975, 397.2973, 491.1871));
    p += dot(p, p.yxz + 19.19);
    return fract((p.x + p.y) * p.z);
  }

  float mwNoise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = mwHash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = mwHash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = mwHash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = mwHash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = mwHash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = mwHash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = mwHash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = mwHash31(i + vec3(1.0, 1.0, 1.0));
    return mix(
      mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
      mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
      f.z
    );
  }

  float mwFbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * mwNoise3(p);
      p = p * 2.04 + vec3(13.7, -7.3, 5.1);
      a *= 0.5;
    }
    return v;
  }

  vec3 starSpectralColor(float t) {
    if (t < 0.14) return mix(vec3(0.62, 0.80, 1.0), vec3(0.84, 0.91, 1.0), t / 0.14);
    if (t < 0.46) return mix(vec3(0.84, 0.91, 1.0), vec3(1.0, 0.99, 0.97), (t - 0.14) / 0.32);
    if (t < 0.80) return mix(vec3(1.0, 0.99, 0.97), vec3(1.0, 0.88, 0.70), (t - 0.46) / 0.34);
    return mix(vec3(1.0, 0.88, 0.70), vec3(1.0, 0.70, 0.50), (t - 0.80) / 0.20);
  }

  // Projects unit direction onto an equal-angle 2D cube face (zero pole pinching, zero 3D slice polygons!)
  vec3 dirToCubeFaceUv(vec3 d) {
    vec3 a = abs(d);
    float face;
    vec2 uv;
    if (a.x >= a.y && a.x >= a.z) {
      face = d.x > 0.0 ? 0.0 : 1.0;
      uv = vec2(d.z / d.x, d.y / a.x);
    } else if (a.y >= a.x && a.y >= a.z) {
      face = d.y > 0.0 ? 2.0 : 3.0;
      uv = vec2(d.x / a.y, d.z / d.y);
    } else {
      face = d.z > 0.0 ? 4.0 : 5.0;
      uv = vec2(d.x / d.z, d.y / a.z);
    }
    // Equal-angle warp via atan so stars are 100% circular & uniform from face center to corners
    uv = atan(uv) * (4.0 / PI);
    return vec3(uv, face);
  }

  // Strictly circular, sub-pixel anti-aliased 2D pinpoint star layer (zero square/triangle border clipping)
  vec3 sampleCubeStarLayer(vec3 faceUv, float freq, float density, float brightness, float pxRadius, float dirWidth, float seedOff) {
    vec2 p = (faceUv.xy * 0.5 + 0.5) * freq;
    vec2 cell = floor(p);
    vec2 local = fract(p);

    vec2 cellKey = cell + vec2(faceUv.z * 193.7 + seedOff, faceUv.z * 97.3 - seedOff * 0.7);
    float spawn = mwHash21(cellKey + vec2(17.1, 43.7));
    if (spawn > density) return vec3(0.0);

    // Keep star center strictly inside [0.26, 0.74] so radial cutoff 0.24 NEVER touches cell borders
    vec2 center = 0.26 + mwHash22(cellKey) * 0.48;
    float dist = length(local - center);
    if (dist > 0.24) return vec3(0.0);

    float cellPx = max(dirWidth * freq * 0.64, 0.008);
    float sigma = clamp(cellPx * pxRadius, 0.018, 0.068);
    float edgeWindow = smoothstep(0.24, 0.08, dist);
    float core = exp(-(dist * dist) / (sigma * sigma)) * edgeWindow;

    float magRnd = mwHash21(cellKey + vec2(71.3, 19.9));
    float lum = pow(magRnd, 3.8) * brightness;
    vec3 col = starSpectralColor(mwHash21(cellKey + vec2(31.4, 89.2)));
    return col * core * lum;
  }

  void main() {
    vec3 d = normalize(vDir);
    vec3 bgLinear = srgbToLinear(uSpaceBg);

    if (uIntensity <= 0.005) {
      vec3 outBase = linearToSrgb(bgLinear) + screenDither(gl_FragCoord.xy) / 255.0;
      gl_FragColor = vec4(clamp(outBase, 0.0, 1.0), 1.0);
      return;
    }

    // Galactic coordinate basis (aligned with the 3D celestial starfield layer)
    vec3 gUp = normalize(vec3(0.46, 0.74, -0.49));
    vec3 gRight = normalize(cross(vec3(0.0, 1.0, 0.0), gUp));
    vec3 gForward = normalize(cross(gUp, gRight));
    vec3 g = vec3(dot(d, gRight), dot(d, gUp), dot(d, gForward));

    float absLat = abs(g.y);
    float bandMask = smoothstep(0.54, 0.0, absLat);
    float coreBand = exp(-absLat * 8.2);

    // Velvety dark-nebula dust lanes & galactic rift micro-structure
    float dustBroad = mwFbm(g * vec3(5.5, 11.0, 5.5) + vec3(2.1, 0.0, -1.7));
    float dustFine = mwFbm(g * vec3(19.0, 34.0, 19.0) - vec3(4.3, 1.9, 6.2));
    float darkRift = smoothstep(0.36, 0.66, dustBroad * 0.65 + dustFine * 0.35);
    float riftCarve = mix(1.0, 0.30, darkRift * exp(-absLat * 13.0));

    vec3 milkyWayHdr = vec3(0.0);
    if (uHasMilkyWayTex > 0.5) {
      float lon = atan(g.z, g.x);
      float lat = asin(clamp(g.y, -1.0, 1.0));
      vec2 esoUv = vec2(fract(lon / (2.0 * PI) + 0.64), clamp(lat / PI + 0.5, 0.002, 0.998));

      // Smooth away blocky low-res JPEG star smudges from the ESO base while keeping rich dust clouds
      vec2 du = vec2(0.00075, 0.0);
      vec2 dv = vec2(0.0, 0.0015);
      vec3 c0 = srgbToLinear(texture2D(uMilkyWayMap, esoUv).rgb);
      vec3 cAvg = (
        srgbToLinear(texture2D(uMilkyWayMap, esoUv + du).rgb) +
        srgbToLinear(texture2D(uMilkyWayMap, esoUv - du).rgb) +
        srgbToLinear(texture2D(uMilkyWayMap, esoUv + dv).rgb) +
        srgbToLinear(texture2D(uMilkyWayMap, esoUv - dv).rgb)
      ) * 0.25;
      vec3 esoSmooth = mix(c0, cAvg, 0.72);

      vec3 crushed = pow(max(esoSmooth - vec3(0.011), vec3(0.0)), vec3(1.54)) * 0.92;
      crushed *= mix(0.14, 1.0, bandMask);
      float detailMod = mix(0.76, 1.28, dustFine);
      crushed *= detailMod * mix(1.0, riftCarve, 0.58);
      crushed *= mix(vec3(0.84, 0.91, 1.12), vec3(1.06, 0.98, 0.90), coreBand * 0.58);
      milkyWayHdr = crushed;
    } else {
      float bulge = exp(-pow(absLat * 4.2, 2.0)) * (0.45 + 0.55 * max(0.0, g.z));
      vec3 glowCol = mix(vec3(0.018, 0.028, 0.054), vec3(0.095, 0.082, 0.068), bulge);
      milkyWayHdr = glowCol * coreBand * riftCarve * (0.65 + 0.70 * dustBroad);
    }

    // Razor-sharp circular 2D cube-face pinpoint star shells (zero polygon/square artifacts!)
    float dirWidth = length(fwidth(d));
    vec3 faceUvA = dirToCubeFaceUv(d);
    // Rotate d slightly for Layer B so grid alignments never coincide
    vec3 dRot = normalize(vec3(
      d.x * 0.82 - d.z * 0.57,
      d.y * 0.91 + d.x * 0.24,
      d.z * 0.82 + d.x * 0.57
    ));
    vec3 faceUvB = dirToCubeFaceUv(dRot);

    // Layer 1: Ultra-fine powdered Milky Way star dust along the galactic band
    float dustDensity = mix(0.05, 0.46, coreBand) * mix(1.0, riftCarve, 0.80);
    vec3 starDust = sampleCubeStarLayer(faceUvA, 460.0, dustDensity, 0.58, 0.52, dirWidth, 11.0);
    // Layer 2: Crisp deep-sky magnitude 5–6.5 field stars across full celestial sphere
    float midDensity = mix(0.10, 0.30, bandMask) * mix(1.0, riftCarve, 0.42);
    vec3 midStars = sampleCubeStarLayer(faceUvB, 240.0, midDensity, 1.05, 0.58, dirWidth, 53.0);
    // Layer 3: Sharp magnitude 3.5–5 accent stars
    float crispDensity = mix(0.038, 0.11, bandMask);
    vec3 crispStars = sampleCubeStarLayer(faceUvA, 125.0, crispDensity, 1.65, 0.62, dirWidth, 97.0);

    vec3 proceduralStars = starDust + midStars + crispStars;

    vec3 hdr = bgLinear + (milkyWayHdr + proceduralStars) * uIntensity;
    vec3 outCol = linearToSrgb(acesFilm(hdr));
    outCol += screenDither(gl_FragCoord.xy) / 255.0;

    gl_FragColor = vec4(clamp(outCol, 0.0, 1.0), 1.0);
  }
`,on=`
  #include <common>
  #include <logdepthbuf_pars_vertex>

  attribute float aSize;
  attribute vec3 aColor;
  attribute float aBrightness;
  attribute float aSpike;

  uniform float uPixelRatio;
  uniform float uIntensity;

  varying vec3 vColor;
  varying float vBrightness;
  varying float vSpike;

  void main() {
    vColor = aColor;
    vBrightness = aBrightness * uIntensity;
    vSpike = aSpike;

    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>

    // Crisp pinpoint sizing in physical pixels independent of sky-dome scale
    float sizePx = aSize * uPixelRatio * mix(0.88, 1.10, clamp(uIntensity, 0.0, 1.6) / 1.6);
    gl_PointSize = clamp(sizePx, 1.0, 18.0);
  }
`,sn=`
  precision highp float;

  #include <logdepthbuf_pars_fragment>

  varying vec3 vColor;
  varying float vBrightness;
  varying float vSpike;

  void main() {
    if (vBrightness < 0.008) discard;

    vec2 p = gl_PointCoord - 0.5;
    float r = length(p);
    if (r > 0.5) discard;

    // Tight observatory pinpoint Gaussian core + subtle Airy optical halo
    float core = exp(-(r * r) * 52.0);
    float innerAiry = exp(-r * 13.5) * 0.34;
    float outerHalo = exp(-r * 6.2) * 0.11 * smoothstep(0.5, 0.14, r);

    // Whisper-subtle 4-point telescope diffraction glint strictly on brightest mag 0–1 hero stars
    float spikeGlow = 0.0;
    if (vSpike > 0.05) {
      float ax = exp(-abs(p.y) * 52.0) * exp(-abs(p.x) * 7.2);
      float ay = exp(-abs(p.x) * 52.0) * exp(-abs(p.y) * 7.2);
      spikeGlow = (ax + ay) * 0.32 * vSpike * smoothstep(0.5, 0.16, r);
    }

    float edgeFade = smoothstep(0.5, 0.26, r);
    vec3 coreWhite = mix(vColor, vec3(1.0, 0.996, 0.99), clamp(core * 0.88, 0.0, 0.88));
    vec3 rgb = coreWhite * (core * 1.45 + innerAiry + outerHalo + spikeGlow) * vBrightness * edgeFade;

    gl_FragColor = vec4(rgb, 0.0);
    #include <logdepthbuf_fragment>
  }
`,cn=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float scaleX = length(vec3(modelMatrix[0].xyz));
    float scaleY = length(vec3(modelMatrix[1].xyz));
    mvCenter.xy += position.xy * vec2(scaleX, scaleY);
    gl_Position = projectionMatrix * mvCenter;
    #include <logdepthbuf_vertex>
  }
`,ln=`
  precision highp float;
  uniform float uTime;
  uniform float uLimbRatio;
  uniform float uFarBlend;
  varying vec2 vUv;
  #include <logdepthbuf_pars_fragment>

  float sHash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float sNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(sHash12(i), sHash12(i + vec2(1.0, 0.0)), f.x),
      mix(sHash12(i + vec2(0.0, 1.0)), sHash12(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;

    // Exact physical radius of the Sun sphere in billboard UV space (defaults to distant sky disc if unset)
    float hasPhysicalLimb = step(0.0005, uLimbRatio);
    float limbR = hasPhysicalLimb > 0.5 ? uLimbRatio : 0.06;
    float farMix = hasPhysicalLimb > 0.5 ? clamp(uFarBlend, 0.0, 1.0) : 1.0;

    float ang = atan(p.y, p.x);
    vec2 angDir = vec2(cos(ang), sin(ang));
    float rayA = sNoise(angDir * 4.2 + vec2(uTime * 0.11, -uTime * 0.08));
    float rayB = sNoise(angDir * 9.5 - vec2(uTime * 0.16, uTime * 0.12) + vec2(3.7, 1.9));
    float rScaled = r / max(0.08, limbR * 3.175);
    float flow = sNoise(angDir * 6.5 + vec2(rScaled * 3.6 - uTime * 0.28, uTime * 0.10));
    float streamers = pow(clamp(rayA * 0.54 + rayB * 0.46, 0.0, 1.0), 1.45);

    // Waving solar coronal aurora & streamers strictly locked to the physical Sun limb!
    // Resizes 1:1 with the Sun sphere as you zoom out and smoothly hands off to soft star glow at system scale.
    float closeAuroraFade = (1.0 - farMix) * smoothstep(0.035, 0.14, limbR);
    float wave1 = sin(ang * 5.0 + rScaled * 7.2 - uTime * 1.1) * 0.5 + 0.5;
    float wave2 = sin(ang * 10.0 - rScaled * 5.5 + uTime * 0.85) * 0.5 + 0.5;
    float auroraBand =
      pow(clamp(flow * 0.58 + rayB * 0.42, 0.0, 1.0), 1.3) *
      (0.52 + 0.48 * mix(wave1, wave2, 0.45)) *
      smoothstep(limbR * 0.72, limbR * 1.14, r) *
      exp(-max(0.0, r - limbR * 1.05) / max(0.04, limbR * 0.96)) *
      closeAuroraFade;
    float dLimb = (r - limbR) / max(0.02, limbR * 0.28);
    float limbShimmer = exp(-dLimb * dLimb) * (0.65 + 0.45 * streamers) * closeAuroraFade;

    float edgeFade = smoothstep(1.0, 0.32, r);
    edgeFade *= edgeFade;
    float photosphere = (1.0 - smoothstep(0.044, 0.082, r)) * (0.35 + 0.65 * farMix);
    float innerGlow = exp(-r * mix(4.2, 5.8, farMix)) * mix(1.05, 1.38, farMix);
    float midCorona = exp(-r * 2.85) * (0.36 + streamers * 0.56);
    float outerBloom = pow(max(0.0, 1.0 - r), 2.3) * (0.14 + streamers * 0.16);

    float anamorphicH = exp(-abs(p.y) * 48.0) * exp(-abs(p.x) * 2.5) * 0.46 * (0.28 + 0.72 * farMix);
    float spikeV = exp(-abs(p.x) * 56.0) * exp(-abs(p.y) * 5.4) * 0.18 * (0.25 + 0.75 * farMix);
    float pulse = 0.96 + 0.04 * sin(uTime * 1.15 + rayA * 3.5);

    vec3 hotCore = vec3(1.0, 0.99, 0.95);
    vec3 warmGold = vec3(1.0, 0.84, 0.52);
    vec3 amberCorona = vec3(1.0, 0.48, 0.16);
    vec3 auroraGoldTeal = mix(vec3(1.0, 0.72, 0.28), vec3(0.32, 0.94, 0.76), 0.36 * wave1);
    vec3 coolAnamorphic = vec3(0.72, 0.86, 1.0);

    vec3 col = amberCorona * (midCorona + outerBloom + limbShimmer * 0.55)
             + warmGold * (innerGlow + limbShimmer * 0.45)
             + auroraGoldTeal * auroraBand * 0.92
             + hotCore * photosphere * 2.2
             + mix(warmGold, coolAnamorphic, 0.45) * anamorphicH
             + warmGold * spikeV;

    col *= edgeFade * pulse;
    gl_FragColor = vec4(col, 0.0);
    #include <logdepthbuf_fragment>
  }
`,un=`
  vec3 srgbToLinear(vec3 c) {
    return pow(max(c, vec3(0.0)), vec3(2.2));
  }

  vec3 linearToSrgb(vec3 c) {
    return pow(max(c, vec3(0.0)), vec3(1.0 / 2.2));
  }

  vec3 acesFilm(vec3 x) {
    const float a = 2.51;
    const float b = 0.03;
    const float c = 2.43;
    const float d = 0.59;
    const float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  float screenDither(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z) - 0.5;
  }

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
    float nx00 = mix(n000, n100, f.x);
    float nx10 = mix(n010, n110, f.x);
    float nx01 = mix(n001, n101, f.x);
    float nx11 = mix(n011, n111, f.x);
    return mix(mix(nx00, nx10, f.y), mix(nx01, nx11, f.y), f.z);
  }

  float fbm3(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise3(p);
      p = p * 2.04 + vec3(13.7, -9.2, 5.4);
      a *= 0.5;
    }
    return v;
  }

  float ridged3(vec3 p) {
    float v = 0.0;
    float a = 0.55;
    float weight = 1.0;
    for (int i = 0; i < 4; i++) {
      float n = 1.0 - abs(noise3(p) * 2.0 - 1.0);
      n = n * n * weight;
      weight = clamp(n * 1.6, 0.2, 1.0);
      v += n * a;
      p = p * 2.12 + vec3(7.4, -11.3, 4.9);
      a *= 0.48;
    }
    return v;
  }

  float voronoiCrater(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    float d1 = 2.0;
    for (int z = -1; z <= 1; z++) {
      for (int y = -1; y <= 1; y++) {
        for (int x = -1; x <= 1; x++) {
          vec3 g = vec3(float(x), float(y), float(z));
          vec3 cell = i + g;
          vec3 o = vec3(
            hash31(cell + vec3(1.1, 3.7, 5.3)),
            hash31(cell + vec3(7.3, 2.9, 1.7)),
            hash31(cell + vec3(4.1, 8.3, 6.7))
          );
          vec3 r = g + o - f;
          d1 = min(d1, dot(r, r));
        }
      }
    }
    return sqrt(d1);
  }

  // Returns vec3(heightDelta, rimMask, cavityAO) for realistic probabilistic impact craters
  vec3 impactCraterField(vec3 p, float spawnProb, float depthScale) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    float h = 0.0;
    float rim = 0.0;
    float ao = 1.0;
    for (int z = -1; z <= 1; z++) {
      for (int y = -1; y <= 1; y++) {
        for (int x = -1; x <= 1; x++) {
          vec3 g = vec3(float(x), float(y), float(z));
          vec3 cell = i + g;
          float rnd = hash31(cell + vec3(19.1, 47.3, 11.7));
          if (rnd > spawnProb) continue;
          vec3 o = vec3(
            hash31(cell + vec3(1.7, 9.3, 5.1)),
            hash31(cell + vec3(8.3, 2.1, 4.7)),
            hash31(cell + vec3(3.9, 7.5, 6.3))
          );
          float rad = mix(0.20, 0.48, hash31(cell + vec3(23.4, 5.9, 14.2)));
          vec3 r = g + o - f;
          float d = length(r);
          float q = d / rad;
          if (q < 1.38) {
            if (q < 0.88) {
              float b = q / 0.88;
              float bowl = -(1.0 - b * b * b) * depthScale;
              // Subtle central uplift on larger craters
              float peak = rad > 0.36 ? exp(-q * q * 18.0) * depthScale * 0.24 : 0.0;
              h += bowl + peak;
              ao = min(ao, mix(0.46, 0.94, b * b));
            } else {
              float t = (q - 0.88) / 0.50;
              float rProf = sin(clamp(t, 0.0, 1.0) * 3.14159) * (1.0 - t * 0.65);
              h += rProf * depthScale * 0.42;
              rim = max(rim, rProf);
            }
          }
        }
      }
    }
    return vec3(h, rim, ao);
  }

  // Returns vec2(boulderHeight, boulderBright) for sharp protruding rubble-pile cobbles & clasts
  vec2 rubbleBoulderLayer(vec3 p, float density) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    float bh = 0.0;
    float bright = 0.0;
    for (int z = -1; z <= 1; z++) {
      for (int y = -1; y <= 1; y++) {
        for (int x = -1; x <= 1; x++) {
          vec3 g = vec3(float(x), float(y), float(z));
          vec3 cell = i + g;
          float rnd = hash31(cell + vec3(31.7, 13.1, 7.9));
          if (rnd > density) continue;
          vec3 o = vec3(
            hash31(cell + vec3(5.3, 1.9, 8.7)),
            hash31(cell + vec3(2.7, 6.1, 3.3)),
            hash31(cell + vec3(9.1, 4.3, 2.9))
          );
          float rad = mix(0.14, 0.34, hash31(cell + vec3(11.3, 29.7, 3.1)));
          vec3 r = g + o - f;
          // Angular facet distortion so boulders look like sharp rocks, not spheres
          float facet = 0.85 + 0.30 * abs(sin(r.x * 9.0 + rnd * 12.0) * cos(r.y * 8.0 - r.z * 7.0));
          float d = length(r) * facet;
          if (d < rad) {
            float profile = pow(1.0 - d / rad, 0.65);
            if (profile > bh) {
              bh = profile;
              bright = mix(0.65, 1.55, hash31(cell + vec3(41.2, 17.8, 9.4)));
            }
          }
        }
      }
    }
    return vec2(bh, bright);
  }
`,dn=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vRelPos;
  varying vec3 vLocalDir;

  void main() {
    vUv = uv;
    vLocalDir = normalize(position);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vRelPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,fn=`
  precision highp float;

  uniform sampler2D uSunMap;
  uniform float uHasSunTex;
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vRelPos;
  varying vec3 vLocalDir;

  #include <logdepthbuf_pars_fragment>

  ${un}

  void main() {
    vec3 n = normalize(vWorldNormal);
    vec3 viewDir = normalize(-vRelPos);
    float ndv = clamp(dot(n, viewDir), 0.0, 1.0);

    vec2 uvA = vec2(fract(vUv.x + uTime * 0.0034), vUv.y);
    vec2 uvB = vec2(fract(vUv.x - uTime * 0.0022), clamp(vUv.y + sin(uTime * 0.22) * 0.004, 0.002, 0.998));

    vec3 texA = uHasSunTex > 0.5 ? srgbToLinear(texture2D(uSunMap, uvA).rgb) : vec3(1.0, 0.52, 0.12);
    vec3 texB = uHasSunTex > 0.5 ? srgbToLinear(texture2D(uSunMap, uvB).rgb) : vec3(0.95, 0.40, 0.08);
    vec3 basePhoto = mix(texA, texB, 0.36);

    vec3 drift = vec3(uTime * 0.082, -uTime * 0.056, uTime * 0.068);
    vec3 cDrift = vec3(-uTime * 0.048, uTime * 0.062, -uTime * 0.052);
    float plasma = fbm3(vLocalDir * 7.8 + drift);
    float fineGran = fbm3(vLocalDir * 22.0 + cDrift * 1.7);
    float filaments = ridged3(vLocalDir * 13.5 + drift * 0.95);
    float flarePulse = 0.86 + 0.14 * sin(uTime * 0.92 + plasma * 5.8);
    float flare = smoothstep(0.55, 0.87, plasma * 0.56 + filaments * 0.46) * flarePulse;

    // Subtle realistic solar active-belt sunspot umbra/penumbra
    float eqBelt = exp(-pow(vLocalDir.y * 2.8, 2.0));
    float spotNoise = fbm3(vLocalDir * 5.2 + vec3(4.1, -2.3, 8.7) + drift * 0.18);
    float umbra = smoothstep(0.21, 0.13, spotNoise) * eqBelt;
    float penumbra = smoothstep(0.27, 0.19, spotNoise) * eqBelt * (1.0 - umbra);

    float limbDark = pow(ndv, 0.48);
    vec3 coreWhite = vec3(2.75, 2.46, 1.88);
    vec3 midGold = vec3(2.04, 1.06, 0.24);
    vec3 limbCrimson = vec3(1.16, 0.24, 0.04);

    vec3 solarGrad = mix(limbCrimson, midGold, smoothstep(0.0, 0.52, limbDark));
    solarGrad = mix(solarGrad, coreWhite, smoothstep(0.46, 0.98, limbDark));

    float granBoost = 0.84 + fineGran * 0.36;
    float rimFlow = 0.82 + 0.36 * ridged3(vLocalDir * 9.5 + drift * 1.35);
    vec3 hdr = solarGrad * (0.48 + basePhoto * 1.22) * granBoost + vec3(2.6, 1.88, 0.90) * flare * 0.48;
    hdr = mix(hdr, vec3(0.75, 0.22, 0.04), penumbra * 0.52);
    hdr = mix(hdr, vec3(0.24, 0.06, 0.01), umbra * 0.78);
    hdr += vec3(1.32, 0.46, 0.10) * pow(1.0 - ndv, 3.8) * 0.42 * rimFlow;
    vec3 outCol = linearToSrgb(acesFilm(hdr));
    gl_FragColor = vec4(clamp(outCol, 0.0, 1.0), 1.0);
    #include <logdepthbuf_fragment>
  }
`,pn=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vNormalWorld;
  varying vec3 vRelPos;
  void main() {
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vRelPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,mn=`
  precision highp float;
  uniform float uTime;
  varying vec3 vNormalWorld;
  varying vec3 vRelPos;
  #include <logdepthbuf_pars_fragment>

  ${un}

  void main() {
    vec3 n = normalize(vNormalWorld);
    vec3 viewDir = normalize(-vRelPos);
    float cosAngle = clamp(-dot(n, viewDir), 0.0, 1.0);
    if (cosAngle < 0.01) discard;

    // Animated flowing solar-wind coronal streamers & aurora-like magnetic plasma plumes (zero hard edges!)
    vec3 flowDir = n * 4.2 + vec3(uTime * 0.14, -uTime * 0.10, uTime * 0.12);
    float plumeA = fbm3(flowDir);
    float plumeB = ridged3(n * 8.5 - vec3(uTime * 0.22, uTime * 0.16, -uTime * 0.18));
    float wave = 0.5 + 0.5 * sin(uTime * 0.95 + n.x * 6.5 - n.y * 5.2 + plumeA * 4.5);
    float streamers = 0.62 + 0.76 * pow(clamp(plumeA * 0.55 + plumeB * 0.45, 0.0, 1.0), 1.35);

    float inner = pow(cosAngle, 4.4) * 1.55;
    float outer = pow(cosAngle, 1.95) * 0.42 * streamers;
    float auroraCurtain = pow(cosAngle, 2.7) * smoothstep(0.28, 0.82, plumeB) * (0.45 + 0.55 * wave) * 0.58;
    float glow = inner + outer + auroraCurtain;
    if (glow < 0.002) discard;

    vec3 goldCol = mix(vec3(1.0, 0.34, 0.06), vec3(1.0, 0.88, 0.52), smoothstep(0.14, 0.86, cosAngle));
    vec3 auroraTint = mix(vec3(1.0, 0.56, 0.18), vec3(1.0, 0.90, 0.66), wave);
    vec3 outCol = goldCol * (inner + outer) + auroraTint * auroraCurtain;
    gl_FragColor = vec4(outCol, 0.0);
    #include <logdepthbuf_fragment>
  }
`,hn=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  varying vec3 vLocalDir;
  varying vec3 vLocalPos;
  varying vec3 vLocalNormal;
  varying vec3 vRelPos;
  varying vec3 vWorldNormal;
  varying vec3 vLocalEast;
  varying vec3 vLocalNorth;
  varying vec3 vWorldEast;
  varying vec3 vWorldNorth;

  void main() {
    vUv = uv;
    vLocalDir = normalize(position);
    vLocalPos = position;
    vec3 ln = normalize(normal);
    vLocalNormal = ln;
    vec3 refUp = abs(ln.y) > 0.96 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
    vec3 lEast = normalize(cross(refUp, ln));
    vec3 lNorth = normalize(cross(ln, lEast));
    vLocalEast = lEast;
    vLocalNorth = lNorth;
    mat3 m3 = mat3(modelMatrix);
    vWorldNormal = normalize(m3 * ln);
    vWorldEast = normalize(m3 * lEast);
    vWorldNorth = normalize(m3 * lNorth);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vRelPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,gn=`
  precision highp float;

  uniform sampler2D uAlbedoMap;
  uniform sampler2D uCloudsMap;
  uniform sampler2D uNightMap;

  uniform float uHasAlbedoTex;
  uniform float uHasClouds;
  uniform float uHasNightLights;
  uniform float uHasRingShadow;
  uniform vec2 uRingBounds; // (innerRadii, outerRadii)
  uniform vec3 uSunDir;     // Unit vector from planet -> Sun (exact Float64 direction!)
  uniform vec3 uPlanetCenterRel;
  uniform vec3 uPlanetUpWorld;
  uniform float uPlanetRadius;
  uniform vec3 uFallbackColor;
  uniform vec3 uAtmoColor;
  uniform float uAtmoStrength;
  uniform float uCloudOffset;
  uniform float uBumpStrength;
  uniform float uIsEarth;
  uniform float uEarthCloudFade;
  uniform float uIsVenus;
  uniform float uVenusCloudBlend;
  uniform float uIsPluto;
  uniform float uPlutoClassicBlend;
  uniform int uDwarfStyle; // 0 = textured, 1-3 = KBO dwarfs, 4 = Vesta, 5 = Psyche, 6 = C-type rubble, 7 = S-type silicate, 8 = TNO, 9 = Comet

  varying vec2 vUv;
  varying vec3 vLocalDir;
  varying vec3 vLocalPos;
  varying vec3 vLocalNormal;
  varying vec3 vRelPos;
  varying vec3 vWorldNormal;
  varying vec3 vLocalEast;
  varying vec3 vLocalNorth;
  varying vec3 vWorldEast;
  varying vec3 vWorldNorth;

  #include <logdepthbuf_pars_fragment>

  ${un}

  float sampleLuma(vec2 uv) {
    vec3 c = texture2D(uAlbedoMap, vec2(fract(uv.x), clamp(uv.y, 0.002, 0.998))).rgb;
    return dot(c, vec3(0.299, 0.587, 0.114));
  }

  float saturnRingDensity(float rNorm) {
    if (rNorm < 0.0 || rNorm > 1.0) return 0.0;
    float cRing = smoothstep(0.0, 0.06, rNorm) * (1.0 - smoothstep(0.18, 0.22, rNorm)) * 0.28;
    float bRing = smoothstep(0.18, 0.24, rNorm) * (1.0 - smoothstep(0.58, 0.61, rNorm)) * 0.92;
    float cassini = 1.0 - smoothstep(0.58, 0.60, rNorm) * (1.0 - smoothstep(0.65, 0.68, rNorm)) * 0.95;
    float aRing = smoothstep(0.66, 0.70, rNorm) * (1.0 - smoothstep(0.95, 1.0, rNorm)) * 0.62;
    float encke = 1.0 - smoothstep(0.86, 0.87, rNorm) * (1.0 - smoothstep(0.885, 0.895, rNorm)) * 0.88;
    return clamp((cRing + bRing + aRing) * cassini * encke, 0.0, 0.95);
  }

  void main() {
    vec3 n = normalize(vWorldNormal);
    vec3 sunDir = normalize(uSunDir);
    vec3 viewDir = normalize(-vRelPos);

    vec3 texSrgb = uHasAlbedoTex > 0.5 ? texture2D(uAlbedoMap, vUv).rgb : uFallbackColor;
    vec3 albedo = srgbToLinear(texSrgb);

    vec3 surfN = n;
    float metallicSpec = 0.0;
    float cavityAO = 1.0;
    float airlessRoughness = 0.0;
    if (uDwarfStyle > 0 && (uHasAlbedoTex < 0.5 || uDwarfStyle != 4)) {
      // True isotropic 3D object-space rock coordinates (zero stretching on elongated/contact-binary asteroids!)
      vec3 p = vLocalPos / max(1e-7, uPlanetRadius);
      vec3 pDir = normalize(vLocalDir);
      vec3 lE = normalize(vLocalEast);
      vec3 lN = normalize(vLocalNorth);
      vec3 wE = normalize(vWorldEast);
      vec3 wN = normalize(vWorldNorth);

      float fMacro = fbm3(p * 2.8);
      float fMid = fbm3(p * 8.4 + vec3(5.3, -2.8, 3.9));
      float fFine = fbm3(p * 24.0 - vec3(2.1, 4.7, -3.3));
      float fGrit = noise3(p * 58.0 + vec3(9.2, -4.1, 6.7));
      float fMicro = noise3(p * 124.0 - vec3(3.4, 8.2, -5.1));
      float ridgeA = ridged3(p * 4.6 + vec3(fMacro * 0.7));
      float ridgeB = ridged3(p * 14.5 - vec3(fMid * 0.5));

      vec3 crLarge = impactCraterField(p * 2.6, 0.42, 0.52);
      vec3 crMid = impactCraterField(p * 6.8 + vec3(4.1, -2.3, 1.9), 0.52, 0.34);
      vec3 crSmall = impactCraterField(p * 16.5 - vec3(1.7, 5.4, -3.2), 0.58, 0.20);
      float rimTotal = clamp(crLarge.y * 0.75 + crMid.y * 0.55 + crSmall.y * 0.35, 0.0, 1.0);
      cavityAO = clamp(crLarge.z * crMid.z * mix(0.76, 1.0, crSmall.z), 0.36, 1.0);
      airlessRoughness = 0.72;

      float boulderWeight = 0.0;
      float bumpScale = 3.2;

      if (uDwarfStyle == 1) {
        // Haumea: crystalline water-ice ellipsoid + famous dark reddish tholin mineral spot
        vec3 iceCol = mix(vec3(0.64, 0.70, 0.78), vec3(0.92, 0.95, 0.99), smoothstep(0.24, 0.78, fMacro * 0.6 + fMid * 0.4));
        float redSpot = smoothstep(0.60, 0.90, dot(pDir, normalize(vec3(0.62, 0.25, 0.74))) + (fMacro - 0.5) * 0.30);
        albedo = mix(iceCol, vec3(0.36, 0.14, 0.10), redSpot * 0.84);
        albedo = mix(albedo, vec3(0.98, 0.99, 1.0), rimTotal * 0.28 + fGrit * 0.08);
        bumpScale = 2.6;
      } else if (uDwarfStyle == 2) {
        // Makemake: rich reddish-terracotta tholin crust with bright methane-frost crater rims & basins
        vec3 darkTholin = vec3(0.28, 0.10, 0.06);
        vec3 rustIce = vec3(0.66, 0.32, 0.18);
        vec3 brightFrost = vec3(0.88, 0.68, 0.54);
        albedo = mix(darkTholin, rustIce, smoothstep(0.20, 0.74, fMacro * 0.65 + ridgeA * 0.35));
        albedo = mix(albedo, brightFrost, smoothstep(0.56, 0.84, fMid) * 0.55 + rimTotal * 0.40);
        albedo *= 0.88 + 0.22 * fGrit;
        bumpScale = 2.9;
      } else if (uDwarfStyle == 3) {
        // Eris / Orcus: frozen nitrogen/methane snow globe with fractured icy scarps & crisp craters
        vec3 frostShadow = vec3(0.52, 0.58, 0.68);
        vec3 pureSnow = vec3(0.90, 0.93, 0.98);
        albedo = mix(frostShadow, pureSnow, smoothstep(0.20, 0.78, fMacro * 0.52 + fMid * 0.28 + ridgeA * 0.20));
        albedo = mix(albedo, vec3(1.0, 1.0, 1.0), rimTotal * 0.32 + smoothstep(0.65, 0.9, fFine) * 0.14);
        bumpScale = 2.7;
      } else if (uDwarfStyle == 4) {
        // 4 Vesta (NASA Dawn): basaltic eucrite highlands, Divalia Fossae equatorial troughs, dark carbonaceous streaks & giant Rheasilvia basin
        float rheasilvia = smoothstep(-0.38, -0.88, pDir.y + (fMacro - 0.5) * 0.15);
        float eqTroughs =
          exp(-pow((pDir.y + 0.08 + (fMacro - 0.5) * 0.08) / 0.036, 2.0)) +
          exp(-pow((pDir.y - 0.04 + (fMacro - 0.5) * 0.07) / 0.028, 2.0)) * 0.75;
        vec3 eucriteDark = vec3(0.22, 0.21, 0.19);
        vec3 eucriteMid = vec3(0.46, 0.44, 0.40);
        vec3 eucriteBright = vec3(0.72, 0.69, 0.62);
        albedo = mix(eucriteDark, eucriteMid, smoothstep(0.18, 0.76, fMacro * 0.55 + fMid * 0.25 + ridgeA * 0.20));
        albedo = mix(albedo, vec3(0.11, 0.105, 0.10), clamp(smoothstep(0.64, 0.88, fMid) * 0.46 + eqTroughs * 0.45, 0.0, 0.82));
        albedo = mix(albedo, eucriteBright, clamp(rheasilvia * 0.44 + rimTotal * 0.48, 0.0, 0.88));
        albedo *= 0.86 + 0.26 * (fGrit * 0.65 + fMicro * 0.35);
        boulderWeight = 0.35;
        bumpScale = 4.2;
      } else if (uDwarfStyle == 5) {
        // 16 Psyche (NASA Psyche): metallic iron-nickel planetary core with dark silicate pockets, brushed metallic impact facets & specular steel glints!
        vec3 darkSilicate = vec3(0.13, 0.125, 0.12);
        vec3 forgedIron = vec3(0.42, 0.45, 0.50);
        vec3 exposedNickel = vec3(0.76, 0.80, 0.87);
        float metalExposure = smoothstep(0.26, 0.72, fMacro * 0.52 + ridgeA * 0.30 + fFine * 0.18);
        albedo = mix(darkSilicate, forgedIron, metalExposure);
        albedo = mix(albedo, exposedNickel, clamp(rimTotal * 0.72 + ridgeB * 0.28 + smoothstep(0.66, 0.88, fMid) * 0.25, 0.0, 0.88));
        albedo *= 0.85 + 0.28 * (fGrit * 0.6 + fMicro * 0.4);
        metallicSpec = 0.88 * (0.28 + 0.72 * metalExposure + rimTotal * 0.25);
        boulderWeight = 0.40;
        bumpScale = 4.5;
      } else if (uDwarfStyle == 6) {
        // Carbonaceous Rubble-Pile Asteroids (101955 Bennu, 162173 Ryugu, 253 Mathilde, 10 Hygiea, 10199 Chariklo)
        // Modeled directly on NASA OSIRIS-REx & JAXA Hayabusa2 imagery: dark charcoal-slate gravel blanketed in sharp angular pale/dark boulders!
        vec2 bCoarse = rubbleBoulderLayer(p * 11.5, 0.68);
        vec2 bMedium = rubbleBoulderLayer(p * 23.0 + vec3(7.3, -4.1, 2.9), 0.76);
        float boulderH = max(bCoarse.x, bMedium.x * 0.72);
        float boulderTone = bCoarse.x >= bMedium.x * 0.72 ? bCoarse.y : bMedium.y;

        // Lift base cleanly from pure black so surface relief & individual boulders read unmistakably in space lighting
        vec3 sootMatrix = max(srgbToLinear(uFallbackColor) * 0.75, vec3(0.085, 0.082, 0.078));
        vec3 regoSlate = max(srgbToLinear(uFallbackColor) * 2.15, vec3(0.25, 0.24, 0.225));
        albedo = mix(sootMatrix, regoSlate, clamp(fMacro * 0.45 + fMid * 0.30 + ridgeA * 0.25, 0.0, 1.0));
        // Sharp individual boulders: mix of dark carbonaceous slabs and bright carbonate-veined exogenic clasts (like Bennu's bright Vesta clasts!)
        vec3 boulderCol = mix(regoSlate * 0.92, vec3(0.68, 0.65, 0.59), smoothstep(1.02, 1.48, boulderTone));
        albedo = mix(albedo, boulderCol * boulderTone, smoothstep(0.08, 0.40, boulderH) * 0.88);
        albedo = mix(albedo, regoSlate * 1.65, rimTotal * 0.42);
        albedo *= 0.82 + 0.34 * (fGrit * 0.55 + fMicro * 0.45);
        boulderWeight = 1.0;
        bumpScale = 5.6;
      } else if (uDwarfStyle == 7) {
        // Silicate S-Type Asteroids (433 Eros, 243 Ida, 951 Gaspra, 2 Pallas, 21 Lutetia, 65803 Didymos, 99942 Apophis)
        // Modeled on NASA NEAR Shoemaker & Galileo: dusty ochre-grey silicate regolith, tectonic grooves, terraced craters & scree boulders!
        vec2 bScatter = rubbleBoulderLayer(p * 17.5, 0.46);
        float grooves = 0.5 + 0.5 * sin(p.x * 16.0 + p.y * 8.5 + fMacro * 4.2 + ridgeA * 2.2);
        vec3 baseS = max(srgbToLinear(uFallbackColor), vec3(0.18, 0.16, 0.13));
        vec3 darkTalus = baseS * 0.44;
        vec3 brightRego = baseS * 1.52;
        albedo = mix(darkTalus, brightRego, clamp(fMacro * 0.44 + fMid * 0.28 + ridgeA * 0.28, 0.0, 1.0));
        albedo *= 0.86 + 0.20 * grooves;
        albedo = mix(albedo, brightRego * 1.32, clamp(rimTotal * 0.56 + smoothstep(0.2, 0.65, bScatter.x) * 0.38, 0.0, 0.88));
        albedo *= 0.84 + 0.30 * (fGrit * 0.58 + fMicro * 0.42);
        boulderWeight = 0.65;
        bumpScale = 4.6;
      } else if (uDwarfStyle == 8) {
        // Deep-Red Tholin TNOs & Contact Binaries (Sedna, Gonggong, Quaoar, 486958 Arrokoth)
        vec3 deepTholin = srgbToLinear(uFallbackColor) * 0.42;
        vec3 midTholin = srgbToLinear(uFallbackColor) * 1.24;
        vec3 frostCol = vec3(0.86, 0.74, 0.66);
        float neckBand = exp(-pow(p.x / 0.22, 2.0)) * 0.52;
        albedo = mix(deepTholin, midTholin, smoothstep(0.18, 0.78, fMacro * 0.55 + fMid * 0.30 + ridgeA * 0.15));
        albedo = mix(albedo, frostCol, clamp(rimTotal * 0.38 + smoothstep(0.68, 0.88, fFine) * 0.24 + neckBand, 0.0, 0.82));
        albedo *= 0.86 + 0.26 * (fGrit * 0.6 + fMicro * 0.4);
        boulderWeight = 0.35;
        bumpScale = 3.8;
      } else {
        // Active Comet Nucleus (67P/Churyumov-Gerasimenko, 1P/Halley, Tempel 1, Wild 2, Hale-Bopp)
        // Modeled on ESA Rosetta OSIRIS imagery: terraced fractured charcoal-basalt cliffs, smooth dust ponds & frosty cyan-white active vents!
        vec2 bComet = rubbleBoulderLayer(p * 14.5, 0.54);
        float terrace = floor(ridgeA * 5.0) / 5.0;
        vec3 charCliff = vec3(0.055, 0.056, 0.064);
        vec3 dustyPond = vec3(0.19, 0.195, 0.21);
        float iceVent = smoothstep(0.66, 0.86, fMid * 0.55 + ridgeB * 0.45);
        albedo = mix(charCliff, dustyPond, clamp(fMacro * 0.45 + terrace * 0.35 + fFine * 0.20, 0.0, 1.0));
        albedo = mix(albedo, vec3(0.32, 0.33, 0.36), smoothstep(0.12, 0.45, bComet.x) * 0.55);
        albedo = mix(albedo, vec3(0.68, 0.86, 1.00), clamp(iceVent * 0.72 + rimTotal * 0.22, 0.0, 0.88));
        albedo *= 0.84 + 0.30 * (fGrit * 0.6 + fMicro * 0.4);
        boulderWeight = 0.75;
        bumpScale = 5.2;
      }

      // Apply crater cavity AO into albedo so deep craters have realistic darkened floors & sharp sunlit inner walls
      albedo *= mix(0.62, 1.08, cavityAO);

      // Exact aligned object-space height gradient -> mapped onto matching world-space tangent vectors (wE, wN)!
      float eps = 0.011;
      vec3 px = p + lE * eps;
      vec3 py = p + lN * eps;
      float h0 =
        crLarge.x * 0.55 +
        crMid.x * 0.36 +
        crSmall.x * 0.22 +
        ridgeA * 0.22 +
        ridgeB * 0.12 +
        fFine * 0.14 +
        fGrit * 0.09 +
        fMicro * 0.05;
      float hX =
        impactCraterField(px * 2.6, 0.42, 0.52).x * 0.55 +
        impactCraterField(px * 6.8 + vec3(4.1, -2.3, 1.9), 0.52, 0.34).x * 0.36 +
        impactCraterField(px * 16.5 - vec3(1.7, 5.4, -3.2), 0.58, 0.20).x * 0.22 +
        ridged3(px * 4.6 + vec3(fMacro * 0.7)) * 0.22 +
        ridged3(px * 14.5 - vec3(fMid * 0.5)) * 0.12 +
        fbm3(px * 24.0 - vec3(2.1, 4.7, -3.3)) * 0.14 +
        noise3(px * 58.0 + vec3(9.2, -4.1, 6.7)) * 0.09 +
        noise3(px * 124.0 - vec3(3.4, 8.2, -5.1)) * 0.05;
      float hY =
        impactCraterField(py * 2.6, 0.42, 0.52).x * 0.55 +
        impactCraterField(py * 6.8 + vec3(4.1, -2.3, 1.9), 0.52, 0.34).x * 0.36 +
        impactCraterField(py * 16.5 - vec3(1.7, 5.4, -3.2), 0.58, 0.20).x * 0.22 +
        ridged3(py * 4.6 + vec3(fMacro * 0.7)) * 0.22 +
        ridged3(py * 14.5 - vec3(fMid * 0.5)) * 0.12 +
        fbm3(py * 24.0 - vec3(2.1, 4.7, -3.3)) * 0.14 +
        noise3(py * 58.0 + vec3(9.2, -4.1, 6.7)) * 0.09 +
        noise3(py * 124.0 - vec3(3.4, 8.2, -5.1)) * 0.05;

      if (boulderWeight > 0.05) {
        float bFreq = uDwarfStyle == 6 ? 11.5 : 17.5;
        float bDens = uDwarfStyle == 6 ? 0.66 : 0.48;
        float b0 = rubbleBoulderLayer(p * bFreq, bDens).x;
        float bX = rubbleBoulderLayer(px * bFreq, bDens).x;
        float bY = rubbleBoulderLayer(py * bFreq, bDens).x;
        h0 += b0 * 0.36 * boulderWeight;
        hX += bX * 0.36 * boulderWeight;
        hY += bY * 0.36 * boulderWeight;
      }

      float dhx = clamp((hX - h0) * bumpScale, -0.88, 0.88);
      float dhy = clamp((hY - h0) * bumpScale, -0.88, 0.88);
      surfN = normalize(n - wE * dhx - wN * dhy);
    } else if (uIsEarth > 0.5 && uHasAlbedoTex > 0.5) {
      float oceanSignal = smoothstep(0.02, 0.10, texSrgb.b - texSrgb.r) * (1.0 - smoothstep(0.45, 0.70, texSrgb.r));
      vec3 deepOcean = pow(max(albedo, vec3(0.0)), vec3(1.16)) * vec3(0.42, 0.80, 1.24);
      albedo = mix(albedo * 1.08, deepOcean, oceanSignal * 0.85);
    } else if (uIsVenus > 0.5) {
      // Surface radar relief vs super-rotating 4K golden sulfuric-acid cloud deck
      vec3 surfAlbedo = pow(max(albedo, vec3(0.0)), vec3(1.08)) * vec3(1.06, 0.94, 0.82);
      if (uHasClouds > 0.5 && uVenusCloudBlend > 0.001) {
        vec2 vcUv = vec2(fract(vUv.x + uCloudOffset), vUv.y);
        vec3 cloudTex = srgbToLinear(texture2D(uCloudsMap, vcUv).rgb);
        float cLuma = dot(cloudTex, vec3(0.2126, 0.7152, 0.0722));
        cloudTex = mix(vec3(cLuma), cloudTex, 1.18);
        albedo = mix(surfAlbedo, cloudTex, clamp(uVenusCloudBlend, 0.0, 1.0));
      } else {
        albedo = surfAlbedo;
      }
    } else if (uIsPluto > 0.5) {
      float luma = dot(albedo, vec3(0.2126, 0.7152, 0.0722));
      vec3 nhAlbedo = pow(max(mix(vec3(luma), albedo, 1.12), vec3(0.0)), vec3(1.04));
      if (uHasClouds > 0.5 && uPlutoClassicBlend > 0.001) {
        vec3 classicAlbedo = srgbToLinear(texture2D(uCloudsMap, vUv).rgb);
        albedo = mix(nhAlbedo, classicAlbedo, clamp(uPlutoClassicBlend, 0.0, 1.0));
      } else {
        albedo = nhAlbedo;
      }
    } else {
      float luma = dot(albedo, vec3(0.2126, 0.7152, 0.0722));
      albedo = mix(vec3(luma), albedo, 1.16);
      albedo = pow(max(albedo, vec3(0.0)), vec3(1.06));
      if (uBumpStrength > 3.0) {
        // Lift NASA Dawn's ultra-dark carbonaceous Ceres map so craters & Occator bright faculae pop cleanly
        albedo = clamp((albedo - vec3(0.02)) * 1.95 + vec3(0.045), 0.0, 1.0);
      }
    }

    // Crisp tangent-space Sobel relief (diminished when covered by Venus's smooth sulfuric cloud deck)
    float effBump = uIsVenus > 0.5 ? uBumpStrength * (1.0 - uVenusCloudBlend * 0.88) : uBumpStrength;
    if (uDwarfStyle == 0 && uHasAlbedoTex > 0.5 && effBump > 0.01) {
      vec3 worldUp = abs(n.y) > 0.99 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
      vec3 east = normalize(cross(worldUp, n));
      vec3 north = normalize(cross(n, east));
      vec2 eps = vec2(1.0 / 2048.0, 1.0 / 1024.0);
      float dx = sampleLuma(vUv + vec2(eps.x, 0.0)) - sampleLuma(vUv - vec2(eps.x, 0.0));
      float dy = sampleLuma(vUv + vec2(0.0, eps.y)) - sampleLuma(vUv - vec2(0.0, eps.y));
      surfN = normalize(n - east * (dx * effBump) - north * (dy * effBump));
    }

    float ndlMacro = dot(n, sunDir);
    float ndl = max(0.0, dot(surfN, sunDir));
    // Airless rough-regolith Lommel-Seeliger scattering for asteroids & dwarf worlds (dusty rocky realism!)
    float ndvSurf = max(0.04, dot(surfN, viewDir));
    float lommel = (ndl / (ndl + ndvSurf * 0.58 + 0.001)) * 1.24;
    float diffuseTerm = mix(ndl, lommel, airlessRoughness);
    // Physically crisp solar terminator
    float terminator = smoothstep(-0.04, 0.11, ndlMacro);

    // Exact ring shadow cast onto Saturn's cloud bands
    float ringShadow = 1.0;
    if (uHasRingShadow > 0.5 && ndlMacro > 0.0) {
      vec3 pRel = vRelPos - uPlanetCenterRel;
      float denom = dot(sunDir, uPlanetUpWorld);
      if (abs(denom) > 0.001) {
        float t = -dot(pRel, uPlanetUpWorld) / denom;
        if (t > 0.0) {
          vec3 ringHit = pRel + sunDir * t;
          float rRadii = length(ringHit) / max(0.0001, uPlanetRadius);
          float rNorm = (rRadii - uRingBounds.x) / max(0.0001, uRingBounds.y - uRingBounds.x);
          float dens = saturnRingDensity(rNorm);
          ringShadow = mix(1.0, 0.12, dens);
        }
      }
    }

    // Calibrated pure solar key light + true deep-space dark night hemisphere (+ metallic BRDF glint for 16 Psyche!)
    vec3 sunCol = vec3(1.56, 1.50, 1.42);
    vec3 deepSpaceAmbient = vec3(0.0024, 0.0034, 0.0064);
    vec3 hdr = albedo * (deepSpaceAmbient + sunCol * diffuseTerm * terminator * ringShadow);
    if (metallicSpec > 0.01) {
      vec3 halfV = normalize(sunDir + viewDir);
      float specTight = pow(max(0.0, dot(surfN, halfV)), 34.0) * metallicSpec;
      float specBroad = pow(max(0.0, dot(surfN, halfV)), 9.0) * metallicSpec * 0.32;
      hdr += sunCol * vec3(0.86, 0.90, 0.98) * (specTight + specBroad) * terminator * 0.85;
    }

    // Earth 4K swirling clouds + sunlit relief (smoothly fades out as camera descends into surface tiles)
    float cloudCover = 0.0;
    if (uIsEarth > 0.5 && uHasClouds > 0.5 && uEarthCloudFade > 0.01) {
      vec2 cUv = vec2(fract(vUv.x + uCloudOffset), vUv.y);
      vec4 cTex = texture2D(uCloudsMap, cUv);
      cloudCover = pow(smoothstep(0.03, 0.85, cTex.r * cTex.a), 0.96) * 0.72 * uEarthCloudFade;
      vec3 cloudHdr = vec3(1.18, 1.21, 1.26) * max(0.0, ndlMacro) * terminator;
      hdr = mix(hdr, cloudHdr, cloudCover * smoothstep(-0.14, 0.14, ndlMacro));
    }

    // Earth nighttime city lights
    if (uHasNightLights > 0.5 && ndlMacro < 0.06) {
      vec3 nightSample = texture2D(uNightMap, vUv).rgb;
      float nightRaw = max(dot(nightSample, vec3(0.42, 0.46, 0.12)), max(0.0, nightSample.r - nightSample.b * 0.30));
      float nightMask = smoothstep(0.06, -0.14, ndlMacro);
      if (nightRaw > 0.15) {
        float cityPop = smoothstep(0.15, 0.72, nightRaw);
        vec3 warmCity = mix(vec3(1.45, 0.62, 0.14), vec3(2.4, 1.8, 0.95), cityPop);
        hdr += warmCity * pow(cityPop, 1.35) * nightMask * (1.0 - cloudCover * 0.6) * 2.2;
      }
    }

    // Atmospheric Fresnel rim scatter strictly on the sunlit horizon limb
    float effAtmo = uIsVenus > 0.5 ? uAtmoStrength * mix(0.32, 1.0, uVenusCloudBlend) : uAtmoStrength;
    if (effAtmo > 0.01) {
      float ndv = max(0.0, dot(n, viewDir));
      float rim = pow(1.0 - ndv, 3.8);
      float dayRim = smoothstep(-0.16, 0.36, ndlMacro);
      float twilight = exp(-pow((ndlMacro - 0.01) / 0.11, 2.0));
      vec3 atmoCol = mix(uAtmoColor, vec3(1.0, 0.42, 0.14), twilight * (uIsEarth > 0.5 ? 0.58 : 0.20));
      hdr += atmoCol * rim * (0.015 + dayRim * 0.68) * effAtmo;
    }

    vec3 outCol = linearToSrgb(acesFilm(hdr));
    outCol += screenDither(gl_FragCoord.xy) / 255.0;
    gl_FragColor = vec4(clamp(outCol, 0.0, 1.0), 1.0);
    #include <logdepthbuf_fragment>
  }
`,_n=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vLocalPos;
  varying vec3 vRelPos;
  void main() {
    vLocalPos = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vRelPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,vn=`
  precision highp float;

  uniform float uInnerRadius;
  uniform float uOuterRadius;
  uniform float uPlanetRadius;
  uniform vec3 uPlanetCenterRel;
  uniform vec3 uSunDir;
  uniform int uRingStyle; // 0 = saturn, 1 = uranus

  varying vec3 vLocalPos;
  varying vec3 vRelPos;

  #include <logdepthbuf_pars_fragment>

  ${un}

  void main() {
    float r = length(vLocalPos.xy);
    float t = (r - uInnerRadius) / max(0.0001, uOuterRadius - uInnerRadius);
    if (t < 0.0 || t > 1.0) discard;

    vec3 col;
    float alpha;

    if (uRingStyle == 0) {
      float fineBand = 0.85 + 0.15 * sin(t * 210.0) * sin(t * 73.0 + 1.4);
      float microBand = 0.92 + 0.08 * sin(t * 480.0);

      float cRing = smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(0.18, 0.21, t)) * 0.24;
      float bRing = smoothstep(0.19, 0.23, t) * (1.0 - smoothstep(0.575, 0.60, t)) * 0.92;
      float cassini = 1.0 - smoothstep(0.58, 0.598, t) * (1.0 - smoothstep(0.648, 0.672, t)) * 0.95;
      float aRing = smoothstep(0.66, 0.695, t) * (1.0 - smoothstep(0.955, 0.99, t)) * 0.64;
      float encke = 1.0 - smoothstep(0.862, 0.870, t) * (1.0 - smoothstep(0.882, 0.892, t)) * 0.90;
      float fRing = exp(-pow((t - 0.992) / 0.005, 2.0)) * 0.35;

      alpha = clamp((cRing + bRing + aRing) * cassini * encke * fineBand + fRing, 0.0, 0.95);
      if (alpha < 0.015) discard;

      vec3 cCol = vec3(0.38, 0.34, 0.30);
      vec3 bCol = mix(vec3(0.86, 0.77, 0.62), vec3(0.95, 0.89, 0.78), microBand);
      vec3 aCol = vec3(0.72, 0.65, 0.55);
      col = mix(cCol, bCol, smoothstep(0.16, 0.26, t));
      col = mix(col, aCol, smoothstep(0.60, 0.70, t));
      col *= fineBand;
    } else if (uRingStyle == 1) {
      float ringA = exp(-pow((t - 0.22) / 0.025, 2.0)) * 0.24;
      float ringB = exp(-pow((t - 0.52) / 0.030, 2.0)) * 0.22;
      float ringC = exp(-pow((t - 0.74) / 0.020, 2.0)) * 0.30;
      float epsilon = exp(-pow((t - 0.92) / 0.035, 2.0)) * 0.56;
      alpha = clamp(ringA + ringB + ringC + epsilon, 0.0, 0.68);
      if (alpha < 0.02) discard;
      col = vec3(0.62, 0.82, 0.90);
    } else if (uRingStyle == 2) {
      // Haumea's delicate icy equatorial ring discovered by stellar occultation
      float mainBand = exp(-pow((t - 0.50) / 0.16, 2.0)) * 0.55;
      float fineRip = 0.85 + 0.15 * sin(t * 90.0);
      alpha = clamp(mainBand * fineRip, 0.0, 0.62);
      if (alpha < 0.02) discard;
      col = vec3(0.76, 0.82, 0.92);
    } else if (uRingStyle == 3) {
      // 10199 Chariklo's famous twin razor-sharp icy rings (Oiapoque + Chuí)
      float c1 = exp(-pow((t - 0.30) / 0.055, 2.0)) * 0.78;
      float c2 = exp(-pow((t - 0.76) / 0.032, 2.0)) * 0.52;
      alpha = clamp(c1 + c2, 0.0, 0.82);
      if (alpha < 0.02) discard;
      col = vec3(0.74, 0.78, 0.84);
    } else {
      // 50000 Quaoar's clumpy Roche-defying distant icy ring
      float az = atan(vLocalPos.y, vLocalPos.x);
      float clump = 0.42 + 0.58 * pow(0.5 + 0.5 * sin(az * 3.0 + 1.2), 1.6);
      float band = exp(-pow((t - 0.52) / 0.18, 2.0)) * 0.65 * clump;
      alpha = clamp(band, 0.0, 0.68);
      if (alpha < 0.02) discard;
      col = vec3(0.72, 0.68, 0.66);
    }

    // Cast accurate spherical shadow of the parent planet onto its rings
    vec3 relPos = vRelPos - uPlanetCenterRel;
    vec3 sunDir = normalize(uSunDir);
    float proj = dot(relPos, sunDir);
    float shadow = 1.0;
    if (proj < 0.0) {
      float perpDist = length(relPos - sunDir * proj);
      shadow = smoothstep(uPlanetRadius * 0.96, uPlanetRadius * 1.03, perpDist);
    }

    vec3 viewDir = normalize(-vRelPos);
    float forwardScatter = pow(max(0.0, dot(-viewDir, sunDir)), 3.0) * 0.32;

    vec3 hdr = srgbToLinear(col) * (0.015 + (1.32 + forwardScatter) * mix(0.03, 1.0, shadow));
    vec3 outCol = linearToSrgb(acesFilm(hdr));
    gl_FragColor = vec4(clamp(outCol, 0.0, 1.0), alpha);
    #include <logdepthbuf_fragment>
  }
`,yn=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  varying vec3 vLocalDir;
  varying vec3 vRelPos;
  varying vec3 vWorldNormal;
  varying vec3 vLocalEast;
  varying vec3 vLocalNorth;
  varying vec3 vWorldEast;
  varying vec3 vWorldNorth;

  void main() {
    vUv = uv;
    vLocalDir = normalize(position);
    vec3 ln = normalize(normal);
    vec3 refUp = abs(ln.y) > 0.96 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
    vec3 lEast = normalize(cross(refUp, ln));
    vec3 lNorth = normalize(cross(ln, lEast));
    vLocalEast = lEast;
    vLocalNorth = lNorth;
    mat3 m3 = mat3(modelMatrix);
    vWorldNormal = normalize(m3 * ln);
    vWorldEast = normalize(m3 * lEast);
    vWorldNorth = normalize(m3 * lNorth);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vRelPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,bn=`
  precision highp float;

  uniform sampler2D uMoonMap;
  uniform float uHasMoonTex;
  uniform int uStyle; // 0=luna,1=rocky,2=io,3=europa,4=ganymede,5=callisto,6=icy,7=titan,8=iapetus,9=triton,10=charon,11=spongy,12=dark_icy,13=asteroid_moon
  uniform vec3 uBaseColor;
  uniform vec3 uSecondaryColor;
  uniform vec3 uAtmoColor;
  uniform float uHasAtmo;
  uniform vec3 uSunDir;
  uniform vec3 uParentCenterRel;
  uniform float uParentRadius;

  varying vec2 vUv;
  varying vec3 vLocalDir;
  varying vec3 vRelPos;
  varying vec3 vWorldNormal;
  varying vec3 vLocalEast;
  varying vec3 vLocalNorth;
  varying vec3 vWorldEast;
  varying vec3 vWorldNorth;

  #include <logdepthbuf_pars_fragment>

  ${un}

  float moonTexHeight(vec2 uv) {
    vec3 c = texture2D(uMoonMap, vec2(fract(uv.x), clamp(uv.y, 0.002, 0.998))).rgb;
    return dot(c, vec3(0.299, 0.587, 0.114));
  }

  void main() {
    vec3 n = normalize(vWorldNormal);
    vec3 sunDir = normalize(uSunDir);
    vec3 viewDir = normalize(-vRelPos);
    vec3 p = normalize(vLocalDir);

    vec3 albedo;
    vec3 surfN = n;

    if (uHasMoonTex > 0.5) {
      albedo = pow(srgbToLinear(texture2D(uMoonMap, vUv).rgb), vec3(1.05));
      float texBump = uStyle == 7 ? 0.18 : 1.95;
      if (texBump > 0.05) {
        vec3 worldUp = abs(n.y) > 0.99 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
        vec3 east = normalize(cross(worldUp, n));
        vec3 north = normalize(cross(n, east));
        vec2 eps = vec2(1.0 / 2048.0, 1.0 / 1024.0);
        float dx = moonTexHeight(vUv + vec2(eps.x, 0.0)) - moonTexHeight(vUv - vec2(eps.x, 0.0));
        float dy = moonTexHeight(vUv + vec2(0.0, eps.y)) - moonTexHeight(vUv - vec2(0.0, eps.y));
        surfN = normalize(n - east * (dx * texBump) - north * (dy * texBump));
      }
    } else {
      vec3 lE = normalize(vLocalEast);
      vec3 lN = normalize(vLocalNorth);
      vec3 wE = normalize(vWorldEast);
      vec3 wN = normalize(vWorldNorth);

      float f1 = fbm3(p * 4.2);
      float f2 = fbm3(p * 12.0 + vec3(4.2, -3.1, 2.7));
      float fGrit = noise3(p * 48.0 + vec3(3.1, -7.2, 4.9));
      float ridge = ridged3(p * 6.5 + vec3(f1 * 0.6));
      vec3 crA = impactCraterField(p * 4.2, 0.48, 0.44);
      vec3 crB = impactCraterField(p * 11.5 + vec3(2.3, -4.1, 3.7), 0.54, 0.26);
      float rimM = clamp(crA.y * 0.72 + crB.y * 0.50, 0.0, 1.0);
      float cavAO = clamp(crA.z * mix(0.72, 1.0, crB.z), 0.42, 1.0);

      vec3 cA = srgbToLinear(uBaseColor);
      vec3 cB = srgbToLinear(uSecondaryColor);

      if (uStyle == 2) {
        float caldera = smoothstep(0.68, 0.84, noise3(p * 10.0));
        albedo = mix(cA, cB, smoothstep(0.35, 0.72, f1));
        albedo = mix(albedo, vec3(0.06, 0.04, 0.03), caldera * 0.78);
      } else if (uStyle == 3) {
        float ridgeA = abs(noise3(p * 9.0 + vec3(f1 * 1.4)) - 0.5);
        float ridgeB = abs(noise3(p * 15.0 + vec3(-f2 * 1.1)) - 0.5);
        float cracks = (1.0 - smoothstep(0.0, 0.045, ridgeA)) + (1.0 - smoothstep(0.0, 0.032, ridgeB)) * 0.7;
        albedo = mix(cA, cB, clamp(cracks * 0.72, 0.0, 0.85));
      } else if (uStyle == 7) {
        float band = 0.5 + 0.5 * sin(p.y * 10.0 + f1 * 2.5);
        albedo = mix(cB, cA, 0.35 + 0.65 * band);
      } else if (uStyle == 8) {
        float hemi = smoothstep(-0.22, 0.26, p.x + (f1 - 0.5) * 0.38);
        albedo = mix(cB, cA, hemi);
      } else if (uStyle == 9) {
        float polarCap = smoothstep(-0.15, 0.45, -p.y + (f1 - 0.5) * 0.35);
        albedo = mix(cB, cA, mix(f2, 1.0, polarCap * 0.72));
      } else if (uStyle == 10) {
        // Charon: icy gray plains + iconic reddish Mordor Macula north polar cap
        float mordor = smoothstep(0.45, 0.82, p.y + (f1 - 0.5) * 0.28);
        albedo = mix(cA * (0.8 + 0.3 * f2), cB, mordor * 0.85);
      } else if (uStyle == 11) {
        // Hyperion (NASA Cassini PDS): deep cellular sponge-like cavities with dark organic pit bottoms
        float sponge1 = voronoiCrater(p * 8.5);
        float sponge2 = voronoiCrater(p * 17.0 + vec3(3.1, -2.4, 4.7));
        float pitMask = smoothstep(0.16, 0.44, sponge1 * 0.65 + sponge2 * 0.35);
        albedo = mix(cB * 0.48, cA * 1.18, pitMask);
        albedo = mix(albedo, cA * 1.38, smoothstep(0.42, 0.66, sponge1) * 0.45);
        albedo *= 0.86 + 0.26 * fGrit;
      } else if (uStyle == 12) {
        // Dark Icy Moons (Umbriel, Oberon, Phoebe, Proteus, Dysnomia): charcoal crust with crisp bright fresh-ice crater rims
        albedo = mix(cB, cA, smoothstep(0.22, 0.78, f1 * 0.55 + f2 * 0.30 + ridge * 0.15));
        albedo = mix(albedo, vec3(0.86, 0.90, 0.96), rimM * 0.68);
        albedo *= (0.84 + 0.28 * fGrit) * mix(0.65, 1.06, cavAO);
      } else if (uStyle == 13) {
        // Small Irregular / Asteroid Moons (Amalthea, Thebe, Himalia, Dactyl, Dimorphos, Phobos/Deimos fallback): cratered boulder-strewn rock!
        vec2 bM = rubbleBoulderLayer(p * 15.0, 0.58);
        albedo = mix(cB, cA, clamp(f1 * 0.45 + f2 * 0.28 + ridge * 0.27, 0.0, 1.0));
        albedo = mix(albedo, cA * 1.42, clamp(rimM * 0.52 + smoothstep(0.14, 0.52, bM.x) * 0.45, 0.0, 0.88));
        albedo *= (0.82 + 0.32 * fGrit) * mix(0.58, 1.08, cavAO);
      } else {
        albedo = mix(cB, cA, smoothstep(0.24, 0.76, f1 * 0.58 + f2 * 0.28 + ridge * 0.14));
        albedo = mix(albedo, cA * 1.32, rimM * (uStyle == 5 ? 0.62 : 0.34));
        albedo *= (0.86 + 0.24 * fGrit) * mix(0.68, 1.05, cavAO);
      }

      float eps = 0.013;
      vec3 px = normalize(p + lE * eps);
      vec3 py = normalize(p + lN * eps);
      float h0 = crA.x * 0.52 + crB.x * 0.30 + ridge * 0.20 + f2 * 0.16 + fGrit * 0.09;
      float hX =
        impactCraterField(px * 4.2, 0.48, 0.44).x * 0.52 +
        impactCraterField(px * 11.5 + vec3(2.3, -4.1, 3.7), 0.54, 0.26).x * 0.30 +
        ridged3(px * 6.5 + vec3(f1 * 0.6)) * 0.20 +
        fbm3(px * 12.0 + vec3(4.2, -3.1, 2.7)) * 0.16 +
        noise3(px * 48.0 + vec3(3.1, -7.2, 4.9)) * 0.09;
      float hY =
        impactCraterField(py * 4.2, 0.48, 0.44).x * 0.52 +
        impactCraterField(py * 11.5 + vec3(2.3, -4.1, 3.7), 0.54, 0.26).x * 0.30 +
        ridged3(py * 6.5 + vec3(f1 * 0.6)) * 0.20 +
        fbm3(py * 12.0 + vec3(4.2, -3.1, 2.7)) * 0.16 +
        noise3(py * 48.0 + vec3(3.1, -7.2, 4.9)) * 0.09;
      float bumpAmt = uStyle == 7 ? 0.25 : uStyle == 11 ? 4.4 : uStyle == 13 ? 4.8 : 3.2;
      surfN = normalize(n - wE * clamp((hX - h0) * bumpAmt, -0.85, 0.85) - wN * clamp((hY - h0) * bumpAmt, -0.85, 0.85));
    }

    float ndlMacro = dot(n, sunDir);
    float ndl = max(0.0, dot(surfN, sunDir));
    float ndv = max(0.02, dot(n, viewDir));
    float lommel = ndl / (ndl + ndv * 0.62 + 0.001);
    float roughDiff = mix(ndl, lommel * 1.18, 0.45);
    float terminator = smoothstep(-0.03, 0.09, ndlMacro);

    // Real parent-planet eclipse umbra shadow
    vec3 relPos = vRelPos - uParentCenterRel;
    float proj = dot(relPos, sunDir);
    float eclipse = 1.0;
    vec3 eclipseTint = vec3(1.0);
    if (proj < 0.0 && uParentRadius > 0.0001) {
      float perp = length(relPos - sunDir * proj);
      float umbra = smoothstep(uParentRadius * 0.92, uParentRadius * 1.04, perp);
      eclipse = mix(0.05, 1.0, umbra);
      eclipseTint = mix(vec3(1.2, 0.34, 0.12), vec3(1.0), umbra);
    }

    vec3 solarLight = vec3(1.56, 1.50, 1.42) * eclipseTint * eclipse;
    vec3 hdr = albedo * (vec3(0.003, 0.004, 0.008) + solarLight * roughDiff * terminator);

    if (uHasAtmo > 0.5) {
      float rim = pow(1.0 - ndv, 3.0);
      hdr += uAtmoColor * rim * (0.04 + 0.72 * smoothstep(-0.18, 0.38, ndlMacro));
    }

    vec3 outCol = linearToSrgb(acesFilm(hdr));
    outCol += screenDither(gl_FragCoord.xy) / 255.0;
    gl_FragColor = vec4(clamp(outCol, 0.0, 1.0), 1.0);
    #include <logdepthbuf_fragment>
  }
`,xn=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  varying vec3 vRelPos;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vRelPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,Sn=`
  precision highp float;

  uniform sampler2D uTileMap;
  uniform vec3 uSunDir;
  uniform float uOpacity;
  uniform float uCloseupLift;
  uniform float uIsEarth;
  uniform float uIsMoonStyle;
  uniform vec3 uTint;
  uniform vec3 uAtmoColor;
  uniform float uAtmoStrength;

  varying vec2 vUv;
  varying vec3 vRelPos;
  varying vec3 vWorldNormal;

  #include <logdepthbuf_pars_fragment>

  ${un}

  float tileLuma(vec2 uv) {
    vec3 c = texture2D(uTileMap, clamp(uv, vec2(0.004), vec2(0.996))).rgb;
    return dot(c, vec3(0.299, 0.587, 0.114));
  }

  void main() {
    if (uOpacity <= 0.005) discard;

    vec4 texSample = texture2D(uTileMap, vUv);
    float alpha = clamp(uOpacity * texSample.a, 0.0, 1.0);
    if (alpha <= 0.005) discard;

    vec3 n = normalize(vWorldNormal);
    vec3 sunDir = normalize(uSunDir);
    vec3 viewDir = normalize(-vRelPos);

    vec3 albedo = srgbToLinear(texSample.rgb) * uTint;

    if (uIsEarth > 0.5) {
      float luma = dot(albedo, vec3(0.2126, 0.7152, 0.0722));
      albedo = mix(vec3(luma), albedo, 1.08);
    } else {
      float luma = dot(albedo, vec3(0.2126, 0.7152, 0.0722));
      albedo = mix(vec3(luma), albedo, 1.10);
    }

    vec3 surfN = n;
    if (uIsEarth < 0.5) {
      // Crisp micro-crater Sobel relief on NASA Trek planetary & moon tiles
      vec3 worldUp = abs(n.y) > 0.99 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
      vec3 east = normalize(cross(worldUp, n));
      vec3 north = normalize(cross(n, east));
      float eps = 1.0 / 256.0;
      float dx = tileLuma(vUv + vec2(eps, 0.0)) - tileLuma(vUv - vec2(eps, 0.0));
      float dy = tileLuma(vUv + vec2(0.0, eps)) - tileLuma(vUv - vec2(0.0, eps));
      float bump = uIsMoonStyle > 0.5 ? 1.55 : 1.35;
      surfN = normalize(n - east * (dx * bump) - north * (dy * bump));
    }

    float ndlMacro = dot(n, sunDir);
    float ndl = max(0.0, dot(surfN, sunDir));
    float terminator = smoothstep(-0.04, 0.11, ndlMacro);

    vec3 sunCol = vec3(1.50, 1.45, 1.38);
    // From orbit preserve true dark night side; when zoomed down to surface/city level lift ambient gently so inspection works anywhere
    vec3 baseAmbient = vec3(0.0025, 0.0036, 0.0068);
    vec3 closeupAmbient = vec3(0.58, 0.62, 0.68) * uCloseupLift;
    float diffuseScale = mix(1.0, 0.68, uCloseupLift);
    vec3 hdr = albedo * (baseAmbient + closeupAmbient + sunCol * ndl * terminator * diffuseScale);

    // Subtle Rayleigh horizon haze at medium orbital altitudes (fades smoothly at street zoom)
    float effAtmo = uAtmoStrength * (1.0 - uCloseupLift * 0.72);
    if (effAtmo > 0.01) {
      float ndv = max(0.0, dot(n, viewDir));
      float rim = pow(1.0 - ndv, 3.8);
      float dayRim = smoothstep(-0.16, 0.36, ndlMacro);
      hdr += uAtmoColor * rim * (0.015 + dayRim * 0.62) * effAtmo;
    }

    vec3 outCol = linearToSrgb(acesFilm(hdr));
    outCol += screenDither(gl_FragCoord.xy) / 255.0;
    gl_FragColor = vec4(clamp(outCol, 0.0, 1.0), alpha);
    #include <logdepthbuf_fragment>
  }
`,Cn=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vNormalView;
  varying vec3 vLocalDir;

  void main() {
    vLocalDir = normalize(position);
    vNormalView = normalize(normalMatrix * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,wn=`
  precision highp float;
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uTime;

  varying vec3 vNormalView;
  varying vec3 vLocalDir;

  #include <logdepthbuf_pars_fragment>

  float hash31c(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3c(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31c(i), hash31c(i + vec3(1, 0, 0)), f.x),
          mix(hash31c(i + vec3(0, 1, 0)), hash31c(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash31c(i + vec3(0, 0, 1)), hash31c(i + vec3(1, 0, 1)), f.x),
          mix(hash31c(i + vec3(0, 1, 1)), hash31c(i + vec3(1, 1, 1)), f.x), f.y),
      f.z
    );
  }

  void main() {
    // Ethereal radial sublimating coma that feathers cleanly to zero well before the shell edge
    float nz = max(0.0, abs(vNormalView.z));
    float edgeFeather = smoothstep(0.18, 0.72, nz);
    float viewCore = pow(nz, 4.4) * edgeFeather;
    float jet = 0.72 + 0.28 * noise3c(vLocalDir * 4.5 - vec3(uTime * 0.10, uTime * 0.07, 0.0));
    float alpha = clamp(viewCore * jet * uIntensity * 0.34, 0.0, 0.38);
    if (alpha < 0.003) discard;
    vec3 col = uColor * (0.72 + 0.40 * viewCore);
    gl_FragColor = vec4(col, alpha);
    #include <logdepthbuf_fragment>
  }
`,Tn=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,En=`
  precision highp float;
  uniform vec3 uIonColor;
  uniform vec3 uDustColor;
  uniform float uIntensity;
  uniform float uTime;

  varying vec2 vUv;

  #include <logdepthbuf_pars_fragment>

  float hash21t(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise2t(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21t(i);
    float b = hash21t(i + vec2(1.0, 0.0));
    float c = hash21t(i + vec2(0.0, 1.0));
    float d = hash21t(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    // vUv.y: 0 at comet nucleus -> 1 at far anti-solar tip; vUv.x: 0..1 across width (0.5 = axis)
    float along = clamp(vUv.y, 0.0, 1.0);
    float across = (vUv.x - 0.5) * 2.0;

    // Straight narrow bluish plasma/ion tail with delicate solar-wind filaments
    float ionHalfW = mix(0.11, 0.28, along);
    float ionProfile = exp(-pow(across / ionHalfW, 2.0));
    float ionStreamers = 0.58 + 0.42 * noise2t(vec2(across * 11.0, along * 5.5 - uTime * 0.42));
    float ionMask = ionProfile * ionStreamers * smoothstep(0.0, 0.09, along) * pow(1.0 - along, 1.45);

    // Broader gently curved warm dust tail trailing softly off-axis
    float dustShift = across - 0.28 * along * along;
    float dustHalfW = mix(0.22, 0.66, along);
    float dustProfile = exp(-pow(dustShift / dustHalfW, 2.0));
    float dustNoise = 0.68 + 0.32 * noise2t(vec2(dustShift * 5.0 + 3.1, along * 3.0 - uTime * 0.16));
    float dustMask = dustProfile * dustNoise * smoothstep(0.0, 0.11, along) * pow(1.0 - along, 1.70);

    vec3 col = uIonColor * ionMask * 0.72 + uDustColor * dustMask * 0.58;
    float alpha = clamp((ionMask * 0.46 + dustMask * 0.36) * uIntensity, 0.0, 0.56);
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(col, alpha);
    #include <logdepthbuf_fragment>
  }
`;function Dn(e,t,n,r,i){if(r<=.001)return{x:e,y:t,z:n};let a=1+r*.65,o=1-r*.35,s=1-r*.15,c=1+r*.32*(Math.sin(e*4.2+i)*Math.cos(t*3.8-i*.7)+.5*Math.sin(n*6.5+i*1.3));return{x:e*a*c,y:t*o*c,z:n*s*c}}var On={earth:{id:`earth`,projection:`mercator`,minZoom:3,maxZoom:16,minAltRatio:16e-5,triggerAltRatio:1.05,isEarth:!0,isMoonStyle:!1,atmoColor:[.22,.56,1],atmoStrength:.92,tileUrl:(e,t,n)=>`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${e}/${n}/${t}`},luna:{id:`luna`,projection:`equirect`,minZoom:2,maxZoom:8,minAltRatio:.014,triggerAltRatio:1.25,isEarth:!1,isMoonStyle:!0,atmoColor:[0,0,0],atmoStrength:0,tileUrl:(e,t,n)=>`https://trek.nasa.gov/tiles/Moon/EQ/LRO_WAC_Mosaic_Global_303ppd_v02/1.0.0/default/default028mm/${e}/${n}/${t}.jpg`},venus:{id:`venus`,projection:`equirect`,minZoom:2,maxZoom:10,minAltRatio:.004,triggerAltRatio:1.15,isEarth:!1,isMoonStyle:!1,tint:[1.18,.78,.36],atmoColor:[.96,.76,.44],atmoStrength:.62,tileUrl:(e,t,n)=>`https://trek.nasa.gov/tiles/Venus/EQ/Venus_Magellan_LeftLook_mosaic_global_75m/1.0.0/default/default028mm/${e}/${n}/${t}.png`},mars:{id:`mars`,projection:`equirect`,minZoom:2,maxZoom:7,minAltRatio:.03,triggerAltRatio:1.25,isEarth:!1,isMoonStyle:!1,atmoColor:[.92,.52,.3],atmoStrength:.34,tileUrl:(e,t,n)=>`https://trek.nasa.gov/tiles/Mars/EQ/Mars_Viking_MDIM21_ClrMosaic_global_232m/1.0.0/default/default028mm/${e}/${n}/${t}.jpg`},mercury:{id:`mercury`,projection:`equirect`,minZoom:2,maxZoom:7,minAltRatio:.03,triggerAltRatio:1.25,isEarth:!1,isMoonStyle:!0,atmoColor:[0,0,0],atmoStrength:0,tileUrl:(e,t,n)=>`https://trek.nasa.gov/tiles/Mercury/EQ/Mercury_MESSENGER_MDIS_Basemap_BDR_Mosaic_Global_166m/1.0.0/default/default028mm/${e}/${n}/${t}.jpg`},ceres:{id:`ceres`,projection:`equirect`,minZoom:2,maxZoom:5,minAltRatio:.13,triggerAltRatio:1.35,isEarth:!1,isMoonStyle:!0,atmoColor:[0,0,0],atmoStrength:0,tileUrl:(e,t,n)=>`https://trek.nasa.gov/tiles/Ceres/EQ/Ceres_Dawn_FC_HAMO_ClrShade_DLR_Global_60ppd_Oct2016/1.0.0/default/default028mm/${e}/${n}/${t}.jpg`}},kn=new ct,An=new V,jn=new V;function Mn(e,t,n,r,i,a=0,o=0){let s,c,l,u,d=0,f=0;if(e===`mercator`){let e=1<<n;s=r/e*360-180,c=(r+1)/e*360-180,d=i/e,f=(i+1)/e,l=tn(d),u=tn(f)}else{let e=2<<n,t=1<<n;s=r/e*360-180,c=(r+1)/e*360-180,l=90-i/t*180,u=90-(i+1)/t*180}let p=(c-s)*.0025,m=(l-u)*.0025,h=(f-d)*.0025,g=s-p,_=c+p,v=(l+u)*.5,y=(s+c)*.5,b=t*(1+(a>.001?.006:n<=3?85e-5:n<=5?18e-5:18e-6)),x=Qt(v,y),S=Dn(x.x,x.y,x.z,a,o),C={x:S.x*b,y:S.y*b,z:S.z*b},w=n<=3?20:n<=6?10:6,T=w+1,E=T*T,D=new Float32Array(E*3),O=new Float32Array(E*3),k=new Float32Array(E*2),A=0,j=0;for(let t=0;t<=w;t++){let n=t/w,r;r=e===`mercator`?tn(K(d-h+n*(f-d+h*2),0,1)):K(l+m-n*(l-u+m*2),-89.95,89.95);for(let e=0;e<=w;e++){let t=e/w,i=g+t*(_-g),s=Qt(r,i),c=Dn(s.x,s.y,s.z,a,o);D[A]=c.x*b-C.x,D[A+1]=c.y*b-C.y,D[A+2]=c.z*b-C.z,O[A]=s.x,O[A+1]=s.y,O[A+2]=s.z,A+=3,k[j]=t,k[j+1]=1-n,j+=2}}let M=[];for(let e=0;e<w;e++)for(let t=0;t<w;t++){let n=e*T+t,r=n+1,i=n+T,a=i+1;M.push(n,i,r,r,i,a)}let N=new Ue;return N.setAttribute(`position`,new Ve(D,3)),N.setAttribute(`normal`,new Ve(O,3)),N.setAttribute(`uv`,new Ve(k,2)),N.setIndex(M),a>.001&&N.computeVertexNormals(),{geometry:N,anchorLocal:C}}var Nn=class{constructor(e,t){this.cache=new Map,this.pendingReadyUploads=[],this.activeBodyId=null,this.frameCounter=0,this.inflightCount=0,this.newTilesThisFrame=0,this.maxNewTilesThisFrame=2,this.maxCacheEntries=110,this.maxConcurrentLoads=10,this.warmupMesh=null,this.disposed=!1,this.scene=e,this.maxAnisotropy=t;let n=new gt(1e-4,1e-4),r=new R({vertexShader:xn,fragmentShader:Sn,transparent:!0,depthTest:!0,depthWrite:!1,uniforms:{uTileMap:{value:null},uSunDir:{value:new V(-1,0,0)},uOpacity:{value:0},uCloseupLift:{value:0},uIsEarth:{value:1},uIsMoonStyle:{value:0},uTint:{value:new V(1,1,1)},uAtmoColor:{value:new B(.22,.56,1)},uAtmoStrength:{value:.92}}});r.customProgramCacheKey=()=>`solar_tile_patch_v1`;let i=new U(n,r);i.visible=!0,i.frustumCulled=!1,this.scene.add(i),this.warmupMesh=i}clearActive(){this.activeBodyId=null,this.warmupMesh?.visible&&(this.warmupMesh.visible=!1);for(let e of this.cache.values())e.mesh.visible=!1}update(e){let t=On[e.bodyId];if(!t||this.disposed)return this.clearActive(),0;let n=e.camWorld64.x-e.bodyWorld64.x,r=e.camWorld64.y-e.bodyWorld64.y,i=e.camWorld64.z-e.bodyWorld64.z,a=Math.max(1e-5,(Math.hypot(n,r,i)-e.bodyRadius)/e.bodyRadius),o=e.triggerOverride??t.triggerAltRatio;if(a>=o)return this.clearActive(),0;this.activeBodyId!==e.bodyId&&(this.evictOtherBodies(e.bodyId),this.activeBodyId=e.bodyId),this.frameCounter++,this.newTilesThisFrame=0,this.maxNewTilesThisFrame=e.deferNewTiles?1:2;let s=e.deferNewTiles?1:2,c=0;for(;c<s&&this.pendingReadyUploads.length>0;){let e=this.pendingReadyUploads.shift();if(this.disposed||!this.cache.has(e.entry.key))continue;let t=new We(e.img);t.colorSpace=``,t.wrapS=Re,t.wrapT=Re,t.minFilter=ot,t.magFilter=je,t.generateMipmaps=!0,t.anisotropy=Math.min(8,Math.max(1,this.maxAnisotropy)),t.needsUpdate=!0,e.entry.texture=t,e.entry.material.uniforms.uTileMap.value=t,e.entry.status=`ready`,c++}kn.copy(e.bodyQuat).invert(),An.set(n,r,i).normalize().applyQuaternion(kn);let{lat:l,lng:u}=$t(An.x,An.y,An.z),d=Math.max(1e-5,a-(t.surfaceAltOffset??0)),f=K(t.projection===`mercator`?Math.round(3.25-Math.log2(d)):Math.round(2.55-Math.log2(d)),t.minZoom,t.maxZoom),p=K((.2-d)/.18,0,1),m=K((o-a)/(o*.28),0,1),h=new Set,g=e.irregularity??0,_=e.irregularSeed??0,v=(n,r)=>{if(t.projection===`mercator`){let i=K(l,-Xt+.1,Xt-.1),a=1<<n,o=(Math.floor((Zt(u)+180)/360*a)%a+a)%a,s=K(Math.floor(en(i)*a),0,a-1);for(let i=0;i<=r;i++)for(let r=-i;r<=i;r++){let c=s+r;if(!(c<0||c>=a))for(let s=-i;s<=i;s++){if(Math.max(Math.abs(s),Math.abs(r))!==i)continue;let l=((o+s)%a+a)%a,u=`${t.id}:${n}:${l}:${c}`;h.add(u),this.touchOrCreateTile(t,e.bodyRadius,n,l,c,u,g,_)}}}else{let i=2<<n,a=1<<n,o=(Math.floor((Zt(u)+180)/360*i)%i+i)%i,s=K(Math.floor((90-l)/180*a),0,a-1);for(let c=0;c<=r;c++)for(let r=-c;r<=c;r++){let l=s+r;if(!(l<0||l>=a))for(let a=-c;a<=c;a++){if(Math.max(Math.abs(a),Math.abs(r))!==c)continue;let s=((o+a)%i+i)%i,u=`${t.id}:${n}:${s}:${l}`;h.add(u),this.touchOrCreateTile(t,e.bodyRadius,n,s,l,u,g,_)}}}},y=Math.max(t.minZoom,f-2);y<f&&v(y,1),v(f,f<=3?1:2);for(let t of this.cache.values()){if(!(h.has(t.key)&&t.status===`ready`)){t.mesh.visible=!1;continue}t.fade=Math.min(1,t.fade+e.dt*7.5),t.mesh.visible=!0,jn.set(t.anchorLocal.x,t.anchorLocal.y,t.anchorLocal.z).applyQuaternion(e.bodyQuat),t.mesh.position.set(e.bodyWorld64.x+jn.x-e.camWorld64.x,e.bodyWorld64.y+jn.y-e.camWorld64.y,e.bodyWorld64.z+jn.z-e.camWorld64.z),t.mesh.quaternion.copy(e.bodyQuat);let n=t.material.uniforms;n.uSunDir.value.copy(e.sunDir),n.uOpacity.value=t.fade*m,n.uCloseupLift.value=p}return this.pruneCache(),m}touchOrCreateTile(e,t,n,r,i,a,o,s){let c=this.cache.get(a);if(c){c.lastUsedFrame=this.frameCounter;return}if(this.inflightCount>=this.maxConcurrentLoads||this.newTilesThisFrame>=this.maxNewTilesThisFrame)return;this.newTilesThisFrame++;let{geometry:l,anchorLocal:u}=Mn(e.projection,t,n,r,i,o,s),d=e.tint??[1,1,1],f=new R({vertexShader:xn,fragmentShader:Sn,transparent:!0,depthTest:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-(2+n),polygonOffsetUnits:-(2+n),uniforms:{uTileMap:{value:null},uSunDir:{value:new V(-1,0,0)},uOpacity:{value:0},uCloseupLift:{value:0},uIsEarth:{value:+!!e.isEarth},uIsMoonStyle:{value:+!!e.isMoonStyle},uTint:{value:new V(d[0],d[1],d[2])},uAtmoColor:{value:new B(...e.atmoColor)},uAtmoStrength:{value:e.atmoStrength}}});f.customProgramCacheKey=()=>`solar_tile_patch_v1`;let p=new U(l,f);p.visible=!1,p.frustumCulled=!1,p.renderOrder=10+n,this.scene.add(p);let m=new Image;m.crossOrigin=`anonymous`,m.decoding=`async`;let h={key:a,bodyId:e.id,z:n,x:r,y:i,anchorLocal:u,mesh:p,geometry:l,material:f,texture:null,status:`loading`,fade:0,lastUsedFrame:this.frameCounter,img:m};this.cache.set(a,h),this.inflightCount++,m.onload=()=>{this.inflightCount=Math.max(0,this.inflightCount-1),h.img=null,!this.disposed&&this.cache.has(a)&&this.pendingReadyUploads.push({entry:h,img:m})},m.onerror=()=>{this.inflightCount=Math.max(0,this.inflightCount-1),h.img=null,h.status=`failed`},m.src=e.tileUrl(n,r,i)}evictOtherBodies(e){this.pendingReadyUploads=this.pendingReadyUploads.filter(t=>t.entry.bodyId===e);for(let[t,n]of this.cache.entries())n.bodyId!==e&&(this.disposeEntry(n),this.cache.delete(t))}pruneCache(){if(this.cache.size<=this.maxCacheEntries)return;let e=[...this.cache.values()].sort((e,t)=>e.lastUsedFrame-t.lastUsedFrame),t=this.cache.size-this.maxCacheEntries;for(let n=0;n<t;n++){let t=e[n];if(t.lastUsedFrame===this.frameCounter)break;this.disposeEntry(t),this.cache.delete(t.key)}}disposeEntry(e){e.img&&(e.img.onload=null,e.img.onerror=null,e.img.src=``,e.img=null,this.inflightCount=Math.max(0,this.inflightCount-1)),this.scene.remove(e.mesh),e.geometry.dispose(),e.material.dispose(),e.texture?.dispose()}dispose(){this.disposed=!0,this.pendingReadyUploads.length=0,this.warmupMesh&&=(this.scene.remove(this.warmupMesh),this.warmupMesh.geometry.dispose(),this.warmupMesh.material.dispose(),null);for(let e of this.cache.values())this.disposeEntry(e);this.cache.clear()}},Pn=`
  vec3 srgbToLinear(vec3 c) { return pow(max(c, vec3(0.0)), vec3(2.2)); }
  vec3 linearToSrgb(vec3 c) { return pow(max(c, vec3(0.0)), vec3(1.0 / 2.2)); }

  vec3 acesFilm(vec3 x) {
    float a = 2.51;
    float b = 0.03;
    float c = 2.43;
    float d = 0.59;
    float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  float screenDither(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  }
`,Fn=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vRelPos;

  void main() {
    vUv = uv;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vRelPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,In=`
  precision highp float;

  uniform sampler2D uStarMap;
  uniform sampler2D uDetailMap;
  uniform float uHasStarTex;
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vRelPos;

  #include <logdepthbuf_pars_fragment>

  ${Pn}

  void main() {
    vec3 n = normalize(vNormalWorld);
    vec3 v = normalize(-vRelPos);
    float ndv = clamp(dot(n, v), 0.0, 1.0);

    vec2 uvA = vec2(fract(vUv.x + uTime * 0.0022), vUv.y);
    vec2 uvB = vec2(fract(vUv.x * 1.5 - uTime * 0.0016), clamp(vUv.y * 1.15 - 0.075, 0.01, 0.99));

    vec3 sampleA = texture2D(uStarMap, uvA).rgb;
    vec3 sampleB = texture2D(uStarMap, uvB).rgb;

    // Dual-layer high-frequency boiling solar granulation cells (zero loops!)
    vec2 gUv1 = vUv * vec2(18.0, 9.0) + vec2(uTime * 0.016, -uTime * 0.006);
    vec2 gUv2 = vUv * vec2(38.0, 19.0) + vec2(-uTime * 0.011, uTime * 0.009);
    float gran1 = texture2D(uDetailMap, gUv1).a;
    float gran2 = texture2D(uDetailMap, gUv2).a;
    float granulation = gran1 * 0.60 + gran2 * 0.40;
    float microFilament = texture2D(uDetailMap, gUv1 * 0.90).g;

    float heat = mix(0.55, mix(sampleA.r, sampleB.r, 0.32), uHasStarTex);
    heat = clamp(heat + (granulation - 0.5) * 0.44, 0.0, 1.0);

    float flare = mix(0.10, max(sampleA.g, sampleB.g * 0.82), uHasStarTex);
    flare = clamp(flare * (0.68 + microFilament * 0.78), 0.0, 1.0);

    float spotMask = mix(0.92, sampleA.b, uHasStarTex);
    // Fine filamentary penumbral streaks around magnetic starspots
    spotMask = clamp(spotMask + (microFilament - 0.5) * 0.22 * (1.0 - spotMask), 0.0, 1.0);

    // Authentic M8V 2,566 K palette: deep crimson umbra -> ruby red -> fiery tangerine -> white-gold hot core
    vec3 umbraCol = vec3(0.20, 0.015, 0.006);
    vec3 crimsonCol = vec3(1.45, 0.20, 0.04);
    vec3 orangeCol = vec3(3.05, 0.88, 0.22);
    vec3 hotCoreCol = vec3(4.55, 2.30, 1.08);

    vec3 photosphere = mix(crimsonCol, orangeCol, smoothstep(0.14, 0.84, heat));
    photosphere = mix(photosphere, hotCoreCol, flare * 0.82);
    photosphere = mix(umbraCol, photosphere, mix(0.14, 1.0, spotMask));

    // Strong M-dwarf limb darkening + thin fiery crimson chromospheric rim right on the silhouette
    float limb = pow(ndv, 0.58);
    vec3 limbTint = mix(vec3(0.80, 0.11, 0.022), vec3(1.0), pow(ndv, 0.36));
    float chromoRim = pow(1.0 - ndv, 5.2) * (0.62 + 0.60 * microFilament);
    vec3 hdr = photosphere * limbTint * (0.42 + 0.88 * limb) + vec3(2.2, 0.35, 0.08) * chromoRim * 0.68;

    vec3 col = linearToSrgb(acesFilm(hdr));
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    #include <logdepthbuf_fragment>
  }
`,Ln=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vNormalWorld;
  varying vec3 vRelPos;

  void main() {
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vRelPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,Rn=`
  precision highp float;

  uniform float uTime;
  varying vec3 vNormalWorld;
  varying vec3 vRelPos;
  #include <logdepthbuf_pars_fragment>

  void main() {
    vec3 n = normalize(vNormalWorld);
    vec3 v = normalize(-vRelPos);
    float inward = clamp(abs(dot(n, v)), 0.0, 1.0);
    // Soft radial magnetic plasma plumes (no concentric banding, zero loops)
    float ang = atan(n.y, n.x);
    float streamers = 0.88 + 0.12 * sin(ang * 5.0 + uTime * 0.25) * cos(ang * 9.0 - uTime * 0.18);
    float pulse = (0.97 + 0.03 * sin(uTime * 1.4)) * streamers;
    float glow = pow(clamp(inward * 1.48, 0.0, 1.0), 3.1) * 1.04 * pulse;
    vec3 col = mix(vec3(0.86, 0.14, 0.03), vec3(1.50, 0.58, 0.19), pow(inward, 1.25)) * glow;
    gl_FragColor = vec4(col, clamp(glow, 0.0, 1.0));
    #include <logdepthbuf_fragment>
  }
`,zn=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float scaleX = length(vec3(modelMatrix[0][0], modelMatrix[0][1], modelMatrix[0][2]));
    float scaleY = length(vec3(modelMatrix[1][0], modelMatrix[1][1], modelMatrix[1][2]));
    mvCenter.xy += position.xy * vec2(scaleX, scaleY);
    gl_Position = projectionMatrix * mvCenter;
    #include <logdepthbuf_vertex>
  }
`,Bn=`
  precision highp float;
  uniform float uTime;
  varying vec2 vUv;
  #include <logdepthbuf_pars_fragment>

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float d = length(p);
    if (d > 1.0) discard;

    float core = exp(-d * d * 28.0) * 1.1;
    float halo = exp(-d * 4.4) * 0.42;
    float outer = pow(max(0.0, 1.0 - d), 3.0) * 0.16;

    float ang = atan(p.y, p.x);
    float rays = (0.85 + 0.15 * sin(ang * 6.0 + uTime * 0.25)) * exp(-d * 6.0) * 0.14;
    float intensity = core + halo + outer + rays;

    vec3 col = mix(vec3(0.92, 0.18, 0.05), vec3(1.0, 0.68, 0.34), clamp(core * 1.2 + halo * 0.6, 0.0, 1.0));
    gl_FragColor = vec4(col * intensity, clamp(intensity, 0.0, 1.0));
    #include <logdepthbuf_fragment>
  }
`,Vn=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  varying vec3 vRelPos;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vRelPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,Hn=`
  precision highp float;

  uniform sampler2D uAlbedoMap;
  uniform sampler2D uCloudsMap;
  uniform sampler2D uEmissiveMap;
  uniform sampler2D uDetailMap;
  uniform float uHasAlbedoTex;
  uniform float uHasClouds;
  uniform float uHasEmissive;
  uniform float uCloudOffset;
  uniform float uBumpStrength;
  uniform vec2 uTexelSize;
  uniform vec3 uDetailMix; // x = micro-rock relief, y = micro-crack contrast, z = micro-cloud wisp detail
  uniform vec3 uFallbackColor;
  uniform vec3 uSunDir;
  uniform vec3 uAtmoColor;
  uniform float uAtmoStrength;

  varying vec2 vUv;
  varying vec3 vRelPos;
  varying vec3 vWorldNormal;

  #include <logdepthbuf_pars_fragment>

  ${Pn}

  void main() {
    vec3 n = normalize(vWorldNormal);
    vec3 sunDir = normalize(uSunDir);
    vec3 viewDir = normalize(-vRelPos);
    float ndv = max(0.01, dot(n, viewDir));
    float ndlMacro = dot(n, sunDir);

    vec4 albSample = texture2D(uAlbedoMap, vUv);
    vec3 albedo = mix(srgbToLinear(uFallbackColor), srgbToLinear(albSample.rgb), uHasAlbedoTex);
    float waterMask = albSample.a * uHasAlbedoTex;

    // Dual-octave tiled micro-detail (8K-like crisp geology & clouds with ZERO loops!)
    vec2 detUv1 = vUv * vec2(18.0, 9.0);
    vec2 detUv2 = vUv * vec2(44.0, 22.0) + vec2(0.37, 0.19);
    vec4 det1 = texture2D(uDetailMap, detUv1);
    vec4 det2 = texture2D(uDetailMap, detUv2);

    float microRock = det1.r * 0.62 + det2.r * 0.38;
    float microCrack = det1.g * 0.60 + det2.g * 0.40;
    float landMask = 1.0 - waterMask;

    // Subtle geological micro-variation in albedo (rock scree, glacier fractures, strata)
    float grainMod = 1.0 + (microRock - 0.5) * 0.30 * uDetailMix.x * landMask * uHasAlbedoTex;
    float crackMod = 1.0 - smoothstep(0.68, 0.94, microCrack) * 0.24 * uDetailMix.y * landMask * uHasAlbedoTex;
    albedo *= grainMod * crackMod;

    // 4-tap macro Sobel bump + fine micro-detail bump normal (suppressed over liquid oceans)
    vec3 surfN = n;
    if (uHasAlbedoTex > 0.5 && uBumpStrength > 0.01) {
      vec3 upRef = abs(n.y) > 0.98 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
      vec3 east = normalize(cross(upRef, n));
      vec3 north = normalize(cross(n, east));
      vec2 du = vec2(uTexelSize.x, 0.0);
      vec2 dv = vec2(0.0, uTexelSize.y);
      vec3 lumaW = vec3(0.299, 0.587, 0.114);
      float hL = dot(texture2D(uAlbedoMap, vUv - du).rgb, lumaW);
      float hR = dot(texture2D(uAlbedoMap, vUv + du).rgb, lumaW);
      float hD = dot(texture2D(uAlbedoMap, vUv - dv).rgb, lumaW);
      float hU = dot(texture2D(uAlbedoMap, vUv + dv).rgb, lumaW);

      // High-frequency geological micro-normal from tiled detail texture
      float dStep = 1.0 / 256.0;
      float mR = texture2D(uDetailMap, detUv1 + vec2(dStep, 0.0)).r;
      float mU = texture2D(uDetailMap, detUv1 + vec2(0.0, dStep)).r;
      float mGx = (mR - det1.r) * 1.15 * uDetailMix.x;
      float mGy = (mU - det1.r) * 1.15 * uDetailMix.x;

      float bScale = uBumpStrength * (1.0 - waterMask * 0.96);
      surfN = normalize(
        n
        - east * ((hR - hL) * bScale + mGx * landMask)
        - north * ((hU - hD) * bScale + mGy * landMask)
      );
    }

    // Warm M8V Red-Dwarf Starlight (rich crimson-amber daylight balance)
    vec3 starLight = vec3(1.68, 1.25, 0.92);
    float ndl = max(0.0, dot(surfN, sunDir));
    float terminator = smoothstep(-0.05, 0.12, ndlMacro);

    float roughness = mix(0.86, 0.14, waterMask);
    float lommel = ndl / (ndl + ndv * 0.58 + 0.001);
    float diff = mix(ndl, lommel * 1.15, roughness * 0.38);

    // Optional atmospheric cloud deck + fine turbulent wispy cloud puffs + soft cloud drop shadows
    float cloudDensity = 0.0;
    float cloudShadow = 0.0;
    float cloudRelief = 1.0;
    vec3 cloudTint = vec3(0.95);
    if (uHasClouds > 0.5) {
      vec2 cUv = vec2(fract(vUv.x + uCloudOffset), vUv.y);
      vec4 cSample = texture2D(uCloudsMap, cUv);
      float cMicro = texture2D(uDetailMap, cUv * vec2(20.0, 10.0)).b;
      float cMicroFine = texture2D(uDetailMap, cUv * vec2(42.0, 21.0) + vec2(0.17, 0.61)).b;
      float wispMod = mix(1.0, 0.72 + 0.58 * (cMicro * 0.62 + cMicroFine * 0.38), uDetailMix.z);
      cloudDensity = clamp(cSample.a * wispMod, 0.0, 0.95);
      cloudTint = srgbToLinear(cSample.rgb);

      // Sunward cloud-top self-shadowing gives cumulus bands crisp 3D fluffiness
      vec2 sUv = vec2(fract(cUv.x + 0.0045), clamp(cUv.y - 0.0035, 0.005, 0.995));
      float sDens = texture2D(uCloudsMap, sUv).a;
      cloudShadow = sDens * 0.52;
      cloudRelief = clamp(1.0 + (cSample.a - sDens) * 0.85 + (cMicro - 0.5) * 0.20 * uDetailMix.z, 0.76, 1.24);
    }

    float surfShadow = 1.0 - cloudShadow * (1.0 - cloudDensity * 0.58);
    vec3 surfaceHdr = albedo * (vec3(0.004, 0.003, 0.005) + starLight * diff * terminator * surfShadow);

    // Crisp Fresnel specular sun glint across open liquid oceans (with tiny wind-ripple shimmer)
    if (waterMask > 0.02) {
      vec3 halfVec = normalize(sunDir + viewDir);
      float ripple = 0.86 + 0.28 * det2.r;
      float specPow = mix(44.0, 124.0, waterMask);
      float spec = pow(max(0.0, dot(surfN, halfVec)), specPow) * waterMask * terminator * surfShadow * ripple;
      float fresnel = mix(0.04, 1.0, pow(1.0 - ndv, 4.0));
      surfaceHdr += starLight * spec * (0.58 + 0.98 * fresnel) * (1.0 - cloudDensity * 0.85);
    }

    // Blend luminous atmospheric cloud deck on top of surface
    if (cloudDensity > 0.01) {
      float cloudDiff = max(0.0, dot(n, sunDir));
      float cloudWrap = smoothstep(-0.14, 0.22, ndlMacro);
      vec3 cloudHdr = cloudTint * cloudRelief * (vec3(0.005, 0.004, 0.006) + starLight * (0.14 + 0.92 * cloudDiff) * cloudWrap);
      surfaceHdr = mix(surfaceHdr, cloudHdr, cloudDensity);
    }

    // Volcanic lava thermal emission sharpened with incandescent spiderweb micro-fissures (TRAPPIST-1 b)
    if (uHasEmissive > 0.5) {
      vec3 lava = texture2D(uEmissiveMap, vUv).rgb;
      float microVein = 0.72 + 0.68 * smoothstep(0.45, 0.90, microCrack);
      surfaceHdr += lava * microVein * vec3(2.45, 1.58, 0.88);
    }

    // Physically-inspired Rayleigh atmospheric halo + warm red-dwarf sunset terminator glow
    if (uAtmoStrength > 0.01) {
      float rim = pow(1.0 - ndv, 3.6);
      float dayRim = smoothstep(-0.18, 0.38, ndlMacro);
      float sunsetBand = exp(-pow((ndlMacro - 0.02) * 5.2, 2.0));
      vec3 atmoLin = srgbToLinear(uAtmoColor);
      vec3 sunsetCol = vec3(1.18, 0.36, 0.14);
      surfaceHdr += atmoLin * rim * (0.018 + dayRim * 0.72) * uAtmoStrength;
      surfaceHdr += sunsetCol * rim * sunsetBand * 0.44 * uAtmoStrength;
    }

    vec3 outCol = linearToSrgb(acesFilm(surfaceHdr));
    outCol += screenDither(gl_FragCoord.xy) / 255.0;
    gl_FragColor = vec4(clamp(outCol, 0.0, 1.0), 1.0);
    #include <logdepthbuf_fragment>
  }
`,Un=new Uint8Array(512),Wn=new Float32Array(256);(function(){let e=0x9e3779b9,t=()=>e=Math.imul(e,1664525)+0x3c6ef35f>>>0,n=new Uint8Array(256);for(let e=0;e<256;e++)n[e]=e,Wn[e]=(t()&0xffffff)/16777216;for(let e=255;e>0;e--){let r=t()%(e+1),i=n[e];n[e]=n[r],n[r]=i}for(let e=0;e<512;e++)Un[e]=n[e&255]})();function Gn(e){return e<=0?0:e>=1?1:e}function q(e,t,n){let r=Gn((n-e)/(t-e));return r*r*(3-2*r)}function J(e,t,n){return e+(t-e)*n}function Kn(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=Math.floor(n),o=e-r,s=t-i,c=n-a,l=o*o*(3-2*o),u=s*s*(3-2*s),d=c*c*(3-2*c),f=r&255,p=i&255,m=a&255,h=Un[f],g=Un[f+1],_=Un[h+p],v=Un[g+p],y=Un[h+p+1],b=Un[g+p+1],x=Wn[Un[_+m]],S=Wn[Un[v+m]],C=Wn[Un[y+m]],w=Wn[Un[b+m]],T=Wn[Un[_+m+1]],E=Wn[Un[v+m+1]],D=Wn[Un[y+m+1]],O=Wn[Un[b+m+1]],k=x+(S-x)*l,A=C+(w-C)*l,j=T+(E-T)*l,M=D+(O-D)*l,N=k+(A-k)*u;return N+(j+(M-j)*u-N)*d}function qn(e,t,n,r){let i=e*n,a=t*n,o=Math.floor(i),s=Math.floor(a),c=i-o,l=a-s,u=c*c*(3-2*c),d=l*l*(3-2*l),f=(o%n+n)%n,p=(f+1)%n,m=(s%n+n)%n,h=(m+1)%n,g=Wn[Un[Un[f+r&255]+m&255]],_=Wn[Un[Un[p+r&255]+m&255]],v=Wn[Un[Un[f+r&255]+h&255]],y=Wn[Un[Un[p+r&255]+h&255]],b=g+(_-g)*u;return b+(v+(y-v)*u-b)*d}function Jn(e,t,n){let r=.5*Kn(e,t,n),i=e*2.05+11.3,a=t*2.05+23.9,o=n*2.05+7.7;return r+=.25*Kn(i,a,o),i=i*2.05+11.3,a=a*2.05+23.9,o=o*2.05+7.7,r+=.125*Kn(i,a,o),r*1.1428}function Yn(e,t,n){let r=.5*Kn(e,t,n),i=e*2.04+17.1,a=t*2.04+31.7,o=n*2.04+13.3;return r+=.25*Kn(i,a,o),i=i*2.04+17.1,a=a*2.04+31.7,o=o*2.04+13.3,r+=.125*Kn(i,a,o),i=i*2.04+17.1,a=a*2.04+31.7,o=o*2.04+13.3,r+=.0625*Kn(i,a,o),r*1.0666}function Xn(e,t,n){let r=1-Math.abs(Kn(e,t,n)*2-1),i=.54*r*r,a=e*2.12+19.3,o=t*2.12-14.7,s=n*2.12+9.1;return r=1-Math.abs(Kn(a,o,s)*2-1),i+=.27*r*r,a=a*2.12+19.3,o=o*2.12-14.7,s=s*2.12+9.1,r=1-Math.abs(Kn(a,o,s)*2-1),i+=.135*r*r}function Zn(e,t){let n=(Math.floor(e*99991)^0x517cc1b7)>>>0,r=()=>(n=Math.imul(n,1664525)+0x3c6ef35f>>>0,n/4294967296),i=[];for(let e=0;e<t;e++){let e=r()*2-1,t=r()*Math.PI*2,n=Math.sqrt(Math.max(0,1-e*e)),a=Math.cos(t)*n,o=e,s=Math.sin(t)*n,c=.018+r()**3.2*.21,l=r()>.84&&c<.11;i.push({cx:a,cy:o,cz:s,invR:1/c,cosOuter:Math.cos(c*(l?2.1:1.25)),depth:.34+r()*.5,hasPeak:c>.095,ejectaBright:l?.38+r()*.42:0,rayFreq:5+Math.floor(r()*7),rayPhase:r()*Math.PI*2})}return i}function Qn(e,t,n,r,i,a){let o=0,s=0;for(let a=0;a<i.length;a++){let c=i[a],l=e*c.cx+t*c.cy+n*c.cz;if(l<c.cosOuter)continue;let u=Math.sqrt(Math.max(0,2*(1-l)))*c.invR*(1+(r-.5)*.13);if(u<.9){let e=-(1-(u/.9)**3.2)*.48*c.depth;if(c.hasPeak&&u<.24){let t=1-u/.24;e+=t*t*.26*c.depth}o+=e}else if(u<1.12){let e=(u-.9)/.22,t=Math.sin(e*Math.PI)*(1-e*.45);o+=t*.34*c.depth,c.ejectaBright>0&&(s+=t*c.ejectaBright*.65)}else if(c.ejectaBright>0&&u<2.05){let r=(u-1.12)/.93,i=e-c.cx,a=t-c.cy,o=n-c.cz,l=.5+.5*Math.sin(Math.atan2(a,i+o*.7)*c.rayFreq+c.rayPhase);s+=(1-r)**1.8*l**2.4*c.ejectaBright*.58}}a.height=o,a.ejecta=Gn(s)}function $n(e,t,n,r,i=!1){let a=new Xe(e,t,n,tt);return a.colorSpace=``,a.flipY=!1,a.wrapS=wt,a.wrapT=i?wt:Re,a.minFilter=ot,a.magFilter=je,a.generateMipmaps=!0,a.anisotropy=Math.min(8,Math.max(1,r)),a.needsUpdate=!0,a}function er(e,t,n,r,i,a){e[t]=Gn(n)*255+.5|0,e[t+1]=Gn(r)*255+.5|0,e[t+2]=Gn(i)*255+.5|0,e[t+3]=Gn(a)*255+.5|0}function tr(e=4,t=256){let n=new Uint8Array(t*t*4);for(let e=0;e<t;e++){let r=(e+.5)/t,i=e*t*4;for(let e=0;e<t;e++){let a=(e+.5)/t,o=qn(a,r,12,11),s=qn(a,r,24,37),c=qn(a,r,48,73),l=o*.54+s*.3+c*.16,u=1-Math.abs(qn(a+o*.04,r-s*.04,8,91)*2-1),d=1-Math.abs(qn(a-s*.03,r+o*.03,18,137)*2-1),f=1-Math.abs(qn(a,r,36,193)*2-1),p=Gn(u*u*.52+d*d*.32+f*f*.16),m=qn(a+s*.05,r+o*.05,6,157),h=qn(a-o*.03,r+s*.03,14,211),g=qn(a,r,28,43),_=m*.52+h*.32+g*.16,v=1-Math.abs(qn(a,r,14,59)*2-1),y=1-Math.abs(qn(a+.07,r-.05,28,107)*2-1),b=qn(a,r,56,163),x=Gn(v**.72*.56+y**.85*.28+b*.16);er(n,i+e*4,l,p,_,x)}}return $n(n,t,t,e,!0)}function nr(e=4,t=512,n=256){let r=new Uint8Array(t*n*4),i=new Float32Array(t),a=new Float32Array(t);for(let e=0;e<t;e++){let n=(e+.5)/t*Math.PI*2;i[e]=Math.cos(n),a[e]=Math.sin(n)}for(let e=0;e<n;e++){let o=(1-(e+.5)/n)*Math.PI,s=Math.sin(o),c=Math.cos(o),l=e*t*4;for(let e=0;e<t;e++){let t=-i[e]*s,n=a[e]*s,o=Jn(t*3.8+1.4,c*3.8-.8,n*3.8+2.2)*1.35,u=Yn(t*7.6+o,c*7.6-o*.72,n*7.6+o*.88),d=Xn(t*16.5+o*.65,c*16.5-o*.5,n*16.5+o*.65),f=Jn(t*3.1+3.7,c*3.1-2.1,n*3.1+6.4),p=q(.24,.35,f),m=q(.3,.48,f),h=p*.65+m*.35,g=Math.exp(-(((f-.45)*9.5)**2)),_=Gn(q(.6,.86,d)*q(.32,.65,u)+g*d*.75),v=Gn(q(.2,.78,u*.82+d*.22));er(r,l+e*4,v,_,h,1)}}return $n(r,t,n,e)}function rr(e,t,n=4,r=512,i=256){let a=new Uint8Array(r*i*4),o=e===2||e===3||e===4||e===5,s=e===0,c=o?new Uint8Array(r*i*4):null,l=s?new Uint8Array(r*i*4):null,u=new Float32Array(r),d=new Float32Array(r);for(let e=0;e<r;e++){let t=(e+.5)/r*Math.PI*2;u[e]=Math.cos(t),d[e]=Math.sin(t)}let f=t*1.7,p=t*-.9,m=t*2.3,h=e===0||e===1||e===6?Zn(t+e*11.3,e===0?115:165):null,g={height:0,ejecta:0},_=0,v=null,y=t=>{let n=(1-(t+.5)/i)*Math.PI,o=Math.sin(n),s=Math.cos(n),_=t*r*4;for(let t=0;t<r;t++){let n=-u[t]*o,r=d[t]*o,i=_+t*4,v=n,y=n+f,b=s+p,x=r+m;if(e===0){let e=Yn(y*4.8,b*4.8,x*4.8),t=Xn(y*10.4+e*1.35,b*10.4+e*1.35,x*10.4+e*1.35);h&&Qn(n,s,r,e,h,g);let o=Gn(e*.44+t*.44+g.height*.42),c=q(.18,.74,o),u=q(.5,.84,t)*.52,d=J(.11,.34,c),f=J(.095,.23,c),p=J(.09,.18,c);if(d=J(d,.52,u),f=J(f,.3,u),p=J(p,.19,u),d=J(d,.68,g.ejecta*.36),f=J(f,.48,g.ejecta*.36),p=J(p,.28,g.ejecta*.36),er(a,i,d,f,p,0),l){if(v>-.04){let t=Xn(y*12.2+o*1.5,b*12.2+o*1.5,x*12.2+o*1.5),n=Xn(y*22-e*1.1,b*22+e*1.1,x*22),r=Gn((q(.75,.91,t)*.95+q(.8,.94,n)*.62)*q(-.02,.86,v)+q(.64,.95,v)*q(.6,.85,e)*.62),a=q(.42,.92,r);er(l,i,r,r*J(.18,.62,a),r*J(.02,.18,a),1)}else er(l,i,0,0,0,1)}}else if(e===1){let e=Yn(y*4.2,b*4.2,x*4.2),t=Xn(y*9+e*1.25,b*9+e*1.25,x*9+e*1.25);h&&Qn(n,s,r,e,h,g);let o=Gn(e*.46+t*.36+g.height*.48),c=q(.2,.7,o),l=q(.66,.92,o)*.56,u=J(.16,.54,c),d=J(.12,.37,c),f=J(.11,.26,c);u=J(u,.74,l),d=J(d,.57,l),f=J(f,.43,l),u=J(u,.84,g.ejecta*.48),d=J(d,.7,g.ejecta*.48),f=J(f,.56,g.ejecta*.48),er(a,i,u,d,f,0)}else if(e===2){let e=Jn(y*3,b*3,x*3)*1.15,t=Yn(y*3.3+e,b*3.3-e*.8,x*3.3+e*.7),n=Xn(y*10.2+e*.65,b*10.2+e*.65,x*10.2+e*.65)*q(.42,.78,t),o=t*.65+n*.52,l=q(.48700000000000004,.443,o),u=q(-.18,.04,v)*q(.72,.3,v),d=l*u,f=q(.32,.74,o),p=J(.4,.67,f),m=J(.22,.43,f),h=J(.15,.26,f),g=q(.44,.88,v)*q(.42,.58,o)*.62;p=J(p,.82,g),m=J(m,.68,g),h=J(h,.54,g);let _=q(.605,.47300000000000003,o)*u*.78;p=J(p,.13,_),m=J(m,.24,_),h=J(h,.16,_);let S=q(.04,-.26,v)*.88;p=J(p,.76,S),m=J(m,.82,S),h=J(h,.9,S);let C=q(.325,.465,o),w=J(.025,.08,C),T=J(.11,.3,C),E=J(.2,.38,C);if(er(a,i,J(p,w,d),J(m,T,d),J(h,E,d),d),c){let e=Math.hypot(r,s),t=Math.atan2(s,r)+1.5/(e+.34),n=Math.cos(t)*e*3.4,a=Math.sin(t)*e*3.4,o=v*2.8,l=Jn(n*2.3,a*2.3,o*2.3),u=Math.exp(-(((v-.12)*2.3)**2)),d=Gn(q(.45,.78,l)*(.28+.74*u)*.84);er(c,i,.97,.87,.79,d)}}else if(e===3){let e=Jn(y*2.5,b*2.5,x*2.5),t=Kn(y*2.5+6.2,b*2.5-3.1,x*2.5+2.7),o=Yn(y*3.1+e*1.25,b*3.1+t*1.15,x*3.1-e*.95),l=Xn(y*11.8+e*.85,b*11.8+t*.85,x*11.8+e*.65),u=(Kn(y*18,b*18,x*18)-.5)*.065,d=o*.66+l*.45*q(.42,.74,o)+u,f=q(.541,.505,d),p=(Jn(y*9.5,b*9.5,x*9.5)-.5)*.22,m=q(-.02,.14,v+p),h=f*m,g=q(.2,.46,d),_=q(.46,.52,d),S=J(.012,.028,g),C=J(.058,.145,g),w=J(.165,.285,g);S=J(S,.068,_),C=J(C,.4,_),w=J(w,.48,_);let T=q(.5650000000000001,.7250000000000001,d),E=q(.745,.885,d),D=J(.09,.34,T),O=J(.2,.27,T),k=J(.1,.2,T),A=q(.557,.527,d)*m*.55;D=J(D,.62,A),O=J(O,.54,A),k=J(k,.38,A),D=J(D,.88,E),O=J(O,.92,E),k=J(k,.97,E);let j=q(.24,-.08,v+p)*.9;D=J(D,.85,j),O=J(O,.9,j),k=J(k,.96,j);let M=q(.56,.86,l)*.62,N=J(.78,.44,M),ee=J(.86,.64,M),te=J(.94,.82,M),P=J(D,N,f),F=J(O,ee,f),ne=J(k,te,f);if(P=J(P,S,h),F=J(F,C,h),ne=J(ne,w,h),er(a,i,P,F,ne,h),c){if(v>-.38){let e=Math.hypot(r,s),t=Math.atan2(s,r)+1.95/(e+.38),a=Math.cos(t)*e*3.4,o=Math.sin(t)*e*3.4,l=v*2.8,u=Kn(a*2.1,o*2.1,l*2.1)*1.85,d=Yn(a*2.6+u,o*2.6+u,l*2.6+u),f=Jn(n*11+u*.6,s*11-u*.5,r*11+u*.5),p=q(.1,.86,v)*q(.032,.145,e),m=Math.exp(-(((e-.155)*8.2)**2))*q(.55,.95,v),h=d*.64+f*.44+m*(.28*f+.14*d),g=Jn(n*6.2+u*.55,s*6.2-u*.45,r*6.2)*q(-.36,.42,v),_=Gn(q(.46,.8,h)*p*.84+q(.54,.84,g)*.46);er(c,i,.98,.96,.93,_)}else er(c,i,.98,.96,.93,0)}}else if(e===4){let e=Jn(y*3.2,b*3.2,x*3.2)*.85,t=Yn(y*4.4+e,b*4.4-e*.8,x*4.4+e*.9),o=Xn(y*10.5+e*.7,b*10.5+e*.7,x*10.5+e*.7),l=Xn(y*22-e*.5,b*22+e*.5,x*22),u=Gn(o**2.4*.75+l**3*.55),d=t*.42+o*.44+l*.2,f=0;if(v>.3){let n=Jn(y*12.2+e*.75,b*12.2+e*.75,x*12.2+e*.75);f=q(.55,.82,v+(t-.5)*.3)*q(.55,.4,n*.56+t*.44)}let p=q(.22,.7,d),m=J(.46,.88,p),h=J(.64,.92,p),g=J(.82,.98,p),_=q(.42,.82,u)*.62;m=J(m,.38,_),h=J(h,.25,_),g=J(g,.24,_);let S=q(.15,.55,f)*(1-q(.62,.92,f))*.48;if(m=J(m,.016,f),h=J(h,.09,f),g=J(g,.21,f),m=J(m,.16,S),h=J(h,.49,S),g=J(g,.64,S),er(a,i,m,h,g,f),c){let e=Jn(n*5.2,s*5.2,r*5.2),t=q(-.2,.85,v),a=Gn(q(.52,.82,e)*(.22+.52*t)*.7);er(c,i,.93,.96,1,a)}}else if(e===5){let e=Jn(y*3.8,b*3.8,x*3.8),t=Math.sin(s*15+e*4.4)*.5+.5,o=Math.sin(s*34-e*3.2)*.5+.5,l=q(.24,.75,e*.58+(t-.5)*.26+Xn(y*8,b*8,x*8)*.22),u=J(.22,.64,l),d=J(.26,.55,l),f=J(.35,.49,l);if(u=J(u,.82,t*.42+o*.14),d=J(d,.78,t*.42+o*.14),f=J(f,.74,t*.42+o*.14),er(a,i,u,d,f,0),c){let a=Gn(.48+.48*J(Math.sin(s*16+e*5.6)*.5+.5,Yn(n*3.8,s*11+e*2.4,r*3.8),.6));er(c,i,J(.86,.68,t),J(.79,.76,t),J(.72,.86,t),a*.9)}}else{let e=Yn(y*3.9,b*3.9,x*3.9);h&&Qn(n,s,r,e,h,g);let t=Gn(e*.48+g.height*.54),o=q(.5,.84,e)*.34,c=q(.24,.74,t),l=J(.3,.7,c),u=J(.32,.72,c),d=J(.42,.79,c);l=J(l,.48,o),u=J(u,.4,o),d=J(d,.4,o),l=J(l,.92,g.ejecta*.58),u=J(u,.94,g.ejecta*.58),d=J(d,.98,g.ejecta*.58),er(a,i,l,u,d,0)}}};return{step(e=10){if(v)return v;let t=performance.now()+e;for(;_<i&&(y(_),_++,!(!(_&3)&&performance.now()>=t)););return _>=i?v={albedoTex:$n(a,r,i,n),cloudsTex:c?$n(c,r,i,n):null,emissiveTex:l?$n(l,r,i,n):null,width:r,height:i}:null}}}var ir=`
  vec3 srgbToLinear(vec3 c) { return pow(max(c, vec3(0.0)), vec3(2.2)); }
  vec3 linearToSrgb(vec3 c) { return pow(max(c, vec3(0.0)), vec3(1.0 / 2.2)); }

  vec3 acesFilm(vec3 x) {
    float a = 2.51;
    float b = 0.03;
    float c = 2.43;
    float d = 0.59;
    float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  float screenDither(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  }
`,ar=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vRelPos;

  void main() {
    vUv = uv;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vRelPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,or=`
  precision highp float;

  uniform sampler2D uStarMap;
  uniform sampler2D uDetailMap;
  uniform float uHasStarTex;
  uniform float uTime;
  uniform float uVariant; // 0.0 = Tatoo I (G1V brilliant white-gold), 1.0 = Tatoo II (G2V warm golden-amber)

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vRelPos;

  #include <logdepthbuf_pars_fragment>

  ${ir}

  void main() {
    vec3 n = normalize(vNormalWorld);
    vec3 v = normalize(-vRelPos);
    float ndv = clamp(dot(n, v), 0.0, 1.0);

    float phaseShift = uVariant * 0.37;
    vec2 uvA = vec2(fract(vUv.x + phaseShift + uTime * 0.0020), vUv.y);
    vec2 uvB = vec2(fract(vUv.x * 1.45 - phaseShift - uTime * 0.0014), clamp(vUv.y * 1.12 - 0.06, 0.01, 0.99));

    vec3 sampleA = texture2D(uStarMap, uvA).rgb;
    vec3 sampleB = texture2D(uStarMap, uvB).rgb;

    vec2 gUv1 = vUv * vec2(20.0, 10.0) + vec2(uTime * 0.014 + phaseShift, -uTime * 0.005);
    vec2 gUv2 = vUv * vec2(42.0, 21.0) + vec2(-uTime * 0.010, uTime * 0.008);
    float granulation = texture2D(uDetailMap, gUv1).a * 0.58 + texture2D(uDetailMap, gUv2).a * 0.42;
    float filament = texture2D(uDetailMap, gUv1 * 0.92).g;

    float heat = mix(0.58, mix(sampleA.r, sampleB.r, 0.32), uHasStarTex);
    heat = clamp(heat + (granulation - 0.5) * 0.36, 0.0, 1.0);
    float flare = clamp(mix(0.08, max(sampleA.g, sampleB.g * 0.8), uHasStarTex) * (0.7 + 0.65 * filament), 0.0, 1.0);
    float spotMask = mix(0.95, mix(0.32, 1.0, sampleA.b), uHasStarTex);

    // Tatoo I: hot golden-white G1V | Tatoo II: rich golden-orange G2V (tuned to preserve crisp granulation & sunspots)
    vec3 coolCol = mix(vec3(1.52, 0.72, 0.18), vec3(1.32, 0.44, 0.08), uVariant);
    vec3 midCol = mix(vec3(2.82, 2.02, 0.96), vec3(2.48, 1.32, 0.40), uVariant);
    vec3 hotCol = mix(vec3(4.15, 3.65, 2.60), vec3(3.85, 2.48, 1.08), uVariant);
    vec3 umbraCol = mix(vec3(0.32, 0.11, 0.02), vec3(0.24, 0.06, 0.01), uVariant);

    vec3 photosphere = mix(coolCol, midCol, smoothstep(0.14, 0.84, heat));
    photosphere = mix(photosphere, hotCol, flare * 0.68);
    photosphere = mix(umbraCol, photosphere, spotMask);

    float limb = pow(ndv, mix(0.42, 0.50, uVariant));
    vec3 limbTint = mix(
      mix(vec3(1.0, 0.64, 0.24), vec3(0.95, 0.36, 0.08), uVariant),
      vec3(1.0),
      pow(ndv, 0.34)
    );
    float rimGlow = pow(1.0 - ndv, 4.8) * (0.55 + 0.5 * filament);
    vec3 rimCol = mix(vec3(2.4, 1.35, 0.45), vec3(2.3, 0.72, 0.16), uVariant);
    vec3 hdr = photosphere * limbTint * (0.54 + 0.76 * limb) + rimCol * rimGlow * 0.48;

    vec3 col = linearToSrgb(acesFilm(hdr));
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    #include <logdepthbuf_fragment>
  }
`,sr=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vNormalWorld;
  varying vec3 vRelPos;

  void main() {
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vRelPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,cr=`
  precision highp float;

  uniform float uTime;
  uniform float uVariant;
  varying vec3 vNormalWorld;
  varying vec3 vRelPos;
  #include <logdepthbuf_pars_fragment>

  void main() {
    vec3 n = normalize(vNormalWorld);
    vec3 v = normalize(-vRelPos);
    float inward = clamp(abs(dot(n, v)), 0.0, 1.0);
    float ang = atan(n.y, n.x);
    float streamers = 0.90 + 0.10 * sin(ang * 5.0 + uTime * 0.22 + uVariant * 2.1) * cos(ang * 8.0 - uTime * 0.16);
    float glow = pow(clamp(inward * 1.46, 0.0, 1.0), 3.1) * 0.96 * streamers;
    vec3 outerCol = mix(vec3(1.15, 0.68, 0.22), vec3(1.08, 0.36, 0.07), uVariant);
    vec3 innerCol = mix(vec3(1.65, 1.38, 0.88), vec3(1.58, 0.96, 0.40), uVariant);
    vec3 col = mix(outerCol, innerCol, pow(inward, 1.25)) * glow;
    gl_FragColor = vec4(col, clamp(glow, 0.0, 1.0));
    #include <logdepthbuf_fragment>
  }
`,lr=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float scaleX = length(vec3(modelMatrix[0][0], modelMatrix[0][1], modelMatrix[0][2]));
    float scaleY = length(vec3(modelMatrix[1][0], modelMatrix[1][1], modelMatrix[1][2]));
    mvCenter.xy += position.xy * vec2(scaleX, scaleY);
    gl_Position = projectionMatrix * mvCenter;
    #include <logdepthbuf_vertex>
  }
`,ur=`
  precision highp float;
  uniform float uTime;
  uniform float uVariant;
  varying vec2 vUv;
  #include <logdepthbuf_pars_fragment>

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float d = length(p);
    if (d > 1.0) discard;

    float core = exp(-d * d * 30.0) * 1.15;
    float halo = exp(-d * 4.6) * 0.40;
    float outer = pow(max(0.0, 1.0 - d), 3.0) * 0.14;

    float ang = atan(p.y, p.x);
    float rays = (0.86 + 0.14 * sin(ang * 6.0 + uTime * 0.2 + uVariant)) * exp(-d * 6.2) * 0.14;
    float intensity = core + halo + outer + rays;

    vec3 edgeCol = mix(vec3(1.0, 0.76, 0.34), vec3(1.0, 0.44, 0.12), uVariant);
    vec3 coreCol = mix(vec3(1.0, 0.98, 0.88), vec3(1.0, 0.84, 0.56), uVariant);
    vec3 col = mix(edgeCol, coreCol, clamp(core * 1.2 + halo * 0.55, 0.0, 1.0));
    gl_FragColor = vec4(col * intensity, clamp(intensity, 0.0, 1.0));
    #include <logdepthbuf_fragment>
  }
`,dr=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  varying vec3 vLocalDir;
  varying vec3 vRelPos;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;
    vLocalDir = normalize(position);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vRelPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,fr=`
  precision highp float;

  uniform sampler2D uAlbedoMap;
  uniform sampler2D uCloudsMap;
  uniform sampler2D uDetailMap;
  uniform float uHasAlbedoTex;
  uniform float uHasClouds;
  uniform float uCloudOffset;
  uniform float uBumpStrength;
  uniform vec2 uTexelSize;
  uniform vec3 uDetailMix; // x = rock/dune grain, y = crack/canyon contrast, z = cloud wisp modulation
  uniform vec3 uFallbackColor;
  uniform vec3 uSunDir1; // Tatoo I (G1V brilliant white-gold)
  uniform vec3 uSunDir2; // Tatoo II (G2V warmer golden-amber)
  uniform vec3 uAtmoColor;
  uniform float uAtmoStrength;
  uniform float uHasRings;
  uniform float uRingInner;
  uniform float uRingOuter;
  uniform vec3 uPlanetCenterRel;
  uniform vec3 uPlanetUpWorld;
  uniform float uBodyStyle; // 0 = Tatooine, 1 = Ohann, 2 = Adriana, 3+ = moons

  varying vec2 vUv;
  varying vec3 vLocalDir;
  varying vec3 vRelPos;
  varying vec3 vWorldNormal;

  #include <logdepthbuf_pars_fragment>

  ${ir}

  float tHash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float tNoise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = tHash31(i);
    float n100 = tHash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = tHash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = tHash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = tHash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = tHash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = tHash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = tHash31(i + vec3(1.0, 1.0, 1.0));
    float nx00 = mix(n000, n100, f.x);
    float nx10 = mix(n010, n110, f.x);
    float nx01 = mix(n001, n101, f.x);
    float nx11 = mix(n011, n111, f.x);
    return mix(mix(nx00, nx10, f.y), mix(nx01, nx11, f.y), f.z);
  }

  float tFbm4(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    v += a * tNoise3(p); p *= 2.04; a *= 0.5;
    v += a * tNoise3(p + vec3(3.1, -1.7, 2.4)); p *= 2.03; a *= 0.5;
    v += a * tNoise3(p + vec3(-2.3, 4.1, -1.9)); p *= 2.05; a *= 0.5;
    v += a * tNoise3(p + vec3(1.7, -3.2, 4.3));
    return v;
  }

  // Dedicated high-resolution procedural gas-giant shader for Planet Adriana:
  // rich burnt copper-orange, rusty terracotta, sienna-amber & sweeping pale ivory-cream ribbons!
  vec3 evalAdrianaAtmosphere(vec3 dir) {
    vec3 p = normalize(dir);
    // Domain-warped zonal flow creating silky turbulent swirls, festoons, and stretched ivory cloud streams
    vec3 stretch = vec3(p.x * 1.45, p.y * 4.4, p.z * 1.45);
    float warpA = tFbm4(stretch * 1.35 + vec3(1.8, 0.4, -2.3)) - 0.5;
    float warpB = tFbm4(stretch * 2.85 + vec3(warpA * 1.6, -1.2, warpA * 1.3)) - 0.5;
    float shear = tFbm4(vec3(p.x * 2.4 + warpA * 1.5, p.y * 9.5 + warpB * 0.9, p.z * 2.4 - warpA * 1.4));
    float fineWisps = tFbm4(vec3(p.x * 5.2 + warpB * 1.9, p.y * 17.0 + warpA * 1.2, p.z * 5.2 + warpB * 1.5));

    float lat = p.y + warpA * 0.165 + warpB * 0.075;
    // Asymmetric multi-frequency zonal belts matching Adriana's bold diagonal orange/terracotta/cream bands
    float band1 = sin(lat * 11.5 + 0.65);
    float band2 = sin(lat * 23.0 - 1.1 + warpA * 2.4);
    float band3 = cos(lat * 39.0 + warpB * 3.8);
    float bandMix = clamp(0.50 + 0.30 * band1 + 0.16 * band2 + 0.09 * band3 + (shear - 0.5) * 0.34, 0.0, 1.0);

    // Sweeping pale ivory-cream & warm peach ribbon streaks woven through the burnt-orange belts
    float creamRibbonA = exp(-pow((lat - 0.24) * 9.5, 2.0)) * smoothstep(0.32, 0.78, shear + 0.18 * fineWisps);
    float creamRibbonB = exp(-pow((lat + 0.16) * 8.2, 2.0)) * smoothstep(0.36, 0.80, 1.0 - shear * 0.35 + fineWisps * 0.45);
    float creamRibbonC = exp(-pow((lat + 0.52) * 11.0, 2.0)) * smoothstep(0.34, 0.76, fineWisps);
    float creamRibbonD = exp(-pow((lat - 0.56) * 10.5, 2.0)) * smoothstep(0.38, 0.82, shear);
    float creamVeil = clamp((creamRibbonA * 0.86 + creamRibbonB * 0.94 + creamRibbonC * 0.68 + creamRibbonD * 0.62) * (0.72 + 0.45 * fineWisps), 0.0, 1.0);

    // Rich deep rust-mahogany storm belt running between the cream zones
    float rustBelt = clamp(
      exp(-pow((lat - 0.03) * 9.0, 2.0)) * 0.82 +
      exp(-pow((lat + 0.36) * 10.5, 2.0)) * 0.66 +
      smoothstep(0.62, 0.90, 1.0 - bandMix) * 0.45,
      0.0,
      1.0
    );

    // Subtle anticyclonic oval storm eddy in the mid-southern copper zone
    vec3 eddyCenter = normalize(vec3(0.52, -0.22, 0.82));
    float eddyDist = length(p - eddyCenter);
    float eddy = exp(-eddyDist * eddyDist * 38.0);
    float eddyRim = smoothstep(0.18, 0.55, eddy) * (1.0 - smoothstep(0.62, 0.96, eddy));

    vec3 deepMahogany = vec3(0.46, 0.14, 0.04);
    vec3 burntRust    = vec3(0.74, 0.27, 0.08);
    vec3 copperOrange = vec3(0.88, 0.43, 0.14);
    vec3 amberOchre   = vec3(0.95, 0.60, 0.28);
    vec3 peachCream   = vec3(0.96, 0.82, 0.68);
    vec3 paleIvory    = vec3(0.98, 0.93, 0.86);

    vec3 col = mix(burntRust, copperOrange, smoothstep(0.14, 0.62, bandMix));
    col = mix(col, amberOchre, smoothstep(0.56, 0.92, bandMix));
    col = mix(col, deepMahogany, rustBelt * (0.58 + 0.25 * (1.0 - fineWisps)));
    col = mix(col, peachCream, creamVeil * 0.72);
    col = mix(col, paleIvory, smoothstep(0.46, 0.92, creamVeil) * 0.78);
    col = mix(col, burntRust * 0.92, eddy * 0.48);
    col = mix(col, paleIvory, eddyRim * 0.42);
    // Fine filamentous cloud marbling across all bands
    col *= 0.89 + 0.22 * fineWisps;
    // Slight warm copper-umber polar shading
    float polar = smoothstep(0.66, 0.98, abs(p.y));
    col = mix(col, vec3(0.58, 0.24, 0.09), polar * 0.42);
    return clamp(col, 0.0, 1.0);
  }

  float ringShadowFactor(vec3 surfRel, vec3 sunDir) {
    if (uHasRings < 0.5) return 1.0;
    vec3 pLocal = surfRel - uPlanetCenterRel;
    float denom = dot(sunDir, uPlanetUpWorld);
    if (abs(denom) < 0.0002) return 1.0;
    float t = -dot(pLocal, uPlanetUpWorld) / denom;
    if (t <= 0.0) return 1.0;
    vec3 hit = pLocal + sunDir * t;
    float r = length(hit);
    if (r < uRingInner || r > uRingOuter) return 1.0;
    float u = (r - uRingInner) / max(0.0001, uRingOuter - uRingInner);
    float band = 0.55 + 0.35 * sin(u * 38.0) * cos(u * 17.0);
    float edgeFade = smoothstep(0.0, 0.06, u) * smoothstep(1.0, 0.92, u);
    // Adriana's sparse crystalline ice-boulder ring casts only a delicate dappled shadow
    float maxDark = (uBodyStyle > 1.5 && uBodyStyle < 2.5) ? 0.26 : 0.62;
    return 1.0 - clamp(band * edgeFade * maxDark, 0.0, maxDark);
  }

  void main() {
    vec3 n = normalize(vWorldNormal);
    vec3 sun1 = normalize(uSunDir1);
    vec3 sun2 = normalize(uSunDir2);
    vec3 viewDir = normalize(-vRelPos);
    float ndv = max(0.01, dot(n, viewDir));

    bool isAdriana = uBodyStyle > 1.5 && uBodyStyle < 2.5;
    vec4 albSample = texture2D(uAlbedoMap, vUv);
    vec3 albedo;
    if (isAdriana) {
      vec3 procAdriana = srgbToLinear(evalAdrianaAtmosphere(vLocalDir));
      albedo = uHasAlbedoTex > 0.5 ? mix(procAdriana, srgbToLinear(albSample.rgb), 0.22) : procAdriana;
    } else {
      albedo = mix(srgbToLinear(uFallbackColor), srgbToLinear(albSample.rgb), uHasAlbedoTex);
    }

    // Dual-octave seamless geological micro-detail (dune ripples, canyons, crater scree, cloud wisps)
    vec2 detUv1 = vUv * vec2(18.0, 9.0);
    vec2 detUv2 = vUv * vec2(44.0, 22.0) + vec2(0.31, 0.17);
    vec4 det1 = texture2D(uDetailMap, detUv1);
    vec4 det2 = texture2D(uDetailMap, detUv2);

    float microRock = det1.r * 0.62 + det2.r * 0.38;
    float microCrack = det1.g * 0.60 + det2.g * 0.40;
    float detEnable = isAdriana ? 0.45 : uHasAlbedoTex;
    float grainMod = 1.0 + (microRock - 0.5) * 0.28 * uDetailMix.x * detEnable;
    float crackMod = 1.0 - smoothstep(0.68, 0.94, microCrack) * 0.22 * uDetailMix.y * detEnable;
    albedo *= grainMod * crackMod;

    // 4-tap macro Sobel bump + fine micro-detail bump normal
    vec3 surfN = n;
    if (uHasAlbedoTex > 0.5 && uBumpStrength > 0.01 && !isAdriana) {
      vec3 upRef = abs(n.y) > 0.98 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
      vec3 east = normalize(cross(upRef, n));
      vec3 north = normalize(cross(n, east));
      vec2 du = vec2(uTexelSize.x, 0.0);
      vec2 dv = vec2(0.0, uTexelSize.y);
      vec3 lumaW = vec3(0.299, 0.587, 0.114);
      float hL = dot(texture2D(uAlbedoMap, vUv - du).rgb, lumaW);
      float hR = dot(texture2D(uAlbedoMap, vUv + du).rgb, lumaW);
      float hD = dot(texture2D(uAlbedoMap, vUv - dv).rgb, lumaW);
      float hU = dot(texture2D(uAlbedoMap, vUv + dv).rgb, lumaW);

      float dStep = 1.0 / 256.0;
      float mR = texture2D(uDetailMap, detUv1 + vec2(dStep, 0.0)).r;
      float mU = texture2D(uDetailMap, detUv1 + vec2(0.0, dStep)).r;
      float mGx = (mR - det1.r) * 1.10 * uDetailMix.x;
      float mGy = (mU - det1.r) * 1.10 * uDetailMix.x;

      surfN = normalize(
        n
        - east * ((hR - hL) * uBumpStrength + mGx)
        - north * ((hU - hD) * uBumpStrength + mGy)
      );
    }

    // Twin-sun illumination: Tatoo I (bright G1V white-gold) + Tatoo II (warm G2V golden-amber)
    vec3 light1Col = vec3(0.95, 0.87, 0.75);
    vec3 light2Col = vec3(0.62, 0.43, 0.25);

    float ndl1Macro = dot(n, sun1);
    float ndl2Macro = dot(n, sun2);
    float ndl1 = max(0.0, dot(surfN, sun1));
    float ndl2 = max(0.0, dot(surfN, sun2));
    float term1 = smoothstep(-0.04, 0.11, ndl1Macro);
    float term2 = smoothstep(-0.04, 0.11, ndl2Macro);

    float lom1 = ndl1 / (ndl1 + ndv * 0.55 + 0.001);
    float lom2 = ndl2 / (ndl2 + ndv * 0.55 + 0.001);
    float diff1 = mix(ndl1, lom1 * 1.12, isAdriana ? 0.20 : 0.34);
    float diff2 = mix(ndl2, lom2 * 1.12, isAdriana ? 0.20 : 0.34);

    float rShad1 = ringShadowFactor(vRelPos, sun1);
    float rShad2 = ringShadowFactor(vRelPos, sun2);

    // Optional sparse atmospheric dust / cirrus clouds
    float cloudDensity = 0.0;
    float cloudShadow = 0.0;
    float cloudRelief = 1.0;
    vec3 cloudTint = vec3(0.96);
    if (uHasClouds > 0.5 && !isAdriana) {
      vec2 cUv = vec2(fract(vUv.x + uCloudOffset), vUv.y);
      vec4 cSample = texture2D(uCloudsMap, cUv);
      float cMicro = texture2D(uDetailMap, cUv * vec2(20.0, 10.0)).b;
      float cMicroFine = texture2D(uDetailMap, cUv * vec2(40.0, 20.0) + vec2(0.19, 0.53)).b;
      float wispMod = mix(1.0, 0.72 + 0.56 * (cMicro * 0.62 + cMicroFine * 0.38), uDetailMix.z);
      cloudDensity = clamp(cSample.a * wispMod, 0.0, 0.92);
      cloudTint = srgbToLinear(cSample.rgb);
      vec2 sUv = vec2(fract(cUv.x + 0.004), clamp(cUv.y - 0.003, 0.005, 0.995));
      float sDens = texture2D(uCloudsMap, sUv).a;
      cloudShadow = sDens * 0.42;
      cloudRelief = clamp(1.0 + (cSample.a - sDens) * 0.75 + (cMicro - 0.5) * 0.18 * uDetailMix.z, 0.80, 1.20);
    }

    float surfShadow = 1.0 - cloudShadow * (1.0 - cloudDensity * 0.55);
    vec3 directLight = (light1Col * diff1 * term1 * rShad1 + light2Col * diff2 * term2 * rShad2) * surfShadow;
    vec3 ambient = isAdriana ? vec3(0.002, 0.001, 0.001) : vec3(0.005, 0.004, 0.005);
    vec3 surfaceHdr = albedo * (ambient + directLight);

    if (cloudDensity > 0.01) {
      float cd1 = max(0.0, dot(n, sun1)) * smoothstep(-0.12, 0.20, ndl1Macro) * rShad1;
      float cd2 = max(0.0, dot(n, sun2)) * smoothstep(-0.12, 0.20, ndl2Macro) * rShad2;
      vec3 cloudLight = light1Col * (0.08 + 0.92 * cd1) + light2Col * (0.06 + 0.92 * cd2);
      vec3 cloudHdr = cloudTint * cloudRelief * (vec3(0.005) + cloudLight);
      surfaceHdr = mix(surfaceHdr, cloudHdr, cloudDensity);
    }

    // Warm binary-sun Rayleigh atmospheric haze + twin-sunset terminator glow
    if (uAtmoStrength > 0.01) {
      float rim = pow(1.0 - ndv, isAdriana ? 4.2 : 3.6);
      float dayRim = max(smoothstep(-0.16, 0.38, ndl1Macro), smoothstep(-0.16, 0.38, ndl2Macro) * 0.85);
      float sunset1 = exp(-pow((ndl1Macro - 0.02) * 5.0, 2.0));
      float sunset2 = exp(-pow((ndl2Macro - 0.02) * 5.0, 2.0));
      vec3 atmoLin = srgbToLinear(uAtmoColor);
      vec3 sunsetCol = vec3(1.18, 0.48, 0.18);
      surfaceHdr += atmoLin * rim * (0.012 + dayRim * 0.56) * uAtmoStrength;
      surfaceHdr += sunsetCol * rim * max(sunset1, sunset2 * 0.88) * 0.30 * uAtmoStrength;
    }

    vec3 outCol = linearToSrgb(acesFilm(surfaceHdr));
    outCol += screenDither(gl_FragCoord.xy) / 255.0;
    gl_FragColor = vec4(clamp(outCol, 0.0, 1.0), 1.0);
    #include <logdepthbuf_fragment>
  }
`,pr=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vRelPos;
  varying vec2 vLocalXY;
  varying float vRadial;

  void main() {
    vLocalXY = position.xy;
    vRadial = length(position.xy);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vRelPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,mr=`
  precision highp float;

  uniform float uInnerRadius;
  uniform float uOuterRadius;
  uniform float uPlanetRadius;
  uniform vec3 uPlanetCenterRel;
  uniform vec3 uSunDir1;
  uniform vec3 uSunDir2;
  uniform float uRingStyle; // 0 = Ohann warm amber-dust rings, 1 = Adriana sparkling crystalline ice-boulder veil

  varying vec3 vRelPos;
  varying vec2 vLocalXY;
  varying float vRadial;

  #include <logdepthbuf_pars_fragment>

  ${ir}

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float planetShadowOnRing(vec3 pLocal, vec3 sunDir) {
    float proj = dot(pLocal, sunDir);
    if (proj >= 0.0) return 1.0;
    vec3 perp = pLocal - sunDir * proj;
    float d = length(perp);
    return smoothstep(uPlanetRadius * 0.96, uPlanetRadius * 1.04, d);
  }

  void main() {
    float u = (vRadial - uInnerRadius) / max(0.0001, uOuterRadius - uInnerRadius);
    if (u < 0.0 || u > 1.0) discard;

    float fine1 = 0.5 + 0.5 * sin(u * 130.0 + sin(u * 23.0) * 1.4);
    float fine2 = 0.5 + 0.5 * sin(u * 285.0);
    float med = 0.5 + 0.5 * sin(u * 34.0 - 0.8);

    float alpha = 0.0;
    vec3 ringCol = vec3(0.8);

    if (uRingStyle < 0.5) {
      // Ohann: delicate dusty amber-gold & frost-cream ring system with resonance gaps
      float gap1 = 1.0 - 0.88 * exp(-pow((u - 0.56) * 28.0, 2.0));
      float gap2 = 1.0 - 0.65 * exp(-pow((u - 0.24) * 34.0, 2.0));
      float env = smoothstep(0.0, 0.08, u) * smoothstep(1.0, 0.88, u);
      alpha = clamp((0.26 + 0.34 * med + 0.16 * fine1 + 0.08 * fine2) * gap1 * gap2 * env, 0.0, 0.72);
      ringCol = mix(vec3(0.68, 0.52, 0.36), vec3(0.88, 0.78, 0.64), 0.35 + 0.45 * fine1 + 0.2 * med);
    } else {
      // Adriana: airy, frothy pale glacier-white/cyan ice-crystal spray studded with thousands of diamond frost specks!
      float az = atan(vLocalXY.y, vLocalXY.x);
      float env = smoothstep(0.0, 0.14, u) * smoothstep(1.0, 0.76, u);
      float wisp = 0.66 + 0.34 * sin(az * 7.0 + u * 15.0) * cos(az * 4.0 - u * 9.0);
      // Multi-scale crystal grain stippling (thousands of fine sparkling ice pebbles between the 3D boulders!)
      vec2 gridA = floor(vec2(u * 56.0, az * 128.0));
      vec2 gridB = floor(vec2(u * 112.0, az * 240.0));
      vec2 gridC = floor(vec2(u * 190.0, az * 380.0));
      float glintA = smoothstep(0.76, 0.97, hash21(gridA));
      float glintB = smoothstep(0.80, 0.98, hash21(gridB + 17.3));
      float glintC = smoothstep(0.82, 0.985, hash21(gridC + 41.9));
      float mist = (0.16 + 0.14 * med + 0.07 * fine1) * wisp * env;
      float crystals = (glintA * 0.56 + glintB * 0.44 + glintC * 0.32) * env;
      alpha = clamp(mist + crystals, 0.0, 0.78);
      vec3 glacierMist = vec3(0.80, 0.92, 0.99);
      vec3 frostShard = vec3(0.98, 0.99, 1.00);
      vec3 coolSlate = vec3(0.58, 0.72, 0.84);
      ringCol = mix(glacierMist, coolSlate, 0.18 * (1.0 - fine1));
      ringCol = mix(ringCol, frostShard, clamp(glintA * 0.90 + glintB * 0.80 + glintC * 0.70, 0.0, 1.0));
    }

    if (alpha < 0.015) discard;

    vec3 pLocal = vRelPos - uPlanetCenterRel;
    vec3 sun1 = normalize(uSunDir1);
    vec3 sun2 = normalize(uSunDir2);
    float s1 = planetShadowOnRing(pLocal, sun1);
    float s2 = planetShadowOnRing(pLocal, sun2);
    // Keep Adriana's backlit frost veil airy & luminous instead of dropping to black
    if (uRingStyle > 0.5) {
      s1 = mix(0.42, 1.0, s1);
      s2 = mix(0.42, 1.0, s2);
    }

    vec3 viewDir = normalize(-vRelPos);
    float phase = 0.88 + 0.30 * max(0.0, dot(-viewDir, sun1));
    vec3 lit = srgbToLinear(ringCol) * (
      vec3(uRingStyle > 0.5 ? 0.16 : 0.03) +
      (vec3(1.24, 1.22, 1.20) * s1 + vec3(0.72, 0.68, 0.64) * s2) * phase * 0.82
    );

    vec3 outCol = linearToSrgb(acesFilm(lit));
    gl_FragColor = vec4(clamp(outCol, 0.0, 1.0), alpha);
    #include <logdepthbuf_fragment>
  }
`,hr=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vRelPos;
  varying vec3 vWorldNormal;
  varying vec3 vColor;

  void main() {
    #ifdef USE_INSTANCING_COLOR
      vColor = instanceColor;
    #else
      vColor = vec3(0.84, 0.92, 0.98);
    #endif
    mat4 instMat = mat4(1.0);
    #ifdef USE_INSTANCING
      instMat = instanceMatrix;
    #endif
    vec4 localPos = instMat * vec4(position, 1.0);
    vec4 wp = modelMatrix * localPos;
    vRelPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * mat3(instMat) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,gr=`
  precision highp float;

  uniform float uPlanetRadius;
  uniform vec3 uPlanetCenterRel;
  uniform vec3 uSunDir1;
  uniform vec3 uSunDir2;

  varying vec3 vRelPos;
  varying vec3 vWorldNormal;
  varying vec3 vColor;

  #include <logdepthbuf_pars_fragment>

  ${ir}

  float planetShadowOnChunk(vec3 pLocal, vec3 sunDir) {
    float proj = dot(pLocal, sunDir);
    if (proj >= 0.0) return 1.0;
    vec3 perp = pLocal - sunDir * proj;
    return smoothstep(uPlanetRadius * 0.95, uPlanetRadius * 1.05, length(perp));
  }

  void main() {
    vec3 n = normalize(vWorldNormal);
    vec3 viewDir = normalize(-vRelPos);
    vec3 sun1 = normalize(uSunDir1);
    vec3 sun2 = normalize(uSunDir2);
    vec3 pLocal = vRelPos - uPlanetCenterRel;

    float s1 = mix(0.30, 1.0, planetShadowOnChunk(pLocal, sun1));
    float s2 = mix(0.30, 1.0, planetShadowOnChunk(pLocal, sun2));

    float diff1 = max(0.0, dot(n, sun1)) * s1;
    float diff2 = max(0.0, dot(n, sun2)) * s2;
    vec3 h1 = normalize(sun1 + viewDir);
    float spec1 = pow(max(0.0, dot(n, h1)), 26.0) * s1 * 1.15;
    float rim = pow(1.0 - max(0.0, dot(n, viewDir)), 2.2) * 0.34;

    vec3 baseLin = srgbToLinear(vColor);
    vec3 lit = baseLin * (
      vec3(0.22, 0.28, 0.34) +
      vec3(1.48, 1.48, 1.46) * diff1 +
      vec3(0.76, 0.72, 0.68) * diff2 +
      vec3(0.76, 0.92, 1.0) * rim * (0.38 + 0.62 * max(s1, s2))
    ) + vec3(0.98, 1.00, 1.00) * spec1;

    vec3 outCol = linearToSrgb(acesFilm(lit));
    gl_FragColor = vec4(clamp(outCol, 0.0, 1.0), 1.0);
    #include <logdepthbuf_fragment>
  }
`,_r=new Uint8Array(512),vr=new Float32Array(256);(function(){let e=new Uint8Array(256);for(let t=0;t<256;t++)e[t]=t;let t=0x57415253;for(let n=255;n>0;n--){t=Math.imul(t,1664525)+0x3c6ef35f>>>0;let r=t%(n+1),i=e[n];e[n]=e[r],e[r]=i}for(let t=0;t<512;t++)_r[t]=e[t&255];for(let e=0;e<256;e++)t=Math.imul(t,1664525)+0x3c6ef35f>>>0,vr[e]=t/4294967296})();function yr(e){return e<0?0:e>1?1:e}function Y(e,t,n){return e+(t-e)*n}function X(e,t,n){let r=yr((n-e)/(t-e));return r*r*(3-2*r)}function br(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=Math.floor(n),o=e-r,s=t-i,c=n-a,l=o*o*(3-2*o),u=s*s*(3-2*s),d=c*c*(3-2*c),f=r&255,p=i&255,m=a&255,h=_r[f],g=_r[f+1],_=_r[h+p],v=_r[h+p+1],y=_r[g+p],b=_r[g+p+1],x=vr[_r[_+m]],S=vr[_r[y+m]],C=vr[_r[v+m]],w=vr[_r[b+m]],T=vr[_r[_+m+1]],E=vr[_r[y+m+1]],D=vr[_r[v+m+1]],O=vr[_r[b+m+1]],k=x+(S-x)*l,A=C+(w-C)*l,j=T+(E-T)*l,M=D+(O-D)*l,N=k+(A-k)*u;return N+(j+(M-j)*u-N)*d}function xr(e,t,n){let r=.54*br(e,t,n),i=e*2.04+17.1,a=t*2.04-11.4,o=n*2.04+7.8;return r+=.28*br(i,a,o),i=i*2.04+17.1,a=a*2.04-11.4,o=o*2.04+7.8,r+=.14*br(i,a,o),r/.96}function Sr(e,t,n){let r=.52*br(e,t,n),i=e*2.06+17.1,a=t*2.06-11.4,o=n*2.06+7.8;return r+=.26*br(i,a,o),i=i*2.06+17.1,a=a*2.06-11.4,o=o*2.06+7.8,r+=.13*br(i,a,o),i=i*2.06+17.1,a=a*2.06-11.4,o=o*2.06+7.8,r+=.065*br(i,a,o),r/.975}function Cr(e,t,n){let r=1-Math.abs(br(e,t,n)*2-1),i=.56*r*r,a=e*2.12+19.3,o=t*2.12-14.7,s=n*2.12+9.1;return r=1-Math.abs(br(a,o,s)*2-1),i+=.28*r*r,a=a*2.12+19.3,o=o*2.12-14.7,s=s*2.12+9.1,r=1-Math.abs(br(a,o,s)*2-1),i+=.14*r*r}function wr(e,t){let n=(Math.floor(e*99991)^0x4b1d9e23)>>>0,r=()=>(n=Math.imul(n,1664525)+0x3c6ef35f>>>0,n/4294967296),i=[];for(let e=0;e<t;e++){let e=r()*2-1,t=r()*Math.PI*2,n=Math.sqrt(Math.max(0,1-e*e)),a=.02+r()**3.1*.22,o=r()>.84&&a<.11;i.push({cx:Math.cos(t)*n,cy:e,cz:Math.sin(t)*n,invR:1/a,cosOuter:Math.cos(a*(o?2.1:1.24)),depth:.35+r()*.5,hasPeak:a>.095,ejectaBright:o?.38+r()*.42:0,rayFreq:5+Math.floor(r()*7),rayPhase:r()*Math.PI*2})}return i}function Tr(e,t,n,r,i,a){let o=0,s=0;for(let a=0;a<i.length;a++){let c=i[a],l=e*c.cx+t*c.cy+n*c.cz;if(l<c.cosOuter)continue;let u=Math.sqrt(Math.max(0,2*(1-l)))*c.invR*(1+(r-.5)*.13);if(u<.9){let e=-(1-(u/.9)**3.2)*.48*c.depth;if(c.hasPeak&&u<.24){let t=1-u/.24;e+=t*t*.25*c.depth}o+=e}else if(u<1.12){let e=(u-.9)/.22,t=Math.sin(e*Math.PI)*(1-e*.44);o+=t*.34*c.depth,c.ejectaBright>0&&(s+=t*c.ejectaBright*.62)}else if(c.ejectaBright>0&&u<2){let r=(u-1.12)/.88,i=.5+.5*Math.sin(Math.atan2(t-c.cy,e-c.cx+(n-c.cz)*.7)*c.rayFreq+c.rayPhase);s+=(1-r)**1.8*i**2.4*c.ejectaBright*.55}}a.height=o,a.ejecta=yr(s)}function Er(e,t,n,r){let i=new Xe(e,t,n,tt);return i.colorSpace=``,i.flipY=!1,i.wrapS=wt,i.wrapT=Re,i.minFilter=ot,i.magFilter=je,i.generateMipmaps=!0,i.anisotropy=Math.min(8,Math.max(1,r)),i.needsUpdate=!0,i}function Dr(e,t,n,r,i,a){e[t]=yr(n)*255+.5|0,e[t+1]=yr(r)*255+.5|0,e[t+2]=yr(i)*255+.5|0,e[t+3]=yr(a)*255+.5|0}function Or(e,t,n=4,r=512,i=256){let a=new Uint8Array(r*i*4),o=e===0||e===2?new Uint8Array(r*i*4):null,s=new Float32Array(r),c=new Float32Array(r);for(let e=0;e<r;e++){let t=(e+.5)/r*Math.PI*2;s[e]=Math.cos(t),c[e]=Math.sin(t)}let l=t*1.7,u=t*-1.1,d=t*2.3,f=e>=3?wr(t+e*13.7,145):null,p={height:0,ejecta:0},m=0,h=null,g=t=>{let n=(1-(t+.5)/i)*Math.PI,m=Math.sin(n),h=Math.cos(n),g=t*r*4;for(let t=0;t<r;t++){let n=-s[t]*m,r=c[t]*m,i=g+t*4,_=n+l,v=h+u,y=r+d;if(e===0){let e=xr(_*2.6,v*2.6,y*2.6)*1.15,t=Sr(_*3.1+e,v*3.1-e*.75,y*3.1+e*.85),s=Math.sin(n*24+r*17+e*5.2+h*8.5)*.5+.5,c=Math.sin(n*56-r*38+t*7.2)*.5+.5,l=Cr(_*8.8+e*.7,v*8.8+e*.7,y*8.8+e*.7),u=Cr(_*18.5-e*.5,v*18.5+e*.4,y*18.5),d=xr(_*22,v*22,y*22),f=X(.47,.72,t),p=X(.35,.23,t)*(1-X(.55,.8,Math.abs(h))),m=yr(1-f*.86-p*.9),g=s*.56+c*.28+d*.16,b=Y(.75,.91,g),x=Y(.62,.78,g),S=Y(.43,.57,g),C=X(.28,.66,xr(_*4.8,v*4.8,y*4.8));b=Y(b,.84,C*.34*m),x=Y(x,.68,C*.34*m),S=Y(S,.46,C*.34*m);let w=X(.64,.86,l)*m*.24;b=Y(b,.54,w),x=Y(x,.41,w),S=Y(S,.28,w);let T=X(.24,.8,l*.64+u*.36),E=Y(.46,.72,T),D=Y(.32,.54,T),O=Y(.21,.36,T);b=Y(b,E,f*.84),x=Y(x,D,f*.84),S=Y(S,O,f*.84);let k=X(.62,.9,u)*(.24*f+.08);b*=1-k,x*=1-k,S*=1-k,b=Y(b,.93,p*.78),x=Y(x,.86,p*.78),S=Y(S,.72,p*.78);let A=(xr(_*7.5,v*7.5,y*7.5)-.5)*.06,j=X(.92,.985,Math.abs(h)+A)*.4;if(b=Y(b,.9,j),x=Y(x,.87,j),S=Y(S,.82,j),Dr(a,i,b,x,S,1),o){let e=xr(_*3.8+4.2,v*3.8,y*3.8-2.1),t=yr(X(.7,.92,Sr(n*4.5+e*1.4,h*10.5+e*.8,r*4.5-e*1.2))*.24);Dr(o,i,.96,.92,.84,t)}}else if(e===1){let e=Sr(_*3.8,v*3.8,y*3.8),t=xr(_*9.5+e*1.4,v*9.5,y*9.5-e*1.2),o=h+(e-.5)*.14+(t-.5)*.045,s=Math.sin(o*20)*.5+.5,c=Math.sin(o*46+e*3.2)*.5+.5,l=Math.cos(o*11-.5)*.5+.5,u=yr(s*.5+c*.25+l*.25),d=Y(.46,.88,u),f=Y(.26,.72,u),p=Y(.16,.52,u),m=X(.68,.9,u)*(1-X(.65,.92,Math.abs(h)));d=Y(d,.95,m*.55),f=Y(f,.87,m*.55),p=Y(p,.73,m*.55);let g=(h+.26)/.11,b=Math.atan2(r,n)-.85,x=Math.atan2(Math.sin(b),Math.cos(b))/.28,S=Math.hypot(g,x);if(S<1.25){let e=X(1.22,.25,S),t=Math.sin(S*10+Math.atan2(g,x)*2)*.5+.5;d=Y(d,Y(.76,.94,t),e*.78),f=Y(f,Y(.36,.58,t),e*.78),p=Y(p,Y(.18,.34,t),e*.78)}let C=X(.68,.96,Math.abs(h));d=Y(d,.34,C*.52),f=Y(f,.27,C*.52),p=Y(p,.24,C*.52),Dr(a,i,d,f,p,1)}else if(e===2){let e=Sr(_*2.4,v*5.2,y*2.4),t=Sr(_*3.8+e*1.4,v*6.4-e*.8,y*3.8+e*1.1),s=xr(_*9.5+t*1.9,v*11.2,y*9.5-t*1.6),c=xr(_*19+s*1.4,v*22,y*19-s*1.2),l=Math.atan2(r,n),u=h+(e-.5)*.16+(t-.5)*.085+(s-.5)*.036+Math.sin(l*2+h*5)*.028,d=Math.sin(u*15+.55)*.5+.5,f=Math.sin(u*32-t*3.2+1.1)*.5+.5,p=Math.cos(u*58+s*2.8)*.5+.5,m=yr(d*.46+f*.34+p*.2),g=Y(.46,.88,m),b=Y(.17,.45,m),x=Y(.06,.18,m),S=yr((Math.exp(-(((u-.28)/.055)**2))+Math.exp(-(((u+.16)/.048)**2))*.85+Math.exp(-(((u+.52)/.065)**2))*.75)*(.62+.38*(1-s)));g=Y(g,.3,S*.68),b=Y(b,.1,S*.72),x=Y(x,.04,S*.76);let C=Math.exp(-(((u+.02+(t-.5)*.09)/.095)**2)),w=Math.exp(-(((u-.4+(s-.5)*.08)/.075)**2))*.78,T=Math.exp(-(((u+.38-(t-.5)*.07)/.065)**2))*.72,E=yr((C+w+T)*X(.28,.76,t*.55+c*.45)*1.15);g=Y(g,.94,E*.74),b=Y(b,.83,E*.74),x=Y(x,.7,E*.72);let D=X(.54,.84,s*.65+f*.35)*(1-E*.6);g=Y(g,.93,D*.42),b=Y(b,.5,D*.38),x=Y(x,.17,D*.32);let O=X(.68,.96,Math.abs(h));if(g=Y(g,.42,O*.48),b=Y(b,.19,O*.5),x=Y(x,.09,O*.52),Dr(a,i,g,b,x,1),o){let a=yr(X(.58,.86,Sr(n*3.8+t*1.8,h*14+e*1.4,r*3.8-s))*.42);Dr(o,i,.96,.88,.78,a)}}else if(e===3){let e=xr(_*2.4,v*2.4,y*2.4),t=Sr(_*5.2,v*5.2,y*5.2),o=Cr(_*9+e,v*9,y*9);f&&Tr(n,h,r,t,f,p);let s=X(.46,.3,e),c=X(.18,.78,yr(t*.45+o*.25+p.height*.52)),l=Y(.42,.76,c),u=Y(.39,.71,c),d=Y(.35,.63,c);l=Y(l,.22+c*.14,s*.78),u=Y(u,.21+c*.13,s*.78),d=Y(d,.2+c*.12,s*.78),l=Y(l,.94,p.ejecta*.58),u=Y(u,.91,p.ejecta*.58),d=Y(d,.85,p.ejecta*.58),Dr(a,i,l,u,d,1)}else if(e===4){let e=xr(_*3,v*3,y*3),t=Sr(_*4.4+e,v*4.4-e*.7,y*4.4+e),o=Cr(_*10.5+e*.9,v*10.5,y*10.5-e*.8);f&&Tr(n,h,r,t,f,p);let s=X(.2,.8,yr(t*.5+o*.28+p.height*.34)),c=Y(.34,.76,s),l=Y(.19,.48,s),u=Y(.13,.3,s),d=X(.68,.92,o)*.55;c*=1-d*.58,l*=1-d*.62,u*=1-d*.65;let m=X(.38,.22,t)*.42;c=Y(c,.82,m),l=Y(l,.62,m),u=Y(u,.44,m),c=Y(c,.88,p.ejecta*.36),l=Y(l,.74,p.ejecta*.36),u=Y(u,.58,p.ejecta*.36),Dr(a,i,c,l,u,1)}else if(e===5){let e=Sr(_*3.8,v*3.8,y*3.8),t=Cr(_*11.8+e*1.4,v*11.8,y*11.8-e);f&&Tr(n,h,r,e,f,p);let o=X(.16,.82,yr(e*.44+p.height*.44)),s=Y(.46,.85,o),c=Y(.49,.87,o),l=Y(.54,.9,o),u=Math.exp(-(((h+(e-.5)*.22)*7.5)**2)),d=X(.55,.86,t)*(.35+.65*u);s=Y(s,.94,d*.55),c=Y(c,.96,d*.55),l=Y(l,.99,d*.55);let m=X(.62,.85,e)*.42;s=Y(s,.32,m),c=Y(c,.35,m),l=Y(l,.42,m),Dr(a,i,s,c,l,1)}else if(e===6){let e=xr(_*3.2,v*3.2,y*3.2),t=Sr(_*4.8+e*1.3,v*4.8-e,y*4.8+e*.9),n=Cr(_*11.2+e*.8,v*11.2,y*11.2+e),r=xr(_*14,v*14,y*14),o=Y(.84,.94,X(.25,.75,t)),s=Y(.56,.86,X(.28,.78,t)),c=Y(.16,.44,X(.36,.85,t)),l=X(.56,.8,r)*.55;o=Y(o,.82,l),s=Y(s,.38,l),c=Y(c,.12,l);let u=X(.7,.86,n);o=Y(o,.14,u*.88),s=Y(s,.11,u*.88),c=Y(c,.09,u*.88);let d=X(.85,.95,n);o=Y(o,1,d),s=Y(s,.46,d),c=Y(c,.08,d),Dr(a,i,o,s,c,1)}else if(e===7){let e=Sr(_*3.4,v*3.4,y*3.4),t=xr(_*8.4+e,v*8.4,y*8.4-e),n=h+(e-.5)*.1+(t-.5)*.03,r=Math.sin(n*14+.5)*.5+.5,o=Math.cos(n*28-e*2)*.5+.5,s=r*.65+o*.35,c=Y(.62,.88,s),l=Y(.42,.68,s),u=Y(.18,.36,s),d=X(.64,.94,Math.abs(h)+(e-.5)*.08);c=Y(c,.34,d*.72),l=Y(l,.24,d*.72),u=Y(u,.16,d*.72),Dr(a,i,c,l,u,1)}else if(e===8){let e=Sr(_*4.5,v*4.5,y*4.5),t=Cr(_*10,v*10,y*10);f&&Tr(n,h,r,e,f,p);let o=X(.18,.78,yr(e*.45+t*.25+p.height*.48)),s=X(-.08,.18,n+(e-.5)*.34-Math.abs(h)*.22),c=Y(.64,.92,o),l=Y(.63,.9,o),u=Y(.6,.87,o),d=Y(.1,.24,o),m=Y(.08,.2,o),g=Y(.07,.17,o);c=Y(c,d,s*.92),l=Y(l,m,s*.92),u=Y(u,g,s*.92);let b=Math.exp(-((h*18)**2))*X(.35,.75,t);c=Y(c,.78,b*.38),l=Y(l,.74,b*.38),u=Y(u,.68,b*.38),Dr(a,i,c,l,u,1)}else if(e===9){let e=Sr(_*3.6,v*3.6,y*3.6),t=Cr(_*6.8+e*.8,v*6.8-e*.6,y*6.8+e*.7),n=Cr(_*13.5-e*.5,v*13.5+e*.9,y*13.5),r=Y(.7,.9,X(.24,.76,e)),o=Y(.79,.94,X(.24,.76,e)),s=Y(.86,.98,X(.24,.76,e)),c=X(.62,.92,t)**1.4,l=X(.66,.94,n)**1.5,u=yr(c*.82+l*.45);r=Y(r,.56,u*.75),o=Y(o,.35,u*.82),s=Y(s,.25,u*.86);let d=X(.62,.8,xr(_*7.5+3.1,v*7.5,y*7.5));r=Y(r,.66,d*.38),o=Y(o,.54,d*.38),s=Y(s,.48,d*.38),Dr(a,i,r,o,s,1)}else if(e===10){let e=xr(_*3,v*3,y*3),t=yr(Math.sin(_*26+e*5)*Math.sin(v*26-e*4.5)*Math.sin(y*26+e*4)*.5+.5),o=Sr(_*5.2,v*5.2,y*5.2),s=X(-.18,.24,-h+(e-.5)*.38),c=Y(.46,.68,t*.55+o*.45),l=Y(.5,.67,t*.55+o*.45),u=Y(.54,.7,t*.55+o*.45),d=Y(.76,.92,o),f=Y(.66,.84,o),p=Y(.66,.85,o);c=Y(c,d,s*.88),l=Y(l,f,s*.88),u=Y(u,p,s*.88);let m=X(.66,.86,Sr(n*16+r*8,h*6,r*16-n*8))*s*.48;c=Y(c,.22,m),l=Y(l,.2,m),u=Y(u,.23,m),Dr(a,i,c,l,u,1)}else{let e=Sr(_*4.6,v*4.6,y*4.6),t=X(.72,.96,Math.sin(n*24+h*18-r*12+e*3.2)*.5+.5);f&&Tr(n,h,r,e,f,p);let o=X(.16,.82,yr(e*.48+p.height*.52-t*.22)),s=Y(.14,.36,o),c=Y(.15,.38,o),l=Y(.18,.44,o);s=Y(s,.82,p.ejecta*.72),c=Y(c,.89,p.ejecta*.72),l=Y(l,.96,p.ejecta*.72),Dr(a,i,s,c,l,1)}}};return{step(e=10){if(h)return h;let t=performance.now()+e;for(;m<i&&(g(m),m++,!(!(m&3)&&performance.now()>=t)););return m>=i?h={albedoTex:Er(a,r,i,n),cloudsTex:o?Er(o,r,i,n):null,width:r,height:i}:null}}}var kr=140,Z={id:`gargantua`,name:`Gargantua`,schwarzschildRadius:kr,shadowRadius:kr*2.6,outerVolumeRadius:kr*16.5,tiltDeg:11.5},Ar=[{id:`endurance`,name:`Endurance`,shortName:`Endurance`,sceneRadius:.68,orbitRadius:3420,eccentricity:.014,inclinationDeg:3.4,orbitalPeriodDays:9.2,rotationHours:.003,axialTiltDeg:26,initialAngle:.24,styleIndex:0,fallbackColor:[.88,.9,.94],atmosphereColor:[.62,.84,1],atmosphereStrength:0,hasOceanSpecular:!1,isSpaceship:!0},{id:`miller`,name:`Miller's Planet`,shortName:`Miller`,sceneRadius:1.3,orbitRadius:4850,eccentricity:.012,inclinationDeg:1.4,orbitalPeriodDays:14,rotationHours:28,axialTiltDeg:4.5,initialAngle:.58,styleIndex:0,fallbackColor:[.14,.38,.58],atmosphereColor:[.54,.8,1],atmosphereStrength:.86,hasOceanSpecular:!0},{id:`mann`,name:`Mann's Planet`,shortName:`Mann`,sceneRadius:1.12,orbitRadius:11600,eccentricity:.42,inclinationDeg:5.8,orbitalPeriodDays:92,rotationHours:67,axialTiltDeg:16,initialAngle:2.35,styleIndex:1,fallbackColor:[.76,.84,.9],atmosphereColor:[.68,.84,.96],atmosphereStrength:.72,hasOceanSpecular:!1},{id:`edmunds`,name:`Edmunds' Planet`,shortName:`Edmunds`,sceneRadius:.96,orbitRadius:21500,eccentricity:.045,inclinationDeg:2.6,orbitalPeriodDays:245,rotationHours:22.5,axialTiltDeg:19.4,initialAngle:4.72,styleIndex:2,fallbackColor:[.68,.54,.4],atmosphereColor:[.6,.82,.98],atmosphereStrength:.68,hasOceanSpecular:!0}],jr=6e3,Q=new V;function Mr(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Nr(e,t,n){let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)}function Pr(e,t,n,r,i){if(e<=t||e>=i)return 0;let a=Math.log10(Math.max(1e-9,e));return Nr(Math.log10(t),Math.log10(n),a)*(1-Nr(Math.log10(r),Math.log10(i),a))}function Fr(e,t){return new R({vertexShader:ht,fragmentShader:st,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,uniforms:{uOpacity:{value:0},uPixelRatio:{value:t},uSizeScale:{value:e}}})}function Ir(){return new R({vertexShader:it,fragmentShader:yt,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,uniforms:{uOpacity:{value:0}}})}function Lr(e,t,n,r,i){return new R({vertexShader:lt,fragmentShader:dt,transparent:!0,depthWrite:!1,depthTest:!0,side:2,blending:2,uniforms:{uOpacity:{value:0},uKind:{value:e},uSeed:{value:t},uCoreColor:{value:new V(n[0],n[1],n[2])},uArmColor:{value:new V(r[0],r[1],r[2])},uDetailTex:{value:i}}})}function Rr(e,t,n,r=0){return new R({vertexShader:Ct,fragmentShader:bt,transparent:!0,depthWrite:!1,depthTest:!0,side:1,blending:1,uniforms:{uOpacity:{value:0},uRot:{value:e},uMorphology:{value:r},uPrimaryColor:{value:new V(t[0],t[1],t[2])},uSecondaryColor:{value:new V(n[0],n[1],n[2])}}})}function zr(e){switch(e){case`O`:case`B`:return[.64,.84,1];case`A`:return[.88,.94,1];case`F`:return[1,.96,.86];case`G`:return[1,.88,.58];case`K`:return[1,.7,.38];case`M`:return[1,.44,.26];default:return[1,.88,.64]}}var Br=class e{static{this.PROXIMITY_SLOT_COUNT=12}constructor(e=1){this.root=new z,this.ownedGeometries=[],this.ownedMaterials=[],this.ownedTextures=[],this.hyperspaceLines=null,this.regionRingLines=null,this.landmarks=[],this.landmarkBuffer=[],this.sectorUnlabeledLocalPos=new Float32Array,this.sectorUnlabeledSpec=new Uint8Array,this.galaxyUnlabeledPos=new Float32Array,this.galaxyUnlabeledSpec=new Uint8Array,this.proximitySlotIndices=[],this.pinnedProximitySlotId=null,this.pinnedProximityStar=null,this.proxCandidates=[],this.placedScratch=[],this.landmarksWereVisible=!1,this.proxTick=0,this.lastProxRefDistLy=0,this.activeProxStarSlots=[],this.pixelRatio=e,this.root.visible=!1,this.root.renderOrder=-2,this.galaxyDetailTex=t(203),this.ownedTextures.push(this.galaxyDetailTex),this.buildSectorTier(),this.buildGalaxyTier(),this.buildPinnedBeacon(),this.buildLandmarkCatalog()}buildPinnedBeacon(){let e=new Ue;this.pinnedBeaconPosAttr=new Ve(new Float32Array([0,0,0]),3),this.pinnedBeaconColAttr=new Ve(new Float32Array([.76,.92,1]),3),e.setAttribute(`position`,this.pinnedBeaconPosAttr),e.setAttribute(`aColor`,this.pinnedBeaconColAttr),e.setAttribute(`aSize`,new Ve(new Float32Array([26]),1)),this.ownedGeometries.push(e),this.pinnedBeaconMat=Fr(18,this.pixelRatio),this.ownedMaterials.push(this.pinnedBeaconMat),this.pinnedBeaconPoints=new ft(e,this.pinnedBeaconMat),this.pinnedBeaconPoints.frustumCulled=!1,this.pinnedBeaconPoints.visible=!1,this.pinnedBeaconPoints.renderOrder=5,this.root.add(this.pinnedBeaconPoints)}setOrbitsVisible(e){this.hyperspaceLines&&(this.hyperspaceLines.visible=e),this.regionRingLines&&(this.regionRingLines.visible=e)}setPixelRatio(e){this.pixelRatio=e;for(let t of this.ownedMaterials)t instanceof R&&t.uniforms.uPixelRatio&&(t.uniforms.uPixelRatio.value=e)}getLandmarkDefinitions(){return this.landmarks.map(e=>({id:e.id,name:e.name,region:e.region,kind:e.kind,systemId:e.systemId,isProximitySlot:e.isProximitySlot}))}getLandmarkById(e){return this.landmarks.find(t=>t.id===e)}clearPinnedProximityStar(){this.pinnedProximityStar=null,this.pinnedProximitySlotId=null,this.pinnedBeaconPoints&&(this.pinnedBeaconPoints.visible=!1)}pinProximitySlot(e){let t=this.landmarks.find(t=>t.id===e&&t.isProximitySlot);if(!t||t.explorableSeed===void 0||!t.proximityStarKey)return!1;let n=t.explorableSpectral??`G`;return this.pinnedProximitySlotId=e,this.pinnedProximityStar={starKey:t.proximityStarKey,name:t.name,region:t.region,posLy:[t.posLy[0],t.posLy[1],t.posLy[2]],seed:t.explorableSeed,spectral:n,focusDistLy:t.focusDistLy},this.syncPinnedBeaconColor(n),!0}pinUnlabeledStar(e){let t=null;for(let n=0;n<this.proximitySlotIndices.length;n++){let r=this.landmarks[this.proximitySlotIndices[n]];if(r.proximityStarKey===e.starKey){t=r.id;break}}return!t&&this.proximitySlotIndices.length>0&&(t=this.landmarks[this.proximitySlotIndices[0]].id),t?(this.pinnedProximitySlotId=t,this.pinnedProximityStar={starKey:e.starKey,name:e.name,region:e.region,posLy:[e.posLy[0],e.posLy[1],e.posLy[2]],seed:e.seed,spectral:e.spectral,focusDistLy:e.focusDistLy},this.applyStarToSlot(t,this.pinnedProximityStar),this.syncPinnedBeaconColor(e.spectral),t):null}syncPinnedBeaconColor(e){let t=zr(e),n=this.pinnedBeaconColAttr.array;n[0]=t[0],n[1]=t[1],n[2]=t[2],this.pinnedBeaconColAttr.needsUpdate=!0}applyStarToSlot(e,t){let n=this.landmarks.findIndex(t=>t.id===e);if(n<0)return;let r=this.landmarks[n],i=this.landmarkBuffer[n];r.name=t.name,r.region=t.region,r.posLy[0]=t.posLy[0],r.posLy[1]=t.posLy[1],r.posLy[2]=t.posLy[2],r.explorableSeed=t.seed,r.explorableSpectral=t.spectral,r.focusDistLy=t.focusDistLy,r.proximityStarKey=t.starKey,i&&(i.name=t.name,i.region=t.region,i.posLy=r.posLy,i.explorableSeed=t.seed,i.explorableSpectral=t.spectral,i.focusDistLy=t.focusDistLy)}registerTier(e,t=[0,0,0]){let n=new z;return n.visible=!1,this.root.add(n),{group:n,unitLy:e,originLy:t,materials:[],baseOpacities:[]}}addPoints(e,t,n,r,i,a,o=0){let s=new Ue;s.setAttribute(`position`,new Ve(t,3)),s.setAttribute(`aColor`,new Ve(n,3)),s.setAttribute(`aSize`,new Ve(r,1)),this.ownedGeometries.push(s);let c=Fr(i,this.pixelRatio);this.ownedMaterials.push(c);let l=new ft(s,c);return l.frustumCulled=!1,l.renderOrder=o,e.group.add(l),e.materials.push(c),e.baseOpacities.push(a),l}buildSectorTier(){let e=this.registerTier(1,[0,0,0]);this.sectorTier=e;let t=Mr(0x57a40a45),n=4600,r=4601,i=new Float32Array(r*3),a=new Float32Array(r*3),o=new Float32Array(r);i[0]=0,i[1]=0,i[2]=0,a[0]=1,a[1]=.9,a[2]=.62,o[0]=30;let s=[[.62,.82,1],[.86,.93,1],[1,.95,.84],[1,.86,.6],[1,.68,.42],[1,.48,.3]];this.sectorUnlabeledLocalPos=new Float32Array(n*3),this.sectorUnlabeledSpec=new Uint8Array(n);for(let e=1;e<r;e++){let n=10**(.55+t()*3.48),r=t()*Math.PI*2,c=t()*2-1,l=Math.sqrt(Math.max(0,1-c*c)),u=1/(1+n/900),d=n*l*Math.cos(r),f=n*c*Math.max(.14,u),p=n*l*Math.sin(r);i[e*3]=d,i[e*3+1]=f,i[e*3+2]=p;let m=Math.floor(t()**.78*s.length),h=s[m];a[e*3]=h[0],a[e*3+1]=h[1],a[e*3+2]=h[2],o[e]=5.2+t()**2.1*15.5;let g=e-1;this.sectorUnlabeledLocalPos[g*3]=d,this.sectorUnlabeledLocalPos[g*3+1]=f,this.sectorUnlabeledLocalPos[g*3+2]=p,this.sectorUnlabeledSpec[g]=m}this.addPoints(e,i,a,o,16.5,.92,1)}buildGalaxyTier(){let e=this.registerTier(1e3,[0,0,0]);this.galaxyTier=e;let t=Mr(0x77001977),n=new gt(144,144);n.rotateX(-Math.PI*.5),this.ownedGeometries.push(n);let r=Lr(0,4.19,[1,.8,.42],[.32,.72,1],this.galaxyDetailTex);this.ownedMaterials.push(r);let i=new U(n,r);i.frustumCulled=!1,i.renderOrder=1,e.group.add(i),e.materials.push(r),e.baseOpacities.push(.95);let a=new gt(48,28);this.ownedGeometries.push(a);let o=Lr(4,6.31,[1,.82,.46],[.86,.68,.44],this.galaxyDetailTex);this.ownedMaterials.push(o);let s=new U(a,o);s.rotation.y=.52,s.frustumCulled=!1,s.renderOrder=1,e.group.add(s),e.materials.push(o),e.baseOpacities.push(.45);let c=26e3,l=new Float32Array(c*3),u=new Float32Array(c*3),d=new Float32Array(c),f=ie/1e3;for(let e=0;e<c;e++){let n=0,r=0,i=0,a=1,o=1,s=1,c=8;if(e<5400){let e=t()**1.75*16.5,l=t()*Math.PI*2,u=t()*2-1,d=Math.sqrt(Math.max(0,1-u*u)),f=e*d*Math.cos(l)*1.38,p=e*d*Math.sin(l)*.68,m=.44;n=f*Math.cos(m)-p*Math.sin(m),i=f*Math.sin(m)+p*Math.cos(m),r=e*u*.48;let h=Math.exp(-e/8);a=1,o=.78+h*.18,s=.42+h*.36,c=7.5+t()*10.5}else if(e<24200){let l=e%4,u=.09+t()**.78*.91,d=u*f,p=l*Math.PI/2+Math.log(Math.max(.06,u))*4.15+((t()-.5)*(.48+u*.46)+(t()-.5)*.28),m=(1.9-u*.9)*(t()-.5)*(t()<.72?1:2.5);n=Math.cos(p)*d,r=m,i=Math.sin(p)*d;let h=n<-14&&i<-8;if(t()>.935&&u>.22&&u<.88)a=h?.84:1,o=h?.34:.42,s=h?1:.72,c=12+t()*10;else if(h)a=.54+t()*.24,o=.62+t()*.24,s=1,c=5+t()**2*11;else{let e=Math.exp(-u*2.8);a=.54+e*.46,o=.8+e*.12,s=1-e*.42,c=5.2+t()**2*11.5}}else{let e=14+t()**.8*64,l=t()*2-1,u=t()*Math.PI*2,d=Math.sqrt(Math.max(0,1-l*l));n=e*d*Math.cos(u),r=e*l*.85,i=e*d*Math.sin(u),a=1,o=.85,s=.66,c=6.5+t()*8.5}l[e*3]=n,l[e*3+1]=r,l[e*3+2]=i,u[e*3]=a,u[e*3+1]=o,u[e*3+2]=s,d[e]=c}let p=6500;this.galaxyUnlabeledPos=new Float32Array(p*3),this.galaxyUnlabeledSpec=new Uint8Array(p);for(let e=0;e<p;e++){let t=e*4;this.galaxyUnlabeledPos[e*3]=l[t*3]*1e3,this.galaxyUnlabeledPos[e*3+1]=l[t*3+1]*1e3,this.galaxyUnlabeledPos[e*3+2]=l[t*3+2]*1e3;let n=u[t*3],r=u[t*3+2];this.galaxyUnlabeledSpec[e]=r>.9&&n<.72?0:r>.82?1:r>.68?2:r>.54?3:4}let m=13e3,h=new Float32Array(m*3),g=new Float32Array(m*3),_=new Float32Array(m);for(let e=0;e<m;e++){let t=e*2;h[e*3]=l[t*3],h[e*3+1]=l[t*3+1],h[e*3+2]=l[t*3+2],g[e*3]=u[t*3],g[e*3+1]=u[t*3+1],g[e*3+2]=u[t*3+2],_[e]=d[t]*1.14}this.addPoints(e,h,g,_,13,.72,2);let v=new Float32Array(me.length*3),y=new Float32Array(me.length*3),b=new Float32Array(me.length);for(let e=0;e<me.length;e++){let t=me[e];v[e*3]=t.posLy[0]/1e3,v[e*3+1]=t.posLy[1]/1e3,v[e*3+2]=t.posLy[2]/1e3;let n=zr(t.spectralClass);y[e*3]=n[0],y[e*3+1]=n[1],y[e*3+2]=n[2],b[e]=t.labelPriority===1?26:t.labelPriority===2?20:16}this.addPoints(e,v,y,b,15,.96,4);let x=[],S=[];for(let e of ye){let t=[];for(let n of e.waypoints)if(typeof n==`string`){let e=we(n);e&&t.push(new V(e.posLy[0]/1e3,e.posLy[1]/1e3,e.posLy[2]/1e3))}else t.push(new V(n[0]/1e3,n[1]/1e3,n[2]/1e3));if(t.length<2)continue;let n=new Ge(t,!1,`centripetal`,.45),r=(t.length-1)*12,i=n.getPoints(r);for(let t=0;t<i.length-1;t++){let n=i[t],r=i[t+1],a=t/Math.max(1,i.length-1),o=(t+1)/Math.max(1,i.length-1),s=.55+.45*Math.sin(a*Math.PI),c=.55+.45*Math.sin(o*Math.PI);x.push(n.x,n.y+.08,n.z,r.x,r.y+.08,r.z),S.push(e.color[0]*s,e.color[1]*s,e.color[2]*s,e.color[0]*c,e.color[1]*c,e.color[2]*c)}}if(x.length>0){let t=new Ue;t.setAttribute(`position`,new Ze(x,3)),t.setAttribute(`aColor`,new Ze(S,3)),this.ownedGeometries.push(t);let n=Ir();this.ownedMaterials.push(n);let r=new Ke(t,n);r.frustumCulled=!1,r.renderOrder=3,this.hyperspaceLines=r,e.group.add(r),e.materials.push(n),e.baseOpacities.push(.68)}let C=[],w=[];for(let e of[{r:7.5,c:[1,.84,.48]},{r:17.5,c:[.62,.82,1]},{r:28.5,c:[.44,.72,.96]},{r:42,c:[.38,.62,.88]},{r:58,c:[.32,.48,.76]}])for(let t=0;t<96;t++){if(t%2==1)continue;let n=t/96*Math.PI*2,r=(t+1)/96*Math.PI*2;C.push(Math.cos(n)*e.r,-.06,Math.sin(n)*e.r,Math.cos(r)*e.r,-.06,Math.sin(r)*e.r),w.push(e.c[0],e.c[1],e.c[2],e.c[0],e.c[1],e.c[2])}let T=new Ue;T.setAttribute(`position`,new Ze(C,3)),T.setAttribute(`aColor`,new Ze(w,3)),this.ownedGeometries.push(T);let E=Ir();this.ownedMaterials.push(E);let D=new Ke(T,E);D.frustumCulled=!1,D.renderOrder=2,this.regionRingLines=D,e.group.add(D),e.materials.push(E),e.baseOpacities.push(.24);let O=new H(1,24,18);this.ownedGeometries.push(O);let k=[7,0,1,4,3];for(let t=0;t<xe.length;t++){let n=xe[t],r=Rr(n.seed*.67,n.primaryColor,n.secondaryColor,k[t%k.length]);this.ownedMaterials.push(r);let i=new U(O,r);i.position.set(n.posLy[0]/1e3,n.posLy[1]/1e3,n.posLy[2]/1e3);let a=n.radiusLy/1e3*.58;i.scale.set(a*1.32,a*.52,a*.96),i.rotation.set(.14+n.seed%5*.08,n.seed*.65,-.12+n.seed%3*.08),i.frustumCulled=!1,i.renderOrder=2,e.group.add(i),e.materials.push(r),e.baseOpacities.push(.84)}let A=new gt(1,1);A.rotateX(-Math.PI*.5),this.ownedGeometries.push(A);let j=new Float32Array(Ce.length*750*3),M=new Float32Array(Ce.length*750*3),N=new Float32Array(Ce.length*750),ee=0;for(let n=0;n<Ce.length;n++){let r=Ce[n],i=r.diameterLy/1e3*1.25,a=Lr(n===0?2:3,14.7+n*5.3,r.coreColor,r.armColor,this.galaxyDetailTex);this.ownedMaterials.push(a);let o=new U(A,a);o.scale.setScalar(i),o.position.set(r.posLy[0]/1e3,r.posLy[1]/1e3,r.posLy[2]/1e3),o.rotation.set(r.tiltRad[0],r.tiltRad[1],r.tiltRad[2]),o.frustumCulled=!1,o.renderOrder=2,e.group.add(o),e.materials.push(a),e.baseOpacities.push(.92);let s=new Le(r.tiltRad[0],r.tiltRad[1],r.tiltRad[2]),c=new V,l=r.diameterLy/1e3*.52;for(let e=0;e<750;e++){let e=t()**.85*l,n=t()*Math.PI*2+Math.log(Math.max(.08,e/l))*2.6;c.set(Math.cos(n)*e,(t()-.5)*l*.24,Math.sin(n)*e).applyEuler(s),j[ee*3]=r.posLy[0]/1e3+c.x,j[ee*3+1]=r.posLy[1]/1e3+c.y,j[ee*3+2]=r.posLy[2]/1e3+c.z;let i=Math.exp(-e/Math.max(1,l*.35));M[ee*3]=r.armColor[0]+(r.coreColor[0]-r.armColor[0])*i,M[ee*3+1]=r.armColor[1]+(r.coreColor[1]-r.armColor[1])*i,M[ee*3+2]=r.armColor[2]+(r.coreColor[2]-r.armColor[2])*i,N[ee]=5.5+t()*8.5,ee++}}this.addPoints(e,j,M,N,13.5,.84,3)}buildLandmarkCatalog(){let t=[],n=[...me].sort((e,t)=>e.labelPriority-t.labelPriority);for(let e of n)e.isSecret||t.push({id:`sw_lm_${e.id}`,name:e.name,region:e.region,posLy:e.posLy,minDistLy:e.labelPriority===1?.45:e.labelPriority===2?120:220,maxDistLy:e.labelPriority===1?26e4:e.labelPriority===2?16e4:88e3,focusDistLy:1850,kind:`system`,priority:e.labelPriority,systemId:e.id});t.push({id:`sw_lm_deep_core`,name:`Deep Core`,region:`Deep Core`,posLy:[0,0,0],minDistLy:14e3,maxDistLy:26e4,focusDistLy:24e3,kind:`core`,priority:1});for(let e of Ce)t.push({id:`sw_lm_${e.id}`,name:e.name,region:`Satellite Galaxy`,posLy:e.posLy,minDistLy:22e3,maxDistLy:26e4,focusDistLy:36e3,kind:`companion`,priority:2});for(let e of xe)t.push({id:`sw_lm_${e.id}`,name:e.name,region:`Nebula`,posLy:e.posLy,minDistLy:4500,maxDistLy:14e4,focusDistLy:Math.max(4500,e.radiusLy*1.9),kind:`nebula`,priority:3});for(let n=0;n<e.PROXIMITY_SLOT_COUNT;n++)t.push({id:`sw_prox_${n}`,name:`ORS-${100+n}A`,region:`Outer Rim`,posLy:[0,0,0],minDistLy:.4,maxDistLy:48e3,focusDistLy:120,kind:`system`,priority:4,explorableSeed:5e5+n,explorableSpectral:`G`,isProximitySlot:!0});this.landmarks=t,this.landmarkBuffer=t.map(e=>({id:e.id,name:e.name,region:e.region,x:0,y:0,visible:!1,opacity:0,kind:e.kind,posLy:e.posLy,focusDistLy:e.focusDistLy,systemId:e.systemId,explorableSeed:e.explorableSeed,explorableSpectral:e.explorableSpectral,isProximitySlot:e.isProximitySlot})),this.proximitySlotIndices.length=0;for(let e=0;e<this.landmarks.length;e++)this.landmarks[e].isProximitySlot&&this.proximitySlotIndices.push(e)}syncTier(e,t,n,r,i,a){let o=a>.004;if(e.group.visible=o,!o)return;let s=e.originLy[0]-t,c=e.originLy[1]-n,l=e.originLy[2]-r;e.group.position.set(s*i,c*i,l*i),e.group.scale.setScalar(e.unitLy*i);for(let t=0;t<e.materials.length;t++)e.materials[t].uniforms.uOpacity.value=e.baseOpacities[t]*a}update(e,t,n,r,i,a){if(!e||i<.0012)return this.root.visible=!1,{skyDomeOpacity:1,glPerLy:1};this.root.visible=!0;let o=jr/Math.max(1e-5,i);this.sectorTier.originLy=a;let s=Pr(i,.0012,.14,3600,26e3),c=Pr(i,480,7500,32e4,6e5);if(this.syncTier(this.sectorTier,t,n,r,o,s),this.syncTier(this.galaxyTier,t,n,r,o,c),this.pinnedProximityStar&&i>.08&&i<95e3){let e=this.pinnedProximityStar.posLy,i=this.pinnedBeaconPosAttr.array;i[0]=(e[0]-t)*o,i[1]=(e[1]-n)*o,i[2]=(e[2]-r)*o,this.pinnedBeaconPosAttr.needsUpdate=!0,this.pinnedBeaconMat.uniforms.uOpacity.value=.96,this.pinnedBeaconPoints.visible=!0}else this.pinnedBeaconPoints.visible=!1;return{skyDomeOpacity:1-Nr(Math.log10(2500),Math.log10(48e3),Math.log10(Math.max(1,i)))*.985,glPerLy:o}}findNearestUnlabeledStarOnScreen(e,t,n,r,i,a,o,s,c,l,u=46){if(c<.35||c>13e4)return null;let d=this.sectorTier.originLy[0],f=this.sectorTier.originLy[1],p=this.sectorTier.originLy[2],m=Math.hypot(a-d,o-f,s-p),h=Math.max(.5,c*.06),g=Math.max(c*4.2,80),_=null,v=-1,y=1/0,b=0,x=0,S=u,C=0,w=0,T=0,E=0,D=3,O=(d,f,p,m,O,k)=>{let A=p.length;for(let j=0;j<A;j++){let A=f[j*3]+m,M=f[j*3+1]+O,N=f[j*3+2]+k,ee=A-a,te=M-o,P=N-s,F=Math.hypot(ee,te,P);if(F<h||F>g||(Q.set(ee*l,te*l,P*l).project(e),Q.z<=-1||Q.z>=1))continue;let ne=(Q.x*.5+.5)*r,re=(-Q.y*.5+.5)*i,ie=Math.hypot(ne-t,re-n);if(ie>u)continue;let I=ie+Math.abs(Math.log10(Math.max(.5,F)/Math.max(.5,c)))*14;I<y&&(y=I,_=d,v=j,b=ne,x=re,S=ie,C=F,w=A,T=M,E=N,D=p[j])}};if(c<14e3&&m<14e3&&O(`sector`,this.sectorUnlabeledLocalPos,this.sectorUnlabeledSpec,d,f,p),(c>420||m>5e3)&&O(`galaxy`,this.galaxyUnlabeledPos,this.galaxyUnlabeledSpec,0,0,0),!_||v<0)return null;let k=[w,T,E],A=re(_,v,D,k);return{starKey:A.starKey,name:A.name,region:A.region,posLy:k,seed:A.seed,spectral:A.spectral,focusDistLy:_===`sector`?14:260,screenX:b,screenY:x,distPx:S,distLy:C}}projectLandmarks(e,t,n,r,i,a,o,s,c,l){if(!e||a<.35){if(this.landmarksWereVisible){for(let e=0;e<this.landmarkBuffer.length;e++)this.landmarkBuffer[e].visible=!1,this.landmarkBuffer[e].opacity=0;this.landmarksWereVisible=!1,this.activeProxStarSlots.length=0}return this.landmarkBuffer}this.landmarksWereVisible=!0;let u=this.placedScratch;u.length=0;for(let e=0;e<this.landmarks.length;e++){let d=this.landmarks[e],f=this.landmarkBuffer[e];if(d.isProximitySlot||d.systemId===l&&a<2){f.visible=!1,f.opacity=0;continue}let p=Pr(a,d.minDistLy*.72,d.minDistLy*1.45,d.maxDistLy*.75,d.maxDistLy*1.35);if(p<.04){f.visible=!1,f.opacity=0;continue}let m=(d.posLy[0]-n)*o,h=(d.posLy[1]-r)*o,g=(d.posLy[2]-i)*o;Q.set(m,h,g).project(t);let _=Q.z>-1&&Q.z<1,v=(Q.x*.5+.5)*s,y=(-Q.y*.5+.5)*c,b=v>28&&v<s-28&&y>58&&y<c-118;if(!_||!b){f.visible=!1,f.opacity=0;continue}let x=!1;for(let e=0;e<u.length;e++)if(Math.abs(u[e].x-v)<104&&Math.abs(u[e].y-y)<24){x=!0;break}x?(f.visible=!1,f.opacity=0):(u.push({x:v,y}),f.x=v,f.y=y,f.visible=!0,f.opacity=p*.94)}let d=this.lastProxRefDistLy>0?Math.max(a/this.lastProxRefDistLy,this.lastProxRefDistLy/Math.max(1e-6,a)):2,f=this.proxTick%4==0||d>1.18;return this.proxTick++,f&&(this.lastProxRefDistLy=a),this.projectProximityStars(t,n,r,i,a,o,s,c,u,f),this.landmarkBuffer}projectProximityStars(e,t,n,r,i,a,o,s,c,l){if(this.proximitySlotIndices.length===0)return;let u=null;if(this.pinnedProximityStar&&this.pinnedProximitySlotId&&i<95e3){let i=this.pinnedProximityStar;u=i.starKey;let l=this.landmarks.findIndex(e=>e.id===this.pinnedProximitySlotId);if(l>=0){this.applyStarToSlot(this.pinnedProximitySlotId,i);let u=this.landmarkBuffer[l],d=(i.posLy[0]-t)*a,f=(i.posLy[1]-n)*a,p=(i.posLy[2]-r)*a;Q.set(d,f,p).project(e);let m=(Q.x*.5+.5)*o,h=(-Q.y*.5+.5)*s;Q.z>-1&&Q.z<1&&m>28&&m<o-28&&h>58&&h<s-118&&(c.push({x:m,y:h}),u.x=m,u.y=h,u.visible=!0,u.opacity=.96)}}let d=46e3;if(i>=d||i<.6){this.activeProxStarSlots.length=0;return}let f=Nr(Math.log10(.6),Math.log10(1.6),Math.log10(i))*(1-Nr(Math.log10(d*.48),Math.log10(d),Math.log10(i)));if(f<.04){this.activeProxStarSlots.length=0;return}let p=this.sectorTier.originLy[0],m=this.sectorTier.originLy[1],h=this.sectorTier.originLy[2],g=Math.hypot(t-p,n-m,r-h),_=Math.max(.8,i*.12),v=Math.max(i*2.4,30),y=_*_,b=v*v;if(!l&&this.activeProxStarSlots.length>0){for(let i=0;i<this.activeProxStarSlots.length;i++){let l=this.activeProxStarSlots[i],u=this.landmarks[l];if(!u||u.id===this.pinnedProximitySlotId)continue;let d=u.posLy[0]-t,p=u.posLy[1]-n,m=u.posLy[2]-r,h=d*d+p*p+m*m;if(h<y||h>b||(Q.set(d*a,p*a,m*a).project(e),Q.z<=-1||Q.z>=1))continue;let g=(Q.x*.5+.5)*o,_=(-Q.y*.5+.5)*s;if(g<46||g>o-46||_<66||_>s-126)continue;let x=!1;for(let e=0;e<c.length;e++)if(Math.abs(c[e].x-g)<120&&Math.abs(c[e].y-_)<28){x=!0;break}if(x)continue;let S=this.landmarkBuffer[l],C=1-Nr(v*.55,v,Math.sqrt(h));c.push({x:g,y:_}),S.x=g,S.y=_,S.visible=!0,S.opacity=Math.max(.28,Math.min(.86,f*(.45+.55*C)*.88))}return}let x=o*.5,S=s*.5,C=Math.hypot(x,S),w=this.proxCandidates;w.length=0;let T=(c,l,u,d,f,p)=>{let m=u.length;for(let h=0;h<m;h++){let m=l[h*3]+d,g=l[h*3+1]+f,_=l[h*3+2]+p,v=m-t,T=g-n,E=_-r,D=v*v+T*T+E*E;if(D<y||D>b||(Q.set(v*a,T*a,E*a).project(e),Q.z<=-1||Q.z>=1))continue;let O=(Q.x*.5+.5)*o,k=(-Q.y*.5+.5)*s;if(O<46||O>o-46||k<66||k>s-126)continue;let A=Math.sqrt(D),j=Math.hypot(O-x,k-S)/Math.max(1,C),M=Math.abs(Math.log10(A/Math.max(1,i))),N=j*1.15+M*.85;w.push({pool:c,idx:h,x:m,y:g,z:_,sx:O,sy:k,distLy:A,score:N,spec:u[h]})}};if(i<9500&&g<13e3&&T(`sector`,this.sectorUnlabeledLocalPos,this.sectorUnlabeledSpec,p,m,h),(i>750||g>5e3)&&T(`galaxy`,this.galaxyUnlabeledPos,this.galaxyUnlabeledSpec,0,0,0),this.activeProxStarSlots.length=0,w.length===0)return;w.sort((e,t)=>e.score-t.score);let E=0,D=Math.min(this.proximitySlotIndices.length,10),O=0;for(let e=0;e<w.length&&O<D;e++){let t=w[e],n=!1;for(let e=0;e<c.length;e++)if(Math.abs(c[e].x-t.sx)<120&&Math.abs(c[e].y-t.sy)<28){n=!0;break}if(n)continue;let r=[t.x,t.y,t.z],i=re(t.pool,t.idx,t.spec,r);if(u&&i.starKey===u)continue;for(;E<this.proximitySlotIndices.length&&this.landmarks[this.proximitySlotIndices[E]].id===this.pinnedProximitySlotId;)E++;if(E>=this.proximitySlotIndices.length)break;let a=this.proximitySlotIndices[E++],o=this.landmarks[a].id;this.applyStarToSlot(o,{starKey:i.starKey,name:i.name,region:i.region,posLy:r,seed:i.seed,spectral:i.spectral,focusDistLy:t.pool===`sector`?14:260});let s=this.landmarkBuffer[a],l=1-Nr(v*.55,v,t.distLy);c.push({x:t.sx,y:t.sy}),s.x=t.sx,s.y=t.sy,s.visible=!0,s.opacity=Math.max(.28,Math.min(.86,f*(.45+.55*l)*.88)),this.activeProxStarSlots.push(a),O++}}dispose(){for(let e of this.ownedGeometries)e.dispose();for(let e of this.ownedMaterials)e.dispose();for(let e of this.ownedTextures)e.dispose()}},Vr=3.261563777,Hr=/^(hd 189733|hd 100546|wasp-76|wasp-121|wasp-12|wasp-107|kelt-9|k2-18|gj 1214|gj 504|55 cnc|kepler-186|kepler-51|kepler-452|kepler-22|kepler-10|toi-849|toi-700|hr 8799|bet pic|pds 70|proxima cen|trappist-1|tres-2|psr b1257\+12|51 peg|hd 209458|lhs 1140|ross 128|1swasp j1407|gq lup|v2376 ori)/i,Ur=[[/^55 cnc\b/i,`55 Cancri`],[/^proxima cen\b/i,`Proxima Centauri`],[/^bet pic\b/i,`Beta Pictoris`],[/^eps eri\b/i,`Epsilon Eridani`],[/^51 peg\b/i,`51 Pegasi`],[/^51 eri\b/i,`51 Eridani`],[/^tau cet\b/i,`Tau Ceti`],[/^ups and\b/i,`Upsilon Andromedae`],[/^kap and\b/i,`Kappa Andromedae`],[/^alf cen\b/i,`Alpha Centauri`],[/^gam cep\b/i,`Gamma Cephei`],[/^iot dra\b/i,`Iota Draconis`],[/^pollux\b/i,`Beta Geminorum`],[/^1swasp j1407\b/i,`J1407`]],Wr={"55 cnc e":[`55 Cancri e`,`Janssen`],"51 peg b":[`51 Pegasi b`,`Dimidium`],"hd 209458 b":[`Osiris`],"psr b1257+12 b":[`Draugr`],"psr b1257+12 c":[`Poltergeist`],"psr b1257+12 d":[`Phobetor`],"1swasp j1407 b":[`J1407b`,`J1407 b`,`Super Saturn`],"hd 189733 b":[`HD 189733b`,`Glass Rain Planet`],"hd 100546 b":[`HD 100546b`,`Largest Exoplanet`],"gj 504 b":[`GJ 504b`,`Pink Planet`,`Magenta Planet`],"tres-2 b":[`TrES-2b`,`Darkest Planet`],"kelt-9 b":[`KELT-9b`,`Hottest Exoplanet`]};function Gr(e){let t=[];for(let[n,r]of Ur)n.test(e)&&t.push(e.replace(n,r));let n=Wr[e.toLowerCase()];return n&&t.push(...n),t}function Kr(e){return!Number.isFinite(e)||e<=0?`Milky Way`:e>=1e3?`${(e/1e3).toFixed(1)} kly`:e>=100?`${Math.round(e).toLocaleString()} ly`:`${e.toFixed(1)} ly`}function qr(e){let t=Array.isArray(e.methods)?e.methods:[],n=Array.isArray(e.facilities)?e.facilities:[],r=Array.isArray(e.stars)?e.stars:[],i=[],a=[],o=new Map,s=[];for(let e=0;e<r.length;e++){let c=r[e],l=c[0];if(!l)continue;let u=typeof c[1]==`number`&&Number.isFinite(c[1])?c[1]:210,d=typeof c[2]==`number`&&Number.isFinite(c[2])?c[2]:22,f=typeof c[3]==`number`&&Number.isFinite(c[3])&&c[3]>0?c[3]:null,p=f===null?420:f*Vr,m=typeof c[4]==`number`&&c[4]>=1?c[4]:1,g=c[5]||void 0,_=typeof c[6]==`number`&&c[6]>0?Math.round(c[6]):void 0,v=typeof c[7]==`number`&&c[7]>0?c[7]:void 0,y=Array.isArray(c[9])?c[9]:[];if(y.length===0)continue;let b=/^psr\s+/i.test(l)||y.some(e=>{let n=e[9]>=0?t[e[9]]:``;return!!(n&&n.toLowerCase().includes(`pulsar`))}),C=b?{spectralClass:`O`,starRank:`neutron`,rankLabel:`Millisecond Pulsar`,radiusSolar:.08}:h(g,``,_),w=[];for(let e=0;e<y.length;e++){let r=y[e],i=r[0];if(!i)continue;let a=typeof r[1]==`number`&&r[1]>0?r[1]:null,o=typeof r[2]==`number`&&r[2]>0?r[2]:void 0,s=typeof r[3]==`number`&&r[3]>0?r[3]:void 0,l=typeof r[4]==`number`&&r[4]>0?r[4]:null,u=typeof r[5]==`number`&&r[5]>0?r[5]:null,d=typeof r[6]==`number`&&r[6]>0?Math.round(r[6]):void 0,f=typeof r[7]==`number`&&r[7]>=0&&r[7]<.85?r[7]:void 0,p=typeof r[8]==`number`&&r[8]>1900?r[8]:void 0,m=r[9]>=0?t[r[9]]:void 0,h=r[10]>=0?n[r[10]]:void 0,g=a??1.4;a===null&&o!==void 0&&(g=o<2?o**.28:o<130?1.2*(o/2)**.59:Math.min(14.5,11.2*(o/318)**.04),g=Math.round(g*100)/100);let _=typeof c[8]==`number`&&c[8]>0?c[8]:1,v=l??(u===null?36.5:Math.max(.5,Math.sqrt(u*u*u/Math.max(.08,_))*365.25)),b=u??Math.max(.012,Math.cbrt(Math.max(.08,_)*(v/365.25)**2));w.push({name:i,radiusEarth:g,massEarth:o,densityGcm3:s,periodDays:v,distanceAu:Math.max(.01,b),eqTempK:d,eccentricity:f,discoveryYear:p,discoveryMethod:m,discoveryFacility:h,hasMegaRings:/\b1swasp\s*j1407\s*b\b|\bj1407\s*b\b/i.test(i)||void 0})}if(w.length===0)continue;let T=ee(u,d,p),E=S(l),D=Kr(p),O=Gr(l),k=b?`pulsar`:`star`,A=Hr.test(l),j=m>=2&&!b?{name:`${l} B`,spectralClass:C.spectralClass===`M`?`M`:`K`,radiusRatio:.62,orbitRadii:6.4,periodDays:14.5,coreColor:[1,.92,.78],midColor:[1,.66,.34],edgeColor:[.85,.32,.12]}:void 0,M={id:`nasa_star_${E}`,name:l,subtitle:`${g||`${C.spectralClass}-Type`} · ${w.length} Planet${w.length===1?``:`s`} · ${D}`,aliases:O.length>0?O:void 0,kind:k,source:`nasa-exoplanet`,raDeg:u,decDeg:d,distanceLy:p,posLy:T,spectralType:g,spectralClass:C.spectralClass,starRank:C.starRank,starTempK:_,starRadiusSolar:v??C.radiusSolar,companionStar:j,hasProtoDisk:/\b(hd\s*100546|pds\s*70|ab\s*aur|hl\s*tau|tw\s*hya)\b/i.test(l)||void 0,description:`${w.length} confirmed NASA planet${w.length===1?``:`s`} · ${D}`,planets:w,seed:E};i.push(M),o.set(l.toLowerCase(),M),s.push({record:M,nameLow:l.toLowerCase(),compact:x(l),aliasCompacts:O.map(e=>x(e)),planetCount:w.length,distLy:p,isNotable:A});for(let e=0;e<w.length;e++){let t=w[e],n=Gr(t.name),r=t.radiusEarth>=10?`${t.radiusEarth.toFixed(1)}× Earth`:`${t.radiusEarth.toFixed(2)}× Earth`,i=t.eqTempK?` · ${t.eqTempK.toLocaleString()} K`:``,o={id:`nasa_pl_${S(t.name)}`,name:t.name,subtitle:`${r}${i} · ${D}`,aliases:n.length>0?n:void 0,kind:`planet`,source:`nasa-exoplanet`,raDeg:u,decDeg:d,distanceLy:p,posLy:T,spectralType:g,spectralClass:C.spectralClass,starRank:C.starRank,starTempK:_,starRadiusSolar:v??C.radiusSolar,companionStar:j,hasProtoDisk:M.hasProtoDisk,hostStarName:l,targetPlanetName:t.name,description:`NASA Exoplanet · ${r}${i}`,planets:w,seed:E};a.push(o),s.push({record:o,nameLow:t.name.toLowerCase(),compact:x(t.name),aliasCompacts:n.map(e=>x(e)),planetCount:w.length,distLy:p,isNotable:A||t.radiusEarth>=22})}}return{fetchedAt:e.fetchedAt||``,starCount:i.length,planetCount:a.length,starRecords:i,planetRecords:a,byHostLower:o,entries:s}}var Jr=null,Yr=null;function Xr(){return Jr}function Zr(){return Jr?Promise.resolve(Jr):Yr||=fetch(`./data/nasa-exoplanets.json`).then(e=>e.ok?e.json():null).then(e=>!e||!Array.isArray(e.stars)?null:Jr=qr(e)).catch(()=>null)}function Qr(e,t=`all`,n=20,r=Jr){if(!r||t!==`all`&&t!==`star`&&t!==`planet`&&t!==`pulsar`&&t!==`black_hole`)return[];let i=e.trim(),a=i.toLowerCase().replace(/\s+/g,` `),o=x(i);if(o.length<2)return[];let s=a.split(` `).filter(e=>e.length>0),c=[],l=r.entries;for(let e=0;e<l.length;e++){let n=l[e],r=n.record.kind;if(t!==`all`){if(t===`black_hole`){if(r!==`pulsar`)continue}else if(t!==r)continue}let i=0;if(n.compact===o||n.nameLow===a)i=320;else if(n.aliasCompacts.some(e=>e===o))i=310;else if(n.nameLow.startsWith(a))i=240-Math.min(40,n.nameLow.length-a.length);else if(n.compact.startsWith(o))i=225-Math.min(40,n.compact.length-o.length);else if(n.aliasCompacts.some(e=>e.startsWith(o)))i=215;else if(n.nameLow.includes(a))i=165;else if(n.compact.includes(o))i=152;else if(n.aliasCompacts.some(e=>e.includes(o)))i=148;else if(s.length>=2&&s.every(e=>n.nameLow.includes(e)))i=140;else continue;n.isNotable&&(i+=14),n.planetCount>=3&&(i+=6),n.distLy<65&&(i+=5),c.push({rec:n.record,score:i,dist:n.distLy})}return c.sort((e,t)=>t.score-e.score||e.rec.name.length-t.rec.name.length||e.dist-t.dist||e.rec.name.localeCompare(t.rec.name)),c.slice(0,n).map(e=>e.rec)}var $r={projectId:`ascendant-terra-ww1rw`,appId:`1:945134673956:web:95c387aeeed5711749b8b1`,apiKey:`AIzaSyC2Ch0b_oMzhAfzytK4t-dmybX8JzgsLAE`,authDomain:`ascendant-terra-ww1rw.firebaseapp.com`,firestoreDatabaseId:`ai-studio-pixelearth3d-84b8293b-92c4-403f-8f77-8c601533b8db`,storageBucket:`ascendant-terra-ww1rw.firebasestorage.app`,messagingSenderId:`945134673956`,measurementId:``,oAuthClientId:`945134673956-b704kdgqgq9fesfgpqr7q1vbc6o31mse.apps.googleusercontent.com`,recaptchaSiteKey:``},ei=Gt($r),ti=Nt(ei,$r.firestoreDatabaseId),ni=Rt(ei),ri=new Ut,ii=function(e){return e.CREATE=`create`,e.UPDATE=`update`,e.DELETE=`delete`,e.LIST=`list`,e.GET=`get`,e.WRITE=`write`,e}({});function ai(e,t,n){let r={error:e instanceof Error?e.message:String(e),authInfo:{userId:ni.currentUser?.uid,email:ni.currentUser?.email,emailVerified:ni.currentUser?.emailVerified,isAnonymous:ni.currentUser?.isAnonymous,tenantId:ni.currentUser?.tenantId,providerInfo:ni.currentUser?.providerData?.map(e=>({providerId:e.providerId,email:e.email}))||[]},operationType:t,path:n};throw console.error(`Firestore Error: `,JSON.stringify(r)),Error(JSON.stringify(r))}async function oi(){try{await Ht(Lt(ti,`test`,`connection`))}catch(e){e instanceof Error&&e.message.includes(`the client is offline`)&&console.error(`Please check your Firebase configuration.`)}}oi();var si=`cosmos_saved_planets_v1`,ci=new Set([`solar`,`trappist1`,`tatoo`,`gargantua`,`procedural`,`cosmic`]),li=new Set([`real`,`starwars`]),ui=new Set([`planet`,`moon`,`star`,`black_hole`,`pulsar`,`galaxy`,`nebula`,`cluster`]),di=/^#[0-9a-fA-F]{6}$/,fi=/^[a-zA-Z0-9_-]+$/,pi=/^[a-zA-Z0-9_\-:.]+$/;function mi(e,t){return String(e??``).trim().slice(0,t)}function hi(e){let t=mi(e,7);return di.test(t)?t:`#86caff`}function gi(e,t=0){return Number.isFinite(e)?e:t}function _i(e){let t=e=>Math.max(0,Math.min(255,Math.round(e*255))).toString(16).padStart(2,`0`);return`#${t(e[0])}${t(e[1])}${t(e[2])}`}function vi(e){let t=e.systemId===`procedural`?e.swSystemId?`sw_${e.swSystemId}`:`p_${Math.max(0,Math.floor(e.procSeed))}`:e.systemId===`cosmic`?e.procSeed>=0?`c_${Math.floor(e.procSeed)}`:`cosmic`:e.systemId,n=`${e.universe}_${t}_${e.bodyId}`.replace(/[^a-zA-Z0-9_-]/g,`_`).replace(/_+/g,`_`).slice(0,120);return n.length>0&&fi.test(n)?n:`saved_world`}function yi(e){let t=mi(e.bodyId,120).replace(/[^a-zA-Z0-9_\-:.]/g,`_`),n=t.length>0&&pi.test(t)?t:`world`,r=ci.has(e.systemId)?e.systemId:`solar`,i=li.has(e.universe)?e.universe:`real`,a=ui.has(e.kind)?e.kind:`planet`,o=gi(e.procSeed,-1),s=o<0?-1:Math.min(0xffffffff,Math.floor(o));return{bodyId:n,bodyName:mi(e.bodyName,100)||n,systemId:r,universe:i,systemName:mi(e.systemName,100)||`Cosmos`,kind:a,subtitle:mi(e.subtitle,120),accentColor:hi(e.accentColor),isLandable:!!e.isLandable,procSeed:s,procStarName:mi(e.procStarName,100),procSpectral:mi(e.procSpectral,24),procGalaxy:mi(e.procGalaxy,100),swSystemId:mi(e.swSystemId,100),originX:gi(e.originX,0),originY:gi(e.originY,0),originZ:gi(e.originZ,0),...typeof e.radiusKm==`number`&&Number.isFinite(e.radiusKm)&&e.radiusKm>0?{radiusKm:e.radiusKm}:{}}}function bi(){try{let e=window.localStorage.getItem(si);if(!e)return[];let t=JSON.parse(e);return Array.isArray(t)?t.filter(e=>!!(e&&typeof e.id==`string`&&typeof e.bodyId==`string`)).map(e=>({...yi(e),id:vi(e),savedAtMs:Number.isFinite(e.savedAtMs)?e.savedAtMs:Date.now()})).sort((e,t)=>t.savedAtMs-e.savedAtMs).slice(0,100):[]}catch{return[]}}function xi(e){try{window.localStorage.setItem(si,JSON.stringify(e.slice(0,100)))}catch{}}function Si(){try{window.localStorage.removeItem(si)}catch{}}function Ci(e,t,n){let r=`users/${e}/savedPlanets`,i=Wt(Pt(ti,`users`,e,`savedPlanets`),Mt(`ownerId`,`==`,e),At(100));return It(i,e=>{let n=e.docs.map(e=>{let t=e.data(),n=t.createdAt instanceof Bt?t.createdAt.toMillis():Date.now();return{...yi({bodyId:String(t.bodyId??``),bodyName:String(t.bodyName??``),systemId:t.systemId??`solar`,universe:t.universe??`real`,systemName:String(t.systemName??``),kind:t.kind??`planet`,subtitle:String(t.subtitle??``),accentColor:String(t.accentColor??`#86caff`),isLandable:!!t.isLandable,procSeed:Number(t.procSeed??-1),procStarName:String(t.procStarName??``),procSpectral:String(t.procSpectral??``),procGalaxy:String(t.procGalaxy??``),swSystemId:String(t.swSystemId??``),originX:Number(t.originX??0),originY:Number(t.originY??0),originZ:Number(t.originZ??0)}),id:e.id,savedAtMs:n}});n.sort((e,t)=>t.savedAtMs-e.savedAtMs),t(n)},e=>{try{ai(e,ii.LIST,r)}catch(e){n?.(e instanceof Error?e:Error(String(e)))}})}async function wi(e,t){let n=yi(t),r=vi(n),i=`users/${e}/savedPlanets/${r}`;try{return await jt(Lt(ti,`users`,e,`savedPlanets`,r),{ownerId:e,...n,createdAt:Ot()}),r}catch(e){ai(e,ii.CREATE,i)}}async function Ti(e,t){let n=t.replace(/[^a-zA-Z0-9_-]/g,`_`).slice(0,128),r=`users/${e}/savedPlanets/${n}`;try{await zt(Lt(ti,`users`,e,`savedPlanets`,n))}catch(e){ai(e,ii.DELETE,r)}}var Ei=696340,Di=149597870.7,Oi=30.07*Di,ki={mercury:440,venus:737,earth:288,mars:210,jupiter:165,saturn:134,uranus:76,neptune:72,pluto:44,ceres:168,haumea:50,makemake:40,eris:42,sedna:12,gonggong:30,quaoar:44,orcus:44,salacia:43,chariklo:70,arrokoth:42,vesta:175,pallas:164,psyche:160,bennu:278,ryugu:268,itokawa:250,eros:225,apophis:270,halley:195,churyumov:185,hale_bopp:165},Ai={luna:250,phobos:233,deimos:233,io:110,europa:102,ganymede:110,callisto:134,amalthea:120,mimas:64,enceladus:75,tethys:86,dione:87,rhea:76,titan:94,iapetus:110,hyperion:93,phoebe:73,miranda:60,ariel:60,umbriel:75,titania:70,oberon:75,triton:38,proteus:51,nereid:50,charon:53,dysnomia:42,vanth:44,weywot:44,xiangliu:30},ji={trappist1_b:400,trappist1_c:342,trappist1_d:288,trappist1_e:251,trappist1_f:219,trappist1_g:199,trappist1_h:173};function Mi(e){let t=Math.abs(e),n=e<0?` (retro)`:``;if(!Number.isFinite(t)||t<=0)return`Unknown`;if(t<1)return`${(t*60).toFixed(0)} min${n}`;if(t<48)return`${t.toFixed(1)} hrs${n}`;let r=t/24;return r<100?`${r.toFixed(1)} days${n}`:`${Math.round(r).toLocaleString()} days${n}`}function Ni(e){let t=Math.abs(e);return!Number.isFinite(t)||t<=0?`Tidally locked`:t<2?`Locked (${(t*24).toFixed(1)}h)`:t<100?`Locked (${t.toFixed(1)}d)`:`Locked (${Math.round(t)}d)`}function Pi(e){return!Number.isFinite(e)||e<=0?`—`:Math.abs(e-1)<.005?`1.00× Earth`:e>=1e3?`${Math.round(e).toLocaleString()}× Earth`:e>=100?`${e.toFixed(0)}× Earth`:e>=10?`${e.toFixed(1)}× Earth`:e>=.1?`${e.toFixed(2)}× Earth`:e>=.01?`${e.toFixed(3)}× Earth`:`${e.toExponential(1)}× Earth`}function Fi(e){let t=e/Ei;return!Number.isFinite(t)||t<=0?`—`:Math.abs(t-1)<.005?`1.00× Sun`:t>=1e3?`${Math.round(t).toLocaleString()}× Sun`:t>=100?`${t.toFixed(0)}× Sun`:t>=10?`${t.toFixed(1)}× Sun`:t>=.1?`${t.toFixed(2)}× Sun`:t>=.001?`${t.toFixed(3)}× Sun`:`${t.toExponential(1)}× Sun`}function Ii(e){let t=e/Oi;return!Number.isFinite(t)||t<=0?`—`:Math.abs(t-1)<.015?`1.00× Solar Sys`:t>=1e3?`${Math.round(t).toLocaleString()}× Solar Sys`:t>=100?`${t.toFixed(0)}× Solar Sys`:t>=10?`${t.toFixed(1)}× Solar Sys`:t>=.1?`${t.toFixed(2)}× Solar Sys`:`${t.toFixed(3)}× Solar Sys`}function Li(e){return e.kind===`planet`||e.kind===`moon`||e.kind===`pulsar`||e.bodyId===`sun`||/white dwarf|brown dwarf|ultra-cool|neutron|pulsar|magnetar/i.test(e.categoryLabel)?`earth`:e.radiusKm>=1e9?`solar_system`:e.radiusKm>=348170?`sun`:`earth`}function Ri(e){return Number.isFinite(e.radiusKm)&&e.radiusKm>0}function zi(e,t){if(!Number.isFinite(e)||!Number.isFinite(t)||t<=0)return`—`;let n=e/t;return Math.abs(n-1)<.015?`1.00×`:n>=1e3?`${Math.round(n).toLocaleString()}×`:n>=100?`${n.toFixed(0)}×`:n>=10?`${n.toFixed(1)}×`:n>=.1?`${n.toFixed(2)}×`:n>=.001?`${(n*100).toFixed(2)}%`:`${n.toExponential(1)}×`}function Bi(e,t,n){if(!Number.isFinite(e)||e<=0||Math.abs(e-1)<.04)return null;if(e>1){let t=e*e*e;return t>=1e12?`${(t/1e12).toFixed(1)}T ${n} fit inside`:t>=1e9?`${(t/1e9).toFixed(1)}B ${n} fit inside`:t>=1e6?`${(t/1e6).toFixed(1)}M ${n} fit inside`:t>=1e3?`${Math.round(t).toLocaleString()} ${n} fit inside`:t>=10?`${Math.round(t)} ${n} fit inside`:`${t.toFixed(1)} ${n} fit inside`}let r=1/(e*e*e);return r>=1e9?`${(r/1e9).toFixed(1)}B fit inside ${t}`:r>=1e6?`${(r/1e6).toFixed(1)}M fit inside ${t}`:r>=1e3?`${Math.round(r).toLocaleString()} fit inside ${t}`:r>=10?`${Math.round(r)} fit inside ${t}`:`${r.toFixed(1)} fit inside ${t}`}function Vi(e){let t=Li(e);if(t===`solar_system`){let n=e.radiusKm/Oi,r=e.radiusKm/Di,i;return i=n>=1.05?`${n>=10?n.toFixed(1):n.toFixed(2)}× wider than Neptune's 30 AU orbit`:r>=19.2?`Spans past Uranus's orbit (${r.toFixed(1)} AU)`:r>=9.5?`Reaches Saturn's orbit (${r.toFixed(1)} AU)`:`Engulfs Jupiter's orbit (${r.toFixed(1)} AU)`,{ref:t,refLabel:`Solar System`,ratio:n,ratioLabel:Ii(e.radiusKm),volumeLabel:i}}if(t===`sun`){let n=e.radiusKm/Ei;return{ref:t,refLabel:`Sun`,ratio:n,ratioLabel:Fi(e.radiusKm),volumeLabel:Bi(n,`the Sun`,`Suns`)}}let n=e.radiusEarth;return{ref:t,refLabel:`Earth`,ratio:n,ratioLabel:Pi(e.radiusEarth),volumeLabel:Bi(n,`Earth`,`Earths`)}}function Hi(e){if(!Number.isFinite(e)||e<=0)return`—`;if(e>=1e9){let t=e/Di,n=e/1e9;return`${n>=100?`${Math.round(n).toLocaleString()}B km`:`${n.toFixed(2)}B km`} (${t>=100?`${Math.round(t).toLocaleString()} AU`:`${t.toFixed(1)} AU`})`}return e>=1e6?`${(e/1e6).toFixed(2)}M km`:e>=10?`${Math.round(e).toLocaleString()} km`:`${e.toFixed(1)} km`}function Ui(e){let t=Math.max(0,Math.round(e)),n=Math.round(e-273.15);return{kelvin:`${t.toLocaleString()} K`,celsius:`${n>=0?`+`:``}${n.toLocaleString()} °C`}}function Wi(e){let t=Math.round(278/Math.sqrt(Math.max(.05,e.distanceAu))),n=ki[e.id]??Math.max(25,Math.min(1200,t));return{bodyId:e.id,name:e.name,categoryLabel:e.category,kind:`planet`,radiusKm:e.radiusKm,radiusEarth:e.radiusKm/O,temperatureK:n,dayLengthLabel:Mi(e.rotationHours),accentColor:_i(e.fallbackColor)}}function Gi(e,t){let n=Math.round(268/Math.sqrt(Math.max(.1,t.distanceAu))),r=Ai[e.id]??Math.max(24,Math.min(400,n));return{bodyId:e.id,name:e.name,categoryLabel:`Moon of ${t.name}`,kind:`moon`,radiusKm:e.radiusKm,radiusEarth:e.radiusKm/O,temperatureK:r,dayLengthLabel:Ni(e.periodDays),accentColor:_i(e.baseColor)}}function Ki(e){return{bodyId:e.id,name:e.name,categoryLabel:`TRAPPIST-1 Exoplanet`,kind:`planet`,radiusKm:e.radiusKm,radiusEarth:e.sceneRadius,temperatureK:ji[e.id]??260,dayLengthLabel:Ni(e.orbitalPeriodDays),accentColor:_i(e.atmosphereColor)}}function qi(e){let t=e.id===`tatooine`?318:e.id===`ohann`?145:106;return{bodyId:e.id,name:e.name,categoryLabel:e.id===`tatooine`?`Circumbinary Desert World`:`Outer Rim Gas Giant`,kind:`planet`,radiusKm:e.radiusKm,radiusEarth:e.sceneRadius,temperatureK:t,dayLengthLabel:Mi(e.rotationHours),accentColor:_i(e.fallbackColor)}}function Ji(e,t){let n=Math.max(40,Math.round(270/Math.sqrt(Math.max(.2,t.distanceAu))));return{bodyId:e.id,name:e.name,categoryLabel:`Moon of ${t.name}`,kind:`moon`,radiusKm:e.radiusKm,radiusEarth:e.sceneRadius,temperatureK:n,dayLengthLabel:Ni(e.orbitalPeriodDays),accentColor:_i(e.fallbackColor)}}function Yi(e){if(e.isSpaceship||e.id===`endurance`)return{bodyId:e.id,name:e.name,categoryLabel:`Interstellar Ring Spacecraft`,kind:`moon`,radiusKm:.032,radiusEarth:.032/O,temperatureK:294,temperatureNote:`Pressurized cabin`,dayLengthLabel:`5.5 RPM spin (1g)`,accentColor:`#9bd8ff`};let t=e.id===`miller`?292:e.id===`mann`?195:284;return{bodyId:e.id,name:e.name,categoryLabel:e.id===`miller`?`Relativistic Ocean World`:e.id===`mann`?`Glacial Ice-Cloud World`:`Habitable Desert World`,kind:`planet`,radiusKm:e.sceneRadius*O,radiusEarth:e.sceneRadius,temperatureK:t,dayLengthLabel:Mi(e.rotationHours),accentColor:_i(e.fallbackColor)}}function Xi(e,t,n){let r=Math.max(.08,n.radiusKm/696340),i=(n.starRank===`black_hole`?4500:Math.max(2200,Math.min(35e3,n.tempK)))*Math.sqrt(r/(2*Math.max(.015,t)*215.032))*.88,a=e.toLowerCase();return a===`void_invisible_dark`?4:a===`prismatic_rainbow_world`?296:a===`chronosphere_relic`?640:a===`pixel_overworld_terra`?288:a===`pixel_lava_dungeon`?1280:a===`pixel_vapor_gas_giant`?168:a===`pixel_frost_kingdom`?138:a===`pixel_glitch_nebula`?214:/lava|magma|inferno|mustafar|hell|fissure|caldera|obsidian_fissure|kintsugi_magma|kintsugi_obsidian|kintsugi_jade|kintsugi_crimson|kintsugi_cobalt|kintsugi_bronze/.test(a)?Math.round(Math.max(760,Math.min(2100,i>760?i:980+t*200%420))):/hot_jupiter|hot_saturn|brown_dwarf|obsidian_giant|obsidian_crimson|charcoal_ember/.test(a)?Math.round(Math.max(1150,Math.min(2650,i>1150?i:1480))):/venusian|sulfur|acid_sulfur|io/.test(a)?Math.round(Math.max(420,Math.min(780,i>420?i:580))):/cryo|ice|glacier|frost|snow|hoth|pluto|kuiper|methane|titan|nitrogen|tholin|pack_ice|enceladus|ammonia_frost|quicksilver/.test(a)?Math.round(Math.max(36,Math.min(225,i<225?Math.max(42,i):135))):/gaia|earth|ocean|atoll|lagoon|jungle|forest|meadow|savanna|pangaea|naboo|alderaan|scarif|sakura|delta|fjord|mediterranean|monsoon|coral|archipelago|travertine|nautilus|medusae/.test(a)?Math.round(Math.max(255,Math.min(318,i>=255&&i<=318?i:286))):/desert|dune|erg|canyon|mesa|mars|badlands|salt|gypsum|sandstone|labyrinth|honeycomb/.test(a)?Math.round(Math.max(230,Math.min(460,i>=230&&i<=460?i:328))):/neptune|ice_giant|subneptune|velvet_/.test(a)?Math.round(Math.max(58,Math.min(320,i<320?Math.max(64,i):112))):/giant|jupiter|saturn|jovian|supergiant|cyclone_chain|aurora_.*veil|zebra_opart|cumulus_anvil|peacock_ocellus/.test(a)?Math.round(Math.max(95,Math.min(540,i<540?Math.max(105,i):185))):Math.round(Math.max(42,Math.min(1800,i)))}function Zi(e){let t=e.starRank,n=t===`white_hole`||t===`black_hole`&&e.bhPalette===`white_hole`,r=t===`black_hole`||t===`white_hole`?`black_hole`:t===`neutron`||t===`magnetar`||t===`quark_star`?`pulsar`:`star`,i=n?`Time-reversed outflow`:r===`black_hole`?`Relativistic spin`:t===`black_star`?`Abyssal eclipse spin`:r===`pulsar`?t===`quark_star`?`0.9 ms strange pulse`:`4.8 ms pulse`:Mi(Math.max(8,Math.min(900,e.radiusKm/696340*580)));return{bodyId:e.id,name:e.name,categoryLabel:e.hasDysonSphere?`Kardashev-II Dyson Sphere (Ultra-Rare)`:n?e.binaryBlackHole?`Binary White Hole Pair (Super-Rare)`:`White Hole (Super-Rare)`:r===`black_hole`?e.bhPalette===`rainbow_prism`?e.binaryBlackHole?`Binary Rainbow Black Holes`:`Prismatic Rainbow Black Hole`:e.binaryBlackHole?`Binary Black Hole`:`Black Hole`:t===`black_star`?e.spectralLabel||`Abyssal Black Star`:t===`purple_star`?e.spectralLabel||`Amethyst Violet Star (Ultra-Rare)`:t===`pink_star`?e.spectralLabel||`Rose-Magenta Star (Ultra-Rare)`:r===`pulsar`?t===`quark_star`?`Strange Quark Star`:t===`magnetar`?`Magnetar`:`Millisecond Pulsar`:e.spectralLabel||`${e.spectralClass}-Class Star`,kind:r,radiusKm:e.radiusKm,radiusEarth:e.radiusKm/O,temperatureK:e.tempK,temperatureNote:n?`Anti-horizon outflow`:r===`black_hole`?`Accretion disk`:t===`black_star`?`Eclipse corona`:void 0,dayLengthLabel:i,accentColor:n?`#e8fbff`:r===`black_hole`?e.bhPalette===`rainbow_prism`?`#f062ff`:`#ffba63`:t===`black_star`?`#9e1c4a`:t===`purple_star`?`#b96cff`:t===`pink_star`?`#ff74c6`:_i(e.midColor)}}function Qi(e,t){if(e.isRingworld)return{bodyId:e.id,name:e.name,categoryLabel:`Ancient Habitable Ringworld (Ultra-Rare)`,kind:`planet`,radiusKm:5e3,radiusEarth:5e3/O,temperatureK:289,temperatureNote:`Engineered biosphere`,dayLengthLabel:`24.0 h centrifugal spin`,accentColor:`#4ec6ff`};if(e.biome===`ilum_starkiller`)return{bodyId:e.id,name:`Starkiller Base (Ilum)`,categoryLabel:`Planetary Superweapon · First Order`,kind:`planet`,radiusKm:330,radiusEarth:330/O,temperatureK:215,dayLengthLabel:`66.0 h rotation`,accentColor:`#ff4a32`};let n=typeof e.eqTempK==`number`&&Number.isFinite(e.eqTempK)&&e.eqTempK>0?Math.round(e.eqTempK):Xi(e.biome,e.distanceAu,t),r=e.biome===`eyeball`||e.biome.includes(`eyeball`)||e.biome===`nasa_iron_rain_ultrahot`||e.biome===`nasa_kelt9_uv_blazed`||e.biome===`nasa_glass_rain_cobalt`||e.biome===`nasa_disintegrating_tail`||e.distanceAu<.08;return{bodyId:e.id,name:e.name,categoryLabel:e.biomeLabel||`Exoplanet`,kind:`planet`,radiusKm:e.radiusKm,radiusEarth:e.radiusKm/O,temperatureK:n,dayLengthLabel:r?Ni(e.orbitalPeriodDays):Mi(e.rotationHours),accentColor:_i(e.atmosphereColor)}}function $i(e,t,n){if(e.orbitalFeature===`executor_ssd`)return{bodyId:e.id,name:`Executor (Super Star Destroyer)`,categoryLabel:`Imperial Flagship Dreadnought · 19 km`,kind:`moon`,radiusKm:9.5,radiusEarth:9.5/O,temperatureK:295,temperatureNote:`Pressurized decks`,dayLengthLabel:`Coruscant orbital patrol`,accentColor:`#76c4ff`};if(e.orbitalFeature===`death_star_1`)return{bodyId:e.id,name:`Death Star (DS-1)`,categoryLabel:`Secret Orbital Battle Station`,kind:`moon`,radiusKm:80,radiusEarth:80/O,temperatureK:294,temperatureNote:`Pressurized decks`,dayLengthLabel:`24.0 h station cycle`,accentColor:`#4cf07a`};let r=Xi(e.biome,t.distanceAu,n);return{bodyId:e.id,name:e.name,categoryLabel:`Moon of ${t.name}`,kind:`moon`,radiusKm:e.radiusKm,radiusEarth:e.radiusKm/O,temperatureK:r,dayLengthLabel:Ni(e.periodDays),accentColor:_i(e.cloudTint??t.atmosphereColor)}}var ea={luna:0,rocky:1,io:2,europa:3,ganymede:4,callisto:5,icy:6,titan:7,iapetus:8,triton:9,charon:10,spongy:11,dark_icy:12,asteroid_moon:13},ta=new V,na=new ct,ra=new V(0,1,0);function ia(){try{let e=document.createElement(`canvas`),t=e.getContext(`webgl2`)||e.getContext(`webgl`);if(!t)return!0;let n=t.getExtension(`WEBGL_debug_renderer_info`),r=n?n.UNMASKED_RENDERER_WEBGL:t.RENDERER,i=String(t.getParameter(r)??``);return t.getExtension(`WEBGL_lose_context`)?.loseContext(),/SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(i)}catch{return!1}}function aa(e,t,n,r=255){let i=new Xe(new Uint8Array([e,t,n,r]),1,1,tt);return i.wrapS=wt,i.wrapT=Re,i.minFilter=je,i.magFilter=je,i.needsUpdate=!0,i}var oa=Promise.resolve();function sa(e,t,n,r){return new Promise((i,a)=>{if(r.aborted){a(new DOMException(`Aborted`,`AbortError`));return}let o=new Image;o.crossOrigin=`anonymous`,o.decoding=`async`;let s=()=>{o.src=``,a(new DOMException(`Aborted`,`AbortError`))};r.addEventListener(`abort`,s,{once:!0}),o.onload=()=>{r.removeEventListener(`abort`,s);let e=o,a=Math.max(1024,Math.min(n,4096));if(o.naturalWidth>a||o.naturalHeight>a){let t=Math.min(a/o.naturalWidth,a/o.naturalHeight),n=document.createElement(`canvas`);n.width=Math.max(1,Math.round(o.naturalWidth*t)),n.height=Math.max(1,Math.round(o.naturalHeight*t));let r=n.getContext(`2d`);r&&(r.imageSmoothingEnabled=!0,r.imageSmoothingQuality=`high`,r.drawImage(o,0,0,n.width,n.height),e=n)}let c=new We(e);c.colorSpace=``,c.wrapS=wt,c.wrapT=Re,c.minFilter=ot,c.magFilter=je,c.generateMipmaps=!0,c.anisotropy=Math.min(8,Math.max(1,t)),c.needsUpdate=!0,i(c)},o.onerror=()=>{r.removeEventListener(`abort`,s),a(Error(`Failed to load: ${e}`))},o.src=e})}function ca(e,t,n,r){if(!e.includes(`upload.wikimedia.org`))return sa(e,t,n,r);let i=oa.then(async()=>{let i=await sa(e,t,n,r);return await new Promise(e=>window.setTimeout(e,260)),i});return oa=i.then(()=>void 0,()=>new Promise(e=>window.setTimeout(e,260))),i}async function la(e,t,n,r,i){try{return await ca(e,n,r,i)}catch(a){if(i.aborted||!t||t===e)throw a;return ca(t,n,r,i)}}function ua(e,t,n){let r=new H(e,56,40);if(t<=.001)return r;let i=r.attributes.position;for(let e=0;e<i.count;e++){let r=i.getX(e),a=i.getY(e),o=i.getZ(e),s=Math.hypot(r,a,o)||1,c=Dn(r/s,a/s,o/s,t,n);i.setXYZ(e,c.x*s,c.y*s,c.z*s)}return i.needsUpdate=!0,r.computeVertexNormals(),r}function da(e,t,n){let r=new H(e,n,Math.round(n*.65)),i=r.attributes.position,[a,o,s]=t;for(let e=0;e<i.count;e++)i.setXYZ(e,i.getX(e)*a,i.getY(e)*o,i.getZ(e)*s);return i.needsUpdate=!0,r.computeVertexNormals(),r}function fa(e,t,n){let r=new H(e,56,38),i=r.attributes.position;for(let r=0;r<i.count;r++){let a=i.getX(r),o=i.getY(r),s=i.getZ(r),c=Math.hypot(a,o,s)||1,l=a/c,u=o/c,d=s/c,f=l-(n?.16:.1),p=1-(n?.56:.48)*Math.exp(-f*f*14),m=l>=(n?.16:.1)?n?.72:.8:1.06,h=n?1.56:1.62,g=n?.84:.62,_=n?.9:.96,v=Dn(l,u,d,n?.22:.11,t),y=Math.hypot(v.x,v.y,v.z),b=l*h*y,x=u*p*m*g*y,S=d*p*m*_*y;n&&l>.18&&(x+=(l-.18)*.28),i.setXYZ(r,b*e,x*e,S*e)}return i.needsUpdate=!0,r.computeVertexNormals(),r}function pa(e,t){let n=new H(e,64,48),r=n.attributes.position;for(let n=0;n<r.count;n++){let i=r.getX(n),a=r.getY(n),o=r.getZ(n),s=Math.hypot(i,a,o)||1,c=i/s,l=a/s,u=o/s,d=1+.22*Math.exp(-l*l*11),f=.88+.12*(1-Math.abs(l)),p=Dn(c,l,u,.12,t),m=Math.hypot(p.x,p.y,p.z);r.setXYZ(n,c*d*m*e,l*f*.9*m*e,u*d*m*e)}return r.needsUpdate=!0,n.computeVertexNormals(),n}function ma(e,t,n){let r=new H(e,64,48),i=r.attributes.position,[a,o,s]=t;for(let t=0;t<i.count;t++){let r=i.getX(t),c=i.getY(t),l=i.getZ(t),u=Math.hypot(r,c,l)||1,d=r/u,f=c/u,p=l/u,m=Dn(d,f,p,.24,n),h=Math.hypot(m.x,m.y,m.z),g=.18*(d*d-.35),_=1-.16*Math.exp(-d*d*6.5);i.setXYZ(t,d*a*h*e,f*o*_*h*e,(p*s*_+g)*h*e)}return i.needsUpdate=!0,r.computeVertexNormals(),r}function ha(e,t){let n=new gt(t,e,1,16);n.translate(0,e*.5,0);let r=new gt(t,e,1,16);r.rotateY(Math.PI*.5),r.translate(0,e*.5,0);let i=n.attributes.position,a=r.attributes.position,o=n.attributes.uv,s=r.attributes.uv,c=n.index,l=r.index,u=i.count+a.count,d=new Float32Array(u*3),f=new Float32Array(u*2);d.set(i.array,0),d.set(a.array,i.count*3),f.set(o.array,0),f.set(s.array,i.count*2);let p=new Uint16Array(c.count+l.count);p.set(c.array,0);for(let e=0;e<l.count;e++)p[c.count+e]=l.getX(e)+i.count;n.dispose(),r.dispose();let m=new Ue;return m.setAttribute(`position`,new Ve(d,3)),m.setAttribute(`uv`,new Ve(f,2)),m.setIndex(new Ve(p,1)),m}function ga(e,t,n,r,i,a=256){let o=[];for(let r=0;r<a;r++){let i=r/a*Math.PI*2,s=b(e,t,n,i);o.push(new V(s.x,s.y,s.z))}let s=new Ue().setFromPoints(o),c=new Qe({color:r,transparent:!0,opacity:i,depthTest:!0,depthWrite:!1}),l=new et(s,c);return l.renderOrder=2,l.frustumCulled=!1,l}var _a=new V,$=new V,va=new V(0,1,0),ya=new V(0,0,1),ba=new ct,xa=new ct,Sa=new ct,Ca=new V,wa=new B(`#010205`),Ta={x:0,y:0,z:0},Ea=245e4,Da=.002,Oa=P,ka=.94,Aa=.62,ja=3150,Ma=26,Na=P,Pa=.96,Fa=.78,Ia=435e3,La=240,Ra=be,za=.96,Ba=.68,Va=3650,Ha=1.43,Ua=.52,Wa=46e3,Ga=Z.shadowRadius*1.45,Ka=P,qa=1.02,Ja=.68;function Ya(e){let t=new Float32Array(e*3),n=new Float32Array(e*3),r=new Float32Array(e),i=new Float32Array(e),a=new Float32Array(e),o=0x52a17c3d,s=()=>{o=o+0x6d2b79f5|0;let e=Math.imul(o^o>>>15,1|o);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296},c=.46,l=.74,u=-.49,d=Math.hypot(c,l,u),f=l/d,p=c/d,m=u/d,h=Math.hypot(m,-p),g=m/h,_=-p/h,v=f*_-m*0,y=m*g-p*_,b=p*0-f*g,x=e=>e<.05?[.64,.81,1]:e<.19?[.83,.91,1]:e<.43?[.99,.98,.97]:e<.69?[1,.93,.82]:e<.89?[1,.8,.59]:[1,.66,.46],S=[];for(let e=0;e<38;e++){let e=s()*Math.PI*2,t=(s()+s()-1)*.22,n=Math.cos(t),r=Math.cos(e)*n,i=Math.sin(t),a=Math.sin(e)*n,o=g*r+p*i+v*a,c=0*r+f*i+y*a,l=_*r+m*i+b*a,u=.012+s()*.022,d=s()<.65;S.push([o,c,l,u,d])}let C=Math.floor(e*.5),w=Math.floor(e*.06);for(let o=0;o<e;o++){let e=0,c=0,l=1,u=s();if(o<C){let t=s()*Math.PI*2;s()<.32&&(t=(s()+s()+s()-1.5)*1.15+1.85);let n=(s()+s()+s()-1.5)*.26,r=Math.cos(n),i=Math.cos(t)*r,a=Math.sin(n),o=Math.sin(t)*r;e=g*i+p*a+v*o,c=0*i+f*a+y*o,l=_*i+m*a+b*o}else if(o<C+w){let t=S[o%38],n=t[3];e=t[0]+(s()+s()-1)*n,c=t[1]+(s()+s()-1)*n,l=t[2]+(s()+s()-1)*n;let r=1/Math.max(1e-6,Math.hypot(e,c,l));e*=r,c*=r,l*=r,t[4]&&(u*=.35)}else{let t=s()*2-1,n=s()*Math.PI*2,r=Math.sqrt(Math.max(0,1-t*t));e=r*Math.cos(n),c=t,l=r*Math.sin(n)}t[o*3]=e,t[o*3+1]=c,t[o*3+2]=l;let[d,h,T]=x(u);n[o*3]=d,n[o*3+1]=h,n[o*3+2]=T;let E=s();if(E>.992){let e=(E-.992)/.008;r[o]=3.8+e*3.4,i[o]=1.45+e*.95,a[o]=.35+e*.65}else if(E>.91){let e=(E-.91)/.082;r[o]=1.95+e*1.55,i[o]=.66+e*.62,a[o]=0}else{let e=(E/.91)**1.85;r[o]=1.05+e*.95,i[o]=.16+e*.44,a[o]=0}}let T=new Ue;return T.setAttribute(`position`,new Ve(t,3)),T.setAttribute(`aColor`,new Ve(n,3)),T.setAttribute(`aSize`,new Ve(r,1)),T.setAttribute(`aBrightness`,new Ve(i,1)),T.setAttribute(`aSpike`,new Ve(a,1)),T}var Xa=class{constructor(e,t={}){this.abort=new AbortController,this.ownedTextures=[],this.ownedGeometries=[],this.ownedMaterials=[],this.milkyWayTex=null,this.starSystem=`solar`,this.sunAuroraMats=[],this.showLabels=!0,this.showOrbits=!0,this.showBelts=!1,this.timeScale=1,this.hdTargetWidth=1024,this.starfieldGain=1,this.lastSaveableInputKey=``,this.lastSaveableKey=``,this.lastStatsKey=``,this.hadCosmicLandmarks=!1,this.hadSwLandmarks=!1,this.hadProcMarkers=!1,this.hadLocalMarkers=!1,this.baseDpr=1,this.currentDpr=1,this.smoothFrameMs=16.7,this.lastDprAdjustMs=0,this.planetNodes=[],this.planetById=new Map,this.moonById=new Map,this.voyagerWorld64={x:142*Oe,y:46*Oe,z:-72*Oe},this.voyagerMaterials=[],this.VOYAGER_RADIUS=.014,this.wormholeWorld64={x:0,y:0,z:0},this.wormholeAngle=1.12,this.wormholeTimeMats=[],this.wormholeSpinObjects=[],this.WORMHOLE_RADIUS=.72,this.wormholeFocusedAtMs=0,this.wormholeTransit={active:!1,startMs:0,durationMs:520,startDist:2.8},this.jwstWorld64={x:0,y:0,z:0},this.jwstStarDirMats=[],this.JWST_RADIUS=.022,this.trappistBuilt=!1,this.trappistStarBaked=!1,this.trappistDetailTex=null,this.trappistBakeQueue=[],this.trappistBakeTimer=0,this.trappistHelioGroup=null,this.trappistStarMesh=null,this.trappistStarMat=null,this.trappistCoronaMat=null,this.trappistGlareMesh=null,this.trappistGlareMat=null,this.trappistNodes=[],this.trappistById=new Map,this.tatooBuilt=!1,this.tatooStarTex=null,this.tatooBakeQueue=[],this.tatooBakeTimer=0,this.tatooHelioGroup=null,this.tatooBinaryAngle=0,this.tatooStarNodes=[],this.tatooStarById=new Map,this.tatooPlanetNodes=[],this.tatooPlanetById=new Map,this.tatooMoonById=new Map,this.gargantuaBuilt=!1,this.gargantuaDiskTex=null,this.gargantuaBakeQueue=[],this.gargantuaBakeTimer=0,this.gargantuaHelioGroup=null,this.gargantuaBhGroup=null,this.gargantuaBhMat=null,this.gargantuaBloomMesh=null,this.gargantuaBloomMat=null,this.gargantuaPlanetNodes=[],this.gargantuaPlanetById=new Map,this.markersBuffer=[],this.markerIndexById=new Map,this.placedLabels=[],this.occluders=[],this.focusId=`system`,this.focusTarget64={x:0,y:0,z:0},this.currentLookAt64={x:0,y:0,z:0},this.lookOffset64={x:0,y:0,z:0},this.focusPanOffset64={x:0,y:0,z:0},this.camWorld64={x:0,y:0,z:0},this.freeCamActive=!1,this.freeTarget64={x:0,y:0,z:0},this.freeVel64={x:0,y:0,z:0},this.pressedKeys=new Set,this.pointerMode=`orbit`,this.pointerPanLocked=!1,this.lastGlPerLy=1,this.lastRefDistLy=0,this.lastCosmicScaleKey=``,this.lastSwScaleKey=``,this.lastProximityBodyId=null,this.lastCosmicLandmarkId=null,this.activeExplorableLandmarkId=null,this.activeExplorableGalaxyId=null,this.activeUniverse=`real`,this.activeOriginLy=[0,0,0],this.systemOriginLy=[0,0,0],this.lockedCosmicTarget=null,this.activeStarWarsSystemId=`tatoo`,this.procSeedCounter=7741,this.currentAzimuth=Aa,this.targetAzimuth=Aa,this.currentPolar=ka,this.targetPolar=ka,this.currentDistance=Ea,this.targetDistance=Ea,this.minDistance=Da,this.maxDistance=Oa,this.warp={active:!1,elapsed:0,duration:.8,startOffsetX:0,startOffsetY:0,startOffsetZ:0,startLogDist:Math.log(Ea),targetLogDist:Math.log(Ea),startPolar:ka,startAzimuth:Aa,deltaAzimuth:0},this.elapsedSec=0,this.venusCloudsEnabled=!0,this.venusCloudBlend=1,this.plutoNewHorizonsEnabled=!0,this.plutoClassicBlend=0,this.prefetchTimers=[],this.cinematicEnabled=!1,this.cinematicClock=0,this.cinematicFocusKey=``,this.cinematicStartAz=Aa,this.cinematicStartPolar=ka,this.cinematicStartDist=Ea,this.sizeCompareActive=!1,this.sizeCompareRef=`earth`,this.sizeCompareOverrideRef=`auto`,this.sizeCompareCustomTarget=null,this.sizeCompareDir={x:1,y:0,z:0},this.sizeCompareOffset64={x:0,y:0,z:0},this.sizeCompareTargetOffset64={x:0,y:0,z:0},this.sizeComparePrevDist=0,this.sizeCompareSolarSystemPlanets=[],this.sizeCompareLastProjVisible=!1,this.sizeCompareProjVec=new V,this.activePointers=new Map,this.lastPointerX=0,this.lastPointerY=0,this.lastPinchDist=0,this.pointerDownPos={x:0,y:0},this.movedDistance=0,this.disposed=!1,this.contextLost=!1,this.frameId=0,this.lastFrameMs=performance.now(),this.lastWheelTimeMs=0,this.lastCosmicCursorScanMs=0,this.warpSettleFrames=0,this.planetTierOrder=[],this.viewportW=1,this.viewportH=1,this.viewportRect={left:0,top:0,width:1,height:1},this.lastCosmicLandmarks=[],this.lastSwLandmarks=[],this.sizeCompareCustomAlbedoTex=null,this.sizeCompareCustomStarColors=null,this.onWebglContextLost=e=>{e.preventDefault(),this.contextLost=!0,this.onContextLost?.(!0)},this.onWebglContextRestored=()=>{this.contextLost=!1,this.lastFrameMs=performance.now(),this.onContextLost?.(!1)},this.onContextMenu=e=>e.preventDefault(),this.onKeyDown=e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;let t=e.target?.tagName;t!==`INPUT`&&t!==`TEXTAREA`&&t!==`SELECT`&&(e.code===`ShiftLeft`||e.code===`ShiftRight`?this.pressedKeys.add(e.code):this.isFreeFlightSystem()&&(e.code===`KeyW`||e.code===`KeyA`||e.code===`KeyS`||e.code===`KeyD`||e.code===`KeyQ`||e.code===`KeyE`||e.code===`KeyC`||e.code===`Space`||e.code===`ArrowUp`||e.code===`ArrowDown`||e.code===`ArrowLeft`||e.code===`ArrowRight`)&&((e.code===`Space`||e.code.startsWith(`Arrow`))&&e.preventDefault(),this.pressedKeys.add(e.code)))},this.onKeyUp=e=>{this.pressedKeys.delete(e.code)},this.onWindowBlur=()=>{this.pressedKeys.clear()},this.onDoubleClick=e=>{if(e.preventDefault(),!this.wormholeTransit.active){if(this.starSystem===`solar`){let t=this.findSolarBodyUnderCursor(e.clientX,e.clientY,54);if(t&&(t.id!==this.focusId||t.id===`saturn_wormhole`)){this.focusBody(t.id);return}}this.zoomBy(.45)}},this.onPointerDown=e=>{if(e.shiftKey&&e.preventDefault(),this.activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY}),this.movedDistance=0,this.pointerDownPos={x:e.clientX,y:e.clientY},this.activePointers.size===1){this.lastPointerX=e.clientX,this.lastPointerY=e.clientY;let t=e.shiftKey||this.pressedKeys.has(`ShiftLeft`)||this.pressedKeys.has(`ShiftRight`);this.pointerPanLocked=e.button===2||e.button===1;let n=this.pointerPanLocked||e.button===0&&t;this.pointerMode=n?`pan`:`orbit`,this.renderer.domElement.style.cursor=n?`move`:`grabbing`,n&&(this.cancelWarpSmoothly(),this.focusId===`system`&&this.isFreeFlightSystem()&&this.enterFreeCamFromCurrent())}else if(this.activePointers.size===2){let e=[...this.activePointers.values()];this.lastPinchDist=Math.hypot(e[1].x-e[0].x,e[1].y-e[0].y)}},this.onPointerMove=e=>{if(!this.activePointers.has(e.pointerId))return;if(this.activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY}),this.activePointers.size===2){this.disengageCinematicCamera();let e=[...this.activePointers.values()],t=Math.hypot(e[1].x-e[0].x,e[1].y-e[0].y);this.lastPinchDist>4&&t>4&&this.zoomBy(this.lastPinchDist/t),this.lastPinchDist=t;return}let t=e.clientX-this.lastPointerX,n=e.clientY-this.lastPointerY;this.lastPointerX=e.clientX,this.lastPointerY=e.clientY,this.movedDistance+=Math.hypot(t,n),this.movedDistance>3&&this.cancelWarpSmoothly(),this.movedDistance>6&&this.disengageCinematicCamera();let r=e.shiftKey||this.pressedKeys.has(`ShiftLeft`)||this.pressedKeys.has(`ShiftRight`),i=this.pointerPanLocked||r;if(this.pointerMode=i?`pan`:`orbit`,this.renderer.domElement.style.cursor=i?`move`:`grabbing`,i){let e=Math.sin(this.currentPolar),r=Math.cos(this.currentPolar),i=Math.cos(this.currentAzimuth),a=Math.sin(this.currentAzimuth),o=a,s=-i,c=-r*i,l=e,u=-r*a,d=Math.tan(pt.degToRad(this.camera.fov*.5)),f=this.sizeCompareActive?Math.max(1e-4,this.currentDistance):this.computeZoomAdaptiveDistance(),p=2*d*f/Math.max(1,this.viewportH),m=(-t*o+n*c)*p,h=n*l*p,g=(-t*s+n*u)*p,_=this.getFocusedBodyRadius();if(this.sizeCompareActive||!this.isFreeFlightSystem()||this.focusId!==`system`&&!this.freeCamActive&&_>0){if(this.focusPanOffset64.x+=m,this.focusPanOffset64.y+=h,this.focusPanOffset64.z+=g,this.sizeCompareActive){let e=this.getFocusedBodyStats(),t=e?this.computeSizeComparisonLayout(e):null,n=Math.max((t?.halfSpan??_)*4.5,this.currentDistance*2.5),r=Math.hypot(this.focusPanOffset64.x,this.focusPanOffset64.y,this.focusPanOffset64.z);if(r>n&&r>1e-6){let e=n/r;this.focusPanOffset64.x*=e,this.focusPanOffset64.y*=e,this.focusPanOffset64.z*=e}}this.currentLookAt64.x=this.focusTarget64.x+this.focusPanOffset64.x+this.sizeCompareOffset64.x+this.lookOffset64.x,this.currentLookAt64.y=this.focusTarget64.y+this.focusPanOffset64.y+this.sizeCompareOffset64.y+this.lookOffset64.y,this.currentLookAt64.z=this.focusTarget64.z+this.focusPanOffset64.z+this.sizeCompareOffset64.z+this.lookOffset64.z,!this.sizeCompareActive&&this.isFreeFlightSystem()&&_>0&&Math.hypot(this.focusPanOffset64.x,this.focusPanOffset64.y,this.focusPanOffset64.z)>Math.max(_*12,this.currentDistance*2.4)&&this.enterFreeCamFromCurrent();return}this.lockedCosmicTarget=null,this.enterFreeCamFromCurrent(),this.freeTarget64.x+=m,this.freeTarget64.y+=h,this.freeTarget64.z+=g,this.currentLookAt64.x+=m,this.currentLookAt64.y+=h,this.currentLookAt64.z+=g;return}let a=this.getFocusedBodyRadius(),o=this.isFocusedStar(),s=1;if(this.sizeCompareActive)s=1;else if(a>0&&!o)s=K(Math.max(1e-4,(this.currentDistance-a)/a)*.85,16e-5,1);else if(a>0&&o)s=K(Math.max(.02,(this.currentDistance-a)/a)*.65,.08,1);else if(this.freeCamActive&&this.isFreeFlightSystem()){let e=this.computeZoomAdaptiveDistance();e<this.currentDistance*.75&&(s=K(e/Math.max(1e-5,this.currentDistance)*1.15,.02,1))}this.targetAzimuth+=t*.0055*s,this.targetPolar=K(this.targetPolar-n*.0052*s,.04,Math.PI-.04)},this.onPointerUp=e=>{let t=this.activePointers.size===1,n=this.pointerMode===`orbit`;if(this.activePointers.delete(e.pointerId),this.activePointers.size===0){this.pointerMode=`orbit`,this.pointerPanLocked=!1,this.renderer.domElement.style.cursor=`grab`;let e=this.getFocusedBodyRadius(),r=this.isFocusedStar(),i=e>0&&!r&&this.focusId!==`saturn_wormhole`&&this.currentDistance<e*2.1;t&&n&&this.movedDistance<6&&!i&&!this.wormholeTransit.active&&this.handleCanvasClick(this.pointerDownPos.x,this.pointerDownPos.y)}},this.onWheel=e=>{let t=e.target;if(t&&t!==this.renderer.domElement&&!t.closest(`[data-cosmos-label-layer]`)){if(t.closest(`[role="dialog"], aside, nav, .pixel-panel, .pixel-dialog, .overflow-y-auto, .overflow-x-auto, input, textarea, select`))return;let n=this.viewportRect;if(e.clientX<n.left||e.clientX>n.left+n.width||e.clientY<n.top||e.clientY>n.top+n.height)return}if(e.preventDefault(),e.deltaY===0)return;this.disengageCinematicCamera(),this.lastWheelTimeMs=performance.now();let n=e.deltaMode===1?e.deltaY*32:e.deltaMode===2?e.deltaY*260:e.deltaY,r=Math.tanh(n/160)*1.35,i=r<0,a=Oe*1600;if(this.starSystem===`trappist1`)a=14e3;else if(this.starSystem===`gargantua`)a=24e4;else if(this.starSystem===`tatoo`)a=15e5;else if(this.starSystem===`procedural`){let e=this.proceduralLayer.getBodyFocusConfig(`system`)?.targetDist??4e5;a=Math.max(e*4,4e5)}let o=ue(this.currentDistance,a,this.isFreeFlightSystem())**+r,s=Math.min(.42,Math.abs(1-o));if(this.sizeCompareActive){this.zoomBy(1.22**r);return}let c=this.activeOriginLy[0]+this.camWorld64.x/L,l=this.activeOriginLy[1]+this.camWorld64.y/L,u=this.activeOriginLy[2]+this.camWorld64.z/L,d=this.activeOriginLy[0]+this.currentLookAt64.x/L,f=this.activeOriginLy[1]+this.currentLookAt64.y/L,p=this.activeOriginLy[2]+this.currentLookAt64.z/L;if(i&&!this.warp.active){if(this.isRealCosmicMode()){if(this.starSystem!==`trappist1`){let e=Math.hypot(c-Te[0],l-Te[1],u-Te[2]),t=Math.hypot(d-Te[0],f-Te[1],p-Te[2]);if(e<.85||t<.65&&this.lastRefDistLy<1.35||this.activeExplorableLandmarkId===`cosmic_trappist1_ref`&&this.lastRefDistLy<1.1){this.enterTrappistFromCosmic(!0);return}}if(this.starSystem!==`solar`&&(Math.hypot(c,l,u)<.85||Math.hypot(d,f,p)<.65&&this.lastRefDistLy<1.35||this.activeExplorableLandmarkId===`cosmic_sol`&&this.lastRefDistLy<1.1)){this.enterSolarFromCosmic(!0);return}if(this.starSystem!==`gargantua`){let e=Math.hypot(c-A[0],l-A[1],u-A[2]),t=Math.hypot(d-A[0],f-A[1],p-A[2]);if(e<1.25||t<.95&&this.lastRefDistLy<1.8||this.activeExplorableLandmarkId===`cosmic_gargantua`&&this.lastRefDistLy<1.5){this.enterGargantuaFromCosmic(!0);return}}if(this.activeExplorableLandmarkId&&this.lastRefDistLy<1.35){let e=this.cosmicLayer.getLandmarkById(this.activeExplorableLandmarkId);if(e?.explorableSeed!==void 0){let t=Math.hypot(d-e.posLy[0],f-e.posLy[1],p-e.posLy[2]);if(this.lastRefDistLy<.75||e.isProximitySlot&&t<.85){this.enterFocusedCosmicStar();return}}}}else if(this.isStarWarsMode()&&this.activeExplorableLandmarkId&&this.lastRefDistLy<450){let e=this.swGalaxyLayer.getLandmarkById(this.activeExplorableLandmarkId);if(e?.systemId&&e.systemId!==this.activeStarWarsSystemId){this.enterFocusedCosmicStar();return}if(e?.explorableSeed!==void 0){let t=e.focusDistLy<40?4.5:42;if(this.lastRefDistLy<t){this.enterFocusedCosmicStar();return}}}}if(this.starSystem===`solar`&&i){let t=this.getFocusedBodyRadius();if(!(t>0&&!this.freeCamActive&&this.currentDistance<t*12)){let t=this.findSolarBodyUnderCursor(e.clientX,e.clientY,54);if(t&&t.id!==`sun`){this.cancelWarpSmoothly();let n=this.viewportRect,r=Math.hypot(e.clientX-(n.left+n.width*.5),e.clientY-(n.top+n.height*.5));if(t.camDist<t.radius*18&&r<190){this.lockOntoSolarBodySmoothly(t.id),this.zoomBy(o);return}this.enterFreeCamFromCurrent();let i=K(s*1.45,.04,.34);this.freeTarget64.x+=(t.world64.x-this.freeTarget64.x)*i,this.freeTarget64.y+=(t.world64.y-this.freeTarget64.y)*i,this.freeTarget64.z+=(t.world64.z-this.freeTarget64.z)*i,this.zoomBy(o);return}if((this.focusId===`system`||this.freeCamActive)&&this.currentDistance<18784852.701302778){let t=this.currentDistance/Oe,n=K((Math.log10(Math.max(1,t))-2)/(Math.log10(800)-2),0,1),r=1-n*n*(3-2*n);if(r>.02){let t=this.viewportRect,n=(e.clientX-t.left)/Math.max(1,t.width)*2-1,i=-((e.clientY-t.top)/Math.max(1,t.height))*2+1,a=Math.tan(pt.degToRad(this.camera.fov*.5))*this.currentDistance,o=a*this.camera.aspect,c=Math.sin(this.currentPolar),l=Math.cos(this.currentPolar),u=Math.cos(this.currentAzimuth),d=Math.sin(this.currentAzimuth),f=d,p=-u,m=-l*u,h=c,g=-l*d,_=K(s*.56*r,.01,.14);this.cancelWarpSmoothly(),this.enterFreeCamFromCurrent(),this.freeTarget64.x+=(n*o*f+i*a*m)*_,this.freeTarget64.y+=i*a*h*_,this.freeTarget64.z+=(n*o*p+i*a*g)*_}}}}if(this.starSystem===`procedural`&&i&&this.lastRefDistLy<.1){let t=this.getFocusedBodyRadius();if(!(t>0&&!this.freeCamActive&&this.currentDistance<t*12)){let t=this.viewportRect,n=this.proceduralLayer.findBodyUnderCursor(e.clientX-t.left,e.clientY-t.top,this.camera,this.camWorld64.x,this.camWorld64.y,this.camWorld64.z,t.width,t.height,54);if(n&&!this.proceduralLayer.isStar(n.id)){this.cancelWarpSmoothly(),this.enterFreeCamFromCurrent();let e=K(s*1.45,.04,.34);this.freeTarget64.x+=(n.world64.x-this.freeTarget64.x)*e,this.freeTarget64.y+=(n.world64.y-this.freeTarget64.y)*e,this.freeTarget64.z+=(n.world64.z-this.freeTarget64.z)*e,this.zoomBy(o);return}}}if(this.lockedCosmicTarget&&this.lastRefDistLy>.25){this.cancelWarpSmoothly(),this.enterFreeCamFromCurrent();let e=this.lockedCosmicTarget.posLy;this.freeTarget64.x=(e[0]-this.activeOriginLy[0])*L,this.freeTarget64.y=(e[1]-this.activeOriginLy[1])*L,this.freeTarget64.z=(e[2]-this.activeOriginLy[2])*L,this.zoomBy(o)}else{if(this.isRealCosmicMode()&&i&&this.lastRefDistLy>.25){let t=this.viewportRect,n=e.clientX-t.left,r=e.clientY-t.top,i=this.lastCosmicLandmarks,a=null,c=58;for(let e=0;e<i.length;e++){let t=i[e];if(!t.visible||t.kind===`horizon`)continue;let o=Math.hypot(n-t.x,r-t.y);o<c&&(c=o,a=t)}if(a){this.cancelWarpSmoothly(),this.enterFreeCamFromCurrent(),a.isProximitySlot&&this.cosmicLayer.pinProximitySlot(a.id);let e=(a.posLy[0]-this.activeOriginLy[0])*L,t=(a.posLy[1]-this.activeOriginLy[1])*L,n=(a.posLy[2]-this.activeOriginLy[2])*L,r=K(s*1.35,.05,.34);this.freeTarget64.x+=(e-this.freeTarget64.x)*r,this.freeTarget64.y+=(t-this.freeTarget64.y)*r,this.freeTarget64.z+=(n-this.freeTarget64.z)*r,(a.nativeSystemId||a.explorableSeed!==void 0)&&(this.activeExplorableLandmarkId=a.id,this.onExplorableStarChange?.({id:a.id,name:a.name})),this.zoomBy(o);return}let l=performance.now();if(l-this.lastCosmicCursorScanMs<55){this.zoomBy(o);return}this.lastCosmicCursorScanMs=l;let u=this.activeOriginLy[0]+this.camWorld64.x/L,d=this.activeOriginLy[1]+this.camWorld64.y/L,f=this.activeOriginLy[2]+this.camWorld64.z/L,p=this.cosmicLayer.findNearestUnlabeledStarOnScreen(this.camera,n,r,t.width,t.height,u,d,f,this.lastRefDistLy,this.lastGlPerLy,48);if(p){this.cancelWarpSmoothly(),this.enterFreeCamFromCurrent();let e=this.cosmicLayer.pinUnlabeledStar(p),t=(p.posLy[0]-this.activeOriginLy[0])*L,n=(p.posLy[1]-this.activeOriginLy[1])*L,r=(p.posLy[2]-this.activeOriginLy[2])*L,i=K(s*1.4,.06,.36);this.freeTarget64.x+=(t-this.freeTarget64.x)*i,this.freeTarget64.y+=(n-this.freeTarget64.y)*i,this.freeTarget64.z+=(r-this.freeTarget64.z)*i,e&&(this.activeExplorableLandmarkId=e,this.onExplorableStarChange?.({id:e,name:p.name})),this.zoomBy(o);return}let m=this.cosmicLayer.findNearestUnlabeledGalaxyOnScreen(this.camera,n,r,t.width,t.height,u,d,f,this.lastRefDistLy,this.lastGlPerLy,54);if(m){this.cancelWarpSmoothly(),this.enterFreeCamFromCurrent();let e=this.cosmicLayer.pinUnlabeledGalaxy(m),t=(m.posLy[0]-this.activeOriginLy[0])*L,n=(m.posLy[1]-this.activeOriginLy[1])*L,r=(m.posLy[2]-this.activeOriginLy[2])*L,i=K(s*1.4,.06,.36);this.freeTarget64.x+=(t-this.freeTarget64.x)*i,this.freeTarget64.y+=(n-this.freeTarget64.y)*i,this.freeTarget64.z+=(r-this.freeTarget64.z)*i,e&&(this.activeExplorableGalaxyId=m.galaxyId,this.onExplorableGalaxyChange?.({id:m.galaxyId,name:m.name})),this.zoomBy(o);return}let h=this.cosmicLayer.findNearestUnlabeledClusterOnScreen(this.camera,n,r,t.width,t.height,u,d,f,this.lastRefDistLy,this.lastGlPerLy,56);if(h){this.cancelWarpSmoothly(),this.enterFreeCamFromCurrent(),this.cosmicLayer.pinUnlabeledCluster(h);let e=(h.posLy[0]-this.activeOriginLy[0])*L,t=(h.posLy[1]-this.activeOriginLy[1])*L,n=(h.posLy[2]-this.activeOriginLy[2])*L,r=K(s*1.4,.06,.36);this.freeTarget64.x+=(e-this.freeTarget64.x)*r,this.freeTarget64.y+=(t-this.freeTarget64.y)*r,this.freeTarget64.z+=(n-this.freeTarget64.z)*r,this.zoomBy(o);return}}if(this.isStarWarsMode()&&i&&this.lastRefDistLy>.4){let t=this.viewportRect,n=e.clientX-t.left,r=e.clientY-t.top,i=this.lastSwLandmarks,a=null,c=58;for(let e=0;e<i.length;e++){let t=i[e];if(!t.visible)continue;let o=Math.hypot(n-t.x,r-t.y);o<c&&(c=o,a=t)}if(a){this.cancelWarpSmoothly(),this.enterFreeCamFromCurrent(),a.isProximitySlot&&this.swGalaxyLayer.pinProximitySlot(a.id);let e=(a.posLy[0]-this.activeOriginLy[0])*L,t=(a.posLy[1]-this.activeOriginLy[1])*L,n=(a.posLy[2]-this.activeOriginLy[2])*L,r=K(s*1.35,.05,.34);this.freeTarget64.x+=(e-this.freeTarget64.x)*r,this.freeTarget64.y+=(t-this.freeTarget64.y)*r,this.freeTarget64.z+=(n-this.freeTarget64.z)*r,(a.systemId&&a.systemId!==this.activeStarWarsSystemId||a.explorableSeed!==void 0)&&(this.activeExplorableLandmarkId=a.id,this.onExplorableStarChange?.({id:a.id,name:a.name})),this.zoomBy(o);return}let l=this.activeOriginLy[0]+this.camWorld64.x/L,u=this.activeOriginLy[1]+this.camWorld64.y/L,d=this.activeOriginLy[2]+this.camWorld64.z/L,f=this.swGalaxyLayer.findNearestUnlabeledStarOnScreen(this.camera,n,r,t.width,t.height,l,u,d,this.lastRefDistLy,this.lastGlPerLy,48);if(f){this.cancelWarpSmoothly(),this.enterFreeCamFromCurrent();let e=this.swGalaxyLayer.pinUnlabeledStar(f),t=(f.posLy[0]-this.activeOriginLy[0])*L,n=(f.posLy[1]-this.activeOriginLy[1])*L,r=(f.posLy[2]-this.activeOriginLy[2])*L,i=K(s*1.4,.06,.36);this.freeTarget64.x+=(t-this.freeTarget64.x)*i,this.freeTarget64.y+=(n-this.freeTarget64.y)*i,this.freeTarget64.z+=(r-this.freeTarget64.z)*i,e&&(this.activeExplorableLandmarkId=e,this.onExplorableStarChange?.({id:e,name:f.name})),this.zoomBy(o);return}}this.zoomBy(o)}},this.container=e,this.onFocusChange=t.onFocusChange,this.onMarkersUpdate=t.onMarkersUpdate,this.onCosmicScaleChange=t.onCosmicScaleChange,this.onCosmicLandmarksUpdate=t.onCosmicLandmarksUpdate,this.onCosmicLandmarkDefsChange=t.onCosmicLandmarkDefsChange,this.onStarWarsScaleChange=t.onStarWarsScaleChange,this.onStarWarsLandmarksUpdate=t.onStarWarsLandmarksUpdate,this.onUniverseChange=t.onUniverseChange,this.onActiveStarWarsSystemChange=t.onActiveStarWarsSystemChange,this.onProximityZoomableChange=t.onProximityZoomableChange,this.onStarSystemChange=t.onStarSystemChange,this.onProceduralSystemChange=t.onProceduralSystemChange,this.onProcMarkersUpdate=t.onProcMarkersUpdate,this.onExplorableStarChange=t.onExplorableStarChange,this.onExplorableGalaxyChange=t.onExplorableGalaxyChange,this.onFocusedDossierChange=t.onFocusedDossierChange,this.onCinematicCameraChange=t.onCinematicCameraChange,this.onSaveableWorldChange=t.onSaveableWorldChange,this.onFocusedStatsChange=t.onFocusedStatsChange,this.onSizeCompareChange=t.onSizeCompareChange,this.onSizeCompareProjection=t.onSizeCompareProjection,this.onContextLost=t.onContextLost,this.isSoftwareGl=ia(),this.viewportW=Math.max(1,e.clientWidth),this.viewportH=Math.max(1,e.clientHeight);let n=this.isSoftwareGl?1:Math.min(window.devicePixelRatio||1,1.25);this.baseDpr=n,this.currentDpr=n,this.renderer=new Me({antialias:!this.isSoftwareGl,alpha:!1,logarithmicDepthBuffer:!0,powerPreference:`high-performance`}),this.renderer.outputColorSpace=St,this.renderer.setClearColor(wa,1),this.renderer.setPixelRatio(n),this.renderer.setSize(this.viewportW,this.viewportH),this.renderer.domElement.style.display=`block`,this.renderer.domElement.style.width=`100%`,this.renderer.domElement.style.height=`100%`,this.renderer.domElement.style.touchAction=`none`,this.renderer.domElement.style.cursor=`grab`,e.appendChild(this.renderer.domElement),this.maxAnisotropy=Math.min(8,this.renderer.capabilities.getMaxAnisotropy()),this.maxTextureSize=this.renderer.capabilities.maxTextureSize||4096,this.scene=new Je,this.camera=new at(42,this.viewportW/this.viewportH,100,12e6),this.camera.position.set(0,0,0),this.tileLayer=new Nn(this.scene,this.maxAnisotropy),this.cosmicLayer=new a(n),this.scene.add(this.cosmicLayer.root);let o=window.setTimeout(()=>{this.disposed||Zr().then(e=>{!this.disposed&&e&&this.cosmicLayer.injectNasaHostStarCloud(e.starRecords)}).catch(()=>{})},1200);this.prefetchTimers.push(o),this.swGalaxyLayer=new Br(n),this.scene.add(this.swGalaxyLayer.root);let s=aa(128,128,128,255),u=aa(0,0,0,0);this.neutralTex=s,this.blackTex=u,this.ownedTextures.push(s,u),this.proceduralLayer=new c(this.maxAnisotropy,this.renderer,this.isSoftwareGl),this.scene.add(this.proceduralLayer.root);let d=new H(1,40,24);this.milkyWayMaterial=new R({vertexShader:rn,fragmentShader:an,side:1,depthWrite:!1,depthTest:!1,uniforms:{uMilkyWayMap:{value:u},uHasMilkyWayTex:{value:0},uIntensity:{value:.72},uSpaceBg:{value:new B(`#010205`)}}}),this.ownedGeometries.push(d),this.ownedMaterials.push(this.milkyWayMaterial),this.milkyWayMesh=new U(d,this.milkyWayMaterial),this.milkyWayMesh.renderOrder=-20,this.milkyWayMesh.frustumCulled=!1,this.scene.add(this.milkyWayMesh);let f=Ya(this.isSoftwareGl?3500:6e3);this.deepStarMaterial=new R({vertexShader:on,fragmentShader:sn,transparent:!0,depthWrite:!1,depthTest:!0,blending:5,blendEquation:100,blendSrc:201,blendDst:201,blendSrcAlpha:200,blendDstAlpha:201,uniforms:{uPixelRatio:{value:n},uIntensity:{value:1}}}),this.ownedGeometries.push(f),this.ownedMaterials.push(this.deepStarMaterial),this.deepStarPoints=new ft(f,this.deepStarMaterial),this.deepStarPoints.renderOrder=-19,this.deepStarPoints.frustumCulled=!1,this.scene.add(this.deepStarPoints),ca(ge,this.maxAnisotropy,this.maxTextureSize,this.abort.signal).then(e=>{this.disposed?e.dispose():(this.ownedTextures.push(e),this.milkyWayTex=e,this.milkyWayMaterial.uniforms.uMilkyWayMap.value=e,this.milkyWayMaterial.uniforms.uHasMilkyWayTex.value=1,this.gargantuaBhMat&&(this.gargantuaBhMat.uniforms.uSkyMap.value=e,this.gargantuaBhMat.uniforms.uHasSkyTex.value=1),this.proceduralLayer.setSkyMap(e))}).catch(()=>{}),this.heliocentricGroup=new z,this.scene.add(this.heliocentricGroup);let p=new H(D.sceneRadius,64,40);this.sunMaterial=new R({vertexShader:dn,fragmentShader:fn,uniforms:{uSunMap:{value:s},uHasSunTex:{value:0},uTime:{value:0}}}),this.ownedGeometries.push(p),this.ownedMaterials.push(this.sunMaterial),this.sunMesh=new U(p,this.sunMaterial),this.sunMesh.renderOrder=0,this.sunMesh.frustumCulled=!1,this.heliocentricGroup.add(this.sunMesh),this.sunAuroraMats=r(this.sunMesh,{radius:D.sceneRadius,coreColor:[1,.98,.88],midColor:[1,.72,.24],edgeColor:[.98,.34,.08],seed:1337,style:`normal`,ownedGeometries:this.ownedGeometries,ownedMaterials:this.ownedMaterials});let m=new H(D.sceneRadius*1.28,40,28);this.sunCoronaMaterial=new R({vertexShader:pn,fragmentShader:mn,side:1,transparent:!0,depthWrite:!1,blending:5,blendEquation:100,blendSrc:201,blendDst:201,blendSrcAlpha:200,blendDstAlpha:201,uniforms:{uTime:{value:0}}}),this.ownedGeometries.push(m),this.ownedMaterials.push(this.sunCoronaMaterial),this.sunCoronaMesh=new U(m,this.sunCoronaMaterial),this.sunCoronaMesh.visible=!1,this.sunCoronaMesh.renderOrder=4,this.sunCoronaMesh.frustumCulled=!1;let h=new gt(1,1);this.sunGlareMaterial=new R({vertexShader:cn,fragmentShader:ln,transparent:!0,depthWrite:!1,depthTest:!0,blending:5,blendEquation:100,blendSrc:201,blendDst:201,blendSrcAlpha:200,blendDstAlpha:201,uniforms:{uTime:{value:0},uLimbRatio:{value:.315},uFarBlend:{value:0}}}),this.ownedGeometries.push(h),this.ownedMaterials.push(this.sunGlareMaterial),this.sunGlareMesh=new U(h,this.sunGlareMaterial),this.sunGlareMesh.renderOrder=5,this.sunGlareMesh.frustumCulled=!1,this.heliocentricGroup.add(this.sunGlareMesh),la(D.textureUrl,D.fallbackTextureUrl,this.maxAnisotropy,this.maxTextureSize,this.abort.signal).then(e=>{this.disposed?e.dispose():(this.ownedTextures.push(e),this.sunMaterial.uniforms.uSunMap.value=e,this.sunMaterial.uniforms.uHasSunTex.value=1)}).catch(()=>{});for(let e of E){let t=this.buildPlanetNode(e,s,u);this.planetNodes.push(t),this.planetById.set(e.id,t)}this.sizeCompareGroup=new z,this.sizeCompareGroup.visible=!1,this.scene.add(this.sizeCompareGroup);let g=new H(1,56,36);this.ownedGeometries.push(g),this.sizeCompareEarthMat=new R({vertexShader:hn,fragmentShader:gn,uniforms:{uAlbedoMap:{value:s},uCloudsMap:{value:u},uNightMap:{value:u},uHasAlbedoTex:{value:0},uHasClouds:{value:0},uHasNightLights:{value:0},uHasRingShadow:{value:0},uRingBounds:{value:new He(1.24,2.32)},uSunDir:{value:new V(-.6,.35,.7).normalize()},uPlanetCenterRel:{value:new V},uPlanetUpWorld:{value:new V(0,1,0)},uPlanetRadius:{value:1},uFallbackColor:{value:new B(.16,.44,.78)},uAtmoColor:{value:new B(.24,.58,1)},uAtmoStrength:{value:.88},uCloudOffset:{value:0},uBumpStrength:{value:1.15},uIsEarth:{value:1},uEarthCloudFade:{value:1},uIsVenus:{value:0},uVenusCloudBlend:{value:0},uIsPluto:{value:0},uPlutoClassicBlend:{value:0},uDwarfStyle:{value:0}}}),this.ownedMaterials.push(this.sizeCompareEarthMat),this.sizeCompareEarthMesh=new U(g,this.sizeCompareEarthMat),this.sizeCompareEarthMesh.frustumCulled=!1,this.sizeCompareEarthMesh.renderOrder=2,this.sizeCompareEarthMesh.rotation.z=pt.degToRad(23.44),this.sizeCompareGroup.add(this.sizeCompareEarthMesh),this.sizeCompareSunGroup=new z,this.sizeCompareGroup.add(this.sizeCompareSunGroup),this.sizeCompareSunMat=new R({vertexShader:dn,fragmentShader:fn,uniforms:{uSunMap:{value:s},uHasSunTex:{value:0},uTime:{value:0}}}),this.ownedMaterials.push(this.sizeCompareSunMat),this.sizeCompareSunMesh=new U(g,this.sizeCompareSunMat),this.sizeCompareSunMesh.frustumCulled=!1,this.sizeCompareSunMesh.renderOrder=2,this.sizeCompareSunGroup.add(this.sizeCompareSunMesh);let _=new H(1.26,32,22);this.ownedGeometries.push(_),this.sizeCompareSunCoronaMat=new R({vertexShader:pn,fragmentShader:mn,side:1,transparent:!0,depthWrite:!1,blending:5,blendEquation:100,blendSrc:201,blendDst:201,blendSrcAlpha:200,blendDstAlpha:201,uniforms:{uTime:{value:0}}}),this.ownedMaterials.push(this.sizeCompareSunCoronaMat),this.sizeCompareSunCoronaMesh=new U(_,this.sizeCompareSunCoronaMat),this.sizeCompareSunCoronaMesh.frustumCulled=!1,this.sizeCompareSunCoronaMesh.renderOrder=4,this.sizeCompareSunGroup.add(this.sizeCompareSunCoronaMesh);let v=new gt(1,1);this.ownedGeometries.push(v),this.sizeCompareSunGlareMat=new R({vertexShader:cn,fragmentShader:ln,transparent:!0,depthWrite:!1,depthTest:!0,blending:5,blendEquation:100,blendSrc:201,blendDst:201,blendSrcAlpha:200,blendDstAlpha:201,uniforms:{uTime:{value:0},uLimbRatio:{value:.315},uFarBlend:{value:0}}}),this.ownedMaterials.push(this.sizeCompareSunGlareMat),this.sizeCompareSunGlareMesh=new U(v,this.sizeCompareSunGlareMat),this.sizeCompareSunGlareMesh.frustumCulled=!1,this.sizeCompareSunGlareMesh.renderOrder=5,this.sizeCompareSunGroup.add(this.sizeCompareSunGlareMesh),this.sizeCompareCustomMat=new R({vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        varying vec3 vNormalW;
        varying vec3 vLocalPos;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vLocalPos = position;
          vNormalW = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          #include <logdepthbuf_vertex>
        }
      `,fragmentShader:`
        #include <common>
        #include <logdepthbuf_pars_fragment>
        uniform vec3 uColor;
        uniform vec3 uCoreColor;
        uniform vec3 uMidColor;
        uniform vec3 uEdgeColor;
        uniform sampler2D uAlbedoMap;
        uniform float uHasAlbedoMap;
        uniform vec3 uSunDir;
        uniform float uIsStar;
        uniform float uTime;
        varying vec3 vNormalW;
        varying vec3 vLocalPos;
        varying vec2 vUv;

        float hash31(vec3 p) {
          p = fract(p * 0.1031);
          p += dot(p, p.yzx + 33.33);
          return fract((p.x + p.y) * p.z);
        }
        float vnoise(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(hash31(i), hash31(i + vec3(1,0,0)), f.x),
                mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
            mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
                mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
            f.z
          );
        }
        void main() {
          #include <logdepthbuf_fragment>
          vec3 N = normalize(vNormalW);
          vec3 p = normalize(vLocalPos);
          float n = vnoise(p * 4.5 + vec3(uTime * 0.02)) * 0.65 + vnoise(p * 11.0) * 0.35;
          if (uIsStar > 0.5) {
            float gran = 0.45 + 0.55 * n;
            vec3 col = mix(uEdgeColor, mix(uMidColor, uCoreColor, gran), 0.72 + 0.28 * gran);
            gl_FragColor = vec4(col, 1.0);
          } else {
            float ndl = max(0.08, dot(N, normalize(uSunDir)) * 0.9 + 0.16);
            vec3 base = uHasAlbedoMap > 0.5
              ? texture2D(uAlbedoMap, vUv).rgb
              : mix(uColor * 0.58, min(vec3(1.0), uColor * 1.25 + vec3(0.08)), n);
            gl_FragColor = vec4(base * ndl, 1.0);
          }
        }
      `,uniforms:{uColor:{value:new B(`#86caff`)},uCoreColor:{value:new B(`#fff7d6`)},uMidColor:{value:new B(`#ffb84d`)},uEdgeColor:{value:new B(`#d95a1a`)},uAlbedoMap:{value:s},uHasAlbedoMap:{value:0},uSunDir:{value:new V(.6,.4,.7).normalize()},uIsStar:{value:0},uTime:{value:0}}}),this.ownedMaterials.push(this.sizeCompareCustomMat),this.sizeCompareCustomMesh=new U(g,this.sizeCompareCustomMat),this.sizeCompareCustomMesh.frustumCulled=!1,this.sizeCompareCustomMesh.renderOrder=2,this.sizeCompareCustomMesh.visible=!1,this.sizeCompareGroup.add(this.sizeCompareCustomMesh),this.sizeCompareCustomBhGroup=new z,this.sizeCompareCustomBhGroup.visible=!1;let y=new mt({color:0});this.ownedMaterials.push(y);let b=new U(g,y);b.frustumCulled=!1,this.sizeCompareCustomBhGroup.add(b);let x=new nt(1.5,4.8,64,1);x.rotateX(-Math.PI/2),this.ownedGeometries.push(x);let S=new mt({color:0xff9b3d,side:2,transparent:!0,opacity:.85});this.ownedMaterials.push(S);let C=new U(x,S);C.rotation.set(.28,0,-.12),C.frustumCulled=!1,this.sizeCompareCustomBhGroup.add(C),this.sizeCompareGroup.add(this.sizeCompareCustomBhGroup),this.sizeCompareSolarSystemGroup=new z,this.sizeCompareSolarSystemGroup.visible=!1,this.sizeCompareSolarSystemGroup.rotation.set(.36,0,-.14),this.sizeCompareGroup.add(this.sizeCompareSolarSystemGroup);let w=new nt(.008,1,96,1);w.rotateX(-Math.PI/2),this.ownedGeometries.push(w);let T=new R({transparent:!0,depthWrite:!1,side:2,blending:2,vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        varying vec2 vPos;
        void main() {
          vPos = position.xz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          #include <logdepthbuf_vertex>
        }
      `,fragmentShader:`
        precision highp float;
        varying vec2 vPos;
        #include <logdepthbuf_pars_fragment>
        void main() {
          float r = length(vPos);
          if (r > 1.005) discard;
          float baseGlow = mix(0.18, 0.04, smoothstep(0.0, 1.0, r));
          float earthBand = exp(-pow((r - 0.03326) * 90.0, 2.0)) * 0.22;
          float jupBand = exp(-pow((r - 0.1731) * 55.0, 2.0)) * 0.18;
          float satBand = exp(-pow((r - 0.3187) * 45.0, 2.0)) * 0.18;
          float nepRim = exp(-pow((r - 0.992) * 52.0, 2.0)) * 0.42;
          float innerSun = exp(-r * 22.0) * 0.55;
          vec3 col = vec3(0.38, 0.66, 1.0) * baseGlow
            + vec3(0.35, 0.85, 1.0) * earthBand
            + vec3(1.0, 0.74, 0.42) * jupBand
            + vec3(1.0, 0.88, 0.58) * satBand
            + vec3(0.55, 0.78, 1.0) * nepRim
            + vec3(1.0, 0.90, 0.62) * innerSun;
          float alpha = clamp(baseGlow + earthBand + jupBand + satBand + nepRim + innerSun, 0.0, 0.85);
          gl_FragColor = vec4(col, alpha);
          #include <logdepthbuf_fragment>
        }
      `});this.ownedMaterials.push(T);let O=new U(w,T);O.frustumCulled=!1,O.renderOrder=2,this.sizeCompareSolarSystemGroup.add(O);let k=new H(.018,16,12);this.ownedGeometries.push(k);let j=new mt({color:0xffe8a3});this.ownedMaterials.push(j);let N=new U(k,j);N.frustumCulled=!1,N.renderOrder=4,this.sizeCompareSolarSystemGroup.add(N);let ee=[{au:.387,color:0xc8bfb2,opacity:.45,dotSize:.004,speed:2.1,phase:.4},{au:.723,color:0xf2d492,opacity:.52,dotSize:.005,speed:1.45,phase:2.1},{au:1,color:5425407,opacity:.88,dotSize:.0075,speed:1,phase:.9},{au:1.524,color:0xff784c,opacity:.68,dotSize:.006,speed:.72,phase:3.7},{au:5.204,color:0xf5b873,opacity:.84,dotSize:.015,speed:.34,phase:1.5},{au:9.583,color:0xffe19c,opacity:.84,dotSize:.013,speed:.22,phase:4.4},{au:19.2,color:8317183,opacity:.72,dotSize:.011,speed:.14,phase:2.6},{au:30.07,color:7252223,opacity:.95,dotSize:.012,speed:.1,phase:5.2},{au:39.48,color:0x9b8ad4,opacity:.34,dotSize:0,speed:.07,phase:.2}],te=new H(1,10,8);this.ownedGeometries.push(te);for(let e of ee){let t=e.au/30.07,n=new Float32Array(384);for(let e=0;e<128;e++){let r=e/128*Math.PI*2;n[e*3]=Math.cos(r)*t,n[e*3+1]=0,n[e*3+2]=Math.sin(r)*t}let r=new Ue;r.setAttribute(`position`,new Ve(n,3)),this.ownedGeometries.push(r);let i=new Qe({color:e.color,transparent:!0,opacity:e.opacity,depthWrite:!1});this.ownedMaterials.push(i);let a=new et(r,i);if(a.frustumCulled=!1,a.renderOrder=3,this.sizeCompareSolarSystemGroup.add(a),e.dotSize>0){let n=new mt({color:e.color});this.ownedMaterials.push(n);let r=new U(te,n);r.scale.setScalar(e.dotSize),r.position.set(Math.cos(e.phase)*t,0,Math.sin(e.phase)*t),r.frustumCulled=!1,r.renderOrder=4,this.sizeCompareSolarSystemGroup.add(r),this.sizeCompareSolarSystemPlanets.push({mesh:r,orbitR:t,speed:e.speed,phase:e.phase})}}let P=(e,t,n)=>{this.markerIndexById.set(e,this.markersBuffer.length),this.markersBuffer.push({id:e,name:t,kind:n,x:0,y:0,visible:!1,showLabel:!1,opacity:0,isFocused:!1})};this.voyagerGroup=this.buildVoyagerProbe(),this.scene.add(this.voyagerGroup);let F=l(this.WORMHOLE_RADIUS);this.wormholeGroup=F.group,this.wormholeTimeMats=F.timeMats,this.wormholeSpinObjects=F.spinObjects,this.ownedGeometries.push(...F.geometries),this.ownedMaterials.push(...F.materials),this.scene.add(this.wormholeGroup);let ne=i(this.JWST_RADIUS);this.jwstGroup=ne.group,this.jwstStarDirMats=ne.starDirMats,this.ownedGeometries.push(...ne.geometries),this.ownedMaterials.push(...ne.materials),this.scene.add(this.jwstGroup),P(`sun`,`Sun`,`star`),P(`voyager1`,`Voyager 1`,`moon`),P(`saturn_wormhole`,`Saturn Wormhole`,`moon`),P(`jwst`,`James Webb Telescope`,`moon`);for(let e of this.planetNodes){P(e.spec.id,e.spec.name,`planet`);for(let t of e.moons)P(t.spec.id,t.spec.name,`moon`)}this.planetTierOrder=[];for(let e=this.planetNodes.length-1;e>=0;e--){let t=this.planetNodes[e].spec;t.isDwarf||t.bodyClass&&t.bodyClass!==`planet`||this.planetTierOrder.push(this.planetNodes[e])}for(let e=this.planetNodes.length-1;e>=0;e--){let t=this.planetNodes[e].spec;(t.bodyClass===`dwarf`||t.isDwarf&&t.bodyClass!==`comet`&&t.bodyClass!==`asteroid`)&&this.planetTierOrder.push(this.planetNodes[e])}for(let e=this.planetNodes.length-1;e>=0;e--)this.planetNodes[e].spec.bodyClass===`comet`&&this.planetTierOrder.push(this.planetNodes[e]);for(let e=this.planetNodes.length-1;e>=0;e--)this.planetNodes[e].spec.bodyClass===`asteroid`&&this.planetTierOrder.push(this.planetNodes[e]);P(M.id,M.name,`star`);for(let e of ke)P(e.id,e.name,`planet`);for(let e of oe)P(e.id,e.name,`star`);for(let e of Ae){P(e.id,e.name,`planet`);for(let t of e.moons)P(t.id,t.name,`moon`)}P(Z.id,Z.name,`star`);for(let e of Ar)P(e.id,e.name,e.isSpaceship?`moon`:`planet`);let re=this.planetById.get(`earth`);if(re&&this.ensurePlanetMoonsLoaded(re),[`pluto`,`jupiter`,`saturn`,`neptune`,`uranus`,`mars`].forEach((e,t)=>{let n=window.setTimeout(()=>{if(this.disposed)return;let t=this.planetById.get(e);t&&this.ensurePlanetMoonsLoaded(t)},1400+t*650);this.prefetchTimers.push(n)}),this.stepOrbits(0),re){this.focusId=`earth`,this.focusTarget64.x=re.world64.x,this.focusTarget64.y=re.world64.y,this.focusTarget64.z=re.world64.z,this.currentLookAt64.x=re.world64.x,this.currentLookAt64.y=re.world64.y,this.currentLookAt64.z=re.world64.z;let e=re.spec.sceneRadius,t=On.earth,n=re.moons.reduce((e,t)=>Math.max(e,t.spec.orbitSceneUnits),0);this.minDistance=t?e*(1+t.minAltRatio):e*1.18,this.maxDistance=Math.max(e*160,n*3.2,60),this.currentDistance=e*3.9,this.targetDistance=e*3.9,this.currentPolar=1.12,this.targetPolar=1.12;let r=Math.atan2(-re.world64.z,-re.world64.x);this.currentAzimuth=r+.82,this.targetAzimuth=r+.82,this.onFocusChange?.(`earth`)}this.syncFloatingOrigin(),this.emitSaveableWorldIfChanged(),this.bindEvents(),this.resizeObserver=new ResizeObserver(()=>this.handleResize()),this.resizeObserver.observe(e),this.refreshViewportRect(),this.startLoop()}buildPlanetNode(e,t,n){let r=e.id===`pluto`,i=!!e.isDwarf,a=e.bodyClass===`asteroid`,o=e.bodyClass===`comet`,s=o?6211558:a?9082283:i?9340632:6130120,c=o?.16:a?.11:i?.24:.25,l=e.distanceAu>5||e.eccentricity>.35?512:320,u=ga(e.orbitRadius,e.eccentricity,e.inclinationDeg,s,c,l),d=u.material;this.ownedGeometries.push(u.geometry),this.ownedMaterials.push(d),this.heliocentricGroup.add(u);let f=new z;this.scene.add(f);let p=e.axialTiltDeg*Math.PI/180,m=new z;m.rotation.z=p,f.add(m);let h=e.id===`earth`,g=e.id===`venus`,_=e.id===`mercury`||e.id===`mars`||g||i||a||o,b=e.sceneRadius>=3?64:48,x,S=1;if(e.shapeKind===`contact_binary`)x=fa(e.sceneRadius,e.initialAngle*13.7+1.9,o),S=1.68;else if(e.shapeKind===`diamond_rubble`)x=pa(e.sceneRadius,e.initialAngle*11.3+.7),S=1.26;else if(e.shapeKind===`elongated`){let t=e.triaxialScale??[1.75,.78,.88];x=ma(e.sceneRadius,t,e.initialAngle*9.7+2.3),S=Math.max(t[0],t[1],t[2])*1.15}else e.shapeKind===`irregular`?(x=ua(e.sceneRadius,.26,e.initialAngle*8.1+3.1),S=1.32):e.triaxialScale?(x=da(e.sceneRadius,e.triaxialScale,b),S=Math.max(...e.triaxialScale)):x=new H(e.sceneRadius,b,Math.round(b*.65));let C=new R({vertexShader:hn,fragmentShader:gn,uniforms:{uAlbedoMap:{value:t},uCloudsMap:{value:n},uNightMap:{value:n},uHasAlbedoTex:{value:0},uHasClouds:{value:0},uHasNightLights:{value:0},uHasRingShadow:{value:+(e.rings?.style===`saturn`)},uRingBounds:{value:new He(e.rings?.innerRadii??1.24,e.rings?.outerRadii??2.32)},uSunDir:{value:new V(-1,0,0)},uPlanetCenterRel:{value:new V},uPlanetUpWorld:{value:new V(0,1,0)},uPlanetRadius:{value:e.sceneRadius},uFallbackColor:{value:new B(...e.fallbackColor)},uAtmoColor:{value:new B(...e.atmosphereColor??[.5,.7,1])},uAtmoStrength:{value:e.atmosphereStrength??0},uCloudOffset:{value:0},uBumpStrength:{value:e.id===`ceres`?3.6:a||o?3.2:_?2.2:h?1.15:.3},uIsEarth:{value:+!!h},uEarthCloudFade:{value:1},uIsVenus:{value:+!!g},uVenusCloudBlend:{value:+!!g},uIsPluto:{value:+!!r},uPlutoClassicBlend:{value:0},uDwarfStyle:{value:e.dwarfProceduralStyle??0}}});this.ownedGeometries.push(x),this.ownedMaterials.push(C);let w=new U(x,C);w.frustumCulled=!1,m.add(w),e.textureUrl&&la(e.textureUrl,e.fallbackTextureUrl,this.maxAnisotropy,this.maxTextureSize,this.abort.signal).then(e=>{this.disposed?e.dispose():(this.ownedTextures.push(e),C.uniforms.uAlbedoMap.value=e,C.uniforms.uHasAlbedoTex.value=1)}).catch(()=>{}),h&&(ca(y,this.maxAnisotropy,this.maxTextureSize,this.abort.signal).then(e=>{this.disposed?e.dispose():(this.ownedTextures.push(e),C.uniforms.uCloudsMap.value=e,C.uniforms.uHasClouds.value=1)}).catch(()=>{}),ca(v,this.maxAnisotropy,this.maxTextureSize,this.abort.signal).then(e=>{this.disposed?e.dispose():(this.ownedTextures.push(e),C.uniforms.uNightMap.value=e,C.uniforms.uHasNightLights.value=1)}).catch(()=>{})),g&&ca(k,this.maxAnisotropy,this.maxTextureSize,this.abort.signal).then(e=>{this.disposed?e.dispose():(this.ownedTextures.push(e),C.uniforms.uCloudsMap.value=e,C.uniforms.uHasClouds.value=1)}).catch(()=>{}),r&&ca(he,this.maxAnisotropy,this.maxTextureSize,this.abort.signal).then(e=>{this.disposed?e.dispose():(this.ownedTextures.push(e),C.uniforms.uCloudsMap.value=e,C.uniforms.uHasClouds.value=1)}).catch(()=>{});let E,D;if(e.rings){let t=e.sceneRadius*e.rings.innerRadii,n=e.sceneRadius*e.rings.outerRadii,r=new nt(t,n,160,4),i=e.rings.style===`saturn`?0:e.rings.style===`uranus`?1:e.rings.style===`haumea`?2:e.rings.style===`chariklo`?3:4;D=new R({vertexShader:_n,fragmentShader:vn,side:2,transparent:!0,depthWrite:!1,uniforms:{uInnerRadius:{value:t},uOuterRadius:{value:n},uPlanetRadius:{value:e.sceneRadius},uPlanetCenterRel:{value:new V},uSunDir:{value:new V(-1,0,0)},uRingStyle:{value:i}}}),this.ownedGeometries.push(r),this.ownedMaterials.push(D),E=new U(r,D),E.rotation.x=Math.PI/2,E.renderOrder=3,E.frustumCulled=!1,m.add(E)}let O,A,M,N;if(e.cometTail){let t=Math.max(12,e.cometTail.tailLengthRadii),n=Math.min(2.8,Math.max(2,t*.07)),r=Math.max(3.6,t*.17),i=new H(e.sceneRadius*n,28,20);A=new R({vertexShader:Cn,fragmentShader:wn,transparent:!0,depthWrite:!1,blending:2,uniforms:{uColor:{value:new B(...e.cometTail.comaColor)},uIntensity:{value:.62},uTime:{value:0}}}),this.ownedGeometries.push(i),this.ownedMaterials.push(A),O=new U(i,A),O.renderOrder=4,O.frustumCulled=!1,f.add(O);let a=ha(e.sceneRadius*t,e.sceneRadius*r);N=new R({vertexShader:Tn,fragmentShader:En,side:2,transparent:!0,depthWrite:!1,blending:2,uniforms:{uIonColor:{value:new B(...e.cometTail.ionColor)},uDustColor:{value:new B(...e.cometTail.dustColor)},uIntensity:{value:.72},uTime:{value:0}}}),this.ownedGeometries.push(a),this.ownedMaterials.push(N);let o=new U(a,N);o.renderOrder=4,o.frustumCulled=!1,M=new z,M.add(o),f.add(M)}let ee=new V(0,1,0).applyQuaternion(m.quaternion).normalize();C.uniforms.uPlanetUpWorld.value.copy(ee);let te={spec:e,rootGroup:f,tiltGroup:m,tiltRad:p,mesh:w,material:C,ringMesh:E,ringMaterial:D,comaMesh:O,comaMaterial:A,tailGroup:M,tailMaterial:N,shapeMaxExtent:S,orbitLine:u,orbitLineMat:d,angle:e.initialAngle,angularSpeed:j(e.orbitalPeriodDays),spinSpeed:(e.rotationHours<0?-1:1)*K((24/Math.max(3.5,Math.abs(e.rotationHours)))**.28*.068,.028,.13),moons:[],world64:{x:0,y:0,z:0},upWorld:ee};for(let n of e.moons){let r=e.id!==`earth`,i=r?m:f,a=ga(n.orbitSceneUnits,n.eccentricity,n.inclinationDeg,8169192,0,160),o=a.material;this.ownedGeometries.push(a.geometry),this.ownedMaterials.push(o),i.add(a);let s=n.irregularity>0?ua(n.sceneRadius,n.irregularity,n.initialAngle*7.3):new H(n.sceneRadius,48,32),c=new R({vertexShader:yn,fragmentShader:bn,uniforms:{uMoonMap:{value:t},uHasMoonTex:{value:0},uStyle:{value:ea[n.surfaceStyle]},uBaseColor:{value:new B(...n.baseColor)},uSecondaryColor:{value:new B(...n.secondaryColor)},uAtmoColor:{value:new B(...n.atmosphereColor??[.9,.7,.3])},uHasAtmo:{value:+!!n.atmosphereColor},uSunDir:{value:new V(-1,0,0)},uParentCenterRel:{value:new V},uParentRadius:{value:e.sceneRadius}}});this.ownedGeometries.push(s),this.ownedMaterials.push(c);let l=new U(s,c);l.frustumCulled=!1,this.scene.add(l);let u={spec:n,parentNode:te,mesh:l,material:c,orbitLine:a,orbitLineMat:o,inParentTiltPlane:r,angle:n.initialAngle,angularSpeed:T(n.periodDays),world64:{x:0,y:0,z:0},textureLoaded:!1};te.moons.push(u),this.moonById.set(n.id,u)}return te}ensureMoonTextureLoaded(e){!e.textureLoaded&&e.spec.textureUrl&&(e.textureLoaded=!0,la(e.spec.textureUrl,e.spec.fallbackTextureUrl,this.maxAnisotropy,this.maxTextureSize,this.abort.signal).then(t=>{this.disposed?t.dispose():(this.ownedTextures.push(t),e.material.uniforms.uMoonMap.value=t,e.material.uniforms.uHasMoonTex.value=1)}).catch(()=>{}))}ensurePlanetMoonsLoaded(e){for(let t of e.moons)this.ensureMoonTextureLoaded(t)}ensureTrappistStarBaked(){if(this.trappistStarBaked||!this.trappistStarMat||this.disposed)return;this.trappistStarBaked=!0;let e=nr(this.maxAnisotropy);this.ownedTextures.push(e),this.trappistStarMat.uniforms.uStarMap.value=e,this.trappistStarMat.uniforms.uHasStarTex.value=1}applyBakedTrappistPlanet(e,t){let n=e.material.uniforms.uAlbedoMap.value,r=e.material.uniforms.uCloudsMap.value,i=e.material.uniforms.uEmissiveMap.value;this.ownedTextures.push(t.albedoTex),e.material.uniforms.uAlbedoMap.value=t.albedoTex,e.material.uniforms.uHasAlbedoTex.value=1,e.material.uniforms.uTexelSize.value.set(1/t.width,1/t.height),t.cloudsTex&&(this.ownedTextures.push(t.cloudsTex),e.material.uniforms.uCloudsMap.value=t.cloudsTex,e.material.uniforms.uHasClouds.value=1),t.emissiveTex&&(this.ownedTextures.push(t.emissiveTex),e.material.uniforms.uEmissiveMap.value=t.emissiveTex,e.material.uniforms.uHasEmissive.value=1);let a=(e,t)=>{if(e&&e!==t&&e!==this.neutralTex&&e!==this.blackTex){e.dispose();let t=this.ownedTextures.indexOf(e);t>=0&&this.ownedTextures.splice(t,1)}};a(n,t.albedoTex),t.cloudsTex&&a(r,t.cloudsTex),t.emissiveTex&&a(i,t.emissiveTex),e.bakedWidth=t.width,e.activeBaker=null}enqueueTrappistPlanetBake(e,t,n=!1){if(this.disposed||e.bakedWidth>=t||e.pendingWidth>=t)return;e.pendingWidth=t,e.activeBaker=rr(e.spec.styleIndex,e.seed,this.maxAnisotropy,t,t>>1);let r=this.trappistBakeQueue.indexOf(e);r>=0&&this.trappistBakeQueue.splice(r,1),n?this.trappistBakeQueue.unshift(e):this.trappistBakeQueue.push(e),this.pumpTrappistBakeQueue()}pumpTrappistBakeQueue(){if(this.disposed||this.trappistBakeTimer!==0||this.trappistBakeQueue.length===0)return;let e=this.warp.active||this.warpSettleFrames>0||performance.now()-this.lastWheelTimeMs<200?60:this.isSoftwareGl?20:16;this.trappistBakeTimer=window.setTimeout(()=>{if(this.trappistBakeTimer=0,this.disposed||this.trappistBakeQueue.length===0)return;if(this.warp.active||this.warpSettleFrames>0||performance.now()-this.lastWheelTimeMs<200){this.pumpTrappistBakeQueue();return}let e=this.trappistBakeQueue[0];if(!e.activeBaker)this.trappistBakeQueue.shift();else{let t=this.isSoftwareGl?10:8,n=e.activeBaker.step(t);n&&(this.trappistBakeQueue.shift(),this.applyBakedTrappistPlanet(e,n))}this.trappistBakeQueue.length>0&&this.pumpTrappistBakeQueue()},e)}ensureTrappistBuilt(){if(this.trappistBuilt)return;this.trappistBuilt=!0;let e=new z;e.visible=this.starSystem===`trappist1`,this.scene.add(e),this.trappistHelioGroup=e;let t=this.ensureSharedDetailTex(),n=new H(M.sceneRadius,80,56),r=new R({vertexShader:Fn,fragmentShader:In,uniforms:{uStarMap:{value:this.neutralTex},uDetailMap:{value:t},uHasStarTex:{value:0},uTime:{value:0}}});this.ownedGeometries.push(n),this.ownedMaterials.push(r);let i=new U(n,r);i.renderOrder=0,i.frustumCulled=!1,e.add(i),this.trappistStarMesh=i,this.trappistStarMat=r;let a=new H(M.sceneRadius*1.32,56,40),o=new R({vertexShader:Ln,fragmentShader:Rn,side:1,transparent:!0,depthWrite:!1,blending:5,blendEquation:100,blendSrc:201,blendDst:201,blendSrcAlpha:200,blendDstAlpha:201,uniforms:{uTime:{value:0}}});this.ownedGeometries.push(a),this.ownedMaterials.push(o);let s=new U(a,o);s.visible=!1,s.renderOrder=4,s.frustumCulled=!1,this.trappistCoronaMat=o;let c=new gt(1,1),l=new R({vertexShader:zn,fragmentShader:Bn,transparent:!0,depthWrite:!1,depthTest:!0,blending:5,blendEquation:100,blendSrc:201,blendDst:201,blendSrcAlpha:200,blendDstAlpha:201,uniforms:{uTime:{value:0}}});this.ownedGeometries.push(c),this.ownedMaterials.push(l);let u=new U(c,l);u.renderOrder=5,u.frustumCulled=!1,e.add(u),this.trappistGlareMesh=u,this.trappistGlareMat=l;let d=[[.24,.16,.14],[.52,.36,.25],[.56,.39,.27],[.14,.32,.46],[.64,.76,.88],[.66,.62,.58],[.58,.6,.68]],f=[2.8,2.7,2.1,2.2,2.1,.78,2.6],p=[[1.15,1.15,0],[1.1,.75,0],[.95,.65,.85],[.9,.6,1.05],[.85,1.25,.75],[.35,.25,1],[1.05,.85,0]];for(let n=0;n<ke.length;n++){let r=ke[n],i=ga(r.orbitRadius,r.eccentricity,r.inclinationDeg,0xd96b52,.28,256),a=i.material;this.ownedGeometries.push(i.geometry),this.ownedMaterials.push(a),e.add(i);let o=new H(r.sceneRadius,80,56),s=d[r.styleIndex]??[.4,.4,.45],c=p[r.styleIndex]??[.9,.6,.8],l=new R({vertexShader:Vn,fragmentShader:Hn,uniforms:{uAlbedoMap:{value:this.neutralTex},uCloudsMap:{value:this.blackTex},uEmissiveMap:{value:this.blackTex},uDetailMap:{value:t},uHasAlbedoTex:{value:0},uHasClouds:{value:0},uHasEmissive:{value:0},uCloudOffset:{value:0},uBumpStrength:{value:f[r.styleIndex]??2},uTexelSize:{value:new He(1/512,1/256)},uDetailMix:{value:new V(c[0],c[1],c[2])},uFallbackColor:{value:new B(s[0],s[1],s[2])},uSunDir:{value:new V(-1,0,0)},uAtmoColor:{value:new B(...r.atmosphereColor)},uAtmoStrength:{value:r.atmosphereStrength}}});this.ownedGeometries.push(o),this.ownedMaterials.push(l);let u=new U(o,l);u.frustumCulled=!1,u.visible=this.starSystem===`trappist1`,this.scene.add(u);let m={spec:r,mesh:u,material:l,orbitLine:i,orbitLineMat:a,angle:r.initialAngle,angularSpeed:_(r.orbitalPeriodDays),world64:{x:0,y:0,z:0},seed:1.37+n*3.19,bakedWidth:0,pendingWidth:0,activeBaker:null};this.trappistNodes.push(m),this.trappistById.set(r.id,m)}let m=window.setTimeout(()=>{if(!this.disposed){this.ensureTrappistStarBaked();for(let e of[`trappist1_e`,`trappist1_b`,`trappist1_f`,`trappist1_d`,`trappist1_c`,`trappist1_g`,`trappist1_h`]){let t=this.trappistById.get(e);t&&this.enqueueTrappistPlanetBake(t,512,!1)}}},20);this.prefetchTimers.push(m)}ensureSharedDetailTex(){return this.trappistDetailTex||(this.trappistDetailTex=tr(this.maxAnisotropy),this.ownedTextures.push(this.trappistDetailTex)),this.trappistDetailTex}applyTatooBakedTextures(e,t){this.ownedTextures.push(t.albedoTex),e.material.uniforms.uAlbedoMap.value=t.albedoTex,e.material.uniforms.uHasAlbedoTex.value=1,e.material.uniforms.uTexelSize.value.set(1/t.width,1/t.height),t.cloudsTex&&(this.ownedTextures.push(t.cloudsTex),e.material.uniforms.uCloudsMap.value=t.cloudsTex,e.material.uniforms.uHasClouds.value=1),e.bakedWidth=t.width}stepTatooBakeOneSlice(e){if(this.disposed)return!0;if(e.bakedWidth>=e.pendingWidth)return e.activeBaker=null,!0;if(!e.activeBaker){let t=e.pendingWidth,n=t>>1;e.activeBaker=Or(e.styleIndex,e.seed,this.maxAnisotropy,t,n)}let t=this.isSoftwareGl?10:8,n=e.activeBaker.step(t);return n?(e.activeBaker=null,this.applyTatooBakedTextures(e,n),!0):!1}enqueueTatooBodyBake(e,t,n=!1){if(this.disposed||e.bakedWidth>=t)return;t>e.pendingWidth&&(e.pendingWidth=t,e.activeBaker=null);let r=this.tatooBakeQueue.indexOf(e);r>=0&&this.tatooBakeQueue.splice(r,1),n?this.tatooBakeQueue.unshift(e):this.tatooBakeQueue.push(e),this.pumpTatooBakeQueue()}pumpTatooBakeQueue(){if(this.disposed||this.tatooBakeTimer!==0||this.tatooBakeQueue.length===0)return;let e=this.warp.active||this.warpSettleFrames>0||performance.now()-this.lastWheelTimeMs<200?60:this.isSoftwareGl?20:16;this.tatooBakeTimer=window.setTimeout(()=>{if(this.tatooBakeTimer=0,this.disposed||this.tatooBakeQueue.length===0)return;if(this.warp.active||this.warpSettleFrames>0||performance.now()-this.lastWheelTimeMs<200){this.pumpTatooBakeQueue();return}let e=this.tatooBakeQueue[0];(!e||e.bakedWidth>=e.pendingWidth||this.stepTatooBakeOneSlice(e))&&this.tatooBakeQueue.shift(),this.tatooBakeQueue.length>0&&this.pumpTatooBakeQueue()},e)}ensureTatooBuilt(){if(this.tatooBuilt)return;this.tatooBuilt=!0;let e=new z;e.visible=this.starSystem===`tatoo`,this.scene.add(e),this.tatooHelioGroup=e;let t=this.ensureSharedDetailTex();this.tatooStarTex||(this.tatooStarTex=nr(this.maxAnisotropy),this.ownedTextures.push(this.tatooStarTex));let n=new H(1,56,36),r=new H(1.36,40,28),i=new gt(1,1);this.ownedGeometries.push(n,r,i);for(let a of oe){let o=[];for(let e=0;e<=96;e++){let t=e/96*Math.PI*2;o.push(new V(Math.cos(t)*a.binaryOrbitRadius,0,Math.sin(t)*a.binaryOrbitRadius))}let s=new Ue().setFromPoints(o),c=new Qe({color:a.variant===0?`#ffd88a`:`#ff9944`,transparent:!0,opacity:.22,depthTest:!0,depthWrite:!1});this.ownedGeometries.push(s),this.ownedMaterials.push(c);let l=new $e(s,c);l.renderOrder=2,l.frustumCulled=!1,e.add(l);let u=new z;u.visible=this.starSystem===`tatoo`,this.scene.add(u);let d=new R({vertexShader:ar,fragmentShader:or,uniforms:{uStarMap:{value:this.tatooStarTex},uDetailMap:{value:t},uHasStarTex:{value:1},uTime:{value:0},uVariant:{value:a.variant}}});this.ownedMaterials.push(d);let f=new U(n,d);f.scale.setScalar(a.sceneRadius),f.renderOrder=0,f.frustumCulled=!1,u.add(f);let p=new R({vertexShader:sr,fragmentShader:cr,side:1,transparent:!0,depthWrite:!1,blending:5,blendEquation:100,blendSrc:201,blendDst:201,blendSrcAlpha:200,blendDstAlpha:201,uniforms:{uTime:{value:0},uVariant:{value:a.variant}}});this.ownedMaterials.push(p);let m=new U(r,p);m.visible=!1,m.scale.setScalar(a.sceneRadius),m.renderOrder=4,m.frustumCulled=!1;let h=new R({vertexShader:lr,fragmentShader:ur,transparent:!0,depthWrite:!1,depthTest:!0,blending:5,blendEquation:100,blendSrc:201,blendDst:201,blendSrcAlpha:200,blendDstAlpha:201,uniforms:{uTime:{value:0},uVariant:{value:a.variant}}});this.ownedMaterials.push(h);let g=new U(i,h);g.renderOrder=5,g.frustumCulled=!1,u.add(g);let _={spec:a,rootGroup:u,starMesh:f,starMat:d,coronaMat:p,glareMesh:g,glareMat:h,orbitLine:l,world64:{x:0,y:0,z:0}};this.tatooStarNodes.push(_),this.tatooStarById.set(a.id,_)}let a=[2.6,.45,.42],o=[[1.05,.85,.85],[.35,.15,.7],[.38,.15,.9]];for(let n of Ae){let r=[];for(let e=0;e<=180;e++){let t=e/180*Math.PI*2,i=b(n.orbitRadius,n.eccentricity,n.inclinationDeg,t);r.push(new V(i.x,i.y,i.z))}let i=new Ue().setFromPoints(r),s=new Qe({color:n.id===`tatooine`?`#e8bc76`:n.id===`ohann`?`#c98e58`:`#e29a66`,transparent:!0,opacity:.28,depthTest:!0,depthWrite:!1});this.ownedGeometries.push(i),this.ownedMaterials.push(s);let c=new $e(i,s);c.renderOrder=2,c.frustumCulled=!1,e.add(c);let l=new z;l.visible=this.starSystem===`tatoo`,this.scene.add(l);let u=new z,d=n.axialTiltDeg*Math.PI/180;u.rotation.z=d,l.add(u);let f=new H(n.sceneRadius,72,48),p=o[n.styleIndex]??[.8,.5,.8],m=new R({vertexShader:dr,fragmentShader:fr,uniforms:{uAlbedoMap:{value:this.neutralTex},uCloudsMap:{value:this.blackTex},uDetailMap:{value:t},uHasAlbedoTex:{value:0},uHasClouds:{value:0},uCloudOffset:{value:0},uBumpStrength:{value:a[n.styleIndex]??2},uTexelSize:{value:new He(1/512,1/256)},uDetailMix:{value:new V(p[0],p[1],p[2])},uFallbackColor:{value:new V(n.fallbackColor[0],n.fallbackColor[1],n.fallbackColor[2])},uSunDir1:{value:new V(1,0,0)},uSunDir2:{value:new V(1,0,0)},uAtmoColor:{value:new V(n.atmosphereColor[0],n.atmosphereColor[1],n.atmosphereColor[2])},uAtmoStrength:{value:n.atmosphereStrength},uHasRings:{value:+!!n.rings},uRingInner:{value:n.rings?n.sceneRadius*n.rings.innerRadii:0},uRingOuter:{value:n.rings?n.sceneRadius*n.rings.outerRadii:0},uPlanetCenterRel:{value:new V},uPlanetUpWorld:{value:new V(0,1,0)},uBodyStyle:{value:n.styleIndex}}});this.ownedGeometries.push(f),this.ownedMaterials.push(m);let h=new U(f,m);h.renderOrder=0,h.frustumCulled=!1,u.add(h);let g,_,v,y;if(n.rings){let e=n.sceneRadius*n.rings.innerRadii,t=n.sceneRadius*n.rings.outerRadii,r=new nt(e,t,160,4);if(_=new R({vertexShader:pr,fragmentShader:mr,side:2,transparent:!0,depthWrite:!1,uniforms:{uInnerRadius:{value:e},uOuterRadius:{value:t},uPlanetRadius:{value:n.sceneRadius},uPlanetCenterRel:{value:new V},uSunDir1:{value:new V(1,0,0)},uSunDir2:{value:new V(1,0,0)},uRingStyle:{value:n.rings.styleIndex}}}),this.ownedGeometries.push(r),this.ownedMaterials.push(_),g=new U(r,_),g.rotation.x=Math.PI/2,g.renderOrder=3,g.frustumCulled=!1,u.add(g),n.rings.styleIndex>.5){let r=this.isSoftwareGl?1050:1650,i=new Be(1,0),a=i.attributes.position;for(let e=0;e<a.count;e++){let t=a.getX(e),n=a.getY(e),r=a.getZ(e),i=1+.26*Math.sin(t*5.2+n*3.7)+.2*Math.cos(r*6.1-t*2.9);a.setXYZ(e,t*i,n*i*.72,r*i*1.15)}i.computeVertexNormals(),this.ownedGeometries.push(i),y=new R({vertexShader:hr,fragmentShader:gr,uniforms:{uPlanetRadius:{value:n.sceneRadius},uPlanetCenterRel:{value:new V},uSunDir1:{value:new V(1,0,0)},uSunDir2:{value:new V(1,0,0)}}}),this.ownedMaterials.push(y),v=new _t(i,y,r),v.frustumCulled=!1,v.renderOrder=2;let o=0x51a9d31f,s=()=>(o=Math.imul(o,1664525)+0x3c6ef35f>>>0,o/4294967296),c=new rt,l=new B,d=[0xffffff,0xebf7ff,0xc8e7fa,0x9bc4de,6980246],f=t-e;for(let t=0;t<r;t++){let i=t<r*.72?.06+s()*.84:s(),a=e+i*f*(.96+s()*.1),o=s()*Math.PI*2,u=n.sceneRadius*(.075+.055*(1-Math.abs(i-.48)*1.4)),p=(s()-.5)*u;c.position.set(Math.cos(o)*a,p,Math.sin(o)*a),c.rotation.set(s()*Math.PI*2,s()*Math.PI*2,s()*Math.PI*2);let m=s()>.9,h=n.sceneRadius*(m?.015+s()*.014:.0045+s()**1.9*.0115);c.scale.set(h*(.72+s()*.75),h*(.5+s()*.55),h*(.72+s()*.75)),c.updateMatrix(),v.setMatrixAt(t,c.matrix);let g=Math.floor(s()*d.length);l.setHex(d[g]),v.setColorAt(t,l)}v.instanceMatrix.needsUpdate=!0,v.instanceColor&&(v.instanceColor.needsUpdate=!0),u.add(v)}}let x=new V(0,1,0).applyQuaternion(u.quaternion).normalize();m.uniforms.uPlanetUpWorld.value.copy(x);let S={spec:n,styleIndex:n.styleIndex,seed:2.7+n.styleIndex*5.4,rootGroup:l,tiltGroup:u,tiltRad:d,mesh:h,material:m,ringMesh:g,ringMaterial:_,iceBoulderRing:v,iceBoulderMat:y,orbitLine:c,orbitLineMat:s,angle:n.initialAngle,angularSpeed:j(n.orbitalPeriodDays),spinSpeed:K((24/Math.max(4,n.rotationHours))**.28*.068,.032,.12),moons:[],world64:{x:0,y:0,z:0},upWorld:x,bakedWidth:0,pendingWidth:0,activeBaker:null};for(let e=0;e<n.moons.length;e++){let r=n.moons[e],i=[];for(let e=0;e<=128;e++){let t=e/128*Math.PI*2,n=b(r.orbitSceneUnits,r.eccentricity,r.inclinationDeg,t);i.push(new V(n.x,n.y,n.z))}let a=new Ue().setFromPoints(i),o=new Qe({color:`#a8c2e6`,transparent:!0,opacity:.22,depthTest:!0,depthWrite:!1});this.ownedGeometries.push(a),this.ownedMaterials.push(o);let s=new $e(a,o);s.renderOrder=2,s.frustumCulled=!1,s.visible=!1,l.add(s);let c=new H(r.sceneRadius,48,32),u=new R({vertexShader:dr,fragmentShader:fr,uniforms:{uAlbedoMap:{value:this.neutralTex},uCloudsMap:{value:this.blackTex},uDetailMap:{value:t},uHasAlbedoTex:{value:0},uHasClouds:{value:0},uCloudOffset:{value:0},uBumpStrength:{value:2.6},uTexelSize:{value:new He(1/256,1/128)},uDetailMix:{value:new V(1.05,.72,0)},uFallbackColor:{value:new V(r.fallbackColor[0],r.fallbackColor[1],r.fallbackColor[2])},uSunDir1:{value:new V(1,0,0)},uSunDir2:{value:new V(1,0,0)},uAtmoColor:{value:r.atmosphereColor?new V(r.atmosphereColor[0],r.atmosphereColor[1],r.atmosphereColor[2]):new V(.5,.5,.5)},uAtmoStrength:{value:r.atmosphereStrength??0},uHasRings:{value:0},uRingInner:{value:0},uRingOuter:{value:0},uPlanetCenterRel:{value:new V},uPlanetUpWorld:{value:new V(0,1,0)},uBodyStyle:{value:r.styleIndex}}});this.ownedGeometries.push(c),this.ownedMaterials.push(u);let d=new U(c,u);d.renderOrder=0,d.frustumCulled=!1,d.visible=this.starSystem===`tatoo`,this.scene.add(d);let f={spec:r,parentNode:S,styleIndex:r.styleIndex,seed:14.3+n.styleIndex*9.1+e*4.7,mesh:d,material:u,orbitLine:s,orbitLineMat:o,angle:r.initialAngle,angularSpeed:T(r.orbitalPeriodDays),spinSpeed:.036+e*.008,world64:{x:0,y:0,z:0},bakedWidth:0,pendingWidth:0,activeBaker:null};S.moons.push(f),this.tatooMoonById.set(r.id,f)}this.tatooPlanetNodes.push(S),this.tatooPlanetById.set(n.id,S)}for(let e of this.tatooPlanetNodes)this.enqueueTatooBodyBake(e,512,!1);for(let e of this.tatooPlanetNodes)for(let t of e.moons)this.enqueueTatooBodyBake(t,256,!1)}applyGargantuaBakedTextures(e,t){let n=e.material.uniforms.uAlbedoMap.value,r=e.material.uniforms.uCloudsMap.value;if(this.ownedTextures.push(t.albedoTex),e.material.uniforms.uAlbedoMap.value=t.albedoTex,e.material.uniforms.uHasAlbedoTex.value=1,e.material.uniforms.uTexelSize.value.set(1/t.width,1/t.height),t.cloudsTex&&(this.ownedTextures.push(t.cloudsTex),e.material.uniforms.uCloudsMap.value=t.cloudsTex,e.material.uniforms.uHasClouds.value=1),e.bakedWidth=t.width,n&&n!==this.neutralTex){let e=this.ownedTextures.indexOf(n);e>=0&&this.ownedTextures.splice(e,1),n.dispose()}if(r&&r!==this.blackTex){let e=this.ownedTextures.indexOf(r);e>=0&&this.ownedTextures.splice(e,1),r.dispose()}}stepGargantuaBakeOneSlice(e){if(this.disposed)return!0;if(e.bakedWidth>=e.pendingWidth)return e.activeBaker=null,!0;if(!e.activeBaker){let t=e.pendingWidth,n=t>>1;e.activeBaker=s(e.spec.styleIndex,e.seed,this.maxAnisotropy,t,n)}let t=this.isSoftwareGl?10:8,n=e.activeBaker.step(t);return n?(e.activeBaker=null,this.applyGargantuaBakedTextures(e,n),!0):!1}enqueueGargantuaPlanetBake(e,t,n=!1){if(this.disposed||e.bakedWidth>=t)return;t>e.pendingWidth&&(e.pendingWidth=t,e.activeBaker=null);let r=this.gargantuaBakeQueue.indexOf(e);r>=0&&this.gargantuaBakeQueue.splice(r,1),n?this.gargantuaBakeQueue.unshift(e):this.gargantuaBakeQueue.push(e),this.pumpGargantuaBakeQueue()}pumpGargantuaBakeQueue(){if(this.disposed||this.gargantuaBakeTimer!==0||this.gargantuaBakeQueue.length===0)return;let e=this.warp.active||this.warpSettleFrames>0||performance.now()-this.lastWheelTimeMs<200?60:this.isSoftwareGl?20:16;this.gargantuaBakeTimer=window.setTimeout(()=>{if(this.gargantuaBakeTimer=0,this.disposed||this.gargantuaBakeQueue.length===0)return;if(this.warp.active||this.warpSettleFrames>0||performance.now()-this.lastWheelTimeMs<200){this.pumpGargantuaBakeQueue();return}let e=this.gargantuaBakeQueue[0];(!e||e.bakedWidth>=e.pendingWidth||this.stepGargantuaBakeOneSlice(e))&&this.gargantuaBakeQueue.shift(),this.gargantuaBakeQueue.length>0&&this.pumpGargantuaBakeQueue()},e)}ensureGargantuaBuilt(){if(this.gargantuaBuilt)return;this.gargantuaBuilt=!0;let e=this.ensureSharedDetailTex();this.gargantuaDiskTex||(this.gargantuaDiskTex=o(this.maxAnisotropy),this.ownedTextures.push(this.gargantuaDiskTex));let t=new z;t.visible=this.starSystem===`gargantua`,this.scene.add(t),this.gargantuaHelioGroup=t;let r=pt.degToRad(Z.tiltDeg),i=new ct().setFromAxisAngle(new V(0,0,1),r),a=new vt().setFromMatrix4(new ut().makeRotationFromQuaternion(i)),s=a.clone().transpose(),c=new z;c.visible=this.starSystem===`gargantua`,c.quaternion.copy(i),this.scene.add(c),this.gargantuaBhGroup=c;let l=new H(Z.outerVolumeRadius,64,48),u=new R({vertexShader:Pe,fragmentShader:qe,side:1,transparent:!0,depthTest:!0,depthWrite:!1,uniforms:{uDiskNoise:{value:this.gargantuaDiskTex},uSkyMap:{value:this.milkyWayTex??this.blackTex},uHasSkyTex:{value:+!!this.milkyWayTex},uBhCenterRel:{value:new V},uBhRot:{value:a},uInvBhRot:{value:s},uRs:{value:Z.schwarzschildRadius},uTime:{value:0}}});this.ownedGeometries.push(l),this.ownedMaterials.push(u);let d=new U(l,u);d.renderOrder=3,d.frustumCulled=!1,c.add(d),this.gargantuaBhMat=u;let f=new gt(2,2),p=new R({vertexShader:Ye,fragmentShader:xt,transparent:!0,depthWrite:!1,depthTest:!0,blending:5,blendEquation:100,blendSrc:201,blendDst:201,blendSrcAlpha:200,blendDstAlpha:201,uniforms:{uIntensity:{value:.68},uStreakTilt:{value:r*.65}}});this.ownedGeometries.push(f),this.ownedMaterials.push(p);let m=new U(f,p);m.renderOrder=2,m.frustumCulled=!1,c.add(m),this.gargantuaBloomMesh=m,this.gargantuaBloomMat=p;let h=[1.85,2.35,2.25],g=[[.85,.45,.95],[1.05,.92,.92],[1.02,.84,.85]];for(let r=0;r<Ar.length;r++){let i=Ar[r],a=[];for(let e=0;e<=256;e++){let t=e/256*Math.PI*2,n=b(i.orbitRadius,i.eccentricity,i.inclinationDeg,t);a.push(new V(n.x,n.y,n.z))}let o=new Ue().setFromPoints(a),s=i.isSpaceship?`#9bd8ff`:i.styleIndex===0?`#68b8ff`:i.styleIndex===1?`#a4d4f0`:`#dfaf78`,c=new Qe({color:s,transparent:!0,opacity:i.isSpaceship?.36:.3,depthTest:!0,depthWrite:!1});this.ownedGeometries.push(o),this.ownedMaterials.push(c);let l=new $e(o,c);l.renderOrder=2,l.frustumCulled=!1,t.add(l);let u=new z;u.visible=this.starSystem===`gargantua`,this.scene.add(u);let d=new z;d.rotation.z=pt.degToRad(i.axialTiltDeg),u.add(d);let f=new H(i.sceneRadius,i.isSpaceship?12:72,i.isSpaceship?8:52),p=g[i.styleIndex],m=new R({vertexShader:Fe,fragmentShader:Ie,uniforms:{uAlbedoMap:{value:this.neutralTex},uCloudsMap:{value:this.blackTex},uDetailMap:{value:e},uHasAlbedoTex:{value:0},uHasClouds:{value:0},uCloudOffset:{value:0},uBumpStrength:{value:h[i.styleIndex]},uTexelSize:{value:new He(1/512,1/256)},uDetailMix:{value:new V(p[0],p[1],p[2])},uFallbackColor:{value:new V(i.fallbackColor[0],i.fallbackColor[1],i.fallbackColor[2])},uLightDir:{value:new V(1,0,0)},uAtmoColor:{value:new V(i.atmosphereColor[0],i.atmosphereColor[1],i.atmosphereColor[2])},uAtmoStrength:{value:i.atmosphereStrength},uHasOceanSpec:{value:+!!i.hasOceanSpecular}}});this.ownedGeometries.push(f),this.ownedMaterials.push(m);let _=new U(f,m);_.renderOrder=0,_.frustumCulled=!1,_.visible=!i.isSpaceship,d.add(_);let v,y,x;if(i.isSpaceship){let e=n(i.sceneRadius);e.group.rotation.x=.42,d.add(e.group),this.ownedGeometries.push(...e.geometries),this.ownedMaterials.push(...e.materials),v=e.timeMats,y=e.starDirMats,x=e.spinObjects}let S={spec:i,rootGroup:u,tiltGroup:d,mesh:_,material:m,orbitLine:l,orbitLineMat:c,seed:7.4+i.styleIndex*11.3,angle:i.initialAngle,angularSpeed:j(i.orbitalPeriodDays)*.45,spinSpeed:i.isSpaceship?0:.062*(24/Math.max(8,i.rotationHours)),world64:{x:0,y:0,z:0},bakedWidth:i.isSpaceship?4096:0,pendingWidth:i.isSpaceship?4096:0,activeBaker:null,shipTimeMats:v,shipStarDirMats:y,shipSpinObjects:x};this.gargantuaPlanetNodes.push(S),this.gargantuaPlanetById.set(i.id,S)}for(let e of this.gargantuaPlanetNodes)e.spec.isSpaceship||this.enqueueGargantuaPlanetBake(e,512,!1)}applySystemVisibility(){let e=this.starSystem===`solar`,t=this.starSystem===`trappist1`,n=this.starSystem===`tatoo`,r=this.starSystem===`gargantua`,i=this.starSystem===`procedural`;this.heliocentricGroup.visible=e,this.voyagerGroup&&(this.voyagerGroup.visible=e),this.wormholeGroup&&(this.wormholeGroup.visible=e),this.jwstGroup&&(this.jwstGroup.visible=e);for(let t of this.planetNodes){t.rootGroup.visible=e;for(let n of t.moons)n.mesh.visible=e}this.trappistHelioGroup&&(this.trappistHelioGroup.visible=t);for(let e of this.trappistNodes)e.mesh.visible=t;this.tatooHelioGroup&&(this.tatooHelioGroup.visible=n);for(let e of this.tatooStarNodes)e.rootGroup.visible=n;for(let e of this.tatooPlanetNodes){e.rootGroup.visible=n;for(let t of e.moons)t.mesh.visible=n}this.gargantuaHelioGroup&&(this.gargantuaHelioGroup.visible=r),this.gargantuaBhGroup&&(this.gargantuaBhGroup.visible=r);for(let e of this.gargantuaPlanetNodes)e.rootGroup.visible=r;this.proceduralLayer.root.visible=i}isFreeFlightSystem(){return!0}isRealCosmicMode(){return this.activeUniverse===`real`&&(this.starSystem===`solar`||this.starSystem===`trappist1`||this.starSystem===`gargantua`||this.starSystem===`procedural`)}isStarWarsMode(){return this.activeUniverse===`starwars`&&(this.starSystem===`tatoo`||this.starSystem===`procedural`)}getActiveLocalSystemName(){return this.starSystem===`trappist1`?`TRAPPIST-1`:this.starSystem===`gargantua`?`Gargantua`:this.starSystem===`tatoo`?`Tatoo System`:this.starSystem===`procedural`&&this.proceduralLayer.currentSpec?this.proceduralLayer.currentSpec.name:`Solar System`}loadProceduralSpecInternal(e,t,n,r,i=!1){let a=this.currentPolar,o=this.currentAzimuth;this.proceduralLayer.loadSystem(e),t===`real`&&pe(e,n),this.milkyWayTex&&this.proceduralLayer.setSkyMap(this.milkyWayTex),this.starSystem=`procedural`,this.activeUniverse=t,this.activeOriginLy=[n[0],n[1],n[2]],this.systemOriginLy=[n[0],n[1],n[2]],this.lockedCosmicTarget=null,r&&(this.activeStarWarsSystemId=r),this.tileLayer.clearActive(),this.applySystemVisibility();let s=e.planets.length===0?e.star.id:`system`;this.focusId=s,this.freeCamActive=!1,this.freeTarget64.x=0,this.freeTarget64.y=0,this.freeTarget64.z=0,this.freeVel64.x=0,this.freeVel64.y=0,this.freeVel64.z=0,this.pressedKeys.clear(),this.warp.active=!1,this.focusTarget64.x=0,this.focusTarget64.y=0,this.focusTarget64.z=0,this.currentLookAt64.x=0,this.currentLookAt64.y=0,this.currentLookAt64.z=0,this.cosmicLayer.root.visible=!1,this.swGalaxyLayer.root.visible=!1,this.milkyWayMaterial.uniforms.uIntensity.value=.72,this.activeExplorableLandmarkId=null,this.activeExplorableGalaxyId=null,this.lastCosmicLandmarkId=null,this.lastCosmicScaleKey=``,this.lastSwScaleKey=``,this.onExplorableStarChange?.(null),this.onExplorableGalaxyChange?.(null);let c=this.proceduralLayer.getBodyFocusConfig(s),l=t===`starwars`?be:P;if(c){if(this.minDistance=s===`system`?.35:c.minDist,this.maxDistance=l,this.targetDistance=c.targetDist,this.targetPolar=c.polar,this.targetAzimuth=c.az,i){let e=Math.max(c.targetDist*14,Oe*140);this.currentDistance=e,this.currentPolar=a,this.currentAzimuth=o;let t=c.az-o;for(;t>Math.PI;)t-=Math.PI*2;for(;t<-Math.PI;)t+=Math.PI*2;this.warp.active=!0,this.warp.elapsed=0,this.warp.duration=this.isSoftwareGl?.28:.78,this.warp.startOffsetX=0,this.warp.startOffsetY=0,this.warp.startOffsetZ=0,this.warp.startLogDist=Math.log(e),this.warp.targetLogDist=Math.log(Math.max(1e-5,c.targetDist)),this.warp.startPolar=a,this.warp.startAzimuth=o,this.warp.deltaAzimuth=t,this.lastFrameMs=performance.now()}else this.currentDistance=c.targetDist,this.currentPolar=c.polar,this.currentAzimuth=c.az}return this.stepOrbits(0),this.syncFloatingOrigin(0),this.onUniverseChange?.(t),this.onStarSystemChange?.(`procedural`),this.onProceduralSystemChange?.(e),t===`starwars`&&r?this.onActiveStarWarsSystemChange?.(we(r)??null):this.onActiveStarWarsSystemChange?.(null),this.onFocusChange?.(s),e}openProceduralSystem(e,t,n,r,i=[0,0,0],a=!1){let o=e===void 0?(this.procSeedCounter=this.procSeedCounter*1664525+0x3c6ef35f>>>0)%999983+17:e,s=De(o)??g(o,t,n,r),c=this.loadProceduralSpecInternal(s,`real`,i,void 0,a);return De(o)&&!s.star.hasDysonSphere&&s.planets.length>0?this.focusBody(s.planets[0].id):s.star.hasDysonSphere&&this.focusBody(s.star.id),c}previewPlanetBiome(e,t=4242,n=`auto`){let r=Et(e,t,n);this.loadProceduralSpecInternal(r,`real`,[0,0,0],void 0,!1);let i=r.planets[0];if(i){this.focusId=i.id,this.proceduralLayer.upgradeBodyToHd(i.id),this.getFocusedWorld64(this.focusTarget64),this.currentLookAt64.x=this.focusTarget64.x,this.currentLookAt64.y=this.focusTarget64.y,this.currentLookAt64.z=this.focusTarget64.z,this.lookOffset64.x=0,this.lookOffset64.y=0,this.lookOffset64.z=0,this.focusPanOffset64.x=0,this.focusPanOffset64.y=0,this.focusPanOffset64.z=0;let e=this.proceduralLayer.getBodyFocusConfig(i.id);if(e){this.minDistance=e.minDist,this.maxDistance=e.maxDist;let t=i.rings?1.24:1.02;this.targetDistance=e.targetDist*t,this.currentDistance=this.targetDistance,this.targetPolar=i.rings?1.18:1.32,this.currentPolar=this.targetPolar,this.targetAzimuth=e.az,this.currentAzimuth=e.az}this.warp.active=!1,this.syncFloatingOrigin(0),this.onFocusChange?.(i.id)}return r}previewStarRank(e){let t=Tt(e);this.loadProceduralSpecInternal(t,`real`,[0,0,0],void 0,!1),this.focusId=t.star.id,this.focusTarget64.x=0,this.focusTarget64.y=0,this.focusTarget64.z=0,this.currentLookAt64.x=0,this.currentLookAt64.y=0,this.currentLookAt64.z=0,this.lookOffset64.x=0,this.lookOffset64.y=0,this.lookOffset64.z=0,this.focusPanOffset64.x=0,this.focusPanOffset64.y=0,this.focusPanOffset64.z=0;let n=this.proceduralLayer.getBodyFocusConfig(t.star.id);if(n){this.minDistance=n.minDist,this.maxDistance=n.maxDist;let t=e===`magnetar`||e===`neutron`?2.2:e===`wolf_rayet`||e===`herbig_star`?1.55:1.25;this.targetDistance=n.targetDist*t,this.currentDistance=this.targetDistance,this.targetPolar=e===`herbig_star`||e===`black_hole`?1.18:1.28,this.currentPolar=this.targetPolar,this.targetAzimuth=.65,this.currentAzimuth=.65}return this.warp.active=!1,this.syncFloatingOrigin(0),this.onFocusChange?.(t.star.id),t}enterTrappistFromCosmic(e=!0){let t=this.currentPolar,n=this.currentAzimuth;if(this.ensureTrappistBuilt(),this.activeUniverse=`real`,this.activeOriginLy=[Te[0],Te[1],Te[2]],this.systemOriginLy=[Te[0],Te[1],Te[2]],this.lockedCosmicTarget=null,this.starSystem=`trappist1`,this.tileLayer.clearActive(),this.applySystemVisibility(),this.focusId=`system`,this.freeCamActive=!1,this.freeTarget64.x=0,this.freeTarget64.y=0,this.freeTarget64.z=0,this.freeVel64.x=0,this.freeVel64.y=0,this.freeVel64.z=0,this.focusTarget64.x=0,this.focusTarget64.y=0,this.focusTarget64.z=0,this.currentLookAt64.x=0,this.currentLookAt64.y=0,this.currentLookAt64.z=0,this.pressedKeys.clear(),this.activeExplorableLandmarkId=null,this.activeExplorableGalaxyId=null,this.lastCosmicLandmarkId=null,this.lastCosmicScaleKey=``,this.onExplorableStarChange?.(null),this.onExplorableGalaxyChange?.(null),this.minDistance=Ma,this.maxDistance=Na,this.targetDistance=ja,this.targetPolar=Pa,this.targetAzimuth=Fa,e){let e=95e3;this.currentDistance=e,this.currentPolar=t,this.currentAzimuth=n;let r=this.targetAzimuth-n;for(;r>Math.PI;)r-=Math.PI*2;for(;r<-Math.PI;)r+=Math.PI*2;this.warp.active=!0,this.warp.elapsed=0,this.warp.duration=this.isSoftwareGl?.28:.78,this.warp.startOffsetX=0,this.warp.startOffsetY=0,this.warp.startOffsetZ=0,this.warp.startLogDist=Math.log(e),this.warp.targetLogDist=Math.log(ja),this.warp.startPolar=t,this.warp.startAzimuth=n,this.warp.deltaAzimuth=r}else this.warp.active=!1,this.currentDistance=ja,this.currentPolar=Pa,this.currentAzimuth=Fa;this.stepOrbits(0),this.syncFloatingOrigin(0),this.onUniverseChange?.(`real`),this.onStarSystemChange?.(`trappist1`),this.onActiveStarWarsSystemChange?.(null),this.onFocusChange?.(`system`)}enterSolarFromCosmic(e=!0){let t=this.currentPolar,n=this.currentAzimuth;if(this.activeUniverse=`real`,this.activeOriginLy=[0,0,0],this.systemOriginLy=[0,0,0],this.lockedCosmicTarget=null,this.starSystem=`solar`,this.tileLayer.clearActive(),this.applySystemVisibility(),this.focusId=`system`,this.freeCamActive=!1,this.freeTarget64.x=0,this.freeTarget64.y=0,this.freeTarget64.z=0,this.freeVel64.x=0,this.freeVel64.y=0,this.freeVel64.z=0,this.focusTarget64.x=0,this.focusTarget64.y=0,this.focusTarget64.z=0,this.currentLookAt64.x=0,this.currentLookAt64.y=0,this.currentLookAt64.z=0,this.pressedKeys.clear(),this.activeExplorableLandmarkId=null,this.activeExplorableGalaxyId=null,this.lastCosmicLandmarkId=null,this.lastCosmicScaleKey=``,this.onExplorableStarChange?.(null),this.onExplorableGalaxyChange?.(null),this.minDistance=Da,this.maxDistance=Oa,this.targetDistance=Ea,this.targetPolar=ka,this.targetAzimuth=Aa,e){let e=Oe*1600;this.currentDistance=e,this.currentPolar=t,this.currentAzimuth=n;let r=this.targetAzimuth-n;for(;r>Math.PI;)r-=Math.PI*2;for(;r<-Math.PI;)r+=Math.PI*2;this.warp.active=!0,this.warp.elapsed=0,this.warp.duration=this.isSoftwareGl?.28:.78,this.warp.startOffsetX=0,this.warp.startOffsetY=0,this.warp.startOffsetZ=0,this.warp.startLogDist=Math.log(e),this.warp.targetLogDist=Math.log(Ea),this.warp.startPolar=t,this.warp.startAzimuth=n,this.warp.deltaAzimuth=r}else this.warp.active=!1,this.currentDistance=Ea,this.currentPolar=ka,this.currentAzimuth=Aa;this.stepOrbits(0),this.syncFloatingOrigin(0),this.onUniverseChange?.(`real`),this.onStarSystemChange?.(`solar`),this.onActiveStarWarsSystemChange?.(null),this.onFocusChange?.(`system`)}enterGargantuaFromCosmic(e=!0){let t=this.currentPolar,n=this.currentAzimuth;if(this.ensureGargantuaBuilt(),this.activeUniverse=`real`,this.activeOriginLy=[A[0],A[1],A[2]],this.systemOriginLy=[A[0],A[1],A[2]],this.lockedCosmicTarget=null,this.starSystem=`gargantua`,this.tileLayer.clearActive(),this.applySystemVisibility(),this.focusId=Z.id,this.freeCamActive=!1,this.freeTarget64.x=0,this.freeTarget64.y=0,this.freeTarget64.z=0,this.freeVel64.x=0,this.freeVel64.y=0,this.freeVel64.z=0,this.focusTarget64.x=0,this.focusTarget64.y=0,this.focusTarget64.z=0,this.currentLookAt64.x=0,this.currentLookAt64.y=0,this.currentLookAt64.z=0,this.pressedKeys.clear(),this.activeExplorableLandmarkId=null,this.activeExplorableGalaxyId=null,this.lastCosmicLandmarkId=null,this.lastCosmicScaleKey=``,this.onExplorableStarChange?.(null),this.onExplorableGalaxyChange?.(null),this.minDistance=Ga,this.maxDistance=P,this.targetDistance=Va,this.targetPolar=Ha,this.targetAzimuth=Ua,e){let e=14e4;this.currentDistance=e,this.currentPolar=t,this.currentAzimuth=n;let r=this.targetAzimuth-n;for(;r>Math.PI;)r-=Math.PI*2;for(;r<-Math.PI;)r+=Math.PI*2;this.warp.active=!0,this.warp.elapsed=0,this.warp.duration=this.isSoftwareGl?.28:.82,this.warp.startOffsetX=0,this.warp.startOffsetY=0,this.warp.startOffsetZ=0,this.warp.startLogDist=Math.log(e),this.warp.targetLogDist=Math.log(Va),this.warp.startPolar=t,this.warp.startAzimuth=n,this.warp.deltaAzimuth=r}else this.warp.active=!1,this.currentDistance=Va,this.currentPolar=Ha,this.currentAzimuth=Ua;this.stepOrbits(0),this.syncFloatingOrigin(0),this.onUniverseChange?.(`real`),this.onStarSystemChange?.(`gargantua`),this.onActiveStarWarsSystemChange?.(null),this.onFocusChange?.(Z.id)}applySettings(e){this.showLabels=e.showLabels,this.showOrbits=e.showOrbits,this.showBelts=e.showBelts,this.timeScale=e.timeScale,this.hdTargetWidth=e.planetDetail===`ultra`?2048:1024,this.starfieldGain=e.starfieldBrightness===`dim`?.45:e.starfieldBrightness===`vivid`?1.55:1,this.proceduralLayer.setOrbitsVisible(this.showOrbits),this.proceduralLayer.setBeltsVisible(!1),this.proceduralLayer.setHdTargetWidth(this.hdTargetWidth),this.swGalaxyLayer.setOrbitsVisible(this.showOrbits),this.setCinematicCamera(e.cinematicCamera)}enterStarWarsSystem(e,t=!0,n){let r=we(e);if(!r)return;if(r.isNativeTatoo||r.id===`tatoo`){let e=this.currentPolar,i=this.currentAzimuth;if(this.ensureTatooBuilt(),this.activeUniverse=`starwars`,this.activeStarWarsSystemId=`tatoo`,this.activeOriginLy=[Se[0],Se[1],Se[2]],this.systemOriginLy=[Se[0],Se[1],Se[2]],this.lockedCosmicTarget=null,this.starSystem=`tatoo`,this.tileLayer.clearActive(),this.applySystemVisibility(),this.focusId=`system`,this.freeCamActive=!1,this.freeTarget64.x=0,this.freeTarget64.y=0,this.freeTarget64.z=0,this.freeVel64.x=0,this.freeVel64.y=0,this.freeVel64.z=0,this.focusTarget64.x=0,this.focusTarget64.y=0,this.focusTarget64.z=0,this.currentLookAt64.x=0,this.currentLookAt64.y=0,this.currentLookAt64.z=0,this.pressedKeys.clear(),this.activeExplorableLandmarkId=null,this.lastCosmicLandmarkId=null,this.lastSwScaleKey=``,this.onExplorableStarChange?.(null),this.minDistance=La,this.maxDistance=Ra,this.targetDistance=Ia,this.targetPolar=za,this.targetAzimuth=Ba,t){let t=Ia*18;this.currentDistance=t,this.currentPolar=e,this.currentAzimuth=i;let n=this.targetAzimuth-i;for(;n>Math.PI;)n-=Math.PI*2;for(;n<-Math.PI;)n+=Math.PI*2;this.warp.active=!0,this.warp.elapsed=0,this.warp.duration=this.isSoftwareGl?.28:.78,this.warp.startOffsetX=0,this.warp.startOffsetY=0,this.warp.startOffsetZ=0,this.warp.startLogDist=Math.log(t),this.warp.targetLogDist=Math.log(Ia),this.warp.startPolar=e,this.warp.startAzimuth=i,this.warp.deltaAzimuth=n}else this.warp.active=!1,this.currentDistance=Ia,this.currentPolar=za,this.currentAzimuth=Ba;if(this.stepOrbits(0),this.syncFloatingOrigin(0),this.onUniverseChange?.(`starwars`),this.onStarSystemChange?.(`tatoo`),this.onProceduralSystemChange?.(null),this.onActiveStarWarsSystemChange?.(r),this.onFocusChange?.(`system`),n){let e=n.toLowerCase();for(let t of Ae){if(t.id.toLowerCase()===e||t.name.toLowerCase()===e){this.focusBody(t.id);return}for(let n of t.moons)if(n.id.toLowerCase()===e||n.name.toLowerCase()===e){this.focusBody(n.id);return}}}return}let i=se(r.id);if(this.loadProceduralSpecInternal(i,`starwars`,r.posLy,r.id,t),n){let e=n.toLowerCase();for(let t of i.planets){if(t.id.toLowerCase()===e||t.name.toLowerCase()===e){this.focusBody(t.id);return}for(let n of t.moons)if(n.id.toLowerCase()===e||n.name.toLowerCase()===e){this.focusBody(n.id);return}}}}selectStarWarsCatalogEntry(e){this.onFocusedDossierChange?.(null),(e.kind===`system`||e.kind===`planet`||e.kind===`moon`)&&e.systemId?this.enterStarWarsSystem(e.systemId,!0,e.nativeBodyId??e.focusBodyName):(this.isStarWarsMode()||this.enterStarWarsSystem(this.activeStarWarsSystemId||`tatoo`,!1),e.landmarkId&&this.focusStarWarsLandmark(e.landmarkId))}formatCatalogDistance(e){return e<.001?`Solar System`:e<1e3?`${e.toFixed(+(e<20))} ly`:e<1e6?`${(e/1e3).toFixed(1)} kly`:e<1e9?`${(e/1e6).toFixed(2)} Mly`:`${(e/1e9).toFixed(2)} Gly`}emitDossierForRecord(e,t){this.onFocusedDossierChange?.({id:e.id,name:e.name,subtitle:e.subtitle,kind:e.kind,source:e.source===`nasa-exoplanet`?`NASA Exoplanet Archive`:e.source===`simbad-sesame`?`SIMBAD / VizieR`:e.source===`wikipedia`?`Wikipedia Astronomy`:e.source===`generated`?`Procedural Atlas`:`Catalog`,distanceLabel:this.formatCatalogDistance(e.distanceLy),description:e.description,canEnterSystem:t?.canEnterSystem,canExploreGalaxy:t?.canExploreGalaxy,galaxyId:t?.galaxyId,planetCount:e.planets?.length})}enterFocusedCosmicStar(){if(!this.activeExplorableLandmarkId)return;if(this.activeUniverse===`starwars`){let e=this.swGalaxyLayer.getLandmarkById(this.activeExplorableLandmarkId);if(e?.systemId)this.swGalaxyLayer.clearPinnedProximityStar(),this.enterStarWarsSystem(e.systemId,!0);else if(e?.explorableSeed!==void 0){let t=g(e.explorableSeed,e.name,e.explorableSpectral,`Star Wars · ${e.region}`),n=[e.posLy[0],e.posLy[1],e.posLy[2]],r=e.proximityStarKey??e.id;this.swGalaxyLayer.clearPinnedProximityStar(),this.loadProceduralSpecInternal(t,`starwars`,n,r,!0)}return}let e=this.cosmicLayer.getLandmarkById(this.activeExplorableLandmarkId);if(e){if(e.nativeSystemId===`trappist1`)this.cosmicLayer.clearPinnedProximityStar(),this.enterTrappistFromCosmic(!0);else if(e.nativeSystemId===`solar`)this.cosmicLayer.clearPinnedProximityStar(),this.enterSolarFromCosmic(!0);else if(e.nativeSystemId===`gargantua`)this.cosmicLayer.clearPinnedProximityStar(),this.enterGargantuaFromCosmic(!0);else if(e.catalogRecord){this.cosmicLayer.clearPinnedProximityStar();let t=ae(e.catalogRecord,e.explorableGalaxy??`Milky Way`);this.loadProceduralSpecInternal(t,`real`,e.posLy,void 0,!0),(t.planets.length===0||e.catalogRecord.kind===`black_hole`||e.catalogRecord.kind===`pulsar`||e.catalogRecord.starRank===`hypergiant`||e.catalogRecord.starRank===`supergiant`)&&this.focusBody(t.star.id),this.emitDossierForRecord(e.catalogRecord,{canEnterSystem:!1})}else if(e.explorableSeed!==void 0){let t=[e.posLy[0],e.posLy[1],e.posLy[2]],n=e.explorableSeed,r=e.name,i=e.explorableSpectral,a=e.explorableGalaxy;this.cosmicLayer.clearPinnedProximityStar(),this.openProceduralSystem(n,r,i,a,t,!0)}}}exploreFocusedGalaxy(e){if(!this.isRealCosmicMode())return;let t=e??this.activeExplorableGalaxyId;if(!t)return;let n=this.cosmicLayer.getForeignGalaxyById(t);if(!n)return;(this.cosmicLayer.activateForeignGalaxy(n)||this.cosmicLayer.consumeLandmarksDirty())&&this.onCosmicLandmarkDefsChange?.(this.cosmicLayer.getLandmarkDefinitions());let r=this.currentLookAt64.x,i=this.currentLookAt64.y,a=this.currentLookAt64.z,o=Math.max(1e-5,this.currentDistance),s=this.currentPolar,c=this.currentAzimuth;this.focusId=`system`,this.freeCamActive=!0,this.freeVel64.x=0,this.freeVel64.y=0,this.freeVel64.z=0,this.minDistance=Da,this.maxDistance=P,Math.hypot(n.posLy[0]-this.activeOriginLy[0],n.posLy[1]-this.activeOriginLy[1],n.posLy[2]-this.activeOriginLy[2])>250&&this.rebaseCosmicOrigin(n.posLy),this.freeTarget64.x=(n.posLy[0]-this.activeOriginLy[0])*L,this.freeTarget64.y=(n.posLy[1]-this.activeOriginLy[1])*L,this.freeTarget64.z=(n.posLy[2]-this.activeOriginLy[2])*L,this.focusTarget64.x=this.freeTarget64.x,this.focusTarget64.y=this.freeTarget64.y,this.focusTarget64.z=this.freeTarget64.z,this.lockedCosmicTarget={id:n.id,posLy:[n.posLy[0],n.posLy[1],n.posLy[2]]};let l=Math.max(16e3,n.diameterLy*.42);this.targetDistance=K(l*L,Da,P),this.targetPolar=n.morphology===`sombrero`?1.24:.96,this.targetAzimuth=this.currentAzimuth,this.warp.active=!0,this.warp.elapsed=0,this.warp.duration=this.isSoftwareGl?.34:1.05,this.warp.startOffsetX=r-this.focusTarget64.x,this.warp.startOffsetY=i-this.focusTarget64.y,this.warp.startOffsetZ=a-this.focusTarget64.z,this.warp.startLogDist=Math.log(o),this.warp.targetLogDist=Math.log(Math.max(1e-5,this.targetDistance)),this.warp.startPolar=s,this.warp.startAzimuth=c,this.warp.deltaAzimuth=0,this.activeExplorableGalaxyId=null,this.onExplorableGalaxyChange?.(null),this.onFocusChange?.(`system`)}visitCatalogObject(e){if(e.nativeTarget){this.starSystem!==e.nativeTarget.system&&this.setStarSystem(e.nativeTarget.system),e.nativeTarget.bodyId?this.focusBody(e.nativeTarget.bodyId):this.focusBody(`system`),this.emitDossierForRecord(e);return}if(this.isRealCosmicMode()||this.setStarSystem(`solar`),e.kind===`star`||e.kind===`planet`||e.kind===`black_hole`||e.kind===`pulsar`){this.cosmicLayer.ensureCatalogObject(e),this.cosmicLayer.consumeLandmarksDirty()&&this.onCosmicLandmarkDefsChange?.(this.cosmicLayer.getLandmarkDefinitions());let t=e.source===`generated`?g(e.seed,e.hostStarName??e.name,e.spectralClass,e.galaxyName??`Milky Way`):ae(e,e.galaxyName??`Milky Way`);if(this.loadProceduralSpecInternal(t,`real`,e.posLy,void 0,!0),e.kind===`planet`&&t.planets.length>0){let n=(e.targetPlanetName??e.name).toLowerCase(),r=t.planets.find(e=>e.name.toLowerCase()===n)??t.planets.find(e=>n.includes(e.name.toLowerCase()))??t.planets[0];this.focusBody(r.id)}else t.planets.length===1&&e.planets&&e.planets.length===1?this.focusBody(t.planets[0].id):(t.planets.length===0||e.kind===`black_hole`||e.kind===`pulsar`||e.starRank===`hypergiant`||e.starRank===`supergiant`||e.starRank===`white_dwarf`)&&this.focusBody(t.star.id);this.emitDossierForRecord(e,{canEnterSystem:!1});return}let t=this.cosmicLayer.ensureCatalogObject(e);if(e.kind===`galaxy`){let n=this.cosmicLayer.getForeignGalaxyById(t.galaxyId??e.id);n&&this.cosmicLayer.activateForeignGalaxy(n)}this.cosmicLayer.consumeLandmarksDirty()&&this.onCosmicLandmarkDefsChange?.(this.cosmicLayer.getLandmarkDefinitions()),this.lastCosmicLandmarkId=null,this.focusCosmicLandmark(t.id),this.emitDossierForRecord(e,{canExploreGalaxy:!!t.galaxyId,galaxyId:t.galaxyId})}locateCatalogObjectOnMap(e){this.isRealCosmicMode()||this.setStarSystem(`solar`);let t=this.cosmicLayer.ensureCatalogObject(e);if(e.kind===`galaxy`){let n=this.cosmicLayer.getForeignGalaxyById(t.galaxyId??e.id);n&&this.cosmicLayer.activateForeignGalaxy(n)}this.cosmicLayer.consumeLandmarksDirty()&&this.onCosmicLandmarkDefsChange?.(this.cosmicLayer.getLandmarkDefinitions()),this.lastCosmicLandmarkId=null,this.focusCosmicLandmark(t.id)}findExactGeneratedObject(e,t=`all`){let n=[],r=new Set,i=e=>{for(let t of e){let e=`${t.kind}_${t.seed}_${t.name.toLowerCase()}`;r.has(e)||(r.add(e),n.push(t))}};return i(ve(e,t)),i(ne(e,t,8).map(e=>e.rec)),i(this.cosmicLayer.findExactUnlabeledStarOrPlanet(e,t,6)),n.slice(0,12)}setStarSystem(e){if(this.starSystem===e&&(e!==`tatoo`||this.activeUniverse!==`starwars`||this.starSystem===`tatoo`))return;if(e===`procedural`&&!this.proceduralLayer.currentSpec){this.openProceduralSystem(7741);return}this.starSystem=e,this.tileLayer.clearActive(),e===`trappist1`?(this.ensureTrappistBuilt(),this.activeUniverse=`real`,this.activeOriginLy=[Te[0],Te[1],Te[2]],this.systemOriginLy=[Te[0],Te[1],Te[2]]):e===`tatoo`?(this.ensureTatooBuilt(),this.activeUniverse=`starwars`,this.activeStarWarsSystemId=`tatoo`,this.activeOriginLy=[Se[0],Se[1],Se[2]],this.systemOriginLy=[Se[0],Se[1],Se[2]]):e===`gargantua`?(this.ensureGargantuaBuilt(),this.activeUniverse=`real`,this.activeOriginLy=[A[0],A[1],A[2]],this.systemOriginLy=[A[0],A[1],A[2]]):e===`solar`&&(this.activeUniverse=`real`,this.activeOriginLy=[0,0,0],this.systemOriginLy=[0,0,0]),this.lockedCosmicTarget=null,this.applySystemVisibility();let t=e===`gargantua`?Z.id:`system`;if(this.focusId=t,this.freeCamActive=!1,this.freeTarget64.x=0,this.freeTarget64.y=0,this.freeTarget64.z=0,this.freeVel64.x=0,this.freeVel64.y=0,this.freeVel64.z=0,this.pressedKeys.clear(),this.warp.active=!1,this.wormholeTransit.active=!1,this.focusTarget64.x=0,this.focusTarget64.y=0,this.focusTarget64.z=0,this.currentLookAt64.x=0,this.currentLookAt64.y=0,this.currentLookAt64.z=0,this.activeExplorableLandmarkId=null,this.activeExplorableGalaxyId=null,this.lastCosmicLandmarkId=null,this.lastCosmicScaleKey=``,this.lastSwScaleKey=``,this.onExplorableStarChange?.(null),this.onExplorableGalaxyChange?.(null),this.onFocusedDossierChange?.(null),this.cosmicLayer.root.visible=!1,this.swGalaxyLayer.root.visible=!1,this.milkyWayMaterial.uniforms.uIntensity.value=.72,e===`trappist1`)this.minDistance=Ma,this.maxDistance=Na,this.currentDistance=ja,this.targetDistance=ja,this.currentPolar=Pa,this.targetPolar=Pa,this.currentAzimuth=Fa,this.targetAzimuth=Fa;else if(e===`tatoo`)this.minDistance=La,this.maxDistance=Ra,this.currentDistance=Ia,this.targetDistance=Ia,this.currentPolar=za,this.targetPolar=za,this.currentAzimuth=Ba,this.targetAzimuth=Ba;else if(e===`gargantua`)this.minDistance=Ga,this.maxDistance=P,this.currentDistance=Va,this.targetDistance=Va,this.currentPolar=Ha,this.targetPolar=Ha,this.currentAzimuth=Ua,this.targetAzimuth=Ua;else if(e===`procedural`){let e=this.proceduralLayer.getBodyFocusConfig(`system`);e&&(this.minDistance=.35,this.maxDistance=this.activeUniverse===`starwars`?be:P,this.currentDistance=e.targetDist,this.targetDistance=e.targetDist,this.currentPolar=e.polar,this.targetPolar=e.polar,this.currentAzimuth=e.az,this.targetAzimuth=e.az),this.onProceduralSystemChange?.(this.proceduralLayer.currentSpec)}else this.minDistance=Da,this.maxDistance=Oa,this.currentDistance=Ea,this.targetDistance=Ea,this.currentPolar=ka,this.targetPolar=ka,this.currentAzimuth=Aa,this.targetAzimuth=Aa;this.stepOrbits(0),this.syncFloatingOrigin(0),this.onUniverseChange?.(this.activeUniverse),this.onStarSystemChange?.(e),this.onActiveStarWarsSystemChange?.(this.activeUniverse===`starwars`?we(this.activeStarWarsSystemId)??null:null),this.onFocusChange?.(t)}isFocusedStar(){return this.starSystem===`procedural`?this.proceduralLayer.isStar(this.focusId):this.focusId===`sun`||this.focusId===M.id||this.focusId===`tatoo_1`||this.focusId===`tatoo_2`||this.focusId===Z.id}getCosmicLandmarkDefs(){return this.cosmicLayer.getLandmarkDefinitions()}getStarWarsLandmarkDefs(){return this.swGalaxyLayer.getLandmarkDefinitions()}jumpToCosmicScale(e){if(!this.isRealCosmicMode())return;if(e===`solar`){this.focusBody(`system`);return}let t=Math.max(1e-5,this.currentDistance),n=this.currentPolar,r=this.currentAzimuth;this.focusId=`system`,this.freeCamActive=!0,this.freeVel64.x=0,this.freeVel64.y=0,this.freeVel64.z=0,this.minDistance=Da,this.maxDistance=P;let i=0,a=0,o=0,s=Ea,c=1.05,l=.62,u=Math.hypot(this.activeOriginLy[0],this.activeOriginLy[1],this.activeOriginLy[2]),d=this.starSystem===`gargantua`,f=d||u>5e4,m=this.cosmicLayer.getActiveForeignGalaxy();e===`interstellar`?(f?(i=this.activeOriginLy[0],a=this.activeOriginLy[1],o=this.activeOriginLy[2],s=160*L):(i=this.activeOriginLy[0]*.5,a=this.activeOriginLy[1]*.5,o=this.activeOriginLy[2]*.5,s=Math.max(82,u*1.65)*L),c=1.12,l=.58):e===`milkyway`?d?(i=F[0],a=F[1],o=F[2],s=195*de,c=.84,l=.72):f&&m?(i=m.posLy[0],a=m.posLy[1],o=m.posLy[2],s=Math.max(158,m.diameterLy/1e3*1.45)*de,c=.84,l=.72):(i=ce,a=0,o=0,s=158*de,c=.78,l=.84):e===`localgroup`?d?(i=38e7,a=22e7,o=-48e7,s=42*I,c=1.04,l=.52):f?(i=this.activeOriginLy[0],a=this.activeOriginLy[1],o=this.activeOriginLy[2],s=14*I,c=1.06,l=.48):(i=-56e4,a=-42e4,o=92e4,s=5.4*I,c=1.06,l=.48):e===`laniakea`?d?(i=38e7,a=22e7,o=-48e7,s=310*I,c=1.02,l=.46):(i=64e6,a=34e6,o=-96e6,s=560*I,c=1.04,l=.42):e===`universe`&&(i=0,a=0,o=0,s=148*p,c=1.18,l=.62),Math.hypot(i-this.activeOriginLy[0],a-this.activeOriginLy[1],o-this.activeOriginLy[2])>250&&this.rebaseCosmicOrigin([i,a,o]);let h=this.currentLookAt64.x,g=this.currentLookAt64.y,_=this.currentLookAt64.z;this.freeTarget64.x=(i-this.activeOriginLy[0])*L,this.freeTarget64.y=(a-this.activeOriginLy[1])*L,this.freeTarget64.z=(o-this.activeOriginLy[2])*L,this.focusTarget64.x=this.freeTarget64.x,this.focusTarget64.y=this.freeTarget64.y,this.focusTarget64.z=this.freeTarget64.z,this.lockedCosmicTarget=null,this.targetDistance=s,this.targetPolar=c,this.targetAzimuth=l;let v=this.targetAzimuth-r;for(;v>Math.PI;)v-=Math.PI*2;for(;v<-Math.PI;)v+=Math.PI*2;this.warp.active=!0,this.warp.elapsed=0,this.warp.duration=this.isSoftwareGl?.32:1.05,this.warp.startOffsetX=h-this.focusTarget64.x,this.warp.startOffsetY=g-this.focusTarget64.y,this.warp.startOffsetZ=_-this.focusTarget64.z,this.warp.startLogDist=Math.log(t),this.warp.targetLogDist=Math.log(Math.max(1e-5,this.targetDistance)),this.warp.startPolar=n,this.warp.startAzimuth=r,this.warp.deltaAzimuth=v,this.activeExplorableLandmarkId=null,this.activeExplorableGalaxyId=null,this.lastCosmicLandmarkId=null,this.onExplorableStarChange?.(null),this.onExplorableGalaxyChange?.(null),this.onFocusChange?.(`system`)}jumpToStarWarsScale(e){if(!this.isStarWarsMode())return;if(e===`system`){this.focusBody(`system`);return}let t=this.currentLookAt64.x,n=this.currentLookAt64.y,r=this.currentLookAt64.z,i=Math.max(1e-5,this.currentDistance),a=this.currentPolar,o=this.currentAzimuth;this.focusId=`system`,this.freeCamActive=!0,this.freeVel64.x=0,this.freeVel64.y=0,this.freeVel64.z=0,this.minDistance=.35,this.maxDistance=be;let s=this.activeOriginLy[0],c=this.activeOriginLy[1],l=this.activeOriginLy[2],u=12e3*L,d=.92,f=.68;e===`sector`?(s=this.activeOriginLy[0],c=this.activeOriginLy[1],l=this.activeOriginLy[2],u=11500*L,d=.88,f=.64):e===`core`?(s=0,c=0,l=0,u=36e3*L,d=.78,f=.82):e===`galaxy`&&(s=4e3,c=0,l=6e3,u=166e3*L,d=.72,f=1.18),this.freeTarget64.x=(s-this.activeOriginLy[0])*L,this.freeTarget64.y=(c-this.activeOriginLy[1])*L,this.freeTarget64.z=(l-this.activeOriginLy[2])*L,this.focusTarget64.x=this.freeTarget64.x,this.focusTarget64.y=this.freeTarget64.y,this.focusTarget64.z=this.freeTarget64.z,this.lockedCosmicTarget=null,this.targetDistance=u,this.targetPolar=d,this.targetAzimuth=f;let p=this.targetAzimuth-o;for(;p>Math.PI;)p-=Math.PI*2;for(;p<-Math.PI;)p+=Math.PI*2;this.warp.active=!0,this.warp.elapsed=0,this.warp.duration=this.isSoftwareGl?.32:.95,this.warp.startOffsetX=t-this.focusTarget64.x,this.warp.startOffsetY=n-this.focusTarget64.y,this.warp.startOffsetZ=r-this.focusTarget64.z,this.warp.startLogDist=Math.log(i),this.warp.targetLogDist=Math.log(Math.max(1e-5,this.targetDistance)),this.warp.startPolar=a,this.warp.startAzimuth=o,this.warp.deltaAzimuth=p,this.activeExplorableLandmarkId=null,this.lastCosmicLandmarkId=null,this.onExplorableStarChange?.(null),this.onFocusChange?.(`system`)}focusCosmicLandmark(e){if(!this.isRealCosmicMode())return;if(e===`cosmic_sol`&&this.starSystem===`solar`||e===`cosmic_trappist1_ref`&&this.starSystem===`trappist1`){this.activeExplorableLandmarkId=null,this.activeExplorableGalaxyId=null,this.lastCosmicLandmarkId=null,this.onExplorableStarChange?.(null),this.onExplorableGalaxyChange?.(null),this.focusBody(`system`);return}let t=this.cosmicLayer.getLandmarkById(e);if(!t)return;let n=!!(t.explorableSeed!==void 0||t.nativeSystemId||t.catalogRecord?.kind===`star`||t.catalogRecord?.kind===`black_hole`||t.catalogRecord?.kind===`pulsar`),r=!!t.galaxyId;if(r&&this.lastCosmicLandmarkId===e&&t.galaxyId){this.exploreFocusedGalaxy(t.galaxyId);return}if(n&&this.lastCosmicLandmarkId===e){this.activeExplorableLandmarkId=e,this.enterFocusedCosmicStar();return}let i=t.kind===`cluster`,a=i&&this.lastCosmicLandmarkId===e;if(t.isProximitySlot?this.cosmicLayer.pinProximitySlot(e):(this.cosmicLayer.clearPinnedProximityStar(),this.cosmicLayer.clearPinnedProximityGalaxy(),this.cosmicLayer.clearPinnedProximityCluster()),i&&!t.subtitle?.toLowerCase().includes(`void`)&&this.cosmicLayer.activateSuperclusterInterior({key:t.proximityClusterKey??t.id,name:t.name,posLy:t.posLy,radiusLy:Math.max(45e6,t.focusDistLy*.55),seed:t.proximityClusterSeed??Math.abs(Math.floor(t.posLy[0]*.001+t.posLy[2]*.003))+137}),this.lastCosmicLandmarkId=e,n)this.activeExplorableLandmarkId=e,this.activeExplorableGalaxyId=null,this.onExplorableStarChange?.({id:e,name:t.name}),this.onExplorableGalaxyChange?.(null);else if(r&&t.galaxyId){this.activeExplorableLandmarkId=null,this.activeExplorableGalaxyId=t.galaxyId,this.onExplorableStarChange?.(null),this.onExplorableGalaxyChange?.({id:t.galaxyId,name:t.name});let e=this.cosmicLayer.getForeignGalaxyById(t.galaxyId);e&&this.cosmicLayer.activateForeignGalaxy(e)&&this.onCosmicLandmarkDefsChange?.(this.cosmicLayer.getLandmarkDefinitions())}else this.activeExplorableLandmarkId=null,this.activeExplorableGalaxyId=null,this.onExplorableStarChange?.(null),this.onExplorableGalaxyChange?.(null);let o=t.catalogRecord??w.find(n=>n.landmarkId===e||n.name.toLowerCase()===t.name.toLowerCase());if(o)this.emitDossierForRecord(o,{canEnterSystem:n,canExploreGalaxy:r,galaxyId:t.galaxyId});else if(t.description){let e=Math.hypot(t.posLy[0],t.posLy[1],t.posLy[2]);this.onFocusedDossierChange?.({id:t.id,name:t.name,subtitle:t.subtitle??t.kind,kind:t.kind===`horizon`?`cluster`:t.kind,source:t.isForeignInterior?`Galaxy Atlas`:`Catalog`,distanceLabel:this.formatCatalogDistance(e),description:t.description,canEnterSystem:n,canExploreGalaxy:r,galaxyId:t.galaxyId})}let s=Math.max(1e-5,this.currentDistance),c=this.currentPolar,l=this.currentAzimuth;this.focusId=`system`,this.freeCamActive=!0,this.freeVel64.x=0,this.freeVel64.y=0,this.freeVel64.z=0,this.minDistance=Da,this.maxDistance=P,Math.hypot(t.posLy[0]-this.activeOriginLy[0],t.posLy[1]-this.activeOriginLy[1],t.posLy[2]-this.activeOriginLy[2])>250&&this.rebaseCosmicOrigin(t.posLy);let u=this.currentLookAt64.x,d=this.currentLookAt64.y,f=this.currentLookAt64.z;this.freeTarget64.x=(t.posLy[0]-this.activeOriginLy[0])*L,this.freeTarget64.y=(t.posLy[1]-this.activeOriginLy[1])*L,this.freeTarget64.z=(t.posLy[2]-this.activeOriginLy[2])*L,this.focusTarget64.x=this.freeTarget64.x,this.focusTarget64.y=this.freeTarget64.y,this.focusTarget64.z=this.freeTarget64.z,this.lockedCosmicTarget={id:e,posLy:[t.posLy[0],t.posLy[1],t.posLy[2]]};let p=t.galaxyId?this.cosmicLayer.getForeignGalaxyById(t.galaxyId):void 0,m=p?.specialStyle??t.catalogRecord?.galaxySpecial,h=p?.morphology===`sombrero`&&!m||t.catalogRecord?.galaxyMorphology===`sombrero`&&!m||m===`cigar_m82`||m===`centaurus_a`,g=!(!m||h),_=a?Math.max(12e6,t.focusDistLy*.34):h||g?t.focusDistLy*.78:t.focusDistLy;this.targetDistance=K(_*L,Da,P),this.targetPolar=h?1.42:g?.56:t.kind===`galaxy`?.94:1.08,this.targetAzimuth=h?m===`cigar_m82`||m===`centaurus_a`?1.57:.42:this.currentAzimuth;let v=this.targetAzimuth-l;for(;v>Math.PI;)v-=Math.PI*2;for(;v<-Math.PI;)v+=Math.PI*2;this.warp.active=!0,this.warp.elapsed=0,this.warp.duration=this.isSoftwareGl?.32:.95;let y=u-this.focusTarget64.x,b=d-this.focusTarget64.y,x=f-this.focusTarget64.z,S=Math.hypot(y,b,x),C=Math.max(this.targetDistance*4.2,s*2.5);if(S>C&&S>1e-6){let e=C/S;y*=e,b*=e,x*=e}this.warp.startOffsetX=y,this.warp.startOffsetY=b,this.warp.startOffsetZ=x,this.warp.startLogDist=Math.log(s),this.warp.targetLogDist=Math.log(Math.max(1e-5,this.targetDistance)),this.warp.startPolar=c,this.warp.startAzimuth=l,this.warp.deltaAzimuth=v,this.onFocusChange?.(`system`)}focusStarWarsLandmark(e){if(!this.isStarWarsMode())return;let t=this.swGalaxyLayer.getLandmarkById(e);if(!t)return;if(t.systemId&&t.systemId===this.activeStarWarsSystemId){this.swGalaxyLayer.clearPinnedProximityStar(),this.activeExplorableLandmarkId=null,this.lastCosmicLandmarkId=null,this.onExplorableStarChange?.(null),this.focusBody(`system`);return}let n=!!(t.systemId||t.explorableSeed!==void 0);if(n&&this.lastCosmicLandmarkId===e){this.activeExplorableLandmarkId=e,this.enterFocusedCosmicStar();return}t.isProximitySlot?this.swGalaxyLayer.pinProximitySlot(e):this.swGalaxyLayer.clearPinnedProximityStar(),this.lastCosmicLandmarkId=e,n?(this.activeExplorableLandmarkId=e,this.onExplorableStarChange?.({id:e,name:t.name})):(this.activeExplorableLandmarkId=null,this.onExplorableStarChange?.(null));let r=this.currentLookAt64.x,i=this.currentLookAt64.y,a=this.currentLookAt64.z,o=Math.max(1e-5,this.currentDistance),s=this.currentPolar,c=this.currentAzimuth;this.focusId=`system`,this.freeCamActive=!0,this.freeVel64.x=0,this.freeVel64.y=0,this.freeVel64.z=0,this.minDistance=.35,this.maxDistance=be,this.freeTarget64.x=(t.posLy[0]-this.activeOriginLy[0])*L,this.freeTarget64.y=(t.posLy[1]-this.activeOriginLy[1])*L,this.freeTarget64.z=(t.posLy[2]-this.activeOriginLy[2])*L,this.focusTarget64.x=this.freeTarget64.x,this.focusTarget64.y=this.freeTarget64.y,this.focusTarget64.z=this.freeTarget64.z,this.lockedCosmicTarget={id:e,posLy:[t.posLy[0],t.posLy[1],t.posLy[2]]},this.targetDistance=K(t.focusDistLy*L,.35,be),this.targetPolar=t.kind===`system`?1.02:.86,this.targetAzimuth=this.currentAzimuth,this.warp.active=!0,this.warp.elapsed=0,this.warp.duration=this.isSoftwareGl?.32:.92,this.warp.startOffsetX=r-this.focusTarget64.x,this.warp.startOffsetY=i-this.focusTarget64.y,this.warp.startOffsetZ=a-this.focusTarget64.z,this.warp.startLogDist=Math.log(o),this.warp.targetLogDist=Math.log(Math.max(1e-5,this.targetDistance)),this.warp.startPolar=s,this.warp.startAzimuth=c,this.warp.deltaAzimuth=0,this.onFocusChange?.(`system`)}rebaseCosmicOrigin(e){let t=(e[0]-this.activeOriginLy[0])*L,n=(e[1]-this.activeOriginLy[1])*L,r=(e[2]-this.activeOriginLy[2])*L;this.activeOriginLy=[e[0],e[1],e[2]],this.freeTarget64.x-=t,this.freeTarget64.y-=n,this.freeTarget64.z-=r,this.focusTarget64.x-=t,this.focusTarget64.y-=n,this.focusTarget64.z-=r,this.currentLookAt64.x-=t,this.currentLookAt64.y-=n,this.currentLookAt64.z-=r,this.camWorld64.x-=t,this.camWorld64.y-=n,this.camWorld64.z-=r}isOriginRebasedAway(){return Math.hypot(this.activeOriginLy[0]-this.systemOriginLy[0],this.activeOriginLy[1]-this.systemOriginLy[1],this.activeOriginLy[2]-this.systemOriginLy[2])>1e-4}resetOriginToSystem(){this.isOriginRebasedAway()&&this.rebaseCosmicOrigin(this.systemOriginLy)}traverseSaturnWormhole(){this.starSystem!==`solar`||this.wormholeTransit.active||(this.disengageCinematicCamera(),this.warp.active=!1,this.freeCamActive=!1,this.focusId=`saturn_wormhole`,this.focusPanOffset64.x=0,this.focusPanOffset64.y=0,this.focusPanOffset64.z=0,this.lookOffset64.x=0,this.lookOffset64.y=0,this.lookOffset64.z=0,this.minDistance=this.WORMHOLE_RADIUS*1.02,this.wormholeTransit.active=!0,this.wormholeTransit.startMs=performance.now(),this.wormholeTransit.durationMs=this.isSoftwareGl?180:520,this.wormholeTransit.startDist=Math.max(this.currentDistance,this.WORMHOLE_RADIUS*1.15))}focusBody(e){if(this.starSystem===`solar`&&e===`saturn_wormhole`&&this.focusId===`saturn_wormhole`&&!this.freeCamActive&&!this.wormholeTransit.active&&performance.now()-this.wormholeFocusedAtMs>320){this.traverseSaturnWormhole();return}this.wormholeTransit.active=!1,this.starSystem===`solar`&&e===`saturn_wormhole`&&(this.wormholeFocusedAtMs=performance.now()),this.resetOriginToSystem(),this.lockedCosmicTarget=null;let t=this.currentLookAt64.x,n=this.currentLookAt64.y,r=this.currentLookAt64.z,i=Math.max(1e-5,this.currentDistance),a=this.currentPolar,o=this.currentAzimuth;if(this.freeCamActive=!1,this.freeVel64.x=0,this.freeVel64.y=0,this.freeVel64.z=0,this.lookOffset64.x=0,this.lookOffset64.y=0,this.lookOffset64.z=0,this.focusPanOffset64.x=0,this.focusPanOffset64.y=0,this.focusPanOffset64.z=0,this.activeExplorableLandmarkId=null,this.activeExplorableGalaxyId=null,this.lastCosmicLandmarkId=null,this.onExplorableStarChange?.(null),this.onExplorableGalaxyChange?.(null),this.focusId=e,this.getFocusedWorld64(this.focusTarget64),this.starSystem===`procedural`){let t=this.proceduralLayer.getBodyFocusConfig(e);t&&(e!==`system`&&!this.proceduralLayer.isStar(e)&&this.proceduralLayer.upgradeBodyToHd(e),this.minDistance=t.minDist,this.maxDistance=e===`system`?this.activeUniverse===`starwars`?be:P:t.maxDist,this.targetDistance=t.targetDist,this.targetPolar=t.polar,this.targetAzimuth=t.az,this.onFocusChange?.(e))}else if(e===`system`)this.starSystem===`trappist1`?(this.minDistance=Ma,this.maxDistance=Na,this.targetDistance=ja,this.targetPolar=Pa,this.targetAzimuth=Fa):this.starSystem===`tatoo`?(this.minDistance=La,this.maxDistance=Ra,this.targetDistance=Ia,this.targetPolar=za,this.targetAzimuth=Ba):this.starSystem===`gargantua`?(this.minDistance=Ga,this.maxDistance=Ka,this.targetDistance=Wa,this.targetPolar=qa,this.targetAzimuth=Ja):(this.minDistance=Da,this.maxDistance=Oa,this.targetDistance=Ea,this.targetPolar=ka,this.targetAzimuth=Aa),this.onFocusChange?.(`system`);else if(e===`sun`)this.minDistance=D.sceneRadius*1.55,this.maxDistance=Oa,this.targetDistance=D.sceneRadius*3.85,this.targetPolar=1.24,this.targetAzimuth=this.currentAzimuth,this.onFocusChange?.(`sun`);else if(e===`voyager1`){let e=this.VOYAGER_RADIUS;this.minDistance=e*1.65,this.maxDistance=Oe*2400,this.targetDistance=e*4.5,this.targetPolar=1.18;let t=Math.atan2(-this.voyagerWorld64.z,-this.voyagerWorld64.x);this.targetAzimuth=t+.88,this.onFocusChange?.(`voyager1`)}else if(e===`saturn_wormhole`){let e=this.WORMHOLE_RADIUS,t=this.planetById.get(`saturn`);this.minDistance=e*1.55,this.maxDistance=Oe*6,this.targetDistance=e*3.85,this.targetPolar=1.32;let n=t?Math.atan2(t.world64.z-this.wormholeWorld64.z,t.world64.x-this.wormholeWorld64.x):0;this.targetAzimuth=n+Math.PI+.22,this.onFocusChange?.(`saturn_wormhole`)}else if(e===`jwst`){let e=this.JWST_RADIUS;this.minDistance=e*1.85,this.maxDistance=Oe*2,this.targetDistance=e*4.85,this.targetPolar=1.12;let t=Math.atan2(-this.jwstWorld64.z,-this.jwstWorld64.x);this.targetAzimuth=t+.96,this.onFocusChange?.(`jwst`)}else if(e===M.id)this.ensureTrappistStarBaked(),this.minDistance=M.sceneRadius*1.65,this.maxDistance=Na,this.targetDistance=M.sceneRadius*3.9,this.targetPolar=1.24,this.targetAzimuth=this.currentAzimuth,this.onFocusChange?.(M.id);else if(this.starSystem===`gargantua`){if(e===Z.id)this.minDistance=Ga,this.maxDistance=P,this.targetDistance=Va,this.targetPolar=Ha,this.targetAzimuth=Ua,this.onFocusChange?.(Z.id);else{let t=this.gargantuaPlanetById.get(e);if(t){t.spec.isSpaceship||this.enqueueGargantuaPlanetBake(t,this.hdTargetWidth,!0);let n=t.spec.sceneRadius,r=Math.atan2(-t.world64.z,-t.world64.x);t.spec.isSpaceship?(this.minDistance=n*1.18,this.maxDistance=Math.max(n*500,9e4),this.targetDistance=n*3.15,this.targetPolar=1.24,this.targetAzimuth=r+Math.PI+.34):(this.minDistance=n*1.38,this.maxDistance=Math.max(n*350,9e4),this.targetDistance=n*3.85,this.targetPolar=1.28,this.targetAzimuth=r+.78),this.onFocusChange?.(e)}}}else if(this.starSystem===`tatoo`){let t=this.tatooStarById.get(e);if(t){this.minDistance=t.spec.sceneRadius*1.65,this.maxDistance=Ra,this.targetDistance=t.spec.sceneRadius*4.4,this.targetPolar=1.34;let n=Math.atan2(-t.world64.z,-t.world64.x);this.targetAzimuth=n+Math.PI-.34,this.onFocusChange?.(e)}else{let t=this.tatooPlanetById.get(e);if(t){this.enqueueTatooBodyBake(t,this.hdTargetWidth,!0);for(let e of t.moons)this.enqueueTatooBodyBake(e,512,!1);let n=t.spec.sceneRadius,r=t.spec.rings?.styleIndex===1,i=!!t.spec.rings;this.minDistance=n*(i?1.48:1.38),this.maxDistance=Math.max(n*240,12e4),this.targetDistance=n*(r?5.8:i?5.4:3.85),this.targetPolar=r?.96:i?1.22:1.28;let a=Math.atan2(-t.world64.z,-t.world64.x);this.targetAzimuth=a+(r?.96:i?.72:.78),this.onFocusChange?.(e)}else{let t=this.tatooMoonById.get(e);if(t){this.enqueueTatooBodyBake(t,this.hdTargetWidth>>1,!0);let n=t.spec.sceneRadius;this.minDistance=n*1.55,this.maxDistance=Math.max(n*300,t.spec.orbitSceneUnits*3.2),this.targetDistance=n*4,this.targetPolar=1.3;let r=Math.atan2(-t.world64.z,-t.world64.x);this.targetAzimuth=r+.74,this.onFocusChange?.(e)}}}}else if(this.starSystem===`trappist1`){let t=this.trappistById.get(e);if(t){this.enqueueTrappistPlanetBake(t,this.hdTargetWidth,!0);let n=t.spec.sceneRadius;this.minDistance=n*1.42,this.maxDistance=Math.max(n*350,2800),this.targetDistance=n*3.85,this.targetPolar=1.28;let r=Math.atan2(-t.world64.z,-t.world64.x);this.targetAzimuth=r+.62,this.onFocusChange?.(e)}}else{let t=this.planetById.get(e);if(t){let n=t.spec.sceneRadius,r=t.shapeMaxExtent,i=t.spec.rings?.style===`saturn`,a=t.spec.rings?.style===`uranus`,o=t.spec.rings?.style===`haumea`||t.spec.rings?.style===`chariklo`||t.spec.rings?.style===`quaoar`,s=!!t.spec.cometTail,c=i?6.4:s?8.5:o?Math.max(6.2,(t.spec.rings?.outerRadii??3.5)*1.65):a?4.6:Math.max(3.9,r*3.2),l=t.moons.reduce((e,t)=>Math.max(e,t.spec.orbitSceneUnits),0),u=On[e];this.minDistance=u?n*(1+u.minAltRatio):n*Math.max(i?1.42:o?1.95:1.18,r*1.24),this.maxDistance=Math.max(n*160,l*3.2,60),this.targetDistance=n*c,this.targetPolar=i?1.24:o?1.12:s?1.18:e===`earth`?1.12:1.32;let d=Math.atan2(-t.world64.z,-t.world64.x);this.targetAzimuth=d+(i?.72:s?1.18:.82),this.onFocusChange?.(e)}else{let t=this.moonById.get(e);if(t){this.ensureMoonTextureLoaded(t);let n=t.spec.sceneRadius,r=On[e];this.minDistance=r?n*(1+r.minAltRatio):n*(t.spec.irregularity>0?1.95:1.75),this.maxDistance=Math.max(n*400,t.parentNode.spec.sceneRadius*60,t.spec.orbitSceneUnits*3.2),this.targetDistance=n*4,this.targetPolar=1.32;let i=Math.atan2(-t.world64.z,-t.world64.x);this.targetAzimuth=i+.76,this.onFocusChange?.(e)}}}let s=this.targetAzimuth-o;for(;s>Math.PI;)s-=Math.PI*2;for(;s<-Math.PI;)s+=Math.PI*2;this.warp.active=!0,this.warp.elapsed=0,this.warp.duration=this.isSoftwareGl?.32:.82,this.warp.startOffsetX=t-this.focusTarget64.x,this.warp.startOffsetY=n-this.focusTarget64.y,this.warp.startOffsetZ=r-this.focusTarget64.z,this.warp.startLogDist=Math.log(Math.max(1e-7,i)),this.warp.targetLogDist=Math.log(Math.max(1e-7,this.targetDistance)),this.warp.startPolar=a,this.warp.startAzimuth=o,this.warp.deltaAzimuth=s,this.lastFrameMs=performance.now()}getFocusedBodyRadius(){if(this.focusId===`system`)return 0;if(this.starSystem===`procedural`)return this.proceduralLayer.getBodyRadius(this.focusId);if(this.focusId===`sun`)return D.sceneRadius;if(this.focusId===`voyager1`)return this.VOYAGER_RADIUS;if(this.focusId===`saturn_wormhole`)return this.WORMHOLE_RADIUS;if(this.focusId===`jwst`)return this.JWST_RADIUS;if(this.focusId===M.id)return M.sceneRadius;if(this.focusId===Z.id)return Z.shadowRadius;if(this.starSystem===`trappist1`)return this.trappistById.get(this.focusId)?.spec.sceneRadius??0;if(this.starSystem===`gargantua`)return this.gargantuaPlanetById.get(this.focusId)?.spec.sceneRadius??0;if(this.starSystem===`tatoo`){let e=this.tatooStarById.get(this.focusId);if(e)return e.spec.sceneRadius;let t=this.tatooPlanetById.get(this.focusId);if(t)return t.spec.sceneRadius;let n=this.tatooMoonById.get(this.focusId);return n?n.spec.sceneRadius:0}let e=this.planetById.get(this.focusId);if(e)return e.spec.sceneRadius;let t=this.moonById.get(this.focusId);return t?t.spec.sceneRadius:0}getFocusedBodyPhysicalRadiusUnit(){return this.focusId===`system`?0:this.starSystem===`procedural`?this.proceduralLayer.getBodyPhysicalRadiusUnit(this.focusId):this.focusId===Z.id?Z.schwarzschildRadius:this.getFocusedBodyRadius()}getFocusedBodyRingOuterRatio(){if(this.focusId===`system`)return 0;if(this.starSystem===`procedural`)return this.proceduralLayer.getBodyRingOuterRatio(this.focusId);if(this.focusId===Z.id)return 16;if(this.starSystem===`tatoo`){let e=this.tatooPlanetById.get(this.focusId);return e?.spec.rings?e.spec.rings.outerRadii:0}if(this.starSystem===`solar`){let e=this.planetById.get(this.focusId);if(e?.spec.rings)return e.spec.rings.outerRadii}return 0}setCinematicCamera(e){this.cinematicEnabled!==e&&(this.cinematicEnabled=e,e&&(this.cinematicClock=0,this.cinematicFocusKey=`${this.starSystem}:${this.focusId}`,this.cinematicStartAz=this.currentAzimuth,this.cinematicStartPolar=this.currentPolar,this.cinematicStartDist=this.currentDistance,this.freeCamActive&&this.focusId!==`system`&&(this.freeCamActive=!1)))}disengageCinematicCamera(){this.cinematicEnabled&&(this.cinematicEnabled=!1,this.targetAzimuth=this.currentAzimuth,this.targetPolar=this.currentPolar,this.targetDistance=this.currentDistance,this.onCinematicCameraChange?.(!1))}stepCinematicCamera(e){if(!this.cinematicEnabled||this.warp.active)return;let t=`${this.starSystem}:${this.focusId}`;t!==this.cinematicFocusKey&&(this.cinematicFocusKey=t,this.cinematicClock=0,this.cinematicStartAz=this.currentAzimuth,this.cinematicStartPolar=this.currentPolar,this.cinematicStartDist=this.currentDistance),this.cinematicClock+=e;let n=this.cinematicClock,r=K(n/2.4,0,1),i=r*r*(3-2*r),a=1.45+1.15*i,o=1-Math.exp(-a*e),s=this.getFocusedBodyRadius(),c=this.isFocusedStar();if(this.focusId===`system`||s<=0){this.targetAzimuth+=e*.085*(.25+.75*i);let t=K(.96+.24*Math.sin(n*.16)+.08*Math.cos(n*.29),.48,1.48);this.targetPolar+=(t-this.targetPolar)*o;let r=Math.exp(.18*Math.sin(n*.14)),a=K(this.cinematicStartDist*r,this.minDistance*1.15,this.maxDistance*.9);this.targetDistance=Math.exp(Math.log(Math.max(1e-5,this.targetDistance))+(Math.log(Math.max(1e-5,a))-Math.log(Math.max(1e-5,this.targetDistance)))*o);return}let l=this.getFocusedBodyRingOuterRatio(),u=this.focusId===Z.id||l>8,d=Math.hypot(this.focusTarget64.x,this.focusTarget64.y,this.focusTarget64.z),f=!c&&!u&&d>s*1.5,p=f?Math.atan2(-this.focusTarget64.z,-this.focusTarget64.x):this.cinematicStartAz,m;m=f?p+.78+1.28*Math.sin(n*.21+.18)+.34*Math.sin(n*.42-.55):this.cinematicStartAz+n*.18+.2*Math.sin(n*.28);let h=m-this.targetAzimuth;for(;h>Math.PI;)h-=Math.PI*2;for(;h<-Math.PI;)h+=Math.PI*2;this.targetAzimuth+=h*o;let g;g=u?1.43+.16*Math.sin(n*.2+.2):l>1.2?1.32+.34*Math.sin(n*.22+.45)-.08*Math.cos(n*.44):c?1.38+.26*Math.sin(n*.19):1.36+.34*Math.sin(n*.2+.35)+.09*Math.cos(n*.38),g=K(g,.55,Math.PI-.55),this.targetPolar+=(g-this.targetPolar)*o;let _,v;u?(_=s*4.1,v=s*7.8):c?(_=s*3.1,v=s*6):l>1.2?(_=s*Math.max(2.95,l*1.4),v=s*Math.max(5.4,l*2.38)):(_=s*2.18,v=s*4.35);let y=Math.max(this.minDistance*1.12,s*1.22),b=Math.max(y*1.4,Math.min(this.maxDistance*.9,v));_=K(_,y,b),v=K(v,_,b);let x=K(.5-.38*Math.cos(n*.27+.65)-.14*Math.sin(n*.135),0,1),S=Math.exp(Math.log(_)+(Math.log(v)-Math.log(_))*x),C=Math.log(Math.max(1e-5,this.targetDistance)),w=Math.log(Math.max(1e-5,S));this.targetDistance=Math.exp(C+(w-C)*o);let T=Math.sin(this.currentPolar),E=Math.cos(this.currentPolar),D=Math.cos(this.currentAzimuth),O=Math.sin(this.currentAzimuth),k=O,A=-D,j=-E*D,M=T,N=-E*O,ee=s*(u?.6:l>1.2?.56:.44)*(1.12-.35*x)*i,te=Math.sin(n*.23+.85)*ee,P=Math.cos(n*.27-.35)*ee*.34,F=k*te+j*P,ne=M*P,re=A*te+N*P,ie=1-Math.exp(-2.1*e);this.focusPanOffset64.x+=(F-this.focusPanOffset64.x)*ie,this.focusPanOffset64.y+=(ne-this.focusPanOffset64.y)*ie,this.focusPanOffset64.z+=(re-this.focusPanOffset64.z)*ie}cancelWarpSmoothly(){this.warp.active&&(this.warp.active=!1,this.targetDistance=this.currentDistance,this.targetPolar=this.currentPolar,this.targetAzimuth=this.currentAzimuth,this.freeCamActive||(this.getFocusedWorld64(this.focusTarget64),this.lookOffset64.x=this.currentLookAt64.x-this.focusTarget64.x,this.lookOffset64.y=this.currentLookAt64.y-this.focusTarget64.y,this.lookOffset64.z=this.currentLookAt64.z-this.focusTarget64.z))}enterFreeCamFromCurrent(){this.isFreeFlightSystem()&&(this.freeCamActive||(this.freeCamActive=!0,this.lookOffset64.x=0,this.lookOffset64.y=0,this.lookOffset64.z=0,this.focusPanOffset64.x=0,this.focusPanOffset64.y=0,this.focusPanOffset64.z=0,this.freeTarget64.x=this.currentLookAt64.x,this.freeTarget64.y=this.currentLookAt64.y,this.freeTarget64.z=this.currentLookAt64.z,this.minDistance=this.starSystem===`solar`?Da:.35,this.maxDistance=this.activeUniverse===`starwars`?be:P,this.focusId!==`system`&&(this.focusId=`system`,this.onFocusChange?.(`system`))))}lockOntoSolarBodySmoothly(e){if(this.starSystem!==`solar`)return;let t=this.planetById.get(e);if(t){this.ensurePlanetMoonsLoaded(t);let n=t.spec.sceneRadius,r=t.shapeMaxExtent,i=t.spec.rings?.style===`saturn`,a=t.spec.rings?.style===`haumea`||t.spec.rings?.style===`chariklo`||t.spec.rings?.style===`quaoar`,o=On[e];this.minDistance=o?n*(1+o.minAltRatio):n*Math.max(i?1.42:a?1.95:1.18,r*1.24);let s=t.moons.reduce((e,t)=>Math.max(e,t.spec.orbitSceneUnits),0);this.maxDistance=Math.max(n*160,s*3.2,60)}else{let t=this.moonById.get(e);if(t){this.ensureMoonTextureLoaded(t),this.ensurePlanetMoonsLoaded(t.parentNode);let n=t.spec.sceneRadius,r=On[e];this.minDistance=r?n*(1+r.minAltRatio):n*(t.spec.irregularity>0?1.95:1.75),this.maxDistance=Math.max(n*400,t.parentNode.spec.sceneRadius*60,t.spec.orbitSceneUnits*3.2)}else return}this.warp.active=!1,this.freeCamActive=!1,this.freeVel64.x=0,this.freeVel64.y=0,this.freeVel64.z=0,this.focusId=e,this.getFocusedWorld64(this.focusTarget64),this.lookOffset64.x=this.currentLookAt64.x-this.focusTarget64.x,this.lookOffset64.y=this.currentLookAt64.y-this.focusTarget64.y,this.lookOffset64.z=this.currentLookAt64.z-this.focusTarget64.z;let n=this.camWorld64.x-this.currentLookAt64.x,r=this.camWorld64.y-this.currentLookAt64.y,i=this.camWorld64.z-this.currentLookAt64.z,a=Math.max(this.minDistance,Math.hypot(n,r,i)),o=K(Math.acos(K(r/Math.max(1e-6,a),-1,1)),.04,Math.PI-.04),s=Math.atan2(i,n);this.currentDistance=a,this.targetDistance=a,this.currentPolar=o,this.targetPolar=o,this.currentAzimuth=s,this.targetAzimuth=s,this.onFocusChange?.(e)}zoomBy(e){if(this.cancelWarpSmoothly(),this.sizeCompareActive){let t=this.getSizeCompareDistanceBounds();if(t){this.targetDistance=K(this.targetDistance*e,t.minDist,t.maxDist);return}}let t=this.getFocusedBodyRadius(),n=this.isFocusedStar();if(t>0&&!n){let n=Math.max(1e-7,this.minDistance-t),r=Math.max(n,this.maxDistance-t),i=Math.max(n,this.targetDistance-t)*e;if(this.isFreeFlightSystem()&&e>1&&i>=r*.96){this.enterFreeCamFromCurrent(),this.targetDistance=K(Math.max(this.currentDistance,t+i),this.minDistance,this.maxDistance);return}this.targetDistance=t+K(i,n,r)}else{let r=this.targetDistance*e,i=this.activeUniverse===`starwars`?be:P;if(this.isFreeFlightSystem()&&e>1&&this.focusId!==`system`&&(r>=this.maxDistance*.96||n&&r>=Math.max(t*28,3500))){this.enterFreeCamFromCurrent(),this.targetDistance=K(Math.max(this.currentDistance,r),this.minDistance,i);return}this.targetDistance=K(r,this.minDistance,Math.max(this.maxDistance,this.focusId===`system`?i:this.maxDistance))}}setVenusClouds(e){this.venusCloudsEnabled=e}setPlutoNewHorizons(e){this.plutoNewHorizonsEnabled=e}getFocusedWorld64(e){if(this.isFreeFlightSystem()&&this.freeCamActive)return e.x=this.freeTarget64.x,e.y=this.freeTarget64.y,e.z=this.freeTarget64.z,e;if(this.starSystem===`procedural`)return this.proceduralLayer.getBodyWorld64(this.focusId,e)||(e.x=0,e.y=0,e.z=0),e;if(this.focusId===`system`||this.focusId===`sun`||this.focusId===M.id||this.focusId===Z.id)return e.x=0,e.y=0,e.z=0,e;if(this.starSystem===`solar`&&this.focusId===`voyager1`)return e.x=this.voyagerWorld64.x,e.y=this.voyagerWorld64.y,e.z=this.voyagerWorld64.z,e;if(this.starSystem===`solar`&&this.focusId===`saturn_wormhole`)return e.x=this.wormholeWorld64.x,e.y=this.wormholeWorld64.y,e.z=this.wormholeWorld64.z,e;if(this.starSystem===`solar`&&this.focusId===`jwst`)return e.x=this.jwstWorld64.x,e.y=this.jwstWorld64.y,e.z=this.jwstWorld64.z,e;if(this.starSystem===`gargantua`){let t=this.gargantuaPlanetById.get(this.focusId);if(t)return e.x=t.world64.x,e.y=t.world64.y,e.z=t.world64.z,e}if(this.starSystem===`trappist1`){let t=this.trappistById.get(this.focusId);if(t)return e.x=t.world64.x,e.y=t.world64.y,e.z=t.world64.z,e}if(this.starSystem===`tatoo`){let t=this.tatooStarById.get(this.focusId);if(t)return e.x=t.world64.x,e.y=t.world64.y,e.z=t.world64.z,e;let n=this.tatooPlanetById.get(this.focusId);if(n)return e.x=n.world64.x,e.y=n.world64.y,e.z=n.world64.z,e;let r=this.tatooMoonById.get(this.focusId);if(r)return e.x=r.world64.x,e.y=r.world64.y,e.z=r.world64.z,e}let t=this.planetById.get(this.focusId);if(t)return e.x=t.world64.x,e.y=t.world64.y,e.z=t.world64.z,e;let n=this.moonById.get(this.focusId);return n?(e.x=n.world64.x,e.y=n.world64.y,e.z=n.world64.z,e):(e.x=0,e.y=0,e.z=0,e)}stepOrbits(e){if(this.starSystem===`procedural`)this.proceduralLayer.stepOrbits(e,this.elapsedSec);else if(this.starSystem===`trappist1`){this.trappistStarMesh&&(this.trappistStarMesh.rotation.y+=e*.045),this.trappistStarMat&&(this.trappistStarMat.uniforms.uTime.value=this.elapsedSec),this.trappistCoronaMat&&(this.trappistCoronaMat.uniforms.uTime.value=this.elapsedSec),this.trappistGlareMat&&(this.trappistGlareMat.uniforms.uTime.value=this.elapsedSec);for(let t of this.trappistNodes){let n=1;this.focusId===t.spec.id&&!this.warp.active&&(n=K(((this.currentDistance-t.spec.sceneRadius)/t.spec.sceneRadius-.8)/1.4,.12,1)),t.angle+=t.angularSpeed*e*n;let r=b(t.spec.orbitRadius,t.spec.eccentricity,t.spec.inclinationDeg,t.angle,Ta);t.world64.x=r.x,t.world64.y=r.y,t.world64.z=r.z,t.mesh.rotation.y=Math.atan2(t.world64.z,-t.world64.x),t.spec.styleIndex===5&&(t.material.uniforms.uCloudOffset.value=this.elapsedSec*.0028%1)}}else if(this.starSystem===`tatoo`){let t=(this.focusId===`tatoo_1`||this.focusId===`tatoo_2`)&&!this.warp.active?.35:1;this.tatooBinaryAngle+=Ee*e*t;for(let t of this.tatooStarNodes){let n=t.spec.initialAngle+this.tatooBinaryAngle;t.world64.x=Math.cos(n)*t.spec.binaryOrbitRadius,t.world64.y=0,t.world64.z=Math.sin(n)*t.spec.binaryOrbitRadius,t.starMesh.rotation.y+=e*(t.spec.variant===0?.042:.052),t.starMat.uniforms.uTime.value=this.elapsedSec,t.coronaMat.uniforms.uTime.value=this.elapsedSec,t.glareMat.uniforms.uTime.value=this.elapsedSec}for(let t of this.tatooPlanetNodes){t.angle+=t.angularSpeed*e;let n=b(t.spec.orbitRadius,t.spec.eccentricity,t.spec.inclinationDeg,t.angle,Ta);t.world64.x=n.x,t.world64.y=n.y,t.world64.z=n.z,t.mesh.rotation.y+=t.spinSpeed*e,t.material.uniforms.uCloudOffset.value=this.elapsedSec*.0022%1;for(let n of t.moons){n.angle+=n.angularSpeed*e;let r=b(n.spec.orbitSceneUnits,n.spec.eccentricity,n.spec.inclinationDeg,n.angle,Ta);n.world64.x=t.world64.x+r.x,n.world64.y=t.world64.y+r.y,n.world64.z=t.world64.z+r.z,n.mesh.rotation.y+=n.spinSpeed*e}}}else if(this.starSystem===`gargantua`){this.gargantuaBhMat&&(this.gargantuaBhMat.uniforms.uTime.value=this.elapsedSec);for(let t of this.gargantuaPlanetNodes){t.angle+=t.angularSpeed*e;let n=b(t.spec.orbitRadius,t.spec.eccentricity,t.spec.inclinationDeg,t.angle,Ta);if(t.world64.x=n.x,t.world64.y=n.y,t.world64.z=n.z,t.mesh.rotation.y+=t.spinSpeed*e,t.material.uniforms.uCloudOffset.value=this.elapsedSec*.0026%1,t.shipSpinObjects)for(let n of t.shipSpinObjects)n.obj.rotation.y+=n.speed*e;if(t.shipTimeMats)for(let e of t.shipTimeMats)e.uniforms.uTime.value=this.elapsedSec}}else{this.sunMesh.rotation.y+=e*.024,this.sunMaterial.uniforms.uTime.value=this.elapsedSec,this.sunCoronaMaterial.uniforms.uTime.value=this.elapsedSec,this.sunGlareMaterial.uniforms.uTime.value=this.elapsedSec;for(let e of this.sunAuroraMats)e.uniforms.uTime.value=this.elapsedSec;for(let t of this.planetNodes){t.angle+=t.angularSpeed*e;let n=b(t.spec.orbitRadius,t.spec.eccentricity,t.spec.inclinationDeg,t.angle,Ta);t.world64.x=n.x,t.world64.y=n.y,t.world64.z=n.z;let r=1;if(this.focusId===t.spec.id&&!this.warp.active&&(r=K(((this.currentDistance-t.spec.sceneRadius)/t.spec.sceneRadius-.35)/.65,0,1)),t.mesh.rotation.y+=t.spinSpeed*e*r,t.spec.id===`earth`){t.material.uniforms.uCloudOffset.value=this.elapsedSec*.0022%1;let e=this.focusId===`earth`?K(((this.currentDistance-t.spec.sceneRadius)/t.spec.sceneRadius-.16)/.36,0,1):1;t.material.uniforms.uEarthCloudFade.value=e}else if(t.spec.id===`venus`){let n=+!!this.venusCloudsEnabled;this.venusCloudBlend=pt.damp(this.venusCloudBlend,n,this.isSoftwareGl?18:6.5,e);let r=this.focusId===`venus`?K(((this.currentDistance-t.spec.sceneRadius)/t.spec.sceneRadius-.32)/.45,0,1):1;t.material.uniforms.uVenusCloudBlend.value=this.venusCloudBlend*r,t.material.uniforms.uCloudOffset.value=(1-this.elapsedSec*.0038%1)%1}else if(t.spec.id===`pluto`){let n=+!this.plutoNewHorizonsEnabled;this.plutoClassicBlend=pt.damp(this.plutoClassicBlend,n,this.isSoftwareGl?18:7,e),t.material.uniforms.uPlutoClassicBlend.value=this.plutoClassicBlend}if(t.comaMaterial&&(t.comaMaterial.uniforms.uTime.value=this.elapsedSec),t.tailMaterial&&(t.tailMaterial.uniforms.uTime.value=this.elapsedSec),t.spec.id===`saturn`){this.wormholeAngle+=e*.007;let n=t.spec.sceneRadius*14.5;this.wormholeWorld64.x=t.world64.x+Math.cos(this.wormholeAngle)*n,this.wormholeWorld64.y=t.world64.y+t.spec.sceneRadius*1.45,this.wormholeWorld64.z=t.world64.z+Math.sin(this.wormholeAngle)*n;for(let e of this.wormholeTimeMats)e.uniforms.uTime.value=this.elapsedSec;for(let t of this.wormholeSpinObjects)t.axis===`x`?t.obj.rotation.x+=t.speed*e:t.axis===`z`?t.obj.rotation.z+=t.speed*e:t.obj.rotation.y+=t.speed*e}else if(t.spec.id===`earth`){let e=Math.hypot(t.world64.x,t.world64.y,t.world64.z)||1,n=t.spec.sceneRadius*24,r=Math.sin(this.elapsedSec*.25)*t.spec.sceneRadius*.45;this.jwstWorld64.x=t.world64.x+t.world64.x/e*n,this.jwstWorld64.y=t.world64.y+r,this.jwstWorld64.z=t.world64.z+t.world64.z/e*n}let i=Math.cos(t.tiltRad),a=Math.sin(t.tiltRad);for(let n of t.moons){let r=1;this.focusId===n.spec.id&&!this.warp.active&&(r=K(((this.currentDistance-n.spec.sceneRadius)/n.spec.sceneRadius-.35)/.65,0,1)),n.angle+=n.angularSpeed*e*r;let o=b(n.spec.orbitSceneUnits,n.spec.eccentricity,n.spec.inclinationDeg,n.angle,Ta),s=o.x,c=o.y,l=o.z;n.inParentTiltPlane&&(s=o.x*i-o.y*a,c=o.x*a+o.y*i),n.world64.x=t.world64.x+s,n.world64.y=t.world64.y+c,n.world64.z=t.world64.z+l,xa.setFromAxisAngle(va,n.angle+Math.PI*.5),n.inParentTiltPlane?(ba.setFromAxisAngle(ya,t.tiltRad),n.mesh.quaternion.copy(ba).multiply(xa)):n.mesh.quaternion.copy(xa)}}}}syncFloatingOrigin(e=.016){let t=Math.sin(this.currentPolar),n=Math.cos(this.currentPolar),r=this.currentDistance*t*Math.cos(this.currentAzimuth),i=this.currentDistance*n,a=this.currentDistance*t*Math.sin(this.currentAzimuth),o=this.currentLookAt64.x+r,s=this.currentLookAt64.y+i,c=this.currentLookAt64.z+a;this.camWorld64.x=o,this.camWorld64.y=s,this.camWorld64.z=c;let l=this.isRealCosmicMode(),u=this.isStarWarsMode(),d=this.getFocusedBodyRadius(),f=d>0?Math.max(8e-7,this.currentDistance-d):this.currentDistance,p=this.starSystem===`solar`&&this.currentDistance>563545581.0390834,m=K(f*.14,1e-7,160),h=Math.max(1e7,Math.min(12e9,this.currentDistance*55)),g=m,_=h;if(l||u){let e=Oe*1800,t=Oe*24e3;if(this.starSystem===`trappist1`)e=8e3,t=14e4;else if(this.starSystem===`tatoo`)e=7e5,t=16e6;else if(this.starSystem===`procedural`){let n=this.proceduralLayer.getBodyFocusConfig(`system`)?.targetDist??4e5;e=Math.max(n*3,25e4),t=Math.max(n*32,8e6)}let n=K((Math.log10(Math.max(1,this.currentDistance))-Math.log10(e))/(Math.log10(t)-Math.log10(e)),0,1),r=n*n*(3-2*n);g=Math.exp(Math.log(m)*(1-r)+Math.log(2)*r),_=Math.exp(Math.log(h)*(1-r)+Math.log(6e7)*r)}(Math.abs(this.camera.near-g)/Math.max(1e-7,this.camera.near)>.012||Math.abs(this.camera.far-_)/Math.max(1,this.camera.far)>.012)&&(this.camera.near=g,this.camera.far=_,this.camera.updateProjectionMatrix()),this.camera.position.set(0,0,0),this.camera.lookAt(-r,-i,-a),this.camera.updateMatrixWorld(!0);let v=Math.max(g*20,Math.min(_*.25,1e4)),y=Math.max(g*40,_*.88);this.milkyWayMesh.position.set(0,0,0),this.milkyWayMesh.scale.setScalar(v),this.deepStarPoints.position.set(0,0,0),this.deepStarPoints.scale.setScalar(y);let b=this.currentDistance/L;this.freeCamActive&&l&&!this.warp.active&&b>.5&&Math.hypot(this.freeTarget64.x,this.freeTarget64.y,this.freeTarget64.z)>25e3*L&&(this.rebaseCosmicOrigin([this.activeOriginLy[0]+this.freeTarget64.x/L,this.activeOriginLy[1]+this.freeTarget64.y/L,this.activeOriginLy[2]+this.freeTarget64.z/L]),o=this.camWorld64.x,s=this.camWorld64.y,c=this.camWorld64.z);let x=this.activeOriginLy[0]+o/L,S=this.activeOriginLy[1]+s/L,C=this.activeOriginLy[2]+c/L;if(this.lastRefDistLy=b,l){this.swGalaxyLayer.root.visible=!1;let e=this.cosmicLayer.update(!0,x,S,C,b,this.starSystem===`solar`);if(this.lastGlPerLy=e.glPerLy,this.milkyWayMaterial.uniforms.uIntensity.value=.78*e.skyDomeOpacity*this.starfieldGain,this.deepStarMaterial.uniforms.uIntensity.value=1.12*e.skyDomeOpacity*this.starfieldGain,this.cosmicLayer.consumeLandmarksDirty()&&this.onCosmicLandmarkDefsChange?.(this.cosmicLayer.getLandmarkDefinitions()),this.onCosmicScaleChange){let e=fe(this.currentDistance,this.getActiveLocalSystemName()),t=this.cosmicLayer.getActiveForeignGalaxy(),n=!1;if(t&&b>.5&&b<Math.max(42e4,t.diameterLy*3.2)&&Math.hypot(x-t.posLy[0],S-t.posLy[1],C-t.posLy[2])<Math.max(t.diameterLy*3.2,36e4)&&(e.regionName=t.name,n=!0),!n&&b>4e6&&b<9e8){let t=this.cosmicLayer.getActiveSupercluster();t&&Math.hypot(x-t.posLy[0],S-t.posLy[1],C-t.posLy[2])<Math.max(t.radiusLy*2.5,32e7)&&(e.regionName=t.name)}let r=`${e.regionName}|${e.distanceLabel}`;r!==this.lastCosmicScaleKey&&(this.lastCosmicScaleKey=r,this.onCosmicScaleChange(e))}}else if(u){this.cosmicLayer.root.visible=!1;let e=this.swGalaxyLayer.update(!0,x,S,C,b,this.activeOriginLy);if(this.lastGlPerLy=e.glPerLy,this.milkyWayMaterial.uniforms.uIntensity.value=.78*e.skyDomeOpacity*this.starfieldGain,this.deepStarMaterial.uniforms.uIntensity.value=1.12*e.skyDomeOpacity*this.starfieldGain,this.onStarWarsScaleChange){let e=we(this.activeStarWarsSystemId),t=_e(this.currentDistance,e?.name??`Tatoo System`,e?.region??`Outer Rim`,x,C),n=`${t.regionName}|${t.distanceLabel}`;n!==this.lastSwScaleKey&&(this.lastSwScaleKey=n,this.onStarWarsScaleChange(t))}}else this.cosmicLayer.root.visible=!1,this.swGalaxyLayer.root.visible=!1,this.milkyWayMaterial.uniforms.uIntensity.value=.78*this.starfieldGain,this.deepStarMaterial.uniforms.uIntensity.value=1.12*this.starfieldGain;let w=this.isOriginRebasedAway();if(this.starSystem===`trappist1`){let e=K((Math.log10(Math.max(1,this.currentDistance))-Math.log10(1e4))/(Math.log10(14e4)-Math.log10(1e4)),0,1),t=1-e*e*(3-2*e),n=!w&&this.currentDistance<16e4&&t>.005;if(this.trappistHelioGroup&&(this.trappistHelioGroup.visible=n),!n){for(let e of this.trappistNodes)e.mesh.visible=!1;this.tileLayer.clearActive();return}this.trappistHelioGroup&&this.trappistHelioGroup.position.set(-o,-s,-c);let r=Math.hypot(o,s,c);if(this.trappistGlareMesh){if(t<.01)this.trappistGlareMesh.visible=!1;else{this.trappistGlareMesh.visible=!0;let e=(this.focusId===`system`?K(r*.14,M.sceneRadius*4.5,480):K(M.sceneRadius*3.8+r*.04,M.sceneRadius*3.6,r*.12))*t;this.trappistGlareMesh.scale.set(e,e,1)}}let i=this.focusId===`system`||this.focusId===M.id;for(let e of this.trappistNodes){e.mesh.visible=!0;let n=e.world64.x-o,r=e.world64.y-s,a=e.world64.z-c;e.mesh.position.set(n,r,a);let l=Math.hypot(e.world64.x,e.world64.y,e.world64.z)||1;e.material.uniforms.uSunDir.value.set(-e.world64.x/l,-e.world64.y/l,-e.world64.z/l),e.orbitLine.visible=this.showOrbits&&i&&this.focusId!==e.spec.id&&t>.01,e.orbitLineMat.opacity=(this.focusId===`system`?.3:.16)*t}this.tileLayer.clearActive();return}if(this.starSystem===`tatoo`){let e=K((Math.log10(Math.max(1,this.currentDistance))-Math.log10(9e5))/(Math.log10(18e6)-Math.log10(9e5)),0,1),t=1-e*e*(3-2*e),n=!w&&this.currentDistance<22e6&&t>.005;if(this.tatooHelioGroup&&(this.tatooHelioGroup.visible=n),!n){for(let e of this.tatooStarNodes)e.rootGroup.visible=!1;for(let e of this.tatooPlanetNodes){e.rootGroup.visible=!1;for(let t of e.moons)t.mesh.visible=!1}this.tileLayer.clearActive();return}this.tatooHelioGroup&&this.tatooHelioGroup.position.set(-o,-s,-c);let r=this.tatooStarNodes[0],i=this.tatooStarNodes[1];for(let e of this.tatooStarNodes){e.rootGroup.visible=!0;let n=e.world64.x-o,r=e.world64.y-s,i=e.world64.z-c;e.rootGroup.position.set(n,r,i),e.orbitLine.visible=this.showOrbits&&this.focusId===`system`&&t>.01;let a=Math.hypot(n,r,i);if(t<.01)e.glareMesh.visible=!1;else{e.glareMesh.visible=!0;let n=(this.focusId===`system`?K(a*.12,e.spec.sceneRadius*4.2,48e3):K(e.spec.sceneRadius*3.9+a*.025,e.spec.sceneRadius*3.6,a*.08))*t;e.glareMesh.scale.set(n,n,1)}}let a=this.focusId===`system`||this.focusId===`tatoo_1`||this.focusId===`tatoo_2`,l=this.tatooPlanetById.has(this.focusId)?this.focusId:this.tatooMoonById.get(this.focusId)?.parentNode.spec.id??null;for(let e of this.tatooPlanetNodes){e.rootGroup.visible=!0;let n=e.world64.x-o,u=e.world64.y-s,d=e.world64.z-c;e.rootGroup.position.set(n,u,d);let f=(r?r.world64.x:0)-e.world64.x,p=(r?r.world64.y:0)-e.world64.y,m=(r?r.world64.z:0)-e.world64.z,h=Math.hypot(f,p,m)||1,g=(i?i.world64.x:0)-e.world64.x,_=(i?i.world64.y:0)-e.world64.y,v=(i?i.world64.z:0)-e.world64.z,y=Math.hypot(g,_,v)||1;e.material.uniforms.uSunDir1.value.set(f/h,p/h,m/h),e.material.uniforms.uSunDir2.value.set(g/y,_/y,v/y),e.material.uniforms.uPlanetCenterRel.value.set(n,u,d),e.ringMaterial&&(e.ringMaterial.uniforms.uSunDir1.value.set(f/h,p/h,m/h),e.ringMaterial.uniforms.uSunDir2.value.set(g/y,_/y,v/y),e.ringMaterial.uniforms.uPlanetCenterRel.value.set(n,u,d)),e.iceBoulderMat&&(e.iceBoulderMat.uniforms.uSunDir1.value.set(f/h,p/h,m/h),e.iceBoulderMat.uniforms.uSunDir2.value.set(g/y,_/y,v/y),e.iceBoulderMat.uniforms.uPlanetCenterRel.value.set(n,u,d)),e.iceBoulderRing&&(e.iceBoulderRing.rotation.y=this.elapsedSec*.018),e.orbitLine.visible=this.showOrbits&&a&&l!==e.spec.id&&t>.01,e.orbitLineMat.opacity=(this.focusId===`system`?.3:.14)*t;let b=Math.hypot(n,u,d),x=l===e.spec.id||b<e.spec.sceneRadius*190,S=this.showOrbits&&l===e.spec.id&&(this.focusId!==e.spec.id||this.currentDistance>e.spec.sceneRadius*5.2);for(let n of e.moons){if(!x){n.mesh.visible=!1,n.orbitLine.visible=!1;continue}n.mesh.visible=!0,n.mesh.position.set(n.world64.x-o,n.world64.y-s,n.world64.z-c);let e=(r?r.world64.x:0)-n.world64.x,a=(r?r.world64.y:0)-n.world64.y,l=(r?r.world64.z:0)-n.world64.z,u=Math.hypot(e,a,l)||1,d=(i?i.world64.x:0)-n.world64.x,f=(i?i.world64.y:0)-n.world64.y,p=(i?i.world64.z:0)-n.world64.z,m=Math.hypot(d,f,p)||1;n.material.uniforms.uSunDir1.value.set(e/u,a/u,l/u),n.material.uniforms.uSunDir2.value.set(d/m,f/m,p/m),n.orbitLine.visible=S&&this.focusId!==n.spec.id,n.orbitLineMat.opacity=.24*t}}this.tileLayer.clearActive();return}if(this.starSystem===`gargantua`){let e=!w&&this.currentDistance<14e5,t=K((Math.log10(Math.max(1,this.currentDistance))-Math.log10(18e4))/(Math.log10(14e5)-Math.log10(18e4)),0,1),n=1-t*t*(3-2*t);if(this.gargantuaHelioGroup&&(this.gargantuaHelioGroup.visible=e,this.gargantuaHelioGroup.position.set(-o,-s,-c)),this.gargantuaBhGroup&&(this.gargantuaBhGroup.visible=e,this.gargantuaBhGroup.position.set(-o,-s,-c)),!e){for(let e of this.gargantuaPlanetNodes)e.rootGroup.visible=!1;this.tileLayer.clearActive();return}if(this.gargantuaBhMat&&this.gargantuaBhMat.uniforms.uBhCenterRel.value.set(-o,-s,-c),this.gargantuaBloomMesh&&this.gargantuaBloomMat){let e=Math.hypot(o,s,c),t=this.focusId===`system`?K(e*.28,Z.outerVolumeRadius*1.4,24e3):K(Z.outerVolumeRadius*1.55,Z.outerVolumeRadius*1.1,e*.92);this.gargantuaBloomMesh.scale.set(t,t,1);let r=pt.smoothstep(e,Z.shadowRadius*1.6,Z.shadowRadius*4.5);this.gargantuaBloomMat.uniforms.uIntensity.value=(this.focusId===`system`?.85:.62)*r*n}let r=this.showOrbits&&this.focusId===`system`&&n>.02;for(let e of this.gargantuaPlanetNodes){e.rootGroup.visible=!0;let t=e.world64.x-o,i=e.world64.y-s,a=e.world64.z-c;e.rootGroup.position.set(t,i,a);let l=Math.hypot(e.world64.x,e.world64.y,e.world64.z)||1,u=-e.world64.x/l,d=-e.world64.y/l,f=-e.world64.z/l;if(e.material.uniforms.uLightDir.value.set(u,d,f),e.shipStarDirMats)for(let t of e.shipStarDirMats)t.uniforms.uStarDir.value.set(u,d,f);e.orbitLine.visible=r,e.orbitLineMat.opacity=(e.spec.isSpaceship?.36:.32)*n}this.tileLayer.clearActive();return}if(this.starSystem===`procedural`){let e=this.proceduralLayer.getBodyFocusConfig(`system`)?.targetDist??4e5,t=Math.max(e*4,3e5),n=Math.max(e*40,12e6),r=K((Math.log10(Math.max(1,this.currentDistance))-Math.log10(t))/(Math.log10(n)-Math.log10(t)),0,1),i=w?0:1-r*r*(3-2*r);this.proceduralLayer.syncFloatingOrigin(o,s,c,this.focusId,this.freeCamActive,i),this.tileLayer.clearActive();return}let T=!p&&!w;if(this.heliocentricGroup.visible=T,!T){for(let e of this.planetNodes){e.rootGroup.visible=!1;for(let t of e.moons)t.mesh.visible=!1}this.tileLayer.clearActive(),this.lastProximityBodyId!==null&&(this.lastProximityBodyId=null,this.onProximityZoomableChange?.(null));return}this.heliocentricGroup.position.set(-o,-s,-c);let E=this.currentDistance/Oe,O=K((Math.log10(Math.max(1,E))-Math.log10(1800))/(Math.log10(2e4)-Math.log10(1800)),0,1),k=1-O*O*(3-2*O),A=Math.hypot(o,s,c);if(k<.01)this.sunGlareMesh.visible=!1;else{this.sunGlareMesh.visible=!0;let e=D.sceneRadius*6.35,t=K(A*.115,e,19e4),n=K((A/D.sceneRadius-12)/36,0,1),r=n*n*(3-2*n),i=(e+(t-e)*r)*k;this.sunGlareMesh.scale.set(i,i,1);let a=K(D.sceneRadius*2/Math.max(.001,i),.001,.45),o=K((A/D.sceneRadius-10)/32,0,1);this.sunGlareMaterial.uniforms.uLimbRatio.value=a,this.sunGlareMaterial.uniforms.uFarBlend.value=o*o*(3-2*o)}let j=(1-K((A/D.sceneRadius-22)/48,0,1))*k;for(let e=0;e<this.sunAuroraMats.length;e++){let t=e===0?.82:.52;this.sunAuroraMats[e].uniforms.uIntensity.value=t*j}if(this.voyagerGroup){let e=k>.005;if(this.voyagerGroup.visible=e,e){let e=this.voyagerWorld64.x-o,t=this.voyagerWorld64.y-s,n=this.voyagerWorld64.z-c;this.voyagerGroup.position.set(e,t,n);let r=Math.hypot(this.voyagerWorld64.x,this.voyagerWorld64.y,this.voyagerWorld64.z)||1,i=-this.voyagerWorld64.x/r,a=-this.voyagerWorld64.y/r,l=-this.voyagerWorld64.z/r;for(let e of this.voyagerMaterials)e.uniforms.uSunDir.value.set(i,a,l)}}if(this.wormholeGroup){let e=k>.005;this.wormholeGroup.visible=e,e&&this.wormholeGroup.position.set(this.wormholeWorld64.x-o,this.wormholeWorld64.y-s,this.wormholeWorld64.z-c)}if(this.jwstGroup){let e=k>.005;if(this.jwstGroup.visible=e,e){this.jwstGroup.position.set(this.jwstWorld64.x-o,this.jwstWorld64.y-s,this.jwstWorld64.z-c);let e=Math.hypot(this.jwstWorld64.x,this.jwstWorld64.y,this.jwstWorld64.z)||1,t=-this.jwstWorld64.x/e,n=-this.jwstWorld64.y/e,r=-this.jwstWorld64.z/e,i=Math.atan2(t,r);this.jwstGroup.rotation.set(.32,i+Math.PI,0,`YXZ`);for(let e of this.jwstStarDirMats)e.uniforms.uStarDir.value.set(t,n,r)}}let N=this.planetById.has(this.focusId)?this.focusId:this.moonById.get(this.focusId)?.parentNode.spec.id??null,ee=null,te=5.5,P=this.focusId===`system`||this.focusId===`sun`;for(let e of this.planetNodes){let t=e.world64.x-o,n=e.world64.y-s,r=e.world64.z-c,i=Math.hypot(t,n,r)/Math.max(1e-5,e.spec.sceneRadius);e.orbitLine.visible=this.showOrbits&&P&&N!==e.spec.id&&k>.01;let a=e.spec.bodyClass===`comet`?.16:e.spec.bodyClass===`asteroid`?.095:e.spec.isDwarf?.22:.26;if(e.orbitLineMat.opacity=(this.focusId===`system`?a:a*.58)*k,(e.spec.bodyClass===`asteroid`||e.spec.bodyClass===`comet`)&&N!==e.spec.id&&i>2400){e.rootGroup.visible=!1;for(let t of e.moons)t.mesh.visible=!1,t.orbitLine.visible=!1;continue}e.rootGroup.visible=!0,e.rootGroup.position.set(t,n,r),i<te&&On[e.spec.id]&&(te=i,ee=e.spec.id),!this.warp.active&&(N===e.spec.id||this.freeCamActive&&i<18)&&this.ensurePlanetMoonsLoaded(e);let l=Math.hypot(e.world64.x,e.world64.y,e.world64.z)||1,u=-e.world64.x/l,d=-e.world64.y/l,f=-e.world64.z/l;e.material.uniforms.uSunDir.value.set(u,d,f),e.material.uniforms.uPlanetCenterRel.value.set(t,n,r),e.ringMaterial&&(e.ringMaterial.uniforms.uSunDir.value.set(u,d,f),e.ringMaterial.uniforms.uPlanetCenterRel.value.set(t,n,r)),e.tailGroup&&(ta.set(-u,-d,-f),ta.y<-.999?na.setFromAxisAngle(ya,Math.PI):na.setFromUnitVectors(ra,ta),e.tailGroup.quaternion.copy(na));let p=N===e.spec.id||i<190,m=this.showOrbits&&(N===e.spec.id&&(this.focusId!==e.spec.id||this.currentDistance>e.spec.sceneRadius*5.2)||this.freeCamActive&&i<45&&i>5);for(let i of e.moons){if(!p){i.mesh.visible=!1,i.orbitLine.visible=!1;continue}i.mesh.visible=!0;let e=i.world64.x-o,a=i.world64.y-s,l=i.world64.z-c;i.mesh.position.set(e,a,l);let u=Math.hypot(e,a,l)/Math.max(1e-5,i.spec.sceneRadius);u<te&&On[i.spec.id]&&(te=u,ee=i.spec.id);let d=Math.hypot(i.world64.x,i.world64.y,i.world64.z)||1;i.material.uniforms.uSunDir.value.set(-i.world64.x/d,-i.world64.y/d,-i.world64.z/d),i.material.uniforms.uParentCenterRel.value.set(t,n,r),i.orbitLine.visible=m&&this.focusId!==i.spec.id,i.orbitLineMat.opacity=.22}}let F=On[this.focusId]?this.focusId:ee;F!==this.lastProximityBodyId&&(this.lastProximityBodyId=F,this.onProximityZoomableChange?.(F));let ne=performance.now()-this.lastWheelTimeMs<180;if(!this.warp.active&&F&&On[F]){let t=this.planetById.get(F);if(t){ba.setFromAxisAngle(ya,t.tiltRad),xa.setFromAxisAngle(va,t.mesh.rotation.y),Sa.copy(ba).multiply(xa);let n=Math.hypot(t.world64.x,t.world64.y,t.world64.z)||1;Ca.set(-t.world64.x/n,-t.world64.y/n,-t.world64.z/n),this.tileLayer.update({bodyId:t.spec.id,bodyRadius:t.spec.sceneRadius,bodyWorld64:t.world64,bodyQuat:Sa,camWorld64:this.camWorld64,sunDir:Ca,dt:e,triggerOverride:t.spec.id===`venus`&&this.venusCloudsEnabled?.68:void 0,deferNewTiles:ne})}else{let t=this.moonById.get(F);if(t){let n=Math.hypot(t.world64.x,t.world64.y,t.world64.z)||1;Ca.set(-t.world64.x/n,-t.world64.y/n,-t.world64.z/n),this.tileLayer.update({bodyId:t.spec.id,bodyRadius:t.spec.sceneRadius,bodyWorld64:t.world64,bodyQuat:t.mesh.quaternion,camWorld64:this.camWorld64,sunDir:Ca,dt:e,irregularity:t.spec.irregularity,irregularSeed:t.spec.initialAngle*7.3,deferNewTiles:ne})}else this.tileLayer.clearActive()}}else this.tileLayer.clearActive()}tryPlaceLabel(e,t,n=68,r=20){for(let i=0;i<this.placedLabels.length;i++){let a=this.placedLabels[i];if(Math.abs(a.x-e)<n&&Math.abs(a.y-t)<r)return!1}return this.placedLabels.push({x:e,y:t}),!0}pushOccluder(e,t,n,r,i,a,o,s){let c=Math.hypot(t,n,r);if(c<=1e-6)return;$.set(t,n,r).project(this.camera);let l=$.z<1&&$.z>-1,u=($.x*.5+.5)*a,d=(-$.y*.5+.5)*o,f=Math.min(.99,i/c),p=f/Math.sqrt(Math.max(1e-6,1-f*f))*s;this.occluders.push({id:e,rx:t,ry:n,rz:r,dist:c,radius:i,sx:u,sy:d,rPx:p,inFront:l})}isMarkerOccluded3D(e,t,n,r){for(let i=0;i<this.occluders.length;i++){let a=this.occluders[i];if(a.id!==e&&C(t,n,r,a.rx,a.ry,a.rz,a.radius*1.02))return!0}return!1}doesLabelOverlapCloserBody(e,t,n,r){let i=n-6,a=n+96,o=r-11,s=r+11;for(let n=0;n<this.occluders.length;n++){let r=this.occluders[n];if(!r.inFront||r.id===e||r.dist>=t||r.rPx<7)continue;let c=K(r.sx,i,a),l=K(r.sy,o,s),u=r.sx-c,d=r.sy-l,f=r.rPx+4;if(u*u+d*d<f*f)return!0}return!1}projectMarkers(){if(!this.onMarkersUpdate)return;if(!this.showLabels){if(this.hadLocalMarkers){for(let e=0;e<this.markersBuffer.length;e++){let t=this.markersBuffer[e];t.visible=!1,t.showLabel=!1,t.opacity=0,t.isFocused=!1}this.onMarkersUpdate(this.markersBuffer),this.hadLocalMarkers=!1}if(this.hadCosmicLandmarks&&this.onCosmicLandmarksUpdate){let e=this.cosmicLayer.projectLandmarks(!1,this.camera,0,0,0,0,1,this.viewportW,this.viewportH,this.starSystem);this.lastCosmicLandmarks=e,this.onCosmicLandmarksUpdate(e),this.hadCosmicLandmarks=!1}if(this.hadSwLandmarks&&this.onStarWarsLandmarksUpdate){let e=this.swGalaxyLayer.projectLandmarks(!1,this.camera,0,0,0,0,1,this.viewportW,this.viewportH,this.activeStarWarsSystemId);this.lastSwLandmarks=e,this.onStarWarsLandmarksUpdate(e),this.hadSwLandmarks=!1}this.hadProcMarkers&&this.onProcMarkersUpdate&&(this.onProcMarkersUpdate([]),this.hadProcMarkers=!1);return}let e=this.viewportW,t=this.viewportH,n=this.camWorld64.x,r=this.camWorld64.y,i=this.camWorld64.z,a=t*.5/Math.tan(this.camera.fov*Math.PI/360);this.placedLabels.length=0,this.occluders.length=0;for(let e=0;e<this.markersBuffer.length;e++){let t=this.markersBuffer[e];t.visible=!1,t.showLabel=!1,t.opacity=0,t.isFocused=!1}let o=this.isRealCosmicMode(),s=this.isStarWarsMode(),c=this.activeOriginLy[0]+n/L,l=this.activeOriginLy[1]+r/L,u=this.activeOriginLy[2]+i/L;if(this.onCosmicLandmarksUpdate){let n=o&&this.lastRefDistLy>=.18;if(n||this.hadCosmicLandmarks){let r=this.cosmicLayer.projectLandmarks(o,this.camera,c,l,u,this.lastRefDistLy,this.lastGlPerLy,e,t,this.starSystem);this.lastCosmicLandmarks=r,this.onCosmicLandmarksUpdate(r),this.hadCosmicLandmarks=n}}if(this.onStarWarsLandmarksUpdate){let n=s&&this.lastRefDistLy>=.18;if(n||this.hadSwLandmarks){let r=this.swGalaxyLayer.projectLandmarks(s,this.camera,c,l,u,this.lastRefDistLy,this.lastGlPerLy,e,t,this.activeStarWarsSystemId);this.lastSwLandmarks=r,this.onStarWarsLandmarksUpdate(r),this.hadSwLandmarks=n}}if(this.starSystem===`procedural`){this.hadLocalMarkers&&=(this.onMarkersUpdate(this.markersBuffer),!1);let a=this.proceduralLayer.getBodyFocusConfig(`system`)?.targetDist??4e5;if(this.currentDistance>Math.max(a*18,4e6)){this.hadProcMarkers&&=(this.onProcMarkersUpdate?.([]),!1);return}if(this.onProcMarkersUpdate){let a=this.proceduralLayer.projectMarkers(this.camera,n,r,i,this.focusId,e,t);this.onProcMarkersUpdate(a),this.hadProcMarkers=!0}return}if(this.hadProcMarkers&&this.onProcMarkersUpdate&&(this.onProcMarkersUpdate([]),this.hadProcMarkers=!1),this.hadLocalMarkers=!0,this.starSystem===`trappist1`){if(this.currentDistance>9e4){this.onMarkersUpdate(this.markersBuffer);return}this.pushOccluder(M.id,-n,-r,-i,M.sceneRadius,e,t,a);for(let o of this.trappistNodes)this.pushOccluder(o.spec.id,o.world64.x-n,o.world64.y-r,o.world64.z-i,o.spec.sceneRadius,e,t,a);let o=this.getFocusedBodyRadius(),s=o>0&&this.focusId!==M.id&&this.currentDistance<o*2.2;{let a=this.markersBuffer[this.markerIndexById.get(M.id)];$.set(-n,-r,-i).project(this.camera);let o=$.z<1&&$.z>-1,s=($.x*.5+.5)*e,c=(-$.y*.5+.5)*t,l=Math.hypot(n,r,i),u=this.isMarkerOccluded3D(M.id,-n,-r,-i),d=o&&!u&&this.focusId===`system`&&l>120&&s>20&&s<e-20&&c>20&&c<t-64;a.x=s,a.y=c,a.isFocused=this.focusId===M.id,a.visible=d,a.showLabel=d&&!this.doesLabelOverlapCloserBody(M.id,l,s,c),a.opacity=d?.94:0,a.showLabel&&this.placedLabels.push({x:s,y:c})}for(let a=this.trappistNodes.length-1;a>=0;a--){let o=this.trappistNodes[a],c=this.markersBuffer[this.markerIndexById.get(o.spec.id)],l=o.world64.x-n,u=o.world64.y-r,d=o.world64.z-i;$.set(l,u,d).project(this.camera);let f=$.z<1&&$.z>-1,p=($.x*.5+.5)*e,m=(-$.y*.5+.5)*t,h=Math.hypot(l,u,d),g=o.spec.sceneRadius/Math.max(1e-4,h)*t,_=p>16&&p<e-16&&m>16&&m<t-64,v=this.isMarkerOccluded3D(o.spec.id,l,u,d),y=!s&&!v&&f&&_&&(this.focusId===`system`||this.focusId!==o.spec.id&&g<34);c.x=p,c.y=m,c.isFocused=this.focusId===o.spec.id,c.visible=y,c.showLabel=y&&!this.doesLabelOverlapCloserBody(o.spec.id,h,p,m)&&this.tryPlaceLabel(p,m,84,24),c.opacity=y?K(1.15-g/44,.35,.96):0}this.onMarkersUpdate(this.markersBuffer);return}if(this.starSystem===`tatoo`){if(this.currentDistance>12e6){this.onMarkersUpdate(this.markersBuffer);return}for(let o of this.tatooStarNodes)this.pushOccluder(o.spec.id,o.world64.x-n,o.world64.y-r,o.world64.z-i,o.spec.sceneRadius,e,t,a);for(let o of this.tatooPlanetNodes){this.pushOccluder(o.spec.id,o.world64.x-n,o.world64.y-r,o.world64.z-i,o.spec.sceneRadius,e,t,a);for(let s of o.moons)this.pushOccluder(s.spec.id,s.world64.x-n,s.world64.y-r,s.world64.z-i,s.spec.sceneRadius,e,t,a)}let o=this.getFocusedBodyRadius(),s=o>0&&!this.isFocusedStar()&&this.currentDistance<o*2.2,c=this.tatooPlanetById.has(this.focusId)?this.focusId:this.tatooMoonById.get(this.focusId)?.parentNode.spec.id??null;for(let a=this.tatooPlanetNodes.length-1;a>=0;a--){let o=this.tatooPlanetNodes[a],l=this.markersBuffer[this.markerIndexById.get(o.spec.id)],u=o.world64.x-n,d=o.world64.y-r,f=o.world64.z-i;$.set(u,d,f).project(this.camera);let p=$.z<1&&$.z>-1,m=($.x*.5+.5)*e,h=(-$.y*.5+.5)*t,g=Math.hypot(u,d,f),_=o.spec.sceneRadius/Math.max(1e-4,g)*t,v=m>16&&m<e-16&&h>16&&h<t-64,y=this.isMarkerOccluded3D(o.spec.id,u,d,f),b=!s&&!y&&p&&v&&(this.focusId===`system`||this.focusId!==o.spec.id&&_<34);l.x=m,l.y=h,l.isFocused=this.focusId===o.spec.id,l.visible=b,l.showLabel=b&&!this.doesLabelOverlapCloserBody(o.spec.id,g,m,h)&&this.tryPlaceLabel(m,h,80,22),l.opacity=b?K(1.15-_/44,.35,.96):0;let x=!s&&c===o.spec.id;for(let a of o.moons){let o=this.markersBuffer[this.markerIndexById.get(a.spec.id)];if(!x||this.focusId===a.spec.id)continue;let s=a.world64.x-n,c=a.world64.y-r,l=a.world64.z-i;$.set(s,c,l).project(this.camera);let u=$.z<1&&$.z>-1,d=($.x*.5+.5)*e,f=(-$.y*.5+.5)*t,p=Math.hypot(s,c,l),m=a.spec.sceneRadius/Math.max(1e-4,p)*t,h=d>16&&d<e-16&&f>16&&f<t-64,g=this.isMarkerOccluded3D(a.spec.id,s,c,l),_=u&&h&&!g&&m<46;o.x=d,o.y=f,o.visible=_,o.showLabel=_&&!this.doesLabelOverlapCloserBody(a.spec.id,p,d,f)&&this.tryPlaceLabel(d,f,68,20),o.opacity=_?K(1-m/56,.35,.92):0}}for(let a of this.tatooStarNodes){let o=this.markersBuffer[this.markerIndexById.get(a.spec.id)],c=a.world64.x-n,l=a.world64.y-r,u=a.world64.z-i;$.set(c,l,u).project(this.camera);let d=$.z<1&&$.z>-1,f=($.x*.5+.5)*e,p=(-$.y*.5+.5)*t,m=Math.hypot(c,l,u),h=this.isMarkerOccluded3D(a.spec.id,c,l,u),g=!s&&!h&&d&&this.focusId!==a.spec.id&&m>a.spec.sceneRadius*5&&f>20&&f<e-20&&p>20&&p<t-64;o.x=f,o.y=p,o.isFocused=this.focusId===a.spec.id,o.visible=g,o.showLabel=g&&!this.doesLabelOverlapCloserBody(a.spec.id,m,f,p)&&this.tryPlaceLabel(f,p,76,22),o.opacity=g?.94:0}this.onMarkersUpdate(this.markersBuffer);return}if(this.starSystem===`gargantua`){if(this.currentDistance>9e5){this.onMarkersUpdate(this.markersBuffer);return}this.pushOccluder(Z.id,-n,-r,-i,Z.shadowRadius,e,t,a);for(let o of this.gargantuaPlanetNodes)this.pushOccluder(o.spec.id,o.world64.x-n,o.world64.y-r,o.world64.z-i,o.spec.sceneRadius,e,t,a);let o=this.getFocusedBodyRadius(),s=o>0&&!this.isFocusedStar()&&this.currentDistance<o*2.2;for(let a=this.gargantuaPlanetNodes.length-1;a>=0;a--){let o=this.gargantuaPlanetNodes[a],c=this.markersBuffer[this.markerIndexById.get(o.spec.id)],l=o.world64.x-n,u=o.world64.y-r,d=o.world64.z-i;$.set(l,u,d).project(this.camera);let f=$.z<1&&$.z>-1,p=($.x*.5+.5)*e,m=(-$.y*.5+.5)*t,h=Math.hypot(l,u,d),g=o.spec.sceneRadius/Math.max(1e-4,h)*t,_=p>16&&p<e-16&&m>16&&m<t-64,v=this.isMarkerOccluded3D(o.spec.id,l,u,d),y=!s&&!v&&f&&_&&this.focusId!==Z.id&&(this.focusId===`system`||this.focusId!==o.spec.id&&g<34);c.x=p,c.y=m,c.isFocused=this.focusId===o.spec.id,c.visible=y,c.showLabel=y&&!this.doesLabelOverlapCloserBody(o.spec.id,h,p,m)&&this.tryPlaceLabel(p,m,96,22),c.opacity=y?K(1.15-g/44,.35,.96):0}{let a=this.markersBuffer[this.markerIndexById.get(Z.id)];$.set(-n,-r,-i).project(this.camera);let o=$.z<1&&$.z>-1,c=($.x*.5+.5)*e,l=(-$.y*.5+.5)*t,u=Math.hypot(n,r,i),d=this.isMarkerOccluded3D(Z.id,-n,-r,-i),f=!s&&!d&&o&&this.focusId!==Z.id&&u>Z.outerVolumeRadius*1.6&&c>20&&c<e-20&&l>20&&l<t-64;a.x=c,a.y=l,a.isFocused=this.focusId===Z.id,a.visible=f,a.showLabel=f&&!this.doesLabelOverlapCloserBody(Z.id,u,c,l)&&this.tryPlaceLabel(c,l,90,22),a.opacity=f?.94:0}this.onMarkersUpdate(this.markersBuffer);return}if(this.currentDistance>105664796.44482812){this.onMarkersUpdate(this.markersBuffer);return}let d=this.planetById.has(this.focusId)?this.focusId:this.moonById.get(this.focusId)?.parentNode.spec.id??null;this.pushOccluder(`sun`,-n,-r,-i,D.sceneRadius,e,t,a);for(let o of this.planetNodes)if(this.pushOccluder(o.spec.id,o.world64.x-n,o.world64.y-r,o.world64.z-i,o.spec.sceneRadius,e,t,a),d===o.spec.id)for(let s of o.moons)this.pushOccluder(s.spec.id,s.world64.x-n,s.world64.y-r,s.world64.z-i,s.spec.sceneRadius,e,t,a);{let a=this.markersBuffer[this.markerIndexById.get(`sun`)];$.set(-n,-r,-i).project(this.camera);let o=$.z<1&&$.z>-1,s=($.x*.5+.5)*e,c=(-$.y*.5+.5)*t,l=Math.hypot(n,r,i),u=this.isMarkerOccluded3D(`sun`,-n,-r,-i),d=o&&!u&&this.focusId===`system`&&l>800&&s>20&&s<e-20&&c>20&&c<t-64;a.x=s,a.y=c,a.isFocused=this.focusId===`sun`,a.visible=d,a.showLabel=d&&!this.doesLabelOverlapCloserBody(`sun`,l,s,c),a.opacity=d?.92:0,a.showLabel&&this.placedLabels.push({x:s,y:c})}let f=this.getFocusedBodyRadius(),p=f>0&&this.focusId!==`sun`&&this.currentDistance<f*2.8,m=this.planetTierOrder;for(let a=0;a<m.length;a++){let o=m[a],s=this.markersBuffer[this.markerIndexById.get(o.spec.id)],c=o.world64.x-n,l=o.world64.y-r,u=o.world64.z-i;$.set(c,l,u).project(this.camera);let f=$.z<1&&$.z>-1,h=($.x*.5+.5)*e,g=(-$.y*.5+.5)*t,_=Math.hypot(c,l,u),v=o.spec.sceneRadius/Math.max(1e-6,_)*t,y=h>16&&h<e-16&&g>16&&g<t-64,b=this.isMarkerOccluded3D(o.spec.id,c,l,u),x=o.spec.bodyClass===`asteroid`||o.spec.bodyClass===`comet`,S=!x||_<610507.7127923403||this.focusId===o.spec.id,C=!p&&!b&&f&&y&&S&&(this.focusId===`system`||this.focusId!==o.spec.id&&v<34);s.x=h,s.y=g,s.isFocused=this.focusId===o.spec.id,s.visible=C,s.showLabel=C&&!this.doesLabelOverlapCloserBody(o.spec.id,_,h,g)&&this.tryPlaceLabel(h,g,x?88:74,24),s.opacity=C?K((1.15-v/44)*(x?.78:1),.3,.96):0;let w=!p&&d===o.spec.id;for(let a of o.moons){let o=this.markersBuffer[this.markerIndexById.get(a.spec.id)];if(!w||this.focusId===a.spec.id){o.visible=!1,o.showLabel=!1,o.opacity=0,o.isFocused=this.focusId===a.spec.id;continue}let s=a.world64.x-n,c=a.world64.y-r,l=a.world64.z-i;$.set(s,c,l).project(this.camera);let u=$.z<1&&$.z>-1,d=($.x*.5+.5)*e,f=(-$.y*.5+.5)*t,p=Math.hypot(s,c,l),m=a.spec.sceneRadius/Math.max(1e-5,p)*t,h=d>24&&d<e-24&&f>24&&f<t-64,g=this.isMarkerOccluded3D(a.spec.id,s,c,l),_=u&&!g&&h&&m<48;o.x=d,o.y=f,o.isFocused=!1,o.visible=_,o.showLabel=_&&!this.doesLabelOverlapCloserBody(a.spec.id,p,d,f)&&this.tryPlaceLabel(d,f,58,18),o.opacity=_?.86:0}}let h=this.markerIndexById.get(`voyager1`);if(h!==void 0){let a=this.markersBuffer[h],o=this.voyagerWorld64.x-n,s=this.voyagerWorld64.y-r,c=this.voyagerWorld64.z-i;$.set(o,s,c).project(this.camera);let l=$.z<1&&$.z>-1,u=($.x*.5+.5)*e,d=(-$.y*.5+.5)*t,f=u>24&&u<e-24&&d>24&&d<t-64,m=this.currentDistance>1127091.1620781666&&this.currentDistance<51658344.92858264,g=l&&f&&!p&&(m||this.focusId===`voyager1`&&this.currentDistance>this.VOYAGER_RADIUS*14);a.x=u,a.y=d,a.isFocused=this.focusId===`voyager1`,a.visible=g,a.showLabel=g&&this.tryPlaceLabel(u,d,76,20),a.opacity=g?.78:0}let g=this.markerIndexById.get(`saturn_wormhole`);if(g!==void 0){let a=this.markersBuffer[g],o=this.wormholeWorld64.x-n,s=this.wormholeWorld64.y-r,c=this.wormholeWorld64.z-i,l=Math.hypot(o,s,c);$.set(o,s,c).project(this.camera);let u=$.z<1&&$.z>-1,d=($.x*.5+.5)*e,f=(-$.y*.5+.5)*t,m=d>24&&d<e-24&&f>24&&f<t-64,h=l<this.WORMHOLE_RADIUS*14&&l>this.WORMHOLE_RADIUS*2.4,_=this.focusId===`saturn_wormhole`&&this.currentDistance>this.WORMHOLE_RADIUS*2.4,v=u&&m&&!p&&(h||_);a.x=d,a.y=f,a.isFocused=this.focusId===`saturn_wormhole`,a.visible=v,a.showLabel=v&&this.tryPlaceLabel(d,f,96,20),a.opacity=v?.82:0}let _=this.markerIndexById.get(`jwst`);if(_!==void 0){let a=this.markersBuffer[_],o=this.jwstWorld64.x-n,s=this.jwstWorld64.y-r,c=this.jwstWorld64.z-i;$.set(o,s,c).project(this.camera);let l=$.z<1&&$.z>-1,u=($.x*.5+.5)*e,d=(-$.y*.5+.5)*t,f=u>24&&u<e-24&&d>24&&d<t-64,m=l&&f&&!p&&(this.focusId===`earth`&&this.currentDistance>16||this.focusId===`jwst`&&this.currentDistance>this.JWST_RADIUS*12);a.x=u,a.y=d,a.isFocused=this.focusId===`jwst`,a.visible=m,a.showLabel=m&&this.tryPlaceLabel(u,d,92,20),a.opacity=m?.82:0}this.onMarkersUpdate(this.markersBuffer)}buildVoyagerProbe(){let e=new z,t=this.VOYAGER_RADIUS,n=(e,t,n,r=0)=>{let i=new R({uniforms:{uSunDir:{value:new V(-1,0,0)},uBaseColor:{value:new V(e[0],e[1],e[2])},uSpecColor:{value:new V(t[0],t[1],t[2])},uMetalness:{value:n},uGrooves:{value:r}},vertexShader:`
          varying vec3 vNormalW;
          varying vec3 vViewDir;
          varying vec2 vUv;
          void main() {
            vUv = uv;
            vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
            vNormalW = normalize(mat3(modelMatrix) * normal);
            vViewDir = normalize(-mvPos.xyz);
            gl_Position = projectionMatrix * mvPos;
          }
        `,fragmentShader:`
          uniform vec3 uSunDir;
          uniform vec3 uBaseColor;
          uniform vec3 uSpecColor;
          uniform float uMetalness;
          uniform float uGrooves;
          varying vec3 vNormalW;
          varying vec3 vViewDir;
          varying vec2 vUv;
          void main() {
            vec3 N = normalize(gl_FrontFacing ? vNormalW : -vNormalW);
            vec3 L = normalize(uSunDir);
            vec3 V = normalize(vViewDir);
            float ndl = max(dot(N, L), 0.0);
            vec3 H = normalize(L + V);
            float specPow = mix(16.0, 64.0, uMetalness);
            float spec = pow(max(dot(N, H), 0.0), specPow) * mix(0.22, 1.15, uMetalness);
            float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.24;
            float grooveMod = 1.0;
            if (uGrooves > 0.5) {
              float r = length(vUv - vec2(0.5)) * 2.0;
              grooveMod = 0.82 + 0.18 * sin(r * 58.0);
            }
            vec3 ambient = uBaseColor * 0.24;
            vec3 diff = uBaseColor * grooveMod * (0.16 + 0.92 * ndl);
            vec3 col = ambient + diff + uSpecColor * spec + uSpecColor * rim;
            gl_FragColor = vec4(col, 1.0);
          }
        `,side:2});return this.ownedMaterials.push(i),this.voyagerMaterials.push(i),i},r=n([.92,.91,.88],[1,.98,.94],.25),i=n([.86,.68,.24],[1,.88,.52],.85),a=n([.96,.78,.26],[1,.94,.64],.96,1),o=n([.24,.26,.3],[.7,.74,.82],.65),s=[];for(let e=0;e<=14;e++){let n=e/14,r=n*t*.92,i=n*n*t*.28;s.push(new He(r,i))}let c=new ze(s,32);c.rotateX(Math.PI*.5),this.ownedGeometries.push(c);let l=new U(c,r);l.position.z=t*.16,e.add(l);let u=new Ne(t*.12,t*.15,t*.08,16);u.rotateX(Math.PI*.5),this.ownedGeometries.push(u);let d=new U(u,o);d.position.z=t*.64,e.add(d);let f=new Ne(t*.014,t*.014,t*.56,6);this.ownedGeometries.push(f);for(let n=0;n<3;n++){let r=n/3*Math.PI*2,i=new U(f,o);i.position.set(Math.cos(r)*t*.32,Math.sin(r)*t*.32,t*.44),i.lookAt(0,0,t*.64),i.rotateX(Math.PI*.5),e.add(i)}let p=new Ne(t*.42,t*.42,t*.3,10);p.rotateX(Math.PI*.5),this.ownedGeometries.push(p);let m=new U(p,i);m.position.z=-t*.04,e.add(m);let h=new Ne(t*.11,t*.11,t*.024,24);h.rotateZ(Math.PI*.5),this.ownedGeometries.push(h);let g=new U(h,a);g.position.set(t*.43,0,-t*.04),e.add(g);let _=new Ne(t*.022,t*.032,t*2.4,6);_.rotateZ(Math.PI*.5),this.ownedGeometries.push(_);let v=new U(_,o);v.position.set(-t*1.45,t*.08,-t*.12),e.add(v);let y=new Ne(t*.075,t*.075,t*.95,10);this.ownedGeometries.push(y);let b=new U(y,o);b.position.set(t*.52,-t*.56,-t*.14),b.rotation.z=.68,e.add(b);let x=new Ne(t*.009,t*.012,t*1.9,5);this.ownedGeometries.push(x);let S=new U(x,r);S.position.set(t*.58,t*.72,-t*.24),S.rotation.z=-.62,e.add(S);let C=new U(x,r);C.position.set(-t*.36,-t*.82,-t*.24),C.rotation.z=2.68,e.add(C);let w=new V(-this.voyagerWorld64.x,-this.voyagerWorld64.y,-this.voyagerWorld64.z).normalize();return e.lookAt(w),e}handleCanvasClick(e,t){let n=this.renderer.domElement.getBoundingClientRect(),r=e-n.left,i=t-n.top,a=this.camWorld64.x,o=this.camWorld64.y,s=this.camWorld64.z;if(this.lastRefDistLy>.35){let e=this.activeOriginLy[0]+a/L,t=this.activeOriginLy[1]+o/L,c=this.activeOriginLy[2]+s/L;if(this.isRealCosmicMode()){let a=this.cosmicLayer.findNearestUnlabeledStarOnScreen(this.camera,r,i,n.width,n.height,e,t,c,this.lastRefDistLy,this.lastGlPerLy,28);if(a){let e=this.cosmicLayer.pinUnlabeledStar(a);if(e){this.focusCosmicLandmark(e);return}}let o=this.cosmicLayer.findNearestUnlabeledGalaxyOnScreen(this.camera,r,i,n.width,n.height,e,t,c,this.lastRefDistLy,this.lastGlPerLy,36);if(o){let e=this.cosmicLayer.pinUnlabeledGalaxy(o);if(e){this.focusCosmicLandmark(e);return}}let s=this.cosmicLayer.findNearestUnlabeledClusterOnScreen(this.camera,r,i,n.width,n.height,e,t,c,this.lastRefDistLy,this.lastGlPerLy,38);if(s){let e=this.cosmicLayer.pinUnlabeledCluster(s);if(e){this.focusCosmicLandmark(e);return}}}else if(this.isStarWarsMode()){let a=this.swGalaxyLayer.findNearestUnlabeledStarOnScreen(this.camera,r,i,n.width,n.height,e,t,c,this.lastRefDistLy,this.lastGlPerLy,28);if(a){let e=this.swGalaxyLayer.pinUnlabeledStar(a);if(e){this.focusStarWarsLandmark(e);return}}}}let c=null,l=32,u=(e,t,u,d,f)=>{let p=t-a,m=u-o,h=d-s;if(_a.set(p,m,h).project(this.camera),_a.z<=-1||_a.z>=1)return;let g=(_a.x*.5+.5)*n.width,_=(-_a.y*.5+.5)*n.height,v=K(f/Math.max(1e-4,Math.hypot(p,m,h))*n.height*1.15,16,140),y=Math.hypot(g-r,_-i);y<=v&&y<l+v*.4&&(l=y,c=e)};if(this.starSystem===`procedural`){let e=this.proceduralLayer.findBodyUnderCursor(r,i,this.camera,a,o,s,n.width,n.height,46);e&&e.id!==this.focusId&&this.focusBody(e.id);return}if(this.starSystem===`trappist1`){for(let e of this.trappistNodes)e.spec.id!==this.focusId&&u(e.spec.id,e.world64.x,e.world64.y,e.world64.z,e.spec.sceneRadius);!c&&this.focusId!==M.id&&u(M.id,0,0,0,M.sceneRadius),c&&this.focusBody(c);return}if(this.starSystem===`tatoo`){let e=this.tatooPlanetById.has(this.focusId)?this.focusId:this.tatooMoonById.get(this.focusId)?.parentNode.spec.id??null;if(e){let t=this.tatooPlanetById.get(e);if(t)for(let e of t.moons)e.spec.id!==this.focusId&&u(e.spec.id,e.world64.x,e.world64.y,e.world64.z,e.spec.sceneRadius)}if(!c)for(let e of this.tatooPlanetNodes)e.spec.id!==this.focusId&&u(e.spec.id,e.world64.x,e.world64.y,e.world64.z,e.spec.sceneRadius);if(!c)for(let e of this.tatooStarNodes)e.spec.id!==this.focusId&&u(e.spec.id,e.world64.x,e.world64.y,e.world64.z,e.spec.sceneRadius);c&&this.focusBody(c);return}if(this.starSystem===`gargantua`){for(let e of this.gargantuaPlanetNodes)e.spec.id!==this.focusId&&u(e.spec.id,e.world64.x,e.world64.y,e.world64.z,e.spec.sceneRadius);!c&&this.focusId!==Z.id&&u(Z.id,0,0,0,Z.shadowRadius*2.2),c&&this.focusBody(c);return}let d=this.wormholeWorld64.x-a,f=this.wormholeWorld64.y-o,p=this.wormholeWorld64.z-s,m=Math.hypot(d,f,p);if((this.focusId===`saturn_wormhole`||m<14088.639525977083)&&(_a.set(d,f,p).project(this.camera),_a.z>-1&&_a.z<1)){let e=(_a.x*.5+.5)*n.width,t=(-_a.y*.5+.5)*n.height,c=Math.tan(pt.degToRad(this.camera.fov*.5)),l=this.focusId===`saturn_wormhole`?1.6:1.45,u=K(this.WORMHOLE_RADIUS*l/Math.max(1e-4,m)*(n.height/(2*c)),20,n.height*.48);if(Math.hypot(e-r,t-i)<=u){let e=!1;if(this.focusId!==`saturn_wormhole`){let t=this.planetById.get(`saturn`);if(t){let l=t.world64.x-a,u=t.world64.y-o,d=t.world64.z-s,f=Math.hypot(l,u,d);if(f<m&&(_a.set(l,u,d).project(this.camera),_a.z>-1&&_a.z<1)){let a=(_a.x*.5+.5)*n.width,o=(-_a.y*.5+.5)*n.height,s=t.spec.sceneRadius/Math.max(1e-4,f)*(n.height/(2*c));Math.hypot(a-r,o-i)<=s&&(e=!0)}}}if(!e){this.focusBody(`saturn_wormhole`);return}}}let h=this.planetById.has(this.focusId)?this.focusId:this.moonById.get(this.focusId)?.parentNode.spec.id??null;if(h){let e=this.planetById.get(h);if(e)for(let t of e.moons)t.spec.id!==this.focusId&&u(t.spec.id,t.world64.x,t.world64.y,t.world64.z,t.spec.sceneRadius)}if(!c)for(let e of this.planetNodes)e.spec.id!==this.focusId&&u(e.spec.id,e.world64.x,e.world64.y,e.world64.z,e.spec.sceneRadius);!c&&this.focusId!==`sun`&&u(`sun`,0,0,0,D.sceneRadius),c&&this.focusBody(c)}refreshViewportRect(){let e=this.renderer.domElement.getBoundingClientRect();this.viewportRect.left=e.left,this.viewportRect.top=e.top,this.viewportRect.width=Math.max(1,e.width),this.viewportRect.height=Math.max(1,e.height)}getSaveableWorld(){if(this.isRealCosmicMode()&&this.lastCosmicLandmarkId&&(this.freeCamActive||this.focusId===`system`||this.lastRefDistLy>.05)){let e=this.cosmicLayer.getLandmarkById(this.lastCosmicLandmarkId);if(e&&e.kind!==`horizon`){let t=e.catalogRecord?.kind,n=t===`black_hole`||e.kind===`black_hole`?`black_hole`:t===`pulsar`?`pulsar`:e.kind===`galaxy`?`galaxy`:e.kind===`nebula`?`nebula`:e.kind===`cluster`?`cluster`:`star`,r=n===`black_hole`?`#ffb85c`:n===`nebula`?`#ff88cb`:n===`galaxy`?`#9ec5ff`:n===`cluster`?`#d6a3ff`:n===`pulsar`?`#7ce8ff`:`#ffd88a`,i=e.explorableGalaxy||(n===`galaxy`?`Galaxy`:n===`nebula`?`Nebula`:n===`cluster`?`Supercluster`:n===`black_hole`?`Black Hole`:`Deep Space`);return{bodyId:e.catalogRecord?.id??e.galaxyId??e.id,bodyName:e.name,systemId:`cosmic`,universe:`real`,systemName:i,kind:n,subtitle:e.subtitle??i,accentColor:r,isLandable:!1,procSeed:e.explorableSeed??e.catalogRecord?.seed??e.proximityClusterSeed??-1,procStarName:e.name,procSpectral:e.explorableSpectral??e.catalogRecord?.spectralClass??``,procGalaxy:e.explorableGalaxy??e.catalogRecord?.galaxyName??``,swSystemId:``,originX:e.posLy[0]??0,originY:e.posLy[1]??0,originZ:e.posLy[2]??0}}}if(this.freeCamActive||this.focusId===`system`||this.lastRefDistLy>.05)return null;let e={originX:this.activeOriginLy[0]??0,originY:this.activeOriginLy[1]??0,originZ:this.activeOriginLy[2]??0};if(this.starSystem===`solar`){if(this.focusId===`sun`)return{bodyId:`sun`,bodyName:`Sun`,systemId:`solar`,universe:`real`,systemName:`Solar System`,kind:`star`,subtitle:`G2V Main-Sequence Star`,accentColor:`#ffd478`,isLandable:!1,procSeed:-1,procStarName:`Sun`,procSpectral:`G`,procGalaxy:`Milky Way`,swSystemId:``,...e};if(this.focusId===`voyager1`)return{bodyId:`voyager1`,bodyName:`Voyager 1`,systemId:`solar`,universe:`real`,systemName:`Solar System`,kind:`planet`,subtitle:`Interstellar Space Probe`,accentColor:`#e8c474`,isLandable:!1,procSeed:-1,procStarName:`Sun`,procSpectral:`G`,procGalaxy:`Milky Way`,swSystemId:``,...e};if(this.focusId===`saturn_wormhole`)return{bodyId:`saturn_wormhole`,bodyName:`Saturn Wormhole`,systemId:`solar`,universe:`real`,systemName:`Solar System`,kind:`planet`,subtitle:`Spherical Interstellar Wormhole`,accentColor:`#7ebeff`,isLandable:!1,procSeed:-1,procStarName:`Sun`,procSpectral:`G`,procGalaxy:`Milky Way`,swSystemId:``,...e};if(this.focusId===`jwst`)return{bodyId:`jwst`,bodyName:`James Webb Space Telescope`,systemId:`solar`,universe:`real`,systemName:`Solar System`,kind:`planet`,subtitle:`Infrared Space Observatory · Sun–Earth L2`,accentColor:`#f5c84c`,isLandable:!1,procSeed:-1,procStarName:`Sun`,procSpectral:`G`,procGalaxy:`Milky Way`,swSystemId:``,...e};let t=this.planetById.get(this.focusId);if(t)return{bodyId:t.spec.id,bodyName:t.spec.name,systemId:`solar`,universe:`real`,systemName:`Solar System`,kind:`planet`,subtitle:!t.spec.bodyClass||t.spec.bodyClass===`planet`?`Solar System Planet`:`Solar ${t.spec.bodyClass}`,accentColor:_i(t.spec.fallbackColor),isLandable:!1,procSeed:-1,procStarName:``,procSpectral:``,procGalaxy:`Milky Way`,swSystemId:``,...e};let n=this.moonById.get(this.focusId);return n?{bodyId:n.spec.id,bodyName:n.spec.name,systemId:`solar`,universe:`real`,systemName:`Solar System`,kind:`moon`,subtitle:`Moon of ${n.parentNode.spec.name}`,accentColor:_i(n.spec.baseColor),isLandable:!1,procSeed:-1,procStarName:``,procSpectral:``,procGalaxy:`Milky Way`,swSystemId:``,...e}:null}if(this.starSystem===`trappist1`){if(this.focusId===M.id)return{bodyId:M.id,bodyName:M.name,systemId:`trappist1`,universe:`real`,systemName:`TRAPPIST-1`,kind:`star`,subtitle:`M8V Ultra-Cool Red Dwarf`,accentColor:`#ff7048`,isLandable:!1,procSeed:-1,procStarName:`TRAPPIST-1`,procSpectral:`M`,procGalaxy:`Milky Way`,swSystemId:``,...e};let t=this.trappistById.get(this.focusId);return t?{bodyId:t.spec.id,bodyName:t.spec.name,systemId:`trappist1`,universe:`real`,systemName:`TRAPPIST-1`,kind:`planet`,subtitle:t.spec.atmosphereColor?`Temperate Exoplanet`:`Rocky Exoplanet`,accentColor:_i(t.spec.atmosphereColor??[.68,.72,.8]),isLandable:!1,procSeed:-1,procStarName:`TRAPPIST-1`,procSpectral:`M`,procGalaxy:`Milky Way`,swSystemId:``,...e}:null}if(this.starSystem===`tatoo`){let t=this.tatooStarById.get(this.focusId);if(t)return{bodyId:t.spec.id,bodyName:t.spec.name,systemId:`tatoo`,universe:`starwars`,systemName:`Tatoo System`,kind:`star`,subtitle:`Binary Star`,accentColor:t.spec.variant===1?`#ffaa52`:`#ffe092`,isLandable:!1,procSeed:-1,procStarName:`Tatoo I & II`,procSpectral:`G`,procGalaxy:`Star Wars Galaxy`,swSystemId:`tatoo`,...e};let n=this.tatooPlanetById.get(this.focusId);if(n)return{bodyId:n.spec.id,bodyName:n.spec.name,systemId:`tatoo`,universe:`starwars`,systemName:`Tatoo System`,kind:`planet`,subtitle:n.spec.id===`tatooine`?`Desert World`:`Gas Giant`,accentColor:_i(n.spec.atmosphereColor??[.85,.68,.45]),isLandable:!1,procSeed:-1,procStarName:`Tatoo I & II`,procSpectral:``,procGalaxy:`Star Wars Galaxy`,swSystemId:`tatoo`,...e};let r=this.tatooMoonById.get(this.focusId);return r?{bodyId:r.spec.id,bodyName:r.spec.name,systemId:`tatoo`,universe:`starwars`,systemName:`Tatoo System`,kind:`moon`,subtitle:`Moon of ${r.parentNode.spec.name}`,accentColor:_i(r.spec.fallbackColor),isLandable:!1,procSeed:-1,procStarName:`Tatoo I & II`,procSpectral:``,procGalaxy:`Star Wars Galaxy`,swSystemId:`tatoo`,...e}:null}if(this.starSystem===`gargantua`){if(this.focusId===Z.id)return{bodyId:Z.id,bodyName:Z.name,systemId:`gargantua`,universe:`real`,systemName:`Gargantua System`,kind:`black_hole`,subtitle:`Supermassive Kerr Black Hole`,accentColor:`#ffba63`,isLandable:!1,procSeed:-1,procStarName:`Gargantua`,procSpectral:``,procGalaxy:`Shapley Supercluster`,swSystemId:``,...e};let t=this.gargantuaPlanetById.get(this.focusId);return t?{bodyId:t.spec.id,bodyName:t.spec.name,systemId:`gargantua`,universe:`real`,systemName:`Gargantua System`,kind:t.spec.isSpaceship?`moon`:`planet`,subtitle:t.spec.isSpaceship?`Interstellar Ring Spacecraft`:t.spec.id===`miller`?`Ocean Exoplanet`:t.spec.id===`mann`?`Frozen Cloud World`:`Desert Exoplanet`,accentColor:_i(t.spec.atmosphereColor??[.65,.8,.94]),isLandable:!1,procSeed:-1,procStarName:`Gargantua`,procSpectral:``,procGalaxy:`Shapley Supercluster`,swSystemId:``,...e}:null}if(this.starSystem===`procedural`){let t=this.proceduralLayer.currentSpec,n=this.proceduralLayer.getSaveableBodySummary(this.focusId);if(!t||!n)return null;let r=this.activeUniverse===`starwars`?this.activeStarWarsSystemId??``:``;if(n.isStar){let i=t.star.starRank,a=i===`white_hole`||i===`black_hole`&&t.star.bhPalette===`white_hole`,o=i===`black_hole`||i===`white_hole`?`black_hole`:i===`neutron`||i===`magnetar`?`pulsar`:`star`;return{bodyId:n.bodyId,bodyName:n.bodyName,systemId:`procedural`,universe:this.activeUniverse,systemName:t.name,kind:o,subtitle:a?`White Hole (Super-Rare)`:o===`black_hole`?`Black Hole`:o===`pulsar`?`Pulsar / Neutron Star`:`${t.star.spectralClass}-Class Star`,accentColor:a?`#e8fbff`:o===`black_hole`?`#ffba63`:_i(t.star.midColor),isLandable:!1,procSeed:t.seed,procStarName:t.star.name,procSpectral:t.star.spectralClass,procGalaxy:t.galaxyName||(this.activeUniverse===`starwars`?`Star Wars Galaxy`:`Milky Way`),swSystemId:r,...e}}let i=n.isMoon?_i(n.moon?.cloudTint??n.parentPlanet?.atmosphereColor??[.72,.76,.84]):_i(n.planet?.atmosphereColor??[.64,.78,.94]);return{bodyId:n.bodyId,bodyName:n.bodyName,systemId:`procedural`,universe:this.activeUniverse,systemName:t.name,kind:n.isMoon?`moon`:`planet`,subtitle:n.isMoon?`Moon of ${n.parentPlanet?.name??t.name}`:n.planet?.biomeLabel??`Exoplanet`,accentColor:i,isLandable:!1,procSeed:t.seed,procStarName:t.star.name,procSpectral:t.star.spectralClass,procGalaxy:t.galaxyName||(this.activeUniverse===`starwars`?`Star Wars Galaxy`:`Milky Way`),swSystemId:r,...e}}return null}visitSavedPlanet(e){if(e.systemId===`cosmic`){this.isRealCosmicMode()||this.setStarSystem(`solar`);let t=this.cosmicLayer.getLandmarkById(e.bodyId);if(t)this.lastCosmicLandmarkId=null,this.focusCosmicLandmark(t.id);else{let t=w.find(t=>t.id===e.bodyId||t.landmarkId===e.bodyId||t.name.toLowerCase()===e.bodyName.toLowerCase());if(t)this.locateCatalogObjectOnMap(t);else{let t=e.kind===`black_hole`?`black_hole`:e.kind===`pulsar`?`pulsar`:e.kind===`galaxy`?`galaxy`:e.kind===`nebula`?`nebula`:e.kind===`cluster`?`cluster`:`star`,n={id:e.bodyId,name:e.bodyName,subtitle:e.subtitle||e.systemName,kind:t,source:`generated`,posLy:[e.originX,e.originY,e.originZ],distanceLy:Math.hypot(e.originX,e.originY,e.originZ),seed:e.procSeed>=0?e.procSeed:1337,spectralClass:e.procSpectral||void 0,galaxyName:e.procGalaxy||void 0,description:e.subtitle||e.bodyName};this.locateCatalogObjectOnMap(n)}}}else if(e.systemId===`solar`||e.systemId===`trappist1`||e.systemId===`tatoo`||e.systemId===`gargantua`)this.starSystem!==e.systemId&&this.setStarSystem(e.systemId),this.focusBody(e.bodyId);else if(e.systemId===`procedural`){if(e.universe===`starwars`&&e.swSystemId)this.enterStarWarsSystem(e.swSystemId,!0,e.bodyId),this.focusBody(e.bodyId);else{let t=[e.originX,e.originY,e.originZ],n=e.procSpectral||void 0,r=De(e.procSeed)??g(e.procSeed>=0?e.procSeed:1337,e.procStarName||e.systemName,n,e.procGalaxy||`Milky Way`);if(this.loadProceduralSpecInternal(r,e.universe,t,e.swSystemId||void 0,!0),e.bodyId===r.star.id||e.kind===`black_hole`||e.kind===`pulsar`||e.kind===`star`)this.focusBody(r.star.id);else if(r.planets.some(t=>t.id===e.bodyId||t.moons.some(t=>t.id===e.bodyId)))this.focusBody(e.bodyId);else{let t=r.planets.find(t=>t.name.toLowerCase()===e.bodyName.toLowerCase())?.id??r.planets.flatMap(e=>e.moons).find(t=>t.name.toLowerCase()===e.bodyName.toLowerCase())?.id??r.planets[0]?.id??r.star.id;this.focusBody(t)}}}this.lastSaveableInputKey=``,this.emitSaveableWorldIfChanged()}getFocusedBodyStats(){if(this.freeCamActive||this.focusId===`system`||!this.sizeCompareActive&&this.lastRefDistLy>.05)return null;if(this.starSystem===`solar`){if(this.focusId===`sun`)return{bodyId:`sun`,name:`Sun`,categoryLabel:D.category,kind:`star`,radiusKm:D.radiusKm,radiusEarth:D.sceneRadius,temperatureK:5778,dayLengthLabel:`25.4 days`,accentColor:`#ffd478`};if(this.focusId===`saturn_wormhole`)return{bodyId:`saturn_wormhole`,name:`Saturn Wormhole`,categoryLabel:`Traversable Spherical Wormhole · Interstellar`,kind:`planet`,radiusKm:1,radiusEarth:1/O,temperatureK:3,temperatureNote:`Spacetime throat`,dayLengthLabel:`Pantagruel Galaxy link`,accentColor:`#7ebeff`};if(this.focusId===`jwst`)return{bodyId:`jwst`,name:`James Webb Space Telescope`,categoryLabel:`Infrared Observatory · Sun–Earth L2`,kind:`moon`,radiusKm:.011,radiusEarth:.011/O,temperatureK:40,temperatureNote:`Cryo gold mirrors`,dayLengthLabel:`Sun–Earth L2 Halo Orbit`,accentColor:`#f5c84c`};let e=this.planetById.get(this.focusId);if(e)return Wi(e.spec);let t=this.moonById.get(this.focusId);return t?Gi(t.spec,t.parentNode.spec):null}if(this.starSystem===`trappist1`){if(this.focusId===M.id)return{bodyId:M.id,name:M.name,categoryLabel:`M8V Ultra-Cool Red Dwarf`,kind:`star`,radiusKm:M.radiusKm,radiusEarth:M.sceneRadius,temperatureK:2566,dayLengthLabel:`3.3 days`,accentColor:`#ff7048`};let e=this.trappistById.get(this.focusId);return e?Ki(e.spec):null}if(this.starSystem===`tatoo`){let e=this.tatooStarById.get(this.focusId);if(e)return{bodyId:e.spec.id,name:e.spec.name,categoryLabel:e.spec.variant===0?`G1V Binary Star`:`G2V Binary Star`,kind:`star`,radiusKm:e.spec.radiusKm,radiusEarth:e.spec.sceneRadius,temperatureK:e.spec.variant===0?5860:5620,dayLengthLabel:`24.8 days`,accentColor:e.spec.variant===1?`#ffaa52`:`#ffe092`};let t=this.tatooPlanetById.get(this.focusId);if(t)return qi(t.spec);let n=this.tatooMoonById.get(this.focusId);return n?Ji(n.spec,n.parentNode.spec):null}if(this.starSystem===`gargantua`){if(this.focusId===Z.id)return{bodyId:Z.id,name:Z.name,categoryLabel:`Supermassive Kerr Black Hole`,kind:`black_hole`,radiusKm:148e6,radiusEarth:148e6/6371,temperatureK:4500,temperatureNote:`Accretion disk`,dayLengthLabel:`0.99999999c spin`,accentColor:`#ffba63`};let e=this.gargantuaPlanetById.get(this.focusId);return e?Yi(e.spec):null}if(this.starSystem===`procedural`){let e=this.proceduralLayer.currentSpec,t=this.proceduralLayer.getSaveableBodySummary(this.focusId);if(!e||!t)return null;if(t.isStar)return Zi(e.star);if(t.isMoon&&t.moon&&t.parentPlanet)return $i(t.moon,t.parentPlanet,e.star);if(t.planet)return Qi(t.planet,e.star)}return null}emitSaveableWorldIfChanged(){let e=this.starSystem===`procedural`?this.proceduralLayer.currentSpec?.seed??-1:-1,t=`${+!!this.freeCamActive}|${this.activeUniverse}|${this.starSystem}|${e}|${this.activeStarWarsSystemId}|${this.focusId}|${this.lastCosmicLandmarkId??``}|${+(this.lastRefDistLy>.05)}`;if(t===this.lastSaveableInputKey)return;this.lastSaveableInputKey=t;let n=this.getSaveableWorld(),r=this.getFocusedBodyStats();n&&r&&Number.isFinite(r.radiusKm)&&r.radiusKm>0&&(n.radiusKm=r.radiusKm);let i=n?`${n.universe}:${n.systemId}:${n.procSeed}:${n.swSystemId}:${n.bodyId}`:``;i!==this.lastSaveableKey&&(this.lastSaveableKey=i,this.onSaveableWorldChange?.(n));let a=r?`${this.starSystem}:${e}:${r.bodyId}:${r.radiusKm}`:``;a!==this.lastStatsKey&&(this.lastStatsKey=a,this.onFocusedStatsChange?.(r),this.sizeCompareActive&&(!r||!Ri(r)?this.setSizeCompare(!1,!1):(this.sizeCompareRef=Li(r),this.frameSizeComparisonPair(r))))}isSizeCompareActive(){return this.sizeCompareActive}toggleSizeCompare(){return this.setSizeCompare(!this.sizeCompareActive),this.sizeCompareActive}resolveSavedCompareTarget(e){if(e.kind!==`planet`&&e.kind!==`moon`&&e.kind!==`star`&&e.kind!==`black_hole`&&e.kind!==`pulsar`)return null;this.sizeCompareCustomAlbedoTex=null,this.sizeCompareCustomStarColors=null;let t=typeof e.radiusKm==`number`&&e.radiusKm>0?e.radiusKm:0;if(e.systemId===`solar`){if(e.bodyId===`sun`)t||=696340;else{let n=this.planetById.get(e.bodyId);if(n)this.sizeCompareCustomAlbedoTex=n.material.uniforms.uAlbedoMap?.value??null,t||=n.spec.sceneRadius*6371;else{let n=E.find(t=>t.id===e.bodyId);if(n)t||=n.sceneRadius*6371;else for(let n of E){let r=n.moons?.find(t=>t.id===e.bodyId);if(r){t||=r.sceneRadius*6371;break}}}}}else if(e.systemId===`trappist1`){if(e.bodyId===M.id)t||=M.sceneRadius*6371;else{let n=this.trappistById.get(e.bodyId);if(n)this.sizeCompareCustomAlbedoTex=n.material.uniforms.uAlbedoMap?.value??null,t||=n.spec.sceneRadius*6371;else{let n=TRAPPIST1_PLANETS.find(t=>t.id===e.bodyId);n&&(t||=n.sceneRadius*6371)}}}else if(e.systemId===`tatoo`){let n=oe.find(t=>t.id===e.bodyId);if(n)t||=n.sceneRadius*6371;else{let n=Ae.find(t=>t.id===e.bodyId);n&&(t||=n.sceneRadius*6371)}}else if(e.systemId===`gargantua`){if(e.bodyId===Z.id)t||=Z.shadowRadius*6371;else{let n=GARGANTUA_PLANETS.find(t=>t.id===e.bodyId);n&&(t||=n.sceneRadius*6371)}}else if(e.systemId===`procedural`&&e.procSeed>=0){let n=g(e.procSeed,e.procStarName||void 0,e.procSpectral||void 0,e.procGalaxy||void 0);if(e.kind===`star`||e.kind===`black_hole`||e.kind===`pulsar`)t||=n.star.radiusKm,this.sizeCompareCustomStarColors={core:n.star.coreColor,mid:n.star.midColor,edge:n.star.edgeColor};else{let r=n.planets.find(t=>t.id===e.bodyId||t.name===e.bodyName)??n.planets[0];if(r)t||=r.radiusKm,this.sizeCompareCustomAlbedoTex=this.proceduralLayer.bakeCompareAlbedoTexture(r.biome,r.textureSeed,r.hueShift);else for(let r of n.planets){let n=r.moons?.find(t=>t.id===e.bodyId||t.name===e.bodyName);if(n){t||=n.radiusKm,this.sizeCompareCustomAlbedoTex=this.proceduralLayer.bakeCompareAlbedoTexture(n.biome,n.textureSeed,n.hueShift);break}}}}return t>0||(t=e.kind===`star`?Ei:e.kind===`black_hole`?35:e.kind===`pulsar`?12:e.kind===`moon`?1737.4:O),{id:e.id,name:e.bodyName,kind:e.kind,radiusKm:t,accentColor:e.accentColor}}setSizeCompareTarget(e){return typeof e==`string`?(this.sizeCompareOverrideRef=e,this.sizeCompareCustomTarget=null,this.sizeCompareCustomAlbedoTex=null,this.sizeCompareCustomStarColors=null):e.id===`real_solar_earth`?(this.sizeCompareOverrideRef=`earth`,this.sizeCompareCustomTarget=null):e.id===`real_solar_sun`?(this.sizeCompareOverrideRef=`sun`,this.sizeCompareCustomTarget=null):(this.sizeCompareOverrideRef=`custom`,this.sizeCompareCustomTarget=e),this.setSizeCompare(!0),this.sizeCompareActive}setSizeCompare(e,t=!0){if(e){let e=this.getFocusedBodyStats();if(!e||!Ri(e)){this.sizeCompareActive&&(this.sizeCompareActive=!1,this.sizeCompareGroup.visible=!1,this.onSizeCompareChange?.(!1),this.onSizeCompareProjection?.(null));return}let t=this.sizeCompareActive;if(this.sizeCompareActive=!0,this.warp.active=!1,this.sizeCompareRef=this.sizeCompareOverrideRef===`auto`?Li(e):this.sizeCompareOverrideRef,!t){this.sizeComparePrevDist=this.targetDistance,this.focusPanOffset64.x=0,this.focusPanOffset64.y=0,this.focusPanOffset64.z=0;let e=Math.sin(this.currentAzimuth),t=-Math.cos(this.currentAzimuth),n=Math.hypot(e,t)||1;this.sizeCompareDir.x=e/n,this.sizeCompareDir.y=0,this.sizeCompareDir.z=t/n}this.frameSizeComparisonPair(e),t||this.onSizeCompareChange?.(!0)}else this.sizeCompareActive&&(this.sizeCompareActive=!1,this.sizeCompareGroup.visible=!1,this.sizeCompareTargetOffset64.x=0,this.sizeCompareTargetOffset64.y=0,this.sizeCompareTargetOffset64.z=0,t&&(this.focusPanOffset64.x=0,this.focusPanOffset64.y=0,this.focusPanOffset64.z=0),t&&this.sizeComparePrevDist>0&&this.focusId!==`system`&&!this.freeCamActive&&(this.targetDistance=K(this.sizeComparePrevDist,this.minDistance,this.maxDistance)),this.sizeComparePrevDist=0,this.sizeCompareLastProjVisible&&(this.sizeCompareLastProjVisible=!1,this.onSizeCompareProjection?.(null)),this.onSizeCompareChange?.(!1))}computeSizeComparisonLayout(e){let t=this.getFocusedBodyPhysicalRadiusUnit();if(!(t>0)||!(e.radiusKm>0))return null;let n=this.sizeCompareOverrideRef===`auto`||this.sizeCompareOverrideRef===`custom`&&!this.sizeCompareCustomTarget?Li(e):this.sizeCompareOverrideRef,r=n===`custom`?this.sizeCompareCustomTarget:null,i=t*((n===`custom`&&r?r.radiusKm:n===`solar_system`?Oi:n===`sun`?Ei:O)/Math.max(1e-4,e.radiusKm)),a=this.getFocusedBodyRingOuterRatio(),o=1.06;e.kind===`black_hole`?o=Math.max(15,a*1.06):a>1.02?o=a*1.08:e.kind===`star`&&(o=1.38);let s=t*o,c=i*(n===`custom`&&r?r.kind===`black_hole`?4.8:r.kind===`star`||r.kind===`pulsar`?1.24:1.08:n===`solar_system`?1.35:n===`sun`?1.34:1.08),l=Math.max(s,c),u=Math.min(s,c),d=Math.max(u*.72,Math.min(l*.36,u*2.6+l*.14)),f=s+d+c;return{ref:n,focusedMeshR:t,focusedEdge:s,compRadius:i,compEdge:c,gap:d,separation:f,centerShift:(f+c-s)*.5,halfSpan:(s+f+c)*.5}}getSizeCompareDistanceBounds(){let e=this.getFocusedBodyStats(),t=e?this.computeSizeComparisonLayout(e):null;if(!t)return null;let n=Math.min(t.focusedMeshR,t.compRadius);return{minDist:Math.max(1e-7,n*(t.ref===`solar_system`?.05:.48)),maxDist:Math.max(this.maxDistance,t.halfSpan*36,t.focusedEdge*48,t.compEdge*48)}}frameSizeComparisonPair(e){let t=this.computeSizeComparisonLayout(e);if(!t)return;this.sizeCompareTargetOffset64.x=this.sizeCompareDir.x*t.centerShift,this.sizeCompareTargetOffset64.y=this.sizeCompareDir.y*t.centerShift,this.sizeCompareTargetOffset64.z=this.sizeCompareDir.z*t.centerShift;let n=pt.degToRad(this.camera.fov*.5),r=Math.tan(n),i=r*Math.max(.65,this.camera.aspect),a=t.halfSpan/.72/i,o=Math.max(t.focusedEdge,t.compEdge)/.66/r,s=Math.max(a,o),c=this.getSizeCompareDistanceBounds();this.targetDistance=c?K(s,c.minDist,c.maxDist):K(s,this.minDistance,this.maxDistance)}syncSizeComparison(e){let t=1-Math.exp(-9.5*e);if(!this.sizeCompareActive){this.sizeCompareGroup.visible=!1,this.sizeCompareOffset64.x+=(0-this.sizeCompareOffset64.x)*t,this.sizeCompareOffset64.y+=(0-this.sizeCompareOffset64.y)*t,this.sizeCompareOffset64.z+=(0-this.sizeCompareOffset64.z)*t,Math.abs(this.sizeCompareOffset64.x)<1e-7&&(this.sizeCompareOffset64.x=0),Math.abs(this.sizeCompareOffset64.y)<1e-7&&(this.sizeCompareOffset64.y=0),Math.abs(this.sizeCompareOffset64.z)<1e-7&&(this.sizeCompareOffset64.z=0),this.sizeCompareLastProjVisible&&(this.sizeCompareLastProjVisible=!1,this.onSizeCompareProjection?.(null));return}let n=this.getFocusedBodyStats(),r=n?this.computeSizeComparisonLayout(n):null;if(!n||!r){this.setSizeCompare(!1,!1);return}this.sizeCompareRef=r.ref,this.sizeCompareTargetOffset64.x=this.sizeCompareDir.x*r.centerShift,this.sizeCompareTargetOffset64.y=this.sizeCompareDir.y*r.centerShift,this.sizeCompareTargetOffset64.z=this.sizeCompareDir.z*r.centerShift,this.sizeCompareOffset64.x+=(this.sizeCompareTargetOffset64.x-this.sizeCompareOffset64.x)*t,this.sizeCompareOffset64.y+=(this.sizeCompareTargetOffset64.y-this.sizeCompareOffset64.y)*t,this.sizeCompareOffset64.z+=(this.sizeCompareTargetOffset64.z-this.sizeCompareOffset64.z)*t;let i=this.focusTarget64.x+this.sizeCompareDir.x*r.separation,a=this.focusTarget64.y+this.sizeCompareDir.y*r.separation,o=this.focusTarget64.z+this.sizeCompareDir.z*r.separation,s=i-this.camWorld64.x,c=a-this.camWorld64.y,l=o-this.camWorld64.z;this.sizeCompareGroup.visible=!0,this.sizeCompareGroup.position.set(s,c,l);let u=Math.hypot(s,c,l),d=Math.max(1e-7,u-r.compRadius*(r.ref===`solar_system`?.04:1)),f=Math.max(1e-7,d*.14);if(f<this.camera.near*.92&&(this.camera.near=f,this.camera.updateProjectionMatrix()),r.ref===`custom`&&this.sizeCompareCustomTarget){this.sizeCompareEarthMesh.visible=!1,this.sizeCompareSunGroup.visible=!1,this.sizeCompareSolarSystemGroup.visible=!1;let e=this.sizeCompareCustomTarget;if(e.kind===`black_hole`)this.sizeCompareCustomMesh.visible=!1,this.sizeCompareCustomBhGroup.visible=!0,this.sizeCompareCustomBhGroup.scale.setScalar(r.compRadius);else{this.sizeCompareCustomBhGroup.visible=!1,this.sizeCompareCustomMesh.visible=!0,this.sizeCompareCustomMesh.scale.setScalar(r.compRadius),this.sizeCompareCustomMesh.rotation.y=this.elapsedSec*.06%(Math.PI*2);let t=this.sizeCompareCustomMat.uniforms;t.uColor.value.set(e.accentColor||`#86caff`),this.sizeCompareCustomAlbedoTex?(t.uAlbedoMap.value=this.sizeCompareCustomAlbedoTex,t.uHasAlbedoMap.value=1):t.uHasAlbedoMap.value=0,this.sizeCompareCustomStarColors?(t.uCoreColor.value.setRGB(...this.sizeCompareCustomStarColors.core),t.uMidColor.value.setRGB(...this.sizeCompareCustomStarColors.mid),t.uEdgeColor.value.setRGB(...this.sizeCompareCustomStarColors.edge)):(t.uCoreColor.value.set(e.accentColor||`#fff7d6`).lerp(new B(`#ffffff`),.45),t.uMidColor.value.set(e.accentColor||`#ffb84d`),t.uEdgeColor.value.set(e.accentColor||`#d95a1a`).multiplyScalar(.55)),t.uIsStar.value=+(e.kind===`star`||e.kind===`pulsar`),t.uTime.value=this.elapsedSec;let n=u||1,i=-s/n,a=-c/n,o=-l/n,d=Math.sin(this.currentAzimuth),f=-Math.cos(this.currentAzimuth);t.uSunDir.value.set(i*.72-d*.56,a*.72+.34,o*.72-f*.56).normalize()}}else if(r.ref===`earth`){this.sizeCompareCustomMesh.visible=!1,this.sizeCompareCustomBhGroup.visible=!1,this.sizeCompareEarthMesh.visible=!0,this.sizeCompareSunGroup.visible=!1,this.sizeCompareSolarSystemGroup.visible=!1,this.sizeCompareEarthMesh.scale.setScalar(r.compRadius),this.sizeCompareEarthMesh.rotation.y=this.elapsedSec*.085%(Math.PI*2);let e=this.planetById.get(`earth`);if(e){let t=e.material.uniforms,n=this.sizeCompareEarthMat.uniforms;n.uAlbedoMap.value=t.uAlbedoMap.value,n.uHasAlbedoTex.value=t.uHasAlbedoTex.value,n.uCloudsMap.value=t.uCloudsMap.value,n.uHasClouds.value=t.uHasClouds.value,n.uNightMap.value=t.uNightMap.value,n.uHasNightLights.value=t.uHasNightLights.value}let t=u||1,d=-s/t,f=-c/t,p=-l/t,m=Math.sin(this.currentAzimuth),h=-Math.cos(this.currentAzimuth),g=d*.72-m*.56,_=f*.72+.34,v=p*.72-h*.56,y=Math.hypot(i,a,o);if(y>r.focusedMeshR*1.6&&n.kind!==`star`&&n.kind!==`black_hole`){let e=-i/y,t=-a/y,n=-o/y,r=e*d+t*f+n*p>-.15?.78:.35;g=e*r+g*(1-r),_=t*r+_*(1-r),v=n*r+v*(1-r)}let b=Math.hypot(g,_,v)||1,x=this.sizeCompareEarthMat.uniforms;x.uSunDir.value.set(g/b,_/b,v/b),x.uPlanetCenterRel.value.set(s,c,l),x.uPlanetRadius.value=r.compRadius,x.uCloudOffset.value=this.elapsedSec*.004%1}else if(r.ref===`solar_system`){this.sizeCompareCustomMesh.visible=!1,this.sizeCompareCustomBhGroup.visible=!1,this.sizeCompareEarthMesh.visible=!1,this.sizeCompareSunGroup.visible=!1,this.sizeCompareSolarSystemGroup.visible=!0,this.sizeCompareSolarSystemGroup.scale.setScalar(r.compRadius);for(let e=0;e<this.sizeCompareSolarSystemPlanets.length;e++){let t=this.sizeCompareSolarSystemPlanets[e],n=t.phase+this.elapsedSec*t.speed*.35;t.mesh.position.set(Math.cos(n)*t.orbitR,0,Math.sin(n)*t.orbitR)}}else{this.sizeCompareCustomMesh.visible=!1,this.sizeCompareCustomBhGroup.visible=!1,this.sizeCompareEarthMesh.visible=!1,this.sizeCompareSunGroup.visible=!0,this.sizeCompareSolarSystemGroup.visible=!1,this.sizeCompareSunMesh.scale.setScalar(r.compRadius),this.sizeCompareSunMesh.rotation.y=this.elapsedSec*.04%(Math.PI*2),this.sizeCompareSunCoronaMesh.scale.setScalar(r.compRadius),this.sizeCompareSunMat.uniforms.uSunMap.value=this.sunMaterial.uniforms.uSunMap.value,this.sizeCompareSunMat.uniforms.uHasSunTex.value=this.sunMaterial.uniforms.uHasSunTex.value,this.sizeCompareSunMat.uniforms.uTime.value=this.elapsedSec,this.sizeCompareSunCoronaMat.uniforms.uTime.value=this.elapsedSec;let e=r.compRadius*4.8,t=Math.max(e,Math.min(u*.055,r.compRadius*45)),n=K((u/Math.max(1e-5,r.compRadius)-10)/36,0,1),i=e+(t-e)*(n*n*(3-2*n));this.sizeCompareSunGlareMesh.scale.set(i,i,1),this.sizeCompareSunGlareMat.uniforms.uTime.value=this.elapsedSec,this.sizeCompareSunGlareMat.uniforms.uLimbRatio.value=K(r.compRadius*2/Math.max(1e-4,i),.004,.45),this.sizeCompareSunGlareMat.uniforms.uFarBlend.value=n*n*(3-2*n)}if(this.onSizeCompareProjection){this.sizeCompareProjVec.set(s,c,l).project(this.camera);let e=this.sizeCompareProjVec.z>=-1&&this.sizeCompareProjVec.z<=1,t=(this.sizeCompareProjVec.x*.5+.5)*this.viewportW,n=(-this.sizeCompareProjVec.y*.5+.5)*this.viewportH,i=e&&t>=-60&&t<=this.viewportW+60&&n>=-60&&n<=this.viewportH+60,a=Math.tan(pt.degToRad(this.camera.fov*.5)),o=u>1e-6?r.compRadius*2/(u*a*2)*this.viewportH:0;this.sizeCompareLastProjVisible=i,this.onSizeCompareProjection(i?{visible:!0,x:t,y:n,ref:r.ref,label:r.ref===`custom`&&this.sizeCompareCustomTarget?`${this.sizeCompareCustomTarget.name}`:r.ref===`solar_system`?`Solar System (30 AU · Neptune)`:r.ref===`sun`?`Sun (1 R☉)`:`Earth (1 R⊕)`,diameterPx:o}:null)}}handleResize(){if(this.disposed)return;let e=Math.max(1,this.container.clientWidth),t=Math.max(1,this.container.clientHeight);if(e===this.viewportW&&t===this.viewportH){this.refreshViewportRect();return}this.viewportW=e,this.viewportH=t;let n=this.isSoftwareGl?1:Math.min(window.devicePixelRatio||1,1.25);this.baseDpr=n,this.currentDpr=Math.min(this.currentDpr,n),this.camera.aspect=e/t,this.camera.updateProjectionMatrix(),this.renderer.setPixelRatio(this.currentDpr),this.renderer.setSize(e,t),this.cosmicLayer.setPixelRatio(this.currentDpr),this.swGalaxyLayer.setPixelRatio(this.currentDpr),this.deepStarMaterial.uniforms.uPixelRatio.value=this.currentDpr,this.refreshViewportRect()}bindEvents(){let e=this.renderer.domElement;e.addEventListener(`pointerdown`,this.onPointerDown),window.addEventListener(`pointermove`,this.onPointerMove),window.addEventListener(`pointerup`,this.onPointerUp),window.addEventListener(`pointercancel`,this.onPointerUp),window.addEventListener(`wheel`,this.onWheel,{passive:!1}),e.addEventListener(`dblclick`,this.onDoubleClick),e.addEventListener(`contextmenu`,this.onContextMenu),e.addEventListener(`webglcontextlost`,this.onWebglContextLost,!1),e.addEventListener(`webglcontextrestored`,this.onWebglContextRestored,!1),window.addEventListener(`keydown`,this.onKeyDown),window.addEventListener(`keyup`,this.onKeyUp),window.addEventListener(`blur`,this.onWindowBlur)}unbindEvents(){let e=this.renderer.domElement;e.removeEventListener(`pointerdown`,this.onPointerDown),window.removeEventListener(`pointermove`,this.onPointerMove),window.removeEventListener(`pointerup`,this.onPointerUp),window.removeEventListener(`pointercancel`,this.onPointerUp),window.removeEventListener(`wheel`,this.onWheel),e.removeEventListener(`dblclick`,this.onDoubleClick),e.removeEventListener(`contextmenu`,this.onContextMenu),e.removeEventListener(`webglcontextlost`,this.onWebglContextLost,!1),e.removeEventListener(`webglcontextrestored`,this.onWebglContextRestored,!1),window.removeEventListener(`keydown`,this.onKeyDown),window.removeEventListener(`keyup`,this.onKeyUp),window.removeEventListener(`blur`,this.onWindowBlur)}findSolarBodyUnderCursor(e,t,n=56){if(this.starSystem!==`solar`||this.currentDistance>105664796.44482812)return null;let r=this.viewportRect,i=e-r.left,a=t-r.top,o=this.camWorld64.x,s=this.camWorld64.y,c=this.camWorld64.z,l=null,u=n,d=(e,t,n)=>{let d=t.x-o,f=t.y-s,p=t.z-c;if(_a.set(d,f,p).project(this.camera),_a.z<=-1||_a.z>=1)return;let m=(_a.x*.5+.5)*r.width,h=(-_a.y*.5+.5)*r.height,g=Math.hypot(d,f,p),_=K(n/Math.max(1e-4,g)*r.height*1.15,8,180),v=Math.hypot(i-m,a-h),y=Math.max(0,v-_*.6);y<u&&(u=y,l={id:e,world64:t,radius:n,camDist:g})};for(let e of this.planetNodes)if(d(e.spec.id,e.world64,e.spec.sceneRadius),this.currentDistance<e.spec.sceneRadius*180)for(let t of e.moons)d(t.spec.id,t.world64,t.spec.sceneRadius);return d(`saturn_wormhole`,this.wormholeWorld64,this.WORMHOLE_RADIUS*1.45),d(`sun`,{x:0,y:0,z:0},D.sceneRadius),l}computeZoomAdaptiveDistance(){let e=this.currentDistance,t=this.getFocusedBodyRadius();if(t>0){let n=Math.max(t*.001,this.currentDistance-t);e=Math.min(e,n)}if(this.starSystem===`procedural`){let t=this.proceduralLayer.currentSpec,n=this.proceduralLayer.getBodyFocusConfig(`system`)?.targetDist??4e5;if(t&&this.currentDistance<Math.max(n*16,4e6)){let n=Math.max(t.star.sceneRadius*.15,Math.hypot(this.camWorld64.x,this.camWorld64.y,this.camWorld64.z)-t.star.sceneRadius);e=Math.min(e,n*1.25);for(let t of this.proceduralLayer.getPlanets()){let n=Math.hypot(this.camWorld64.x-t.world64.x,this.camWorld64.y-t.world64.y,this.camWorld64.z-t.world64.z),r=Math.max(t.spec.sceneRadius*.012,n-t.spec.sceneRadius);r*1.45<e&&(e=r*1.45)}}}else if(this.starSystem===`trappist1`&&this.currentDistance<8e4){let t=Math.max(M.sceneRadius*.15,Math.hypot(this.camWorld64.x,this.camWorld64.y,this.camWorld64.z)-M.sceneRadius);e=Math.min(e,t*1.25);for(let t of this.trappistNodes){let n=Math.hypot(this.camWorld64.x-t.world64.x,this.camWorld64.y-t.world64.y,this.camWorld64.z-t.world64.z),r=Math.max(t.spec.sceneRadius*.012,n-t.spec.sceneRadius);r*1.45<e&&(e=r*1.45)}}else if(this.starSystem===`tatoo`&&this.currentDistance<8e6){for(let t of this.tatooStarNodes){let n=Math.hypot(this.camWorld64.x-t.world64.x,this.camWorld64.y-t.world64.y,this.camWorld64.z-t.world64.z),r=Math.max(t.spec.sceneRadius*.15,n-t.spec.sceneRadius);r*1.25<e&&(e=r*1.25)}for(let t of this.tatooPlanetNodes){let n=Math.hypot(this.camWorld64.x-t.world64.x,this.camWorld64.y-t.world64.y,this.camWorld64.z-t.world64.z),r=Math.max(t.spec.sceneRadius*.012,n-t.spec.sceneRadius);r*1.45<e&&(e=r*1.45)}}else if(this.starSystem===`solar`&&this.currentDistance<8218373.056819965){let t=Math.max(D.sceneRadius*.15,Math.hypot(this.camWorld64.x,this.camWorld64.y,this.camWorld64.z)-D.sceneRadius);e=Math.min(e,t*1.25);for(let t of this.planetNodes){let n=Math.hypot(this.camWorld64.x-t.world64.x,this.camWorld64.y-t.world64.y,this.camWorld64.z-t.world64.z),r=Math.max(t.spec.sceneRadius*.002,n-t.spec.sceneRadius);r*1.45<e&&(e=r*1.45)}}return Math.max(.001,e)}stepFreeKeyboardFlight(e){if(!this.sizeCompareActive&&!this.isFreeFlightSystem())return;let t=(this.pressedKeys.has(`KeyW`)||this.pressedKeys.has(`ArrowUp`)?1:0)-(this.pressedKeys.has(`KeyS`)||this.pressedKeys.has(`ArrowDown`)?1:0),n=(this.pressedKeys.has(`KeyD`)||this.pressedKeys.has(`ArrowRight`)?1:0)-(this.pressedKeys.has(`KeyA`)||this.pressedKeys.has(`ArrowLeft`)?1:0),r=(this.pressedKeys.has(`KeyE`)||this.pressedKeys.has(`Space`)?1:0)-(this.pressedKeys.has(`KeyQ`)||this.pressedKeys.has(`KeyC`)?1:0),i=t!==0||n!==0||r!==0;if(this.sizeCompareActive){if(!i)return;this.disengageCinematicCamera(),this.cancelWarpSmoothly();let a=Math.sin(this.currentPolar),o=Math.cos(this.currentPolar),s=Math.cos(this.currentAzimuth),c=Math.sin(this.currentAzimuth),l=c,u=-s,d=-o*s,f=a,p=-o*c,m=this.pressedKeys.has(`ShiftLeft`)||this.pressedKeys.has(`ShiftRight`)?3.2:1,h=Math.max(1e-4,this.currentDistance)*.95*m;if(this.focusPanOffset64.x+=(l*n+d*r)*h*e,this.focusPanOffset64.y+=f*r*h*e,this.focusPanOffset64.z+=(u*n+p*r)*h*e,t!==0){let n=this.getSizeCompareDistanceBounds(),r=Math.exp((t>0?-1.1:1.1)*m*e);this.targetDistance=n?K(this.targetDistance*r,n.minDist,n.maxDist):K(this.targetDistance*r,this.minDistance,this.maxDistance)}return}if(i&&(this.lockedCosmicTarget=null,this.disengageCinematicCamera(),this.cancelWarpSmoothly(),this.enterFreeCamFromCurrent()),!this.freeCamActive)return;let a=Math.sin(this.currentPolar),o=Math.cos(this.currentPolar),s=Math.cos(this.currentAzimuth),c=Math.sin(this.currentAzimuth),l=-a*s,u=-o,d=-a*c,f=c,p=-s,m=-o*s,h=a,g=-o*c,_=this.computeZoomAdaptiveDistance(),v=this.pressedKeys.has(`ShiftLeft`)||this.pressedKeys.has(`ShiftRight`)?3.8:1,y=Math.max(.002,_)*1.15*v,b=0;if(t!==0){let n=(t>0?-.95:1.05)*v*e,r=K(this.targetDistance*Math.exp(n),this.minDistance,this.maxDistance),i=Math.abs(r-this.targetDistance);this.targetDistance=r,b=t>0?this.currentDistance<Math.max(.5,_*.65)||i<1e-4?1:.38:.12}let x=t*b*l+f*n+m*r,S=t*b*u+h*r,C=t*b*d+p*n+g*r,w=x*y,T=S*y,E=C*y,O=1-Math.exp(-10.5*e);if(this.freeVel64.x+=(w-this.freeVel64.x)*O,this.freeVel64.y+=(T-this.freeVel64.y)*O,this.freeVel64.z+=(E-this.freeVel64.z)*O,Math.hypot(this.freeVel64.x,this.freeVel64.y,this.freeVel64.z)>1e-9&&(this.freeTarget64.x+=this.freeVel64.x*e,this.freeTarget64.y+=this.freeVel64.y*e,this.freeTarget64.z+=this.freeVel64.z*e),this.starSystem===`procedural`){let e=this.proceduralLayer.currentSpec,t=this.proceduralLayer.getBodyFocusConfig(`system`)?.targetDist??4e5;if(e&&this.currentDistance<Math.max(t*16,4e6)){let t=this.currentDistance*a*s,n=this.currentDistance*o,r=this.currentDistance*a*c,i=this.freeTarget64.x+t,l=this.freeTarget64.y+n,u=this.freeTarget64.z+r;for(let e of this.proceduralLayer.getPlanets()){let t=i-e.world64.x,n=l-e.world64.y,r=u-e.world64.z,a=Math.hypot(t,n,r),o=e.spec.sceneRadius*1.06;if(a<o&&a>1e-9){let e=(o-a)/a;this.freeTarget64.x+=t*e,this.freeTarget64.y+=n*e,this.freeTarget64.z+=r*e}}let d=Math.hypot(i,l,u),f=e.star.sceneRadius*1.25;if(d<f&&d>1e-9){let e=(f-d)/d;this.freeTarget64.x+=i*e,this.freeTarget64.y+=l*e,this.freeTarget64.z+=u*e}}}else if(this.starSystem===`trappist1`&&this.currentDistance<8e4){let e=this.currentDistance*a*s,t=this.currentDistance*o,n=this.currentDistance*a*c,r=this.freeTarget64.x+e,i=this.freeTarget64.y+t,l=this.freeTarget64.z+n;for(let e of this.trappistNodes){let t=r-e.world64.x,n=i-e.world64.y,a=l-e.world64.z,o=Math.hypot(t,n,a),s=e.spec.sceneRadius*1.06;if(o<s&&o>1e-9){let e=(s-o)/o;this.freeTarget64.x+=t*e,this.freeTarget64.y+=n*e,this.freeTarget64.z+=a*e}}let u=Math.hypot(r,i,l),d=M.sceneRadius*1.25;if(u<d&&u>1e-9){let e=(d-u)/u;this.freeTarget64.x+=r*e,this.freeTarget64.y+=i*e,this.freeTarget64.z+=l*e}}else if(this.starSystem===`tatoo`&&this.currentDistance<8e6){let e=this.currentDistance*a*s,t=this.currentDistance*o,n=this.currentDistance*a*c,r=this.freeTarget64.x+e,i=this.freeTarget64.y+t,l=this.freeTarget64.z+n;for(let e of this.tatooPlanetNodes){let t=r-e.world64.x,n=i-e.world64.y,a=l-e.world64.z,o=Math.hypot(t,n,a),s=e.spec.sceneRadius*1.06;if(o<s&&o>1e-9){let e=(s-o)/o;this.freeTarget64.x+=t*e,this.freeTarget64.y+=n*e,this.freeTarget64.z+=a*e}}for(let e of this.tatooStarNodes){let t=r-e.world64.x,n=i-e.world64.y,a=l-e.world64.z,o=Math.hypot(t,n,a),s=e.spec.sceneRadius*1.25;if(o<s&&o>1e-9){let e=(s-o)/o;this.freeTarget64.x+=t*e,this.freeTarget64.y+=n*e,this.freeTarget64.z+=a*e}}}else if(this.starSystem===`solar`&&this.currentDistance<7044319.762988541){let e=this.currentDistance*a*s,t=this.currentDistance*o,n=this.currentDistance*a*c,r=this.freeTarget64.x+e,i=this.freeTarget64.y+t,l=this.freeTarget64.z+n;for(let e of this.planetNodes){let t=r-e.world64.x,n=i-e.world64.y,a=l-e.world64.z,o=Math.hypot(t,n,a),s=e.spec.sceneRadius*1.003;if(o<s&&o>1e-9){let e=(s-o)/o;this.freeTarget64.x+=t*e,this.freeTarget64.y+=n*e,this.freeTarget64.z+=a*e}}let u=Math.hypot(r,i,l),d=D.sceneRadius*1.18;if(u<d&&u>1e-9){let e=(d-u)/u;this.freeTarget64.x+=r*e,this.freeTarget64.y+=i*e,this.freeTarget64.z+=l*e}}}afterDraw(e){let t=this.renderer.getContext();if(typeof t.fenceSync==`function`){let n=t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE,0);t.flush();let r=()=>{this.disposed?n&&t.deleteSync(n):(n?t.getSyncParameter(n,t.SYNC_STATUS):t.SIGNALED)===t.UNSIGNALED?this.frameId=window.setTimeout(r,5):(n&&t.deleteSync(n),this.frameId=window.setTimeout(e,80))};this.frameId=window.setTimeout(r,5)}else this.frameId=window.setTimeout(e,80)}startLoop(){let e=()=>{this.disposed||document.hidden||(this.isSoftwareGl?this.afterDraw(t):this.frameId=requestAnimationFrame(t))},t=()=>{if(this.disposed||document.hidden)return;if(this.contextLost){e();return}let t=performance.now(),n=Math.max(.1,t-this.lastFrameMs),r=Math.min(this.isSoftwareGl?.1:.05,n/1e3);if(this.lastFrameMs=t,this.elapsedSec+=r,!this.isSoftwareGl&&n<180&&(this.smoothFrameMs=this.smoothFrameMs*.88+n*.12,t-this.lastDprAdjustMs>550)){let e=this.currentDpr;this.smoothFrameMs>22&&this.currentDpr>.75?e=Math.max(.75,Math.round((this.currentDpr-.12)*100)/100):this.smoothFrameMs<16.2&&this.currentDpr<this.baseDpr&&(e=Math.min(this.baseDpr,Math.round((this.currentDpr+.08)*100)/100)),e!==this.currentDpr&&(this.currentDpr=e,this.lastDprAdjustMs=t,this.renderer.setPixelRatio(e),this.cosmicLayer.setPixelRatio(e),this.swGalaxyLayer.setPixelRatio(e),this.deepStarMaterial.uniforms.uPixelRatio.value=e)}if(this.stepOrbits(r*this.timeScale),this.stepFreeKeyboardFlight(r),this.getFocusedWorld64(this.focusTarget64),this.wormholeTransit.active){let e=K((t-this.wormholeTransit.startMs)/Math.max(1,this.wormholeTransit.durationMs),0,1),n=e*e*e;this.currentLookAt64.x=this.wormholeWorld64.x,this.currentLookAt64.y=this.wormholeWorld64.y,this.currentLookAt64.z=this.wormholeWorld64.z;let i=this.WORMHOLE_RADIUS*1.04,a=Math.log(Math.max(i,this.wormholeTransit.startDist)),o=Math.log(i);if(this.currentDistance=Math.exp(a+(o-a)*n),this.targetDistance=this.currentDistance,this.currentAzimuth+=r*(.45+e*2.4),this.targetAzimuth=this.currentAzimuth,e>=1){this.wormholeTransit.active=!1,this.setStarSystem(`gargantua`),this.focusBody(`endurance`);let e=this.gargantuaPlanetById.get(`endurance`);e&&(this.warp.active=!1,this.currentLookAt64.x=this.focusTarget64.x,this.currentLookAt64.y=this.focusTarget64.y,this.currentLookAt64.z=this.focusTarget64.z,this.currentPolar=this.targetPolar,this.currentAzimuth=this.targetAzimuth-.16,this.currentDistance=e.spec.sceneRadius*8.5)}}else if(this.warp.active){let e=this.warp.elapsed===0?Math.min(r,.0167):r;this.warp.elapsed+=e;let t=K(this.warp.elapsed/this.warp.duration,0,1),n=1-(1-t)**4,i=1-n;this.currentLookAt64.x=this.focusTarget64.x+this.warp.startOffsetX*i,this.currentLookAt64.y=this.focusTarget64.y+this.warp.startOffsetY*i,this.currentLookAt64.z=this.focusTarget64.z+this.warp.startOffsetZ*i;let a=this.warp.startLogDist+(this.warp.targetLogDist-this.warp.startLogDist)*n;this.currentDistance=Math.exp(a),this.currentPolar=this.warp.startPolar+(this.targetPolar-this.warp.startPolar)*n,this.currentAzimuth=this.warp.startAzimuth+this.warp.deltaAzimuth*n,t>=1&&(this.warp.active=!1,this.warpSettleFrames=2,this.lookOffset64.x=0,this.lookOffset64.y=0,this.lookOffset64.z=0,this.currentLookAt64.x=this.focusTarget64.x,this.currentLookAt64.y=this.focusTarget64.y,this.currentLookAt64.z=this.focusTarget64.z,this.currentDistance=this.targetDistance,this.currentPolar=this.targetPolar,this.currentAzimuth=this.targetAzimuth)}else{this.warpSettleFrames>0&&this.warpSettleFrames--,this.stepCinematicCamera(r);let e=this.isSoftwareGl?15:this.cinematicEnabled?4.8:11.5,t=1-Math.exp(-e*r);if(this.isFreeFlightSystem()&&this.freeCamActive){let e=1-Math.exp(-(this.isSoftwareGl?18:13)*r);this.currentLookAt64.x+=(this.focusTarget64.x-this.currentLookAt64.x)*e,this.currentLookAt64.y+=(this.focusTarget64.y-this.currentLookAt64.y)*e,this.currentLookAt64.z+=(this.focusTarget64.z-this.currentLookAt64.z)*e}else{let e=Math.exp(-12.5*r);this.lookOffset64.x*=e,this.lookOffset64.y*=e,this.lookOffset64.z*=e,Math.abs(this.lookOffset64.x)<1e-9&&(this.lookOffset64.x=0),Math.abs(this.lookOffset64.y)<1e-9&&(this.lookOffset64.y=0),Math.abs(this.lookOffset64.z)<1e-9&&(this.lookOffset64.z=0),this.currentLookAt64.x=this.focusTarget64.x+this.focusPanOffset64.x+this.sizeCompareOffset64.x+this.lookOffset64.x,this.currentLookAt64.y=this.focusTarget64.y+this.focusPanOffset64.y+this.sizeCompareOffset64.y+this.lookOffset64.y,this.currentLookAt64.z=this.focusTarget64.z+this.focusPanOffset64.z+this.sizeCompareOffset64.z+this.lookOffset64.z}(!Number.isFinite(this.targetDistance)||this.targetDistance<=0)&&(this.targetDistance=Math.max(this.minDistance,1)),(!Number.isFinite(this.currentDistance)||this.currentDistance<=0)&&(this.currentDistance=this.targetDistance);let n=this.getFocusedBodyRadius(),i=this.isFocusedStar();if(!this.sizeCompareActive&&n>0&&!i){let e=Math.max(1e-7,this.currentDistance-n),r=Math.max(1e-7,this.targetDistance-n);this.currentDistance=n+Math.exp(Math.log(e)+(Math.log(r)-Math.log(e))*t)}else{let e=Math.log(Math.max(1e-5,this.currentDistance)),n=Math.log(Math.max(1e-5,this.targetDistance));this.currentDistance=Math.exp(e+(n-e)*t)}this.currentPolar=pt.damp(this.currentPolar,this.targetPolar,e,r);let a=this.targetAzimuth-this.currentAzimuth;Number.isFinite(a)?a=((a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI:(a=0,this.currentAzimuth=Number.isFinite(this.targetAzimuth)?this.targetAzimuth:0),this.currentAzimuth+=a*t}if(this.syncFloatingOrigin(r),this.syncSizeComparison(r),this.emitSaveableWorldIfChanged(),this.starSystem===`procedural`){let e=this.warp.active||this.warpSettleFrames>0||t-this.lastWheelTimeMs<200;this.proceduralLayer.stepGpuBakeFrame(e)}this.renderer.render(this.scene,this.camera),this.projectMarkers(),e()},n=()=>{this.disposed||(document.hidden?(cancelAnimationFrame(this.frameId),clearTimeout(this.frameId)):(this.lastFrameMs=performance.now(),e()))};document.addEventListener(`visibilitychange`,n),this.abort.signal.addEventListener(`abort`,()=>{document.removeEventListener(`visibilitychange`,n)}),document.hidden||t()}captureScreenshotDataUrl(){if(this.disposed||this.contextLost)return null;let e=[],t=t=>{t&&t.visible&&(t.visible=!1,e.push(t))};for(let e of this.planetNodes){t(e.orbitLine);for(let n of e.moons)t(n.orbitLine)}for(let e of this.trappistNodes)t(e.orbitLine);for(let e of this.tatooStarNodes)t(e.orbitLine);for(let e of this.tatooPlanetNodes){t(e.orbitLine);for(let n of e.moons)t(n.orbitLine)}for(let e of this.gargantuaPlanetNodes)t(e.orbitLine);let n=this.proceduralLayer.hideOrbitsForSnapshot(),r=this.showOrbits;r&&this.swGalaxyLayer.setOrbitsVisible(!1);try{return this.renderer.render(this.scene,this.camera),this.renderer.domElement.toDataURL(`image/png`)}catch{return null}finally{for(let t of e)t.visible=!0;n(),r&&this.swGalaxyLayer.setOrbitsVisible(!0)}}dispose(){this.disposed=!0,cancelAnimationFrame(this.frameId),clearTimeout(this.frameId),this.trappistBakeTimer&&=(clearTimeout(this.trappistBakeTimer),0),this.trappistBakeQueue.length=0,this.tatooBakeTimer&&=(clearTimeout(this.tatooBakeTimer),0),this.tatooBakeQueue.length=0,this.gargantuaBakeTimer&&=(clearTimeout(this.gargantuaBakeTimer),0),this.gargantuaBakeQueue.length=0;for(let e of this.prefetchTimers)clearTimeout(e);this.prefetchTimers.length=0,this.abort.abort(),this.unbindEvents(),this.resizeObserver.disconnect(),this.tileLayer.dispose(),this.cosmicLayer.dispose(),this.swGalaxyLayer.dispose(),this.proceduralLayer.dispose();for(let e of this.ownedTextures)e.dispose();for(let e of this.ownedGeometries)e.dispose();for(let e of this.ownedMaterials)e.dispose();this.renderer.dispose(),this.renderer.domElement.parentElement===this.container&&this.container.removeChild(this.renderer.domElement)}},Za=new Set([`solar`,`trappist1`,`tatoo`,`gargantua`,`procedural`,`cosmic`]),Qa=new Set([`real`,`starwars`]),$a=new Set([`planet`,`moon`,`star`,`black_hole`,`pulsar`,`galaxy`,`nebula`,`cluster`]),eo=/^[a-zA-Z0-9_\-:.]+$/;function to(e,t){return String(e??``).trim().slice(0,t)}function no(e,t=0){if(e===null||e.trim()===``)return t;let n=Number(e);return Number.isFinite(n)?n:t}function ro(e){return!Number.isFinite(e)||Math.abs(e)<1e-6?`0`:Number(e.toFixed(4)).toString()}function io(e,t){let n=t??(typeof window<`u`&&window.location?window.location.href:`https://cosmos.local/`),r=new URL(n);r.search=``,r.hash=``;let i=r.searchParams;i.set(`sys`,e.systemId),i.set(`body`,to(e.bodyId,120)),e.kind&&e.kind!==`planet`&&i.set(`k`,e.kind);let a=e.systemId===`tatoo`||e.systemId===`procedural`&&e.swSystemId?`starwars`:`real`;if(e.universe!==a&&i.set(`u`,e.universe),e.systemId===`procedural`){if(e.swSystemId)i.set(`sw`,to(e.swSystemId,100));else{let t=Number.isFinite(e.procSeed)?Math.max(0,Math.floor(e.procSeed)):1337;i.set(`seed`,String(t)),e.procStarName&&i.set(`star`,to(e.procStarName,100)),e.procSpectral&&i.set(`spec`,to(e.procSpectral,24)),e.procGalaxy&&e.procGalaxy!==`Milky Way`&&i.set(`gal`,to(e.procGalaxy,100)),(Math.abs(e.originX)>1e-6||Math.abs(e.originY)>1e-6||Math.abs(e.originZ)>1e-6)&&(i.set(`ox`,ro(e.originX)),i.set(`oy`,ro(e.originY)),i.set(`oz`,ro(e.originZ)))}e.bodyName&&e.bodyName!==e.bodyId&&i.set(`name`,to(e.bodyName,100))}else e.systemId===`cosmic`&&(Number.isFinite(e.procSeed)&&e.procSeed>=0&&i.set(`seed`,String(Math.floor(e.procSeed))),e.bodyName&&e.bodyName!==e.bodyId&&i.set(`name`,to(e.bodyName,100)),e.procSpectral&&i.set(`spec`,to(e.procSpectral,24)),e.procGalaxy&&e.procGalaxy!==`Milky Way`&&i.set(`gal`,to(e.procGalaxy,100)),(Math.abs(e.originX)>1e-6||Math.abs(e.originY)>1e-6||Math.abs(e.originZ)>1e-6)&&(i.set(`ox`,ro(e.originX)),i.set(`oy`,ro(e.originY)),i.set(`oz`,ro(e.originZ))));return r.toString()}function ao(e){if(!e||e===`?`)return null;let t=new URLSearchParams(e),n=to(t.get(`sys`),24),r=to(t.get(`body`),120);if(!Za.has(n)||!r||!eo.test(r))return null;let i=to(t.get(`k`),16),a=$a.has(i)?i:`planet`,o=to(t.get(`sw`),100),s=to(t.get(`u`),16),c=Qa.has(s)?s:n===`tatoo`||n===`procedural`&&o?`starwars`:`real`,l=-1,u=``,d=``,f=``,p=0,m=0,h=0;if(n===`procedural`){if(!o){let e=t.get(`seed`);if(e===null||e.trim()===``)return null;let n=Number(e);if(!Number.isFinite(n)||n<0||n>0xffffffff)return null;l=Math.floor(n),u=to(t.get(`star`),100),d=to(t.get(`spec`),24),f=to(t.get(`gal`),100)||`Milky Way`,p=no(t.get(`ox`),0),m=no(t.get(`oy`),0),h=no(t.get(`oz`),0)}}else if(n===`cosmic`){let e=t.get(`seed`);if(e!==null&&e.trim()!==``){let t=Number(e);Number.isFinite(t)&&t>=0&&t<=0xffffffff&&(l=Math.floor(t))}d=to(t.get(`spec`),24),f=to(t.get(`gal`),100)||``,p=no(t.get(`ox`),0),m=no(t.get(`oy`),0),h=no(t.get(`oz`),0)}let g=to(t.get(`name`),100)||r,_=n===`procedural`?u||o||`Procedural System`:n===`cosmic`?f||`Deep Space`:n===`trappist1`?`TRAPPIST-1`:n===`tatoo`?`Tatoo System`:n===`gargantua`?`Gargantua`:`Solar System`;return{id:`shared_${n}_${r}`.replace(/[^a-zA-Z0-9_-]/g,`_`).slice(0,120),savedAtMs:0,bodyId:r,bodyName:g,systemId:n,universe:c,systemName:_,kind:a,subtitle:``,accentColor:`#86caff`,isLandable:!1,procSeed:l,procStarName:u,procSpectral:d,procGalaxy:f,swSystemId:o,originX:p,originY:m,originZ:h}}async function oo(e){try{if(navigator.clipboard&&typeof navigator.clipboard.writeText==`function`)return await navigator.clipboard.writeText(e),!0}catch{}try{let t=document.createElement(`textarea`);t.value=e,t.setAttribute(`readonly`,``),t.style.position=`fixed`,t.style.top=`-9999px`,t.style.left=`-9999px`,document.body.appendChild(t),t.select(),t.setSelectionRange(0,e.length);let n=document.execCommand(`copy`);return document.body.removeChild(t),n}catch{return!1}}function so({ariaLabel:e,className:t=``,contentClassName:n=``,children:r}){let i=(0,W.useRef)(null),a=(0,W.useRef)(null),o=(0,W.useRef)(null),[s,c]=(0,W.useState)({overflow:!1,thumbWidthPct:100,thumbLeftPct:0}),[l,u]=(0,W.useState)(!1),d=(0,W.useCallback)(()=>{let e=i.current;if(!e)return;let{scrollLeft:t,scrollWidth:n,clientWidth:r}=e,a=n-r;if(a<=2){c(e=>e.overflow?{overflow:!1,thumbWidthPct:100,thumbLeftPct:0}:e);return}let o=Math.max(14,r/n*100),s=100-o,l=t/a*s;c({overflow:!0,thumbWidthPct:o,thumbLeftPct:l})},[]);(0,W.useEffect)(()=>{let e=i.current;if(!e)return;d();let t=new ResizeObserver(()=>d());return t.observe(e),e.firstElementChild&&t.observe(e.firstElementChild),window.addEventListener(`resize`,d),()=>{t.disconnect(),window.removeEventListener(`resize`,d)}},[d,r]);let f=(0,W.useCallback)(e=>{let t=i.current;!t||t.scrollWidth<=t.clientWidth+2||Math.abs(e.deltaY)>Math.abs(e.deltaX)&&(t.scrollLeft+=e.deltaY)},[]),p=(0,W.useCallback)(e=>{let t=i.current;t&&t.scrollBy({left:e,behavior:`smooth`})},[]),m=(0,W.useCallback)(e=>{e.stopPropagation();let t=i.current;t&&(e.currentTarget.setPointerCapture(e.pointerId),o.current={startX:e.clientX,startScrollLeft:t.scrollLeft},u(!0))},[]),h=(0,W.useCallback)(e=>{let t=o.current,n=i.current,r=a.current;if(!t||!n||!r)return;let s=n.scrollWidth-n.clientWidth;if(s<=0)return;let c=r.clientWidth,l=Math.max(c*.14,n.clientWidth/n.scrollWidth*c),u=Math.max(1,c-l),d=e.clientX-t.startX;n.scrollLeft=t.startScrollLeft+d/u*s},[]),g=(0,W.useCallback)(e=>{o.current&&(o.current=null,u(!1),e.currentTarget.hasPointerCapture(e.pointerId)&&e.currentTarget.releasePointerCapture(e.pointerId))},[]),_=(0,W.useCallback)(e=>{let t=i.current,n=a.current;if(!t||!n)return;let r=n.getBoundingClientRect(),o=(e.clientX-r.left)/Math.max(1,r.width),s=t.scrollWidth-t.clientWidth;t.scrollTo({left:Math.max(0,Math.min(s,o*t.scrollWidth-t.clientWidth*.5)),behavior:`smooth`})},[]);return(0,G.jsxs)(`nav`,{"aria-label":e,className:`pixel-panel max-w-full flex flex-col ${t}`,children:[(0,G.jsx)(`div`,{ref:i,onScroll:d,onWheel:f,className:`pixel-hide-scrollbar w-full overflow-x-auto overflow-y-hidden`,children:(0,G.jsx)(`div`,{className:`flex items-center w-max ${n}`,children:r})}),s.overflow&&(0,G.jsxs)(`div`,{className:`flex items-center gap-1 pt-1 select-none`,"aria-hidden":`true`,children:[(0,G.jsx)(`button`,{type:`button`,tabIndex:-1,onClick:()=>p(-200),className:`w-4 h-3 shrink-0 flex items-center justify-center bg-[#0d192e] border border-[#2b4a78] text-[#8fb4e6] hover:text-white hover:border-[#63b3ff] cursor-pointer p-0`,children:(0,G.jsx)(`svg`,{width:`7`,height:`7`,viewBox:`0 0 8 8`,fill:`none`,children:(0,G.jsx)(`path`,{d:`M5.5 1.5L2.5 4L5.5 6.5`,stroke:`currentColor`,strokeWidth:`1.6`})})}),(0,G.jsx)(`div`,{ref:a,onPointerDown:_,className:`relative flex-1 h-2.5 bg-[#08101f] border border-[#223d66] cursor-pointer`,children:(0,G.jsx)(`div`,{onPointerDown:m,onPointerMove:h,onPointerUp:g,onPointerCancel:g,style:{width:`${s.thumbWidthPct}%`,left:`${s.thumbLeftPct}%`},className:`absolute top-0 bottom-0 cursor-grab active:cursor-grabbing border ${l?`bg-[#5daeff] border-[#b7deff]`:`bg-[#2c5996] border-[#6cb2f8] hover:bg-[#3e72b8]`}`})}),(0,G.jsx)(`button`,{type:`button`,tabIndex:-1,onClick:()=>p(200),className:`w-4 h-3 shrink-0 flex items-center justify-center bg-[#0d192e] border border-[#2b4a78] text-[#8fb4e6] hover:text-white hover:border-[#63b3ff] cursor-pointer p-0`,children:(0,G.jsx)(`svg`,{width:`7`,height:`7`,viewBox:`0 0 8 8`,fill:`none`,children:(0,G.jsx)(`path`,{d:`M2.5 1.5L5.5 4L2.5 6.5`,stroke:`currentColor`,strokeWidth:`1.6`})})})]})]})}var co=typeof window<`u`&&(window.location.hostname===`hypergenius12.com`||window.location.hostname.endsWith(`.github.io`)),lo=[{id:`all`,label:`All`},{id:`star`,label:`Stars`},{id:`planet`,label:`Planets`},{id:`galaxy`,label:`Galaxies`},{id:`nebula`,label:`Nebulae`},{id:`black_hole`,label:`Black Holes`}],uo=[{id:`all`,label:`All`},{id:`planet`,label:`Planets`},{id:`moon`,label:`Moons`},{id:`system`,label:`Systems`},{id:`nebula`,label:`Nebulae`},{id:`companion`,label:`Galaxy`}];function fo({open:e,universe:t,onClose:n,onSelect:r,onLocateOnMap:i,onSelectStarWars:a,findExactGenerated:o}){let s=(0,W.useRef)(null),[c,l]=(0,W.useState)(t),[u,d]=(0,W.useState)(``),[f,p]=(0,W.useState)(`all`),[m,h]=(0,W.useState)(`all`),[g,_]=(0,W.useState)([]),[v,y]=(0,W.useState)(!1),[b,S]=(0,W.useState)(0),[C,w]=(0,W.useState)(()=>!!Xr()),T=(0,W.useRef)(new Map);(0,W.useEffect)(()=>{if(!e)return;l(t),d(``),p(`all`),h(`all`),_([]),S(0),Xr()||Zr().then(e=>{e&&w(!0)});let n=window.setTimeout(()=>{s.current?.focus()},20);return()=>clearTimeout(n)},[e,t]);let E=(0,W.useMemo)(()=>{if(c!==`real`)return[];let e=f===`all`?`all`:f,t=te(u,e,24),n=u.trim();if(n.length>=2){let r=C?Qr(n,e,20):[],i=o?o(n,e):[...ve(n,e),...ne(n,e,8).map(e=>e.rec)];if(r.length>0||i.length>0){let e=x(n),a=t=>x(t)===e,o=t=>x(t).startsWith(e),s=t.filter(e=>a(e.name)),c=r.filter(e=>a(e.name)),l=i.filter(e=>a(e.name)),u=t.filter(e=>!a(e.name)&&o(e.name)),d=r.filter(e=>!a(e.name)&&o(e.name)),f=t.filter(e=>!a(e.name)&&!o(e.name)),p=r.filter(e=>!a(e.name)&&!o(e.name)),m=i.filter(e=>!a(e.name));return[...s,...c,...l,...u,...d,...f,...p,...m]}}return t},[c,u,f,o,C]),D=(0,W.useMemo)(()=>{if(c===`starwars`)return le(u,m===`all`?`all`:m,28);let e=u.trim();return e.length>=2&&f===`all`?le(e,`all`,4):[]},[c,u,m,f]);(0,W.useEffect)(()=>{if(_([]),!e||c!==`real`||co){y(!1);return}let t=u.trim();if(t.length<2){y(!1);return}let n=`${f}:${t.toLowerCase()}`,r=T.current.get(n);if(r){_(r),y(!1);return}let i=new AbortController;y(!0);let a=window.setTimeout(async()=>{try{let e=new URLSearchParams({q:t});f!==`all`&&e.set(`kind`,f);let r=await fetch(`/api/catalog/search?${e.toString()}`,{signal:i.signal});if(!r.ok){r.status===404&&(co=!0),i.signal.aborted||y(!1);return}let a=await r.json();if(!i.signal.aborted){let e=Array.isArray(a.results)?a.results:[];if(T.current.size>120){let e=T.current.keys().next().value;e!==void 0&&T.current.delete(e)}T.current.set(n,e),_(e),y(!1)}}catch{i.signal.aborted||y(!1)}},130);return()=>{clearTimeout(a),i.abort()}},[e,c,u,f]);let O=(0,W.useMemo)(()=>{let e=new Set,t=[],n=n=>{let r=n.name.toLowerCase().replace(/\s+/g,` `).trim();e.has(r)||(e.add(r),t.push(n))};for(let e of E)n(e);for(let e of g)n(e);return t.slice(0,30)},[E,g]),k=c===`starwars`?D.length:O.length+D.length;if((0,W.useEffect)(()=>{S(0)},[c,u,f,m]),!e)return null;let A=e=>{if(c===`starwars`){let t=D[e];t&&(a(t),n());return}if(e<O.length){r(O[e]),n();return}let t=D[e-O.length];t&&(a(t),n())};return(0,G.jsx)(`div`,{role:`dialog`,"aria-modal":`true`,"aria-label":`Universe Search`,onClick:n,className:`fixed inset-0 z-40 bg-black/70 flex items-start justify-center pt-16 px-4`,children:(0,G.jsxs)(`div`,{onClick:e=>e.stopPropagation(),className:`pixel-dialog w-full max-w-[780px] flex flex-col overflow-hidden`,children:[(0,G.jsxs)(`div`,{className:`flex items-center gap-2.5 px-3.5 py-2.5 border-b-2 border-[#254470]`,children:[(0,G.jsx)(`input`,{ref:s,type:`text`,value:u,onChange:e=>d(e.target.value),onKeyDown:e=>{e.key===`Escape`?(e.preventDefault(),n()):e.key===`ArrowDown`?(e.preventDefault(),S(e=>Math.min(Math.max(0,k-1),e+1))):e.key===`ArrowUp`?(e.preventDefault(),S(e=>Math.max(0,e-1))):e.key===`Enter`&&k>0&&(e.preventDefault(),A(b))},placeholder:`Search`,"aria-label":`Search`,className:`flex-1 bg-transparent text-[#eef5ff] placeholder-[#5e7ca8] text-xs outline-none min-w-0 font-mono-num`}),v&&c===`real`&&(0,G.jsx)(`span`,{className:`font-pixel text-[9px] text-[#7dc4ff] shrink-0`,children:`SCANNING...`}),u&&(0,G.jsx)(`button`,{type:`button`,onClick:()=>{d(``),s.current?.focus()},"aria-label":`Clear search`,className:`pixel-chip`,children:`Clear`}),(0,G.jsx)(`button`,{type:`button`,onClick:n,"aria-label":`Close search`,className:`pixel-chip`,children:`Esc`})]}),(0,G.jsxs)(`div`,{className:`flex flex-wrap items-center gap-1 px-3 py-2 border-b-2 border-[#1f3961] bg-[#070f1e]`,children:[(0,G.jsx)(`button`,{type:`button`,"data-active":c===`real`,onClick:()=>l(`real`),className:`pixel-chip`,children:`Real`}),(0,G.jsx)(`button`,{type:`button`,"data-active":c===`starwars`,onClick:()=>l(`starwars`),className:`pixel-chip`,children:`Star Wars`}),(0,G.jsx)(`div`,{className:`w-[2px] h-4 bg-[#274675] mx-1 shrink-0`}),c===`starwars`?uo.map(e=>(0,G.jsx)(`button`,{type:`button`,"data-active":m===e.id,onClick:()=>h(e.id),className:`pixel-chip`,children:e.label},e.id)):lo.map(e=>(0,G.jsx)(`button`,{type:`button`,"data-active":f===e.id,onClick:()=>p(e.id),className:`pixel-chip`,children:e.label},e.id))]}),(0,G.jsx)(`div`,{className:`max-h-[56vh] overflow-y-auto divide-y divide-[#1a3052]`,children:k===0?(0,G.jsx)(`div`,{className:`px-4 py-8 text-center`,children:(0,G.jsx)(`p`,{className:`font-pixel text-[10px] text-[#7c98be]`,children:v&&c===`real`?`SEARCHING CATALOG...`:`NO MATCHING OBJECTS`})}):c===`starwars`?D.map((e,t)=>(0,G.jsx)(`button`,{type:`button`,onMouseEnter:()=>S(t),onClick:()=>{a(e),n()},className:`w-full text-left px-3.5 py-2 flex items-center cursor-pointer border-0 ${t===b?`bg-[#17325c]`:`bg-transparent hover:bg-[#112445]`}`,children:(0,G.jsx)(`span`,{className:`font-pixel text-[10.5px] text-[#eef5ff] leading-tight truncate`,children:e.name})},e.id)):(0,G.jsxs)(G.Fragment,{children:[O.map((e,t)=>{let a=t===b,o=!(!i||e.nativeTarget);return(0,G.jsxs)(`div`,{onMouseEnter:()=>S(t),className:`w-full flex items-center gap-1 pr-3 ${a?`bg-[#17325c]`:`bg-transparent hover:bg-[#112445]`}`,children:[(0,G.jsx)(`button`,{type:`button`,onClick:()=>{r(e),n()},className:`flex-1 min-w-0 text-left pl-3.5 pr-2 py-2 flex items-center cursor-pointer border-0 bg-transparent`,children:(0,G.jsx)(`span`,{className:`font-pixel text-[10.5px] leading-tight truncate text-[#eef5ff]`,children:e.name})}),o&&(0,G.jsx)(`button`,{type:`button`,"aria-label":`Locate ${e.name} on 3D map`,onClick:()=>{i?.(e),n()},className:`pixel-chip shrink-0`,children:`Map`})]},`${e.source}_${e.id}_${t}`)}),D.map((e,t)=>{let r=O.length+t;return(0,G.jsx)(`button`,{type:`button`,onMouseEnter:()=>S(r),onClick:()=>{a(e),n()},className:`w-full text-left px-3.5 py-2 flex items-center cursor-pointer border-0 ${r===b?`bg-[#17325c]`:`bg-transparent hover:bg-[#112445]`}`,children:(0,G.jsx)(`span`,{className:`font-pixel text-[10.5px] text-[#eef5ff] leading-tight truncate`,children:e.name})},`sw_${e.id}`)})]})})]})})}function po({open:e,onClose:t,savedPlanets:n,currentWorld:r,isCurrentWorldSaved:i,onSaveCurrentWorld:a,onVisitSaved:o,onRemoveSaved:s,onCopyLink:c,copiedId:l,user:u,authReady:d,authBusy:f,syncError:p,onSignIn:m,onSignOut:h}){let[g,_]=(0,W.useState)(`all`),v=(0,W.useMemo)(()=>g===`all`?n:g===`star`?n.filter(e=>e.kind===`star`||e.kind===`pulsar`):g===`galaxy`?n.filter(e=>e.kind===`galaxy`||e.kind===`cluster`):n.filter(e=>e.kind===g),[n,g]);return e?(0,G.jsxs)(`div`,{role:`dialog`,"aria-label":`Saved Objects`,className:`fixed top-16 left-4 z-30 pixel-dialog p-3.5 w-[336px] max-w-[calc(100vw-32px)] max-h-[min(74vh,560px)] flex flex-col gap-2.5`,children:[(0,G.jsxs)(`div`,{className:`flex items-center justify-between pb-2 border-b-2 border-[#23406b] shrink-0`,children:[(0,G.jsx)(`div`,{className:`flex items-center gap-2`,children:(0,G.jsx)(`span`,{className:`font-pixel text-[11px] text-[#eef5ff]`,children:`SAVED`})}),(0,G.jsx)(`button`,{type:`button`,"aria-label":`Close saved planets`,onClick:t,className:`pixel-chip px-1.5 py-0.5`,children:`X`})]}),(0,G.jsx)(`div`,{className:`flex items-center justify-between gap-2 px-2 py-1.5 bg-[#091326] border border-[#1f3b68] shrink-0`,children:u?(0,G.jsxs)(G.Fragment,{children:[(0,G.jsxs)(`div`,{className:`min-w-0 flex flex-col`,children:[(0,G.jsx)(`span`,{className:`font-pixel text-[9px] text-[#8ee4ff] leading-tight truncate`,children:`CLOUD SYNCED`}),(0,G.jsx)(`span`,{className:`text-[10px] text-[#9cb6db] truncate`,children:u.displayName||u.email||`Signed in`})]}),(0,G.jsx)(`button`,{type:`button`,disabled:f,onClick:h,className:`pixel-chip shrink-0`,children:`Sign out`})]}):(0,G.jsxs)(G.Fragment,{children:[(0,G.jsxs)(`div`,{className:`min-w-0 flex flex-col`,children:[(0,G.jsx)(`span`,{className:`font-pixel text-[9px] text-[#b4cbe9] leading-tight`,children:`LOCAL SAVES`}),(0,G.jsx)(`span`,{className:`text-[10px] text-[#7f9bc2] truncate`,children:`Sign in to sync across devices`})]}),(0,G.jsx)(`button`,{type:`button`,disabled:!d||f,onClick:m,className:`pixel-chip text-[#ffe5a8] shrink-0`,children:f?`...`:`Google Sync`})]})}),p&&(0,G.jsx)(`div`,{className:`px-2 py-1 text-[10px] text-[#ffadad] bg-[#2a1018] border border-[#6e2838] shrink-0`,children:p}),r&&(0,G.jsxs)(`div`,{className:`flex items-center justify-between gap-2 px-2 py-1.5 bg-[#0d1c36] border border-[#2a4d82] shrink-0`,children:[(0,G.jsxs)(`div`,{className:`min-w-0`,children:[(0,G.jsx)(`div`,{className:`font-pixel text-[9.5px] text-[#eef5ff] truncate`,children:r.bodyName}),(0,G.jsx)(`div`,{className:`text-[10px] text-[#8fb2df] truncate`,children:r.systemName})]}),(0,G.jsx)(`button`,{type:`button`,"data-active":i,onClick:a,className:`pixel-chip shrink-0 text-[#ffe39c]`,children:i?`Saved`:`Save`})]}),n.length>0&&(0,G.jsx)(`div`,{className:`flex flex-wrap items-center gap-1 shrink-0`,children:[{id:`all`,label:`All`},{id:`planet`,label:`Planets`},{id:`moon`,label:`Moons`},{id:`black_hole`,label:`Black Holes`},{id:`star`,label:`Stars`},{id:`galaxy`,label:`Galaxies`},{id:`nebula`,label:`Nebulae`}].map(e=>(0,G.jsx)(`button`,{type:`button`,"data-active":g===e.id,onClick:()=>_(e.id),className:`pixel-chip`,children:e.label},e.id))}),(0,G.jsx)(`div`,{className:`overflow-y-auto flex-1 min-h-0 space-y-1.5 pr-0.5`,children:v.length===0?(0,G.jsxs)(`div`,{className:`py-6 px-3 text-center space-y-1.5 border border-dashed border-[#223e69] bg-[#070f1f]`,children:[(0,G.jsx)(`p`,{className:`font-pixel text-[10px] text-[#c7daf5]`,children:n.length===0?`NOTHING SAVED YET`:`NO MATCHING ITEMS`}),(0,G.jsxs)(`p`,{className:`text-[11px] text-[#7e9ac2] leading-relaxed`,children:[`Click any planet, moon, star, black hole, galaxy, or nebula and press `,(0,G.jsx)(`span`,{className:`text-[#ffe39c]`,children:`Save`}),` to bookmark it here.`]})]}):v.map(e=>(0,G.jsxs)(`div`,{className:`flex items-center justify-between gap-2 px-2.5 py-2 bg-[#0a1428] border border-[#203c69] hover:border-[#4b84d6] transition-colors`,children:[(0,G.jsx)(`button`,{type:`button`,onClick:()=>{o(e),t()},className:`min-w-0 flex-1 flex items-center text-left bg-transparent border-0 p-0 cursor-pointer group`,children:(0,G.jsxs)(`div`,{className:`min-w-0 flex-1`,children:[(0,G.jsx)(`div`,{className:`font-pixel text-[10px] text-[#eef5ff] group-hover:text-[#9cd2ff] truncate leading-snug`,children:e.bodyName}),(0,G.jsx)(`div`,{className:`text-[10px] text-[#83a3cf] truncate leading-snug`,children:e.systemName})]})}),(0,G.jsxs)(`div`,{className:`flex items-center gap-1 shrink-0`,children:[(0,G.jsx)(`button`,{type:`button`,"data-active":l===e.id,"aria-label":`Copy shareable link for ${e.bodyName}`,title:`Copy shareable link for ${e.bodyName}`,onClick:()=>c(e),className:`pixel-chip px-1.5 text-[#9cd2ff]`,children:l===e.id?`Copied`:`Link`}),(0,G.jsx)(`button`,{type:`button`,"aria-label":`Remove ${e.bodyName} from saved planets`,title:`Remove`,onClick:()=>s(e),className:`pixel-chip px-1.5 text-[#ffb4b4]`,children:`×`})]})]},e.id))})]}):null}function mo({stats:e,comparing:t,savedPlanets:n=[],compareTargetId:r=`auto`,onSelectCompareTarget:i,onToggleCompare:a,onClose:o}){let s=Ui(e.temperatureK),c=Vi(e),l=Ri(e),u=n.filter(e=>e.kind===`planet`||e.kind===`moon`||e.kind===`star`||e.kind===`black_hole`||e.kind===`pulsar`),d=u.find(e=>e.id===r),f=r===`earth`?`Earth`:r===`sun`?`Sun`:r===`solar_system`?`Solar System`:d?d.bodyName:c.refLabel;return(0,G.jsxs)(`div`,{role:`region`,"aria-label":`${e.name} quick stats`,className:`pixel-dialog p-3 w-[256px] max-w-[calc(100vw-32px)] space-y-2.5`,children:[(0,G.jsxs)(`div`,{className:`flex items-start justify-between gap-2 pb-1.5 border-b border-[#23406b]`,children:[(0,G.jsxs)(`div`,{className:`min-w-0`,children:[(0,G.jsx)(`div`,{className:`font-pixel text-[10px] text-[#eef5ff] truncate leading-snug`,children:e.name}),(0,G.jsx)(`div`,{className:`text-[10px] text-[#86a7d4] truncate leading-snug`,children:e.categoryLabel})]}),(0,G.jsx)(`button`,{type:`button`,"aria-label":`Close stats card`,onClick:o,className:`pixel-chip px-1.5 py-0.5 shrink-0`,children:`X`})]}),(0,G.jsxs)(`div`,{className:`space-y-1 text-[10.5px]`,children:[(0,G.jsxs)(`div`,{className:`flex items-center justify-between gap-2 py-0.5 border-b border-[#182e52]`,children:[(0,G.jsx)(`span`,{className:`font-pixel text-[8.5px] text-[#8baad4] truncate`,children:r===`auto`?c.ref===`solar_system`?`VS SOLAR SYS`:c.ref===`sun`?`VS SUN`:`VS EARTH`:`VS ${f.toUpperCase()}`}),(0,G.jsx)(`span`,{className:`font-mono-num text-[#ffe39c] text-right`,children:r===`auto`?c.ratioLabel:r===`earth`?`${zi(e.radiusKm,O)} Earth`:r===`sun`?`${zi(e.radiusKm,Ei)} Sun`:r===`solar_system`?`${zi(e.radiusKm,Oi)} Solar Sys`:d?.radiusKm?`${zi(e.radiusKm,d.radiusKm)} ${d.bodyName}`:c.ratioLabel})]}),(0,G.jsxs)(`div`,{className:`flex items-center justify-between gap-2 py-0.5 border-b border-[#182e52]`,children:[(0,G.jsx)(`span`,{className:`font-pixel text-[8.5px] text-[#8baad4]`,children:`RADIUS`}),(0,G.jsx)(`span`,{className:`font-mono-num text-[#eef5ff] text-right`,children:Hi(e.radiusKm)})]}),(0,G.jsxs)(`div`,{className:`flex items-center justify-between gap-2 py-0.5 border-b border-[#182e52]`,children:[(0,G.jsx)(`span`,{className:`font-pixel text-[8.5px] text-[#8baad4]`,children:e.temperatureNote?`DISK TEMP`:`TEMP`}),(0,G.jsxs)(`span`,{className:`font-mono-num text-[#eef5ff] text-right`,children:[s.kelvin,` `,(0,G.jsxs)(`span`,{className:`text-[#8baad4] text-[9.5px]`,children:[`(`,s.celsius,`)`]})]})]}),(0,G.jsxs)(`div`,{className:`flex items-center justify-between gap-2 py-0.5`,children:[(0,G.jsx)(`span`,{className:`font-pixel text-[8.5px] text-[#8baad4]`,children:`DAY LENGTH`}),(0,G.jsx)(`span`,{className:`font-mono-num text-[#eef5ff] text-right`,children:e.dayLengthLabel})]})]}),l&&(0,G.jsxs)(`div`,{className:`pt-1 border-t border-[#1d3660] space-y-1.5`,children:[(0,G.jsx)(`button`,{type:`button`,"data-active":t,onClick:a,"aria-pressed":t,"aria-label":t?`Hide 3D ${f} side-by-side comparison`:`Place 3D ${f} next to ${e.name} at true scale`,className:`pixel-btn w-full justify-center py-1.5 ${c.ref===`solar_system`||r===`solar_system`?`text-[#d2b8ff]`:c.ref===`sun`||r===`sun`?`text-[#ffd87a]`:`text-[#8fd4ff]`}`,children:t?`Hide ${f} Comparison`:`Compare Next to ${f}`}),i&&(0,G.jsxs)(`select`,{"aria-label":`Compare target`,value:r,onChange:e=>i(e.target.value),className:`w-full bg-[#091529] border border-[#23406b] text-[#cfe3ff] text-[10px] px-2 py-1 rounded outline-none focus:border-[#5fa3ff]`,children:[(0,G.jsxs)(`option`,{value:`auto`,children:[`Auto (`,c.refLabel,`)`]}),(0,G.jsx)(`option`,{value:`earth`,children:`Earth (6,371 km)`}),(0,G.jsx)(`option`,{value:`sun`,children:`Sun (696,340 km)`}),(0,G.jsx)(`option`,{value:`solar_system`,children:`Solar System (30 AU)`}),u.length>0&&(0,G.jsx)(`optgroup`,{label:`Saved Planets & Stars`,children:u.map(e=>(0,G.jsxs)(`option`,{value:e.id,children:[e.bodyName,` (`,e.kind===`black_hole`?`Black Hole`:e.kind,`)`]},e.id))})]}),c.volumeLabel&&(0,G.jsx)(`div`,{className:`text-[9.5px] text-[#7ea4d4] text-center leading-tight`,children:c.volumeLabel}),t&&(0,G.jsx)(`div`,{className:`text-[9px] text-[#6d93c4] text-center leading-tight`,children:`Scroll to zoom · Right-drag / Shift-drag / WASD to pan`})]})]})}var ho=[{id:`solar`,label:`Solar System`},{id:`interstellar`,label:`Local Stars`},{id:`milkyway`,label:`Milky Way`},{id:`localgroup`,label:`Local Group`},{id:`laniakea`,label:`Laniakea`},{id:`universe`,label:`Observable Universe`}],go=[{id:`system`,label:`System`},{id:`sector`,label:`Sector`},{id:`core`,label:`Core Worlds`},{id:`galaxy`,label:`Star Wars Galaxy`}],_o=[{id:`sun`,name:`Sun`,kind:`star`},{id:`voyager1`,name:`Voyager 1`,kind:`moon`},{id:`saturn_wormhole`,name:`Saturn Wormhole`,kind:`moon`},{id:`jwst`,name:`James Webb Telescope`,kind:`moon`},...E.flatMap(e=>[{id:e.id,name:e.name,kind:`planet`,moonCount:e.moons.length,radiusEarth:e.sceneRadius,hasRings:!!e.rings},...e.moons.map(e=>({id:e.id,name:e.name,kind:`moon`}))]),{id:M.id,name:M.name,kind:`star`,starTint:`red`},...ke.map(e=>({id:e.id,name:e.name,kind:`planet`,radiusEarth:e.sceneRadius})),...oe.map(e=>({id:e.id,name:e.name,kind:`star`,starTint:e.variant===1?`amber`:void 0})),...Ae.flatMap(e=>[{id:e.id,name:e.name,kind:`planet`,moonCount:e.moons.length,radiusEarth:e.sceneRadius,hasRings:!!e.rings},...e.moons.map(e=>({id:e.id,name:e.name,kind:`moon`}))]),{id:Z.id,name:Z.name,kind:`star`,starTint:`blackhole`},...Ar.map(e=>({id:e.id,name:e.name,kind:e.isSpaceship?`moon`:`planet`,radiusEarth:e.sceneRadius}))];function vo(e){return e===void 0?`w-1.5 h-1.5 bg-[#86caff] shadow-[0_0_5px_rgba(125,196,255,0.65)]`:e>=12.5?`w-2.5 h-2.5 bg-[#ffbe7a] shadow-[0_0_7px_rgba(255,190,122,0.8)]`:e>=3.6?`w-2 h-2 bg-[#7cc8ff] shadow-[0_0_6px_rgba(124,200,255,0.75)]`:e<.65?`w-1 h-1 bg-[#a8c4e8] shadow-[0_0_4px_rgba(168,196,232,0.6)]`:`w-1.5 h-1.5 bg-[#86caff] shadow-[0_0_5px_rgba(125,196,255,0.65)]`}function yo(){let e=(0,W.useRef)(null),t=(0,W.useRef)(null),n=(0,W.useRef)(new Map),r=(0,W.useRef)(new Map),i=(0,W.useRef)(new Map),a=(0,W.useRef)(new Map),o=(0,W.useRef)(new Map),s=(0,W.useRef)(new Set),c=(0,W.useRef)(null),[l,u]=(0,W.useState)(`solar`),[d,f]=(0,W.useState)(`real`),[p,h]=(0,W.useState)(`earth`),[g,_]=(0,W.useState)(`planets`),[v,y]=(0,W.useState)(!0),[b,x]=(0,W.useState)(!0),[S,C]=(0,W.useState)(null),[w,T]=(0,W.useState)(!1),[D,O]=(0,W.useState)(0),[k,A]=(0,W.useState)({regimeId:`solar`,regionName:`Solar System`,distanceLabel:`104.3 AU`,distanceLy:.0016,inCosmicSpace:!1}),[j,ee]=(0,W.useState)({presetId:`system`,regionName:`Tatoo System`,distanceLabel:`2.1 AU`,distanceLy:3e-5,inGalacticSpace:!1}),[te,P]=(0,W.useState)([]),[F,ne]=(0,W.useState)([]),[re,ie]=(0,W.useState)(null),[I,ae]=(0,W.useState)(null),[se,ce]=(0,W.useState)(!1),[le,ue]=(0,W.useState)(!1),[de,fe]=(0,W.useState)(!1),[pe,me]=(0,W.useState)(!1),[he,ge]=(0,W.useState)(!1),[_e,ve]=(0,W.useState)(!1),[ye,L]=(0,W.useState)(null),[be,xe]=(0,W.useState)(null),[Se,Ce]=(0,W.useState)(!1),[we,Te]=(0,W.useState)(`auto`),Ee=(0,W.useRef)(null),De=(0,W.useRef)(null),Oe=(0,W.useRef)(null),[je,Me]=(0,W.useState)(null),[Ne,Pe]=(0,W.useState)(!1),[R,Fe]=(0,W.useState)(!1),[Ie,z]=(0,W.useState)(null),[Le,Re]=(0,W.useState)(()=>bi()),[ze,Be]=(0,W.useState)(!1),[B,Ve]=(0,W.useState)(!1),[He,Ue]=(0,W.useState)(null),V=(0,W.useRef)(null),We=(0,W.useRef)(null),Ge=(0,W.useRef)(null),Ke=(0,W.useRef)(!1),[qe,Je]=(0,W.useState)({showLabels:!0,showOrbits:!0,showBelts:!1,timeScale:1,planetDetail:`standard`,starfieldBrightness:`normal`,cinematicCamera:!1});(0,W.useEffect)(()=>Vt(ni,e=>{Me(e),Pe(!0)}),[]),(0,W.useEffect)(()=>{if(!Ne)return;if(!je){Re(bi()),z(null);return}let e=bi();return e.length>0&&Promise.allSettled(e.map(e=>wi(je.uid,e))).then(()=>Si()),Ci(je.uid,e=>{Re(e),z(null)},()=>{z(`Cloud sync unavailable — verify sign-in permissions.`)})},[Ne,je]),(0,W.useEffect)(()=>()=>{V.current&&clearTimeout(V.current),We.current&&clearTimeout(We.current),Ge.current&&clearTimeout(Ge.current)},[]);let Ye=(0,W.useRef)(new WeakMap),H=(0,W.useCallback)((e,t,n,r,i,a,o,s)=>{let c=Ye.current,l=c.get(e);l||(l={x:NaN,y:NaN,op:-1,vis:!1,lbl:!0},c.set(e,l)),!t||i<.02?(l.vis||l.op!==0)&&(e.style.visibility=`hidden`,e.style.opacity=`0`,e.style.pointerEvents=`none`,l.vis=!1,l.op=0):((!l.vis||Math.abs(n-l.x)>=.35||Math.abs(r-l.y)>=.35)&&(e.style.transform=`translate3d(${n.toFixed(1)}px, ${r.toFixed(1)}px, 0)`,l.x=n,l.y=r),(!l.vis||Math.abs(i-l.op)>=.015)&&(e.style.opacity=i.toFixed(2),l.op=i),l.vis?e.style.pointerEvents!==a&&(e.style.pointerEvents=a):(e.style.visibility=`visible`,e.style.pointerEvents=a,l.vis=!0),o&&s!==void 0&&l.lbl!==s&&(o.style.display=s?`inline`:`none`,l.lbl=s))},[]),Xe=(0,W.useCallback)(e=>{for(let t=0;t<e.length;t++){let i=e[t],a=n.current.get(i.id);a&&H(a,i.visible,i.x,i.y,i.opacity,`auto`,r.current.get(i.id),i.showLabel)}},[H]),Ze=(0,W.useCallback)(e=>{for(let t=0;t<e.length;t++){let n=e[t],r=i.current.get(n.id);if(r&&(H(r,n.visible,n.x,n.y,n.opacity,n.kind===`horizon`?`none`:`auto`),n.visible&&n.opacity>=.02&&n.isProximitySlot)){let e=r.lastElementChild;e&&e.textContent!==n.name&&(e.textContent=n.name,r.setAttribute(`aria-label`,`Fly to ${n.name}`))}}},[H]),Qe=(0,W.useCallback)(e=>{for(let t=0;t<e.length;t++){let n=e[t],r=a.current.get(n.id);if(r&&(H(r,n.visible,n.x,n.y,n.opacity,`auto`),n.visible&&n.opacity>=.02&&n.isProximitySlot)){let e=r.lastElementChild;e&&e.textContent!==n.name&&(e.textContent=n.name,r.setAttribute(`aria-label`,`Fly to ${n.name}`))}}},[H]),$e=(0,W.useCallback)(e=>{let t=s.current;t.clear();for(let n=0;n<e.length;n++){let r=e[n];t.add(r.id);let i=o.current.get(r.id);i&&H(i,r.visible,r.x,r.y,r.opacity,`auto`)}o.current.forEach((e,n)=>{t.has(n)||H(e,!1,0,0,0,`none`)})},[H]);(0,W.useEffect)(()=>{let n=e.current;if(n)try{let e=new Xa(n,{onFocusChange:e=>h(e),onMarkersUpdate:Xe,onCosmicScaleChange:e=>{c.current&&c.current.textContent!==e.distanceLabel&&(c.current.textContent=e.distanceLabel),A(t=>t.regionName===e.regionName&&t.regimeId===e.regimeId&&t.inCosmicSpace===e.inCosmicSpace?t:e)},onCosmicLandmarksUpdate:Ze,onCosmicLandmarkDefsChange:e=>P(e),onStarWarsScaleChange:e=>{c.current&&c.current.textContent!==e.distanceLabel&&(c.current.textContent=e.distanceLabel),ee(t=>t.regionName===e.regionName&&t.presetId===e.presetId&&t.inGalacticSpace===e.inGalacticSpace?t:e)},onStarWarsLandmarksUpdate:Qe,onUniverseChange:e=>f(e),onActiveStarWarsSystemChange:e=>ie(e),onStarSystemChange:e=>u(e),onProceduralSystemChange:e=>ae(e),onProcMarkersUpdate:$e,onCinematicCameraChange:e=>Je(t=>t.cinematicCamera===e?t:{...t,cinematicCamera:e}),onSaveableWorldChange:e=>L(e),onFocusedStatsChange:e=>xe(e),onSizeCompareChange:e=>Ce(e),onSizeCompareProjection:e=>{let t=Ee.current;if(!t)return;if(!e||!e.visible){t.style.display=`none`;return}t.style.display=`flex`,t.style.transform=`translate3d(${e.x.toFixed(1)}px, ${e.y.toFixed(1)}px, 0)`;let n=De.current;if(n){let t=e.diameterPx<12;n.style.display=t?`block`:`none`,n.style.borderColor=e.ref===`solar_system`?`rgba(198, 166, 255, 0.9)`:e.ref===`sun`?`rgba(255, 212, 102, 0.85)`:`rgba(116, 200, 255, 0.85)`}let r=Oe.current;if(r){r.textContent!==e.label&&(r.textContent=e.label);let t=Math.max(18,Math.min(72,e.diameterPx*.5+14));r.style.transform=`translate3d(-50%, ${t.toFixed(0)}px, 0)`,r.style.color=e.ref===`solar_system`?`#dbc4ff`:e.ref===`sun`?`#ffe08c`:`#9ed8ff`}},onContextLost:e=>T(e)});if(t.current=e,P(e.getCosmicLandmarkDefs()),ne(e.getStarWarsLandmarkDefs()),C(null),T(!1),!Ke.current){Ke.current=!0;let t=new URLSearchParams(window.location.search),n=t.get(`previewBiome`)?.trim(),r=n?Dt.find(e=>e.biome===n):void 0;if(r){let n=Number(t.get(`seed`)),i=Number.isFinite(n)&&n>0?Math.floor(n):4242;e.previewPlanetBiome(r.biome,i,`auto`)}else{let t=ao(window.location.search);t&&e.visitSavedPlanet(t)}}return()=>{e.dispose(),t.current=null}}catch(e){C(e instanceof Error?e.message:`Unable to initialize 3D cosmos renderer.`);return}},[D,Xe,Ze,Qe,$e]),(0,W.useEffect)(()=>{t.current?.setVenusClouds(v)},[v]),(0,W.useEffect)(()=>{t.current?.setPlutoNewHorizons(b)},[b]),(0,W.useEffect)(()=>{t.current?.applySettings(qe)},[qe]);let et=(0,W.useCallback)(e=>{u(e),f(e===`tatoo`?`starwars`:`real`),h(e===`gargantua`?Z.id:`system`),t.current?.setStarSystem(e)},[]),tt=(0,W.useCallback)(e=>{h(e),t.current?.focusBody(e)},[]),U=(0,W.useMemo)(()=>ye?vi(ye):null,[ye]),nt=(0,W.useMemo)(()=>!!(U&&Le.some(e=>e.id===U)),[U,Le]),rt=(0,W.useCallback)(async()=>{if(!ye)return;let e=yi(ye),t=vi(e),n=Le.find(e=>e.id===t);if(je)try{z(null),n?await Ti(je.uid,t):await wi(je.uid,e)}catch{z(`Could not update saved planets in cloud.`)}else Re(r=>{let i=n?r.filter(e=>e.id!==t):[{...e,id:t,savedAtMs:Date.now()},...r.filter(e=>e.id!==t)].slice(0,100);return xi(i),i})},[je,ye,Le]),it=(0,W.useCallback)(async e=>{if(je)try{z(null),await Ti(je.uid,e.id)}catch{z(`Could not remove planet from cloud.`)}else Re(t=>{let n=t.filter(t=>t.id!==e.id);return xi(n),n})},[je]),at=(0,W.useCallback)(e=>{ce(!1),ue(!1),fe(!1),me(!1),t.current?.visitSavedPlanet(e)},[]),ot=(0,W.useCallback)(async()=>{ye&&await oo(io(ye))&&(Ve(!0),We.current&&clearTimeout(We.current),We.current=window.setTimeout(()=>Ve(!1),1800))},[ye]),st=(0,W.useCallback)(async e=>{await oo(io(e))&&(Ue(e.id),Ge.current&&clearTimeout(Ge.current),Ge.current=window.setTimeout(()=>Ue(null),1800))},[]),ct=(0,W.useCallback)(()=>{C(null),T(!1),O(e=>e+1)},[]),lt=(0,W.useCallback)(async()=>{Fe(!0),z(null);try{await Ft(ni,ri)}catch{z(`Sign-in was canceled or blocked by popup settings.`)}finally{Fe(!1)}},[]),ut=(0,W.useCallback)(async()=>{Fe(!0),z(null);try{await kt(ni)}finally{Fe(!1)}},[]),dt=(0,W.useCallback)(e=>{h(`system`),t.current?.jumpToCosmicScale(e)},[]),ft=(0,W.useCallback)(e=>{h(`system`),t.current?.focusCosmicLandmark(e)},[]),pt=(0,W.useCallback)(e=>{h(`system`),t.current?.jumpToStarWarsScale(e)},[]),mt=(0,W.useCallback)(e=>{h(`system`),t.current?.focusStarWarsLandmark(e)},[]),ht=(0,W.useCallback)(e=>{t.current?.visitCatalogObject(e)},[]),gt=(0,W.useCallback)(e=>{h(`system`),t.current?.locateCatalogObjectOnMap(e)},[]),_t=(0,W.useCallback)(e=>{t.current?.selectStarWarsCatalogEntry(e)},[]),vt=(0,W.useCallback)((e,n)=>t.current?.findExactGeneratedObject(e,n)??[],[]);(0,W.useEffect)(()=>{let e=e=>{let t=e.target?.tagName,n=t===`INPUT`||t===`TEXTAREA`||t===`SELECT`;if((e.key===`h`||e.key===`H`)&&!n&&!se&&!e.metaKey&&!e.ctrlKey&&!e.altKey)e.preventDefault(),ge(e=>{let t=!e;return t&&(ue(!1),fe(!1),me(!1)),t});else if(e.key===`/`&&!n&&!se&&!he)e.preventDefault(),ue(!1),fe(!1),me(!1),ce(!0);else if(e.key===`?`&&!n&&!se&&!he&&!e.metaKey&&!e.ctrlKey)e.preventDefault(),ue(!1),fe(!1),me(e=>!e);else if((e.key===`l`||e.key===`L`)&&!n&&!se&&!he&&!e.metaKey&&!e.ctrlKey)e.preventDefault(),Je(e=>({...e,showLabels:!e.showLabels}));else if(e.key===`Escape`){if(he){ge(!1);return}if(se){ce(!1);return}if(pe){me(!1);return}if(de){fe(!1);return}if(le){ue(!1);return}p!==`system`&&tt(`system`)}};return window.addEventListener(`keydown`,e),()=>window.removeEventListener(`keydown`,e)},[p,tt,pe,he,de,se,le]);let yt=(0,W.useMemo)(()=>l===`solar`?E.find(e=>e.id===p)||E.find(e=>e.moons.some(e=>e.id===p)):void 0,[p,l]);(0,W.useEffect)(()=>{yt&&(yt.bodyClass===`dwarf`?_(`dwarfs`):_(`planets`))},[yt]);let bt=(0,W.useMemo)(()=>l===`tatoo`?Ae.find(e=>e.id===p)||Ae.find(e=>e.moons.some(e=>e.id===p)):void 0,[p,l]),xt=(0,W.useMemo)(()=>l!==`procedural`||!I?void 0:I.planets.find(e=>e.id===p)||I.planets.find(e=>e.moons.some(e=>e.id===p)),[p,l,I]),St=(0,W.useMemo)(()=>I?[{id:I.star.id,name:I.star.name,kind:`star`,starTint:I.star.starTint,moonCount:0,radiusEarth:void 0,hasRings:!1},...I.planets.flatMap(e=>[{id:e.id,name:e.name,kind:`planet`,starTint:void 0,moonCount:e.moons.length,radiusEarth:e.sceneRadius,hasRings:!!e.rings},...e.moons.map(e=>({id:e.id,name:e.name,kind:`moon`,starTint:void 0,moonCount:0,radiusEarth:void 0,hasRings:!1}))])]:[],[I]),Ct=yt?yt.id:bt?bt.id:xt?xt.id:p,wt=l===`solar`&&yt?.id===`venus`,Tt=l===`solar`&&p===`pluto`,Et=l===`solar`?yt?.moons??[]:l===`tatoo`?bt?.moons??[]:l===`procedural`?xt?.moons??[]:[],Ot=Et.length>0||wt||Tt,At=d===`real`,jt=d===`starwars`,Mt=At&&!Ot&&(p===`system`||p===`gargantua`),Nt=jt&&!Ot&&p===`system`,Pt=l===`trappist1`?`TRAPPIST-1`:l===`gargantua`?`Gargantua`:l===`procedural`&&I?I.name:`Solar System`,It=jt?j.regionName:k.regionName,Lt=jt?j.distanceLabel:k.distanceLabel,Rt=(0,W.useCallback)(()=>{let e=t.current?.captureScreenshotDataUrl();if(!e)return;let n=(p===`system`?It:yt?.name??bt?.name??xt?.name??p).toLowerCase().replace(/[^a-z0-9]+/g,`-`).replace(/^-+|-+$/g,``)||`cosmos`,r=document.createElement(`a`);r.href=e,r.download=`cosmos-${n}.png`,document.body.appendChild(r),r.click(),document.body.removeChild(r),Be(!0),V.current&&clearTimeout(V.current),V.current=window.setTimeout(()=>Be(!1),1800)},[p,yt,bt,xt,It]);return(0,G.jsx)(`div`,{className:`relative w-full h-full bg-[#010205] flex flex-col overflow-hidden`,children:(0,G.jsxs)(`div`,{className:`relative flex-1 w-full h-full min-h-0`,children:[S?(0,G.jsx)(`div`,{className:`w-full h-full flex items-center justify-center p-6`,children:(0,G.jsxs)(`div`,{role:`alert`,className:`pixel-dialog p-6 max-w-md w-full text-center space-y-4`,children:[(0,G.jsxs)(`div`,{className:`space-y-1.5`,children:[(0,G.jsx)(`h1`,{className:`font-pixel text-xs text-[#ffe39c]`,children:`3D GRAPHICS UNAVAILABLE`}),(0,G.jsx)(`p`,{className:`text-xs text-[#c7daf5] leading-relaxed`,children:`Your browser could not start a WebGL 3D context. Make sure hardware acceleration is enabled and try reloading the renderer.`}),(0,G.jsx)(`p`,{className:`font-mono-num text-[11px] text-[#83a3cf] break-words`,children:S})]}),(0,G.jsxs)(`div`,{className:`flex items-center justify-center gap-2 pt-1`,children:[(0,G.jsx)(`button`,{type:`button`,onClick:ct,className:`pixel-btn text-[#9cd2ff]`,children:`Reload Renderer`}),(0,G.jsx)(`button`,{type:`button`,onClick:()=>window.location.reload(),className:`pixel-btn`,children:`Reload Page`})]})]})}):(0,G.jsx)(`div`,{ref:e,className:`w-full h-full relative overflow-hidden`}),!S&&w&&(0,G.jsx)(`div`,{role:`alert`,className:`absolute inset-0 z-40 bg-[#010205]/92 flex items-center justify-center p-6`,children:(0,G.jsxs)(`div`,{className:`pixel-dialog p-6 max-w-md w-full text-center space-y-4`,children:[(0,G.jsxs)(`div`,{className:`space-y-1.5`,children:[(0,G.jsx)(`h2`,{className:`font-pixel text-xs text-[#ffe39c]`,children:`GRAPHICS CONTEXT RESET`}),(0,G.jsx)(`p`,{className:`text-xs text-[#c7daf5] leading-relaxed`,children:`The browser paused or reset the 3D graphics context to reclaim GPU memory. Click below to restore the universe view.`})]}),(0,G.jsx)(`div`,{className:`flex items-center justify-center gap-2 pt-1`,children:(0,G.jsx)(`button`,{type:`button`,onClick:ct,className:`pixel-btn text-[#9cd2ff]`,children:`Reload Renderer`})})]})}),(0,G.jsxs)(`div`,{"data-cosmos-label-layer":`true`,style:{display:qe.showLabels&&!he?void 0:`none`,contain:`layout style`},className:`absolute inset-0 overflow-hidden pointer-events-none select-none z-10`,children:[_o.map(e=>(0,G.jsxs)(`button`,{ref:t=>{t?n.current.set(e.id,t):n.current.delete(e.id)},type:`button`,"aria-label":`Focus ${e.name}`,onClick:()=>tt(e.id),style:{opacity:0,pointerEvents:`none`,left:0,top:0},className:`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 group cursor-pointer bg-transparent border-0 p-1`,children:[(0,G.jsxs)(`span`,{className:`relative flex items-center justify-center shrink-0`,children:[(0,G.jsx)(`span`,{className:`block transition-transform group-hover:scale-125 ${e.kind===`star`?e.starTint===`red`?`w-2 h-2 bg-[#ff6c47] shadow-[0_0_8px_rgba(255,108,71,0.85)]`:e.starTint===`amber`?`w-2 h-2 bg-[#ffaa52] shadow-[0_0_8px_rgba(255,170,82,0.85)]`:e.starTint===`blackhole`?`w-2 h-2 bg-[#07060a] border border-[#ffba63] shadow-[0_0_9px_rgba(255,174,66,0.85)]`:`w-2 h-2 bg-[#ffd67d] shadow-[0_0_8px_rgba(255,204,102,0.85)]`:e.kind===`planet`?vo(e.radiusEarth):`w-1 h-1 bg-[#c7d9f5]/90`}`}),e.hasRings&&(0,G.jsx)(`span`,{className:`pointer-events-none absolute w-4 h-[1px] -rotate-12 bg-[#d7e6ff]/80`})]}),(0,G.jsx)(`span`,{ref:t=>{t?r.current.set(e.id,t):r.current.delete(e.id)},className:`font-pixel leading-none whitespace-nowrap drop-shadow-[0_1px_2px_rgba(0,0,0,0.98)] ${e.kind===`moon`?`text-[9px] text-[#bfd2ec]/90 group-hover:text-white`:`text-[10px] text-[#eef5ff] group-hover:text-white`}`,children:e.name})]},e.id)),At&&(k.inCosmicSpace||k.distanceLy>.05)&&te.map(e=>(0,G.jsxs)(`button`,{ref:t=>{t?i.current.set(e.id,t):i.current.delete(e.id)},type:`button`,"aria-label":`Fly to ${e.name}`,onClick:()=>ft(e.id),style:{visibility:`hidden`,opacity:0,pointerEvents:`none`,left:0,top:0},className:`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 group cursor-pointer bg-transparent border-0 p-1`,children:[e.kind!==`horizon`&&(0,G.jsx)(`span`,{className:`block transition-transform group-hover:scale-125 ${e.isSecret?`w-2 h-2 rotate-45 bg-[#e6a4ff] shadow-[0_0_8px_rgba(196,92,255,0.85)]`:e.kind===`star`?`w-1.5 h-1.5 bg-[#ffd88a] shadow-[0_0_6px_rgba(255,190,79,0.8)]`:e.kind===`black_hole`?`w-2 h-2 bg-[#06050a] border border-[#ffb85c] shadow-[0_0_8px_rgba(255,174,66,0.85)]`:e.kind===`nebula`?`w-2 h-2 rotate-45 bg-[#ff88cb] shadow-[0_0_8px_rgba(232,77,168,0.8)]`:e.kind===`galaxy`?`w-2 h-2 rotate-45 bg-[#9ec5ff] shadow-[0_0_8px_rgba(109,164,255,0.8)]`:`w-2 h-2 bg-[#d6a3ff] shadow-[0_0_8px_rgba(157,102,255,0.8)]`}`}),(0,G.jsx)(`span`,{className:`font-pixel leading-none whitespace-nowrap drop-shadow-[0_1px_2px_rgba(0,0,0,0.98)] ${e.isSecret?`text-[9.5px] text-[#f2d4ff] group-hover:text-white`:e.kind===`horizon`?`text-[10px] text-[#ffd491]`:e.kind===`galaxy`?`text-[10px] text-[#dcebff] group-hover:text-white`:e.kind===`nebula`?`text-[9.5px] text-[#ffcbe8] group-hover:text-white`:e.kind===`black_hole`?`text-[9.5px] text-[#ffd89e] group-hover:text-white`:e.kind===`cluster`?`text-[10px] text-[#ead8ff] group-hover:text-white`:`text-[9.5px] text-[#ffedc7] group-hover:text-white`}`,children:e.name})]},e.id)),jt&&(j.inGalacticSpace||j.distanceLy>.05)&&F.map(e=>(0,G.jsxs)(`button`,{ref:t=>{t?a.current.set(e.id,t):a.current.delete(e.id)},type:`button`,"aria-label":`Fly to ${e.name}`,onClick:()=>mt(e.id),style:{visibility:`hidden`,opacity:0,pointerEvents:`none`,left:0,top:0},className:`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 group cursor-pointer bg-transparent border-0 p-1`,children:[(0,G.jsx)(`span`,{className:`block transition-transform group-hover:scale-125 ${e.kind===`core`?`w-2 h-2 rotate-45 bg-[#ffe09a] shadow-[0_0_8px_rgba(255,190,66,0.8)]`:e.kind===`companion`?`w-2 h-2 rotate-45 bg-[#92d6ff] shadow-[0_0_8px_rgba(74,178,255,0.8)]`:e.kind===`nebula`?`w-2 h-2 rotate-45 bg-[#ff88cb] shadow-[0_0_8px_rgba(232,77,168,0.8)]`:`w-1.5 h-1.5 bg-[#7de2ff] shadow-[0_0_7px_rgba(56,182,255,0.8)]`}`}),(0,G.jsx)(`span`,{className:`font-pixel leading-none whitespace-nowrap drop-shadow-[0_1px_2px_rgba(0,0,0,0.98)] ${e.kind===`core`?`text-[10px] text-[#ffe9b8] group-hover:text-white`:e.kind===`companion`?`text-[10px] text-[#c4eaff] group-hover:text-white`:e.kind===`nebula`?`text-[9.5px] text-[#ffcbe8] group-hover:text-white`:`text-[9.5px] text-[#dcf6ff] group-hover:text-white`}`,children:e.name})]},e.id)),l===`procedural`&&St.map(e=>(0,G.jsxs)(`button`,{ref:t=>{t?o.current.set(e.id,t):o.current.delete(e.id)},type:`button`,"aria-label":`Focus ${e.name}`,onClick:()=>tt(e.id),style:{opacity:0,pointerEvents:`none`,left:0,top:0},className:`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 group cursor-pointer bg-transparent border-0 p-1`,children:[(0,G.jsxs)(`span`,{className:`relative flex items-center justify-center shrink-0`,children:[(0,G.jsx)(`span`,{className:`block transition-transform group-hover:scale-125 ${e.kind===`star`?e.starTint===`red`?`w-2 h-2 bg-[#ff6c47] shadow-[0_0_8px_rgba(230,57,23,0.85)]`:e.starTint===`blue`?`w-2 h-2 bg-[#96d2ff] shadow-[0_0_8px_rgba(92,176,255,0.85)]`:e.starTint===`amber`?`w-2 h-2 bg-[#ffab52] shadow-[0_0_8px_rgba(240,124,32,0.85)]`:`w-2 h-2 bg-[#ffda85] shadow-[0_0_8px_rgba(255,190,66,0.85)]`:e.kind===`planet`?vo(e.radiusEarth):`w-1 h-1 bg-[#c7d9f5]/90`}`}),e.hasRings&&(0,G.jsx)(`span`,{className:`pointer-events-none absolute w-4 h-[1px] -rotate-12 bg-[#d7e6ff]/80`})]}),(0,G.jsx)(`span`,{className:`font-pixel leading-none whitespace-nowrap drop-shadow-[0_1px_2px_rgba(0,0,0,0.98)] ${e.kind===`moon`?`text-[9px] text-[#bfd2ec]/90 group-hover:text-white`:`text-[10px] text-[#eef5ff] group-hover:text-white`}`,children:e.name})]},e.id)),(0,G.jsxs)(`div`,{ref:Ee,style:{display:`none`},className:`pointer-events-none fixed left-0 top-0 z-10 items-center justify-center transition-opacity ${he?`opacity-0`:`opacity-100`}`,children:[(0,G.jsx)(`span`,{ref:De,style:{display:`none`},className:`absolute -left-2.5 -top-2.5 w-5 h-5 rounded-full border border-dashed`}),(0,G.jsx)(`span`,{ref:Oe,className:`absolute left-0 top-0 font-pixel text-[9.5px] leading-none whitespace-nowrap px-1.5 py-0.5 bg-[#060d1c]/80 border border-[#244472] drop-shadow-[0_1px_2px_rgba(0,0,0,0.98)]`})]})]}),he&&(0,G.jsxs)(`div`,{className:`fixed bottom-4 right-4 z-30 pixel-panel p-1.5 flex items-center gap-1.5 opacity-85 hover:opacity-100 transition-opacity`,children:[(0,G.jsx)(`button`,{type:`button`,"data-active":ze,onClick:Rt,"aria-label":`Export clean full-resolution PNG snapshot`,className:`pixel-btn text-[#9cd2ff]`,children:ze?`Saved PNG!`:`Snapshot`}),(0,G.jsx)(`button`,{type:`button`,onClick:()=>ge(!1),"aria-label":`Exit Photo Mode`,className:`pixel-btn`,children:`Exit (H)`})]}),!he&&(0,G.jsxs)(`nav`,{"aria-label":`Star system selector`,className:`fixed top-4 left-4 z-20 pixel-panel p-1.5 flex items-center gap-1 max-w-[calc(100vw-280px)] overflow-x-auto pixel-hide-scrollbar`,children:[(0,G.jsx)(`button`,{type:`button`,"data-active":d===`real`&&(l===`solar`||l===`procedural`),onClick:()=>et(`solar`),className:`pixel-btn`,children:`Solar System`}),(0,G.jsx)(`button`,{type:`button`,"data-active":l===`trappist1`,onClick:()=>et(`trappist1`),className:`pixel-btn`,children:`TRAPPIST-1`}),(0,G.jsx)(`button`,{type:`button`,"data-active":d===`starwars`,onClick:()=>et(`tatoo`),className:`pixel-btn`,children:`Star Wars`}),(0,G.jsx)(`button`,{type:`button`,"data-active":l===`gargantua`,onClick:()=>et(`gargantua`),className:`pixel-btn`,children:`Gargantua`}),(0,G.jsx)(`div`,{className:`w-[2px] h-5 bg-[#284673] mx-0.5 shrink-0`}),(0,G.jsx)(`button`,{type:`button`,"data-active":se,onClick:()=>{ue(!1),fe(!1),me(!1),ce(!0)},"aria-label":`Search universe catalog`,className:`pixel-btn text-[#9cd2ff]`,children:`Search`}),(0,G.jsxs)(`button`,{type:`button`,"data-active":de,onClick:()=>{ue(!1),ce(!1),me(!1),fe(e=>!e)},"aria-label":`Saved planets tab`,"aria-expanded":de,className:`pixel-btn text-[#ffe39c]`,children:[`Saved`,Le.length>0&&(0,G.jsx)(`span`,{className:`font-mono-num text-[9.5px] text-[#fff2c6]`,children:Le.length})]}),(0,G.jsx)(`button`,{type:`button`,onClick:()=>{ue(!1),fe(!1),me(!1),ce(!1),ge(!0)},"aria-label":`Enter Photo Mode (H)`,title:`Photo Mode — hide UI & export PNG (H)`,className:`pixel-btn text-[#c8dcff]`,children:`Photo`}),(0,G.jsx)(`button`,{type:`button`,"data-active":le,onClick:()=>{fe(!1),me(!1),ue(e=>!e)},"aria-label":`Visualizer settings`,"aria-expanded":le,className:`pixel-btn`,children:`Settings`}),(0,G.jsx)(`button`,{type:`button`,"data-active":pe,onClick:()=>{fe(!1),ue(!1),ce(!1),me(e=>!e)},"aria-label":`Controls guide`,"aria-expanded":pe,title:`Quick controls guide (?)`,className:`pixel-btn px-2 text-[#b8d8ff]`,children:`?`})]}),(0,G.jsx)(po,{open:!he&&de,onClose:()=>fe(!1),savedPlanets:Le,currentWorld:ye,isCurrentWorldSaved:nt,onSaveCurrentWorld:rt,onVisitSaved:at,onRemoveSaved:it,onCopyLink:st,copiedId:He,user:je,authReady:Ne,authBusy:R,syncError:Ie,onSignIn:lt,onSignOut:ut}),!he&&pe&&(0,G.jsxs)(`div`,{role:`dialog`,"aria-label":`Controls guide`,className:`fixed top-16 left-4 z-30 pixel-dialog p-3.5 w-[316px] max-w-[calc(100vw-32px)] space-y-2.5`,children:[(0,G.jsxs)(`div`,{className:`flex items-center justify-between pb-2 border-b-2 border-[#23406b]`,children:[(0,G.jsx)(`span`,{className:`font-pixel text-[11px] text-[#eef5ff]`,children:`CONTROLS GUIDE`}),(0,G.jsx)(`button`,{type:`button`,"aria-label":`Close controls guide`,onClick:()=>me(!1),className:`pixel-chip px-1.5 py-0.5`,children:`X`})]}),(0,G.jsx)(`div`,{className:`space-y-1.5 text-[11px]`,children:[{key:`Drag`,desc:`Orbit around target`},{key:`Scroll / Pinch`,desc:`Zoom from 1 km to 93 Gly`},{key:`Shift + Drag`,desc:`Pan freely (or Right-drag)`},{key:`Double-Click`,desc:`Focus world or dive closer`},{key:`WASD · Q / E`,desc:`Free 3D flight across space`},{key:`/`,desc:`Search stars, galaxies & worlds`},{key:`H`,desc:`Photo Mode (hide UI + PNG)`},{key:`L`,desc:`Toggle 3D floating labels`},{key:`Esc`,desc:`Close panel or reset view`}].map(e=>(0,G.jsxs)(`div`,{className:`flex items-center justify-between gap-3 py-0.5 border-b border-[#193054]/70 last:border-b-0`,children:[(0,G.jsx)(`span`,{className:`font-mono-num text-[10px] text-[#9cd2ff] bg-[#0a162c] border border-[#244372] px-1.5 py-0.5 shrink-0`,children:e.key}),(0,G.jsx)(`span`,{className:`text-[#cde0f8] text-right leading-snug`,children:e.desc})]},e.key))}),(0,G.jsxs)(`p`,{className:`pt-1.5 border-t border-[#1e375e] text-[10px] text-[#86a4cc] leading-relaxed`,children:[`Bookmark favorite worlds in `,(0,G.jsx)(`span`,{className:`text-[#ffe39c]`,children:`Saved`}),`, inspect Earth-scale `,(0,G.jsx)(`span`,{className:`text-[#9ef0d2]`,children:`Stats`}),`, or press `,(0,G.jsx)(`span`,{className:`text-[#9cd2ff]`,children:`H`}),` for clean PNG snapshots.`]})]}),!he&&le&&(0,G.jsxs)(`div`,{role:`dialog`,"aria-label":`Settings`,className:`fixed top-16 left-4 z-30 pixel-dialog p-3.5 w-68 space-y-2.5`,children:[(0,G.jsxs)(`div`,{className:`flex items-center justify-between pb-2 border-b-2 border-[#23406b]`,children:[(0,G.jsx)(`span`,{className:`font-pixel text-[11px] text-[#eef5ff]`,children:`SETTINGS`}),(0,G.jsx)(`button`,{type:`button`,"aria-label":`Close settings`,onClick:()=>ue(!1),className:`pixel-chip px-1.5 py-0.5`,children:`X`})]}),(0,G.jsxs)(`div`,{className:`flex items-center justify-between gap-2`,children:[(0,G.jsx)(`span`,{className:`font-pixel text-[10px] text-[#a8c2e6]`,children:`LABELS`}),(0,G.jsxs)(`div`,{className:`flex items-center gap-1`,children:[(0,G.jsx)(`button`,{type:`button`,"data-active":qe.showLabels,onClick:()=>Je(e=>({...e,showLabels:!0})),className:`pixel-chip`,children:`On`}),(0,G.jsx)(`button`,{type:`button`,"data-active":!qe.showLabels,onClick:()=>Je(e=>({...e,showLabels:!1})),className:`pixel-chip`,children:`Off`})]})]}),(0,G.jsxs)(`div`,{className:`flex items-center justify-between gap-2`,children:[(0,G.jsx)(`span`,{className:`font-pixel text-[10px] text-[#a8c2e6]`,children:`ORBITS`}),(0,G.jsxs)(`div`,{className:`flex items-center gap-1`,children:[(0,G.jsx)(`button`,{type:`button`,"data-active":qe.showOrbits,onClick:()=>Je(e=>({...e,showOrbits:!0})),className:`pixel-chip`,children:`On`}),(0,G.jsx)(`button`,{type:`button`,"data-active":!qe.showOrbits,onClick:()=>Je(e=>({...e,showOrbits:!1})),className:`pixel-chip`,children:`Off`})]})]}),(0,G.jsxs)(`div`,{className:`flex items-center justify-between gap-2`,children:[(0,G.jsx)(`span`,{className:`font-pixel text-[10px] text-[#a8c2e6]`,children:`SPEED`}),(0,G.jsx)(`div`,{className:`flex items-center gap-1`,children:[{v:0,label:`0x`},{v:1,label:`1x`},{v:5,label:`5x`},{v:25,label:`25x`}].map(e=>(0,G.jsx)(`button`,{type:`button`,"data-active":qe.timeScale===e.v,onClick:()=>Je(t=>({...t,timeScale:e.v})),className:`pixel-chip`,children:e.label},e.v))})]}),(0,G.jsxs)(`div`,{className:`flex items-center justify-between gap-2`,children:[(0,G.jsx)(`span`,{className:`font-pixel text-[10px] text-[#a8c2e6]`,children:`DETAIL`}),(0,G.jsxs)(`div`,{className:`flex items-center gap-1`,children:[(0,G.jsx)(`button`,{type:`button`,"data-active":qe.planetDetail===`standard`,onClick:()=>Je(e=>({...e,planetDetail:`standard`})),className:`pixel-chip`,children:`1K`}),(0,G.jsx)(`button`,{type:`button`,"data-active":qe.planetDetail===`ultra`,onClick:()=>Je(e=>({...e,planetDetail:`ultra`})),className:`pixel-chip`,children:`2K`})]})]}),(0,G.jsxs)(`div`,{className:`flex items-center justify-between gap-2`,children:[(0,G.jsx)(`span`,{className:`font-pixel text-[10px] text-[#a8c2e6]`,children:`STARS`}),(0,G.jsx)(`div`,{className:`flex items-center gap-1`,children:[{v:`dim`,label:`Dim`},{v:`normal`,label:`Mid`},{v:`vivid`,label:`Vivid`}].map(e=>(0,G.jsx)(`button`,{type:`button`,"data-active":qe.starfieldBrightness===e.v,onClick:()=>Je(t=>({...t,starfieldBrightness:e.v})),className:`pixel-chip`,children:e.label},e.v))})]}),(0,G.jsxs)(`div`,{className:`flex items-center justify-between gap-2`,children:[(0,G.jsx)(`span`,{className:`font-pixel text-[10px] text-[#a8c2e6]`,children:`CINEMATIC`}),(0,G.jsxs)(`div`,{className:`flex items-center gap-1`,children:[(0,G.jsx)(`button`,{type:`button`,"data-active":qe.cinematicCamera,onClick:()=>Je(e=>({...e,cinematicCamera:!0})),className:`pixel-chip`,children:`On`}),(0,G.jsx)(`button`,{type:`button`,"data-active":!qe.cinematicCamera,onClick:()=>Je(e=>({...e,cinematicCamera:!1})),className:`pixel-chip`,children:`Off`})]})]}),(0,G.jsx)(`div`,{className:`pt-2 border-t-2 border-[#23406b]`,children:(0,G.jsx)(`button`,{type:`button`,onClick:Rt,"data-active":ze,className:`pixel-btn w-full justify-center`,children:ze?`Saved!`:`Save Image`})}),(0,G.jsxs)(`div`,{className:`pt-2 border-t border-[#1e375e] flex flex-wrap items-center justify-between gap-y-1 text-[10px] text-[#7c96bc]`,children:[(0,G.jsx)(`span`,{children:`WASD / Q·E fly`}),(0,G.jsx)(`span`,{children:`Shift/Right-drag pan`}),(0,G.jsx)(`span`,{children:`/ search · L labels`})]})]}),!he&&(0,G.jsxs)(`div`,{className:`fixed top-4 right-4 z-20 flex flex-col items-end gap-2`,children:[(At||jt)&&(0,G.jsxs)(`div`,{className:`pointer-events-none select-none pixel-panel px-3 py-1.5 flex items-center gap-2`,children:[(0,G.jsx)(`span`,{className:`font-pixel text-[10px] leading-none ${jt?`text-[#8ee4ff]`:`text-[#b6d4fc]`}`,children:It}),(0,G.jsx)(`span`,{"aria-hidden":`true`,className:`text-[#4a6f9f] text-xs leading-none`,children:`|`}),(0,G.jsx)(`span`,{ref:c,className:`font-mono-num text-[11px] text-[#eef5ff] leading-none`,children:Lt})]}),(ye||be)&&(0,G.jsxs)(`div`,{className:`pixel-panel p-1.5 flex items-center gap-1.5`,children:[be&&(0,G.jsx)(`button`,{type:`button`,"data-active":_e,onClick:()=>ve(e=>!e),"aria-label":`Toggle Earth-scale stats for ${be.name}`,"aria-expanded":_e,title:`Earth-scale size, temperature & day length`,className:`pixel-btn text-[#9ef0d2]`,children:`Stats`}),ye&&(0,G.jsxs)(G.Fragment,{children:[(0,G.jsx)(`button`,{type:`button`,"data-active":nt,onClick:rt,"aria-label":nt?`Remove ${ye.bodyName} from saved planets`:`Save ${ye.bodyName}`,title:nt?`Saved — click to remove ${ye.bodyName}`:`Save ${ye.bodyName} to Saved Planets`,className:`pixel-btn text-[#ffe39c]`,children:nt?`Saved`:`Save`}),(0,G.jsx)(`button`,{type:`button`,"data-active":B,onClick:ot,"aria-label":`Copy shareable link for ${ye.bodyName}`,title:`Copy direct link to ${ye.bodyName}`,className:`pixel-btn text-[#9cd2ff]`,children:B?`Copied!`:`Copy Link`})]})]}),_e&&be&&(0,G.jsx)(mo,{stats:be,comparing:Se,savedPlanets:Le,compareTargetId:we,onSelectCompareTarget:e=>{Te(e);let n=t.current;if(n){if(e===`auto`||e===`earth`||e===`sun`||e===`solar_system`)n.setSizeCompareTarget(e);else{let t=Le.find(t=>t.id===e),r=t?n.resolveSavedCompareTarget(t):null;r&&n.setSizeCompareTarget(r)}}},onToggleCompare:()=>t.current?.toggleSizeCompare(),onClose:()=>ve(!1)})]}),(0,G.jsx)(fo,{open:!he&&se,universe:d,onClose:()=>ce(!1),onSelect:ht,onLocateOnMap:gt,onSelectStarWars:_t,findExactGenerated:vt}),!he&&(0,G.jsxs)(`div`,{className:`fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 max-w-[calc(100vw-24px)]`,children:[Mt&&(0,G.jsx)(so,{ariaLabel:`Cosmic scale presets`,className:`p-1.5`,contentClassName:`gap-1`,children:ho.map(e=>{let t=e.id===`solar`?Pt:l===`gargantua`&&e.id===`milkyway`?`Pantagruel`:l===`gargantua`&&e.id===`localgroup`?`Shapley Core`:l===`gargantua`&&e.id===`laniakea`?`Shapley Cluster`:e.label;return(0,G.jsx)(`button`,{type:`button`,"data-active":k.regimeId===e.id,onClick:()=>dt(e.id),className:`pixel-chip`,children:t},e.id)})}),Nt&&(0,G.jsx)(so,{ariaLabel:`Star Wars Galaxy scale presets`,className:`p-1.5`,contentClassName:`gap-1`,children:go.map(e=>(0,G.jsx)(`button`,{type:`button`,"data-active":j.presetId===e.id,onClick:()=>pt(e.id),className:`pixel-chip`,children:e.id===`system`?re?.name??`Tatoo System`:e.label},e.id))}),Ot&&(0,G.jsx)(so,{ariaLabel:wt?`Venus view layer`:`${yt?.name??bt?.name??xt?.name??`Body`} sub-options`,className:`p-1.5`,contentClassName:`gap-1`,children:wt?(0,G.jsxs)(G.Fragment,{children:[(0,G.jsx)(`button`,{type:`button`,"data-active":v,onClick:()=>y(!0),className:`pixel-chip`,children:`Cloud View`}),(0,G.jsx)(`button`,{type:`button`,"data-active":!v,onClick:()=>y(!1),className:`pixel-chip`,children:`Surface`})]}):(0,G.jsxs)(G.Fragment,{children:[Et.map(e=>(0,G.jsx)(`button`,{type:`button`,"data-active":p===e.id,onClick:()=>tt(e.id),className:`pixel-chip`,children:e.name},e.id)),Tt&&(0,G.jsxs)(G.Fragment,{children:[(0,G.jsx)(`div`,{className:`w-[2px] h-4 bg-[#284673] mx-0.5 shrink-0`}),(0,G.jsx)(`button`,{type:`button`,"data-active":b,onClick:()=>x(!0),className:`pixel-chip`,children:`New Horizons`}),(0,G.jsx)(`button`,{type:`button`,"data-active":!b,onClick:()=>x(!1),className:`pixel-chip`,children:`Classic`})]})]})}),l===`solar`?(0,G.jsxs)(so,{ariaLabel:`Solar System destinations`,className:`p-1.5`,contentClassName:`gap-1`,children:[(0,G.jsx)(`button`,{type:`button`,"data-active":Ct===`system`,onClick:()=>tt(`system`),className:`pixel-btn`,children:`System`}),(0,G.jsx)(`button`,{type:`button`,"data-active":Ct===`sun`,onClick:()=>tt(`sun`),className:`pixel-btn`,children:`Sun`}),(0,G.jsx)(`div`,{className:`w-[2px] h-5 bg-[#284673] mx-0.5 shrink-0`}),[{id:`planets`,label:`Planets`},{id:`dwarfs`,label:`Dwarfs`}].map(e=>(0,G.jsx)(`button`,{type:`button`,"data-active":g===e.id,onClick:()=>_(e.id),className:`pixel-chip`,children:e.label},e.id)),(0,G.jsx)(`div`,{className:`w-[2px] h-5 bg-[#284673] mx-0.5 shrink-0`}),(g===`planets`?m:N).map(e=>(0,G.jsx)(`button`,{type:`button`,"data-active":Ct===e.id,onClick:()=>tt(e.id),className:`pixel-btn`,children:e.name},e.id))]}):l===`trappist1`?(0,G.jsxs)(so,{ariaLabel:`TRAPPIST-1 destinations`,className:`p-1.5`,contentClassName:`gap-1`,children:[(0,G.jsx)(`button`,{type:`button`,"data-active":p===`system`,onClick:()=>tt(`system`),className:`pixel-btn`,children:`System`}),(0,G.jsx)(`button`,{type:`button`,"data-active":p===M.id,onClick:()=>tt(M.id),className:`pixel-btn`,children:`TRAPPIST-1`}),(0,G.jsx)(`div`,{className:`w-[2px] h-5 bg-[#284673] mx-0.5 shrink-0`}),ke.map(e=>(0,G.jsx)(`button`,{type:`button`,"data-active":p===e.id,onClick:()=>tt(e.id),className:`pixel-btn`,children:e.shortName},e.id))]}):l===`tatoo`?(0,G.jsxs)(so,{ariaLabel:`Tatoo System destinations`,className:`p-1.5`,contentClassName:`gap-1`,children:[(0,G.jsx)(`button`,{type:`button`,"data-active":Ct===`system`,onClick:()=>tt(`system`),className:`pixel-btn`,children:`System`}),oe.map(e=>(0,G.jsx)(`button`,{type:`button`,"data-active":Ct===e.id,onClick:()=>tt(e.id),className:`pixel-btn`,children:e.shortName},e.id)),(0,G.jsx)(`div`,{className:`w-[2px] h-5 bg-[#284673] mx-0.5 shrink-0`}),Ae.map(e=>(0,G.jsx)(`button`,{type:`button`,"data-active":Ct===e.id,onClick:()=>tt(e.id),className:`pixel-btn`,children:e.name},e.id))]}):l===`procedural`&&I?(0,G.jsxs)(so,{ariaLabel:`${I.name} destinations`,className:`p-1.5`,contentClassName:`gap-1`,children:[I.planets.length>0&&(0,G.jsx)(`button`,{type:`button`,"data-active":Ct===`system`,onClick:()=>tt(`system`),className:`pixel-btn`,children:`System`}),(0,G.jsx)(`button`,{type:`button`,"data-active":Ct===I.star.id,onClick:()=>tt(I.star.id),className:`pixel-btn`,children:I.star.name}),I.planets.length>0&&(0,G.jsxs)(G.Fragment,{children:[(0,G.jsx)(`div`,{className:`w-[2px] h-5 bg-[#284673] mx-0.5 shrink-0`}),I.planets.map(e=>(0,G.jsx)(`button`,{type:`button`,"data-active":Ct===e.id,onClick:()=>tt(e.id),className:`pixel-btn`,children:e.name},e.id))]})]}):(0,G.jsxs)(so,{ariaLabel:`Gargantua System destinations`,className:`p-1.5`,contentClassName:`gap-1`,children:[(0,G.jsx)(`button`,{type:`button`,"data-active":p===`system`,onClick:()=>tt(`system`),className:`pixel-btn`,children:`System`}),(0,G.jsx)(`button`,{type:`button`,"data-active":p===Z.id,onClick:()=>tt(Z.id),className:`pixel-btn`,children:`Gargantua`}),(0,G.jsx)(`div`,{className:`w-[2px] h-5 bg-[#284673] mx-0.5 shrink-0`}),Ar.map(e=>(0,G.jsx)(`button`,{type:`button`,"data-active":p===e.id,onClick:()=>tt(e.id),className:`pixel-btn`,children:e.shortName},e.id))]})]})]})})}function bo(){return(0,G.jsx)(qt,{children:(0,G.jsx)(`main`,{className:`relative w-screen h-screen overflow-hidden bg-[#010205]`,children:(0,G.jsx)(yo,{})})})}(0,Kt.createRoot)(document.getElementById(`root`)).render((0,G.jsx)(bo,{}));