import{D as e,E as t,F as n,Ft as r,G as i,H as a,I as o,It as s,J as c,K as l,Lt as u,N as d,O as f,P as p,Q as m,T as h,U as g,X as _,ct as v,f as y,gt as b,h as x,ht as S,it as C,k as w,lt as T,mt as E,ot as D,p as O,pt as k,q as A,rt as j,st as M,tt as N,v as P,wt as F,x as I,z as L}from"./celestial-catalog-CFBUplQp.js";import{$ as R,At as ee,B as z,C as B,Ct as V,F as te,G as H,H as ne,I as re,J as ie,K as ae,L as oe,M as U,Mt as se,N as W,Nt as G,O as ce,P as le,Pt as ue,Q as de,R as fe,T as pe,Tt as K,U as me,V as he,W as ge,X as _e,Z as ve,_ as ye,_t as be,a as xe,at as q,b as Se,bt as Ce,c as we,ct as Te,d as Ee,et as De,f as Oe,g as ke,gt as Ae,h as je,i as Me,it as Ne,j as J,k as Pe,kt as Fe,l as Ie,lt as Le,m as Re,mt as ze,n as Be,nt as Ve,o as He,ot as Ue,p as We,pt as Ge,q as Ke,r as qe,rt as Je,s as Ye,st as Xe,t as Ze,u as Qe,v as $e,wt as et,x as tt,y as nt,yt as rt}from"./planet-shaders-BMRKKZuO.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var it=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  uniform float uTime;
  uniform float uSeed;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vRelPos;

  void main() {
    vUv = uv;
    // Organic rippling fold along the aurora curtain perimeter (strongest near upper crown)
    float ang = uv.x * 6.2831853;
    float h = uv.y;
    float ripple =
      sin(ang * 4.0 + uTime * 0.85 + uSeed) * 0.08 +
      sin(ang * 7.0 - uTime * 1.15 + uSeed * 1.7) * 0.05;
    vec3 radialDir = normalize(vec3(position.x, 0.0, position.z) + vec3(1e-5, 0.0, 0.0));
    float ringR = length(position.xz);
    vec3 pos = position + radialDir * (ripple * ringR * (0.35 + 0.65 * h));
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vRelPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,at=`
  precision highp float;

  uniform float uTime;
  uniform float uSeed;
  uniform vec3 uPrimaryColor;
  uniform vec3 uSecondaryColor;
  uniform float uIntensity;

  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vRelPos;

  #include <logdepthbuf_pars_fragment>

  float saHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float saNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(saHash(i), saHash(i + vec2(1.0, 0.0)), f.x),
      mix(saHash(i + vec2(0.0, 1.0)), saHash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    float ang = vUv.x * 6.2831853;
    vec2 circ = vec2(cos(ang), sin(ang));
    float h = vUv.y; // 0 = base near chromosphere, 1 = wispy outer crown

    // Multi-layered waving magnetic curtains + crisp vertical plasma striations
    float fold1 = saNoise(circ * 3.0 + vec2(uTime * 0.28 + uSeed, -uTime * 0.19));
    float fold2 = saNoise(circ * 6.8 - vec2(uTime * 0.42, uTime * 0.25 + uSeed));
    float rays = pow(clamp(saNoise(circ * 19.0 + vec2(uTime * 0.55, h * 1.15 - uTime * 0.35)), 0.0, 1.0), 1.35);
    float fineStreaks = pow(clamp(saNoise(circ * 34.0 - vec2(uTime * 0.72, h * 0.65)), 0.0, 1.0), 1.65);

    float wave = 0.62 + 0.38 * sin(ang * 5.0 - uTime * 1.05 + fold1 * 4.5);
    float curtain = smoothstep(0.14, 0.80, fold1 * 0.58 + fold2 * 0.42) * (0.48 + 0.82 * rays + 0.42 * fineStreaks) * wave;

    // Smooth vertical fade at both chromospheric foot and outer tips (zero hard band edges!)
    float vertProfile = smoothstep(0.0, 0.22, h) * pow(1.0 - h, 1.45);

    // Grazing angles brighten naturally like real optically-thin aurora curtains
    vec3 N = normalize(vNormalW);
    vec3 V = normalize(-vRelPos);
    float grazing = 0.52 + 0.62 * pow(1.0 - abs(dot(N, V)), 0.75);

    vec3 col = mix(uPrimaryColor, uSecondaryColor, smoothstep(0.15, 0.88, h * 0.78 + fold2 * 0.32));
    float intensity = curtain * vertProfile * grazing * uIntensity;
    if (intensity < 0.012) discard;

    gl_FragColor = vec4(col * intensity * 1.42, clamp(intensity, 0.0, 0.88));
    #include <logdepthbuf_fragment>
  }
`;function ot(e){let t=(e^0x6d2b79f5)>>>0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function st(e,t){let{radius:n,midColor:r,seed:i,style:a=`normal`,ownedGeometries:o,ownedMaterials:s}=t,c=ot(i),l=[],u,d;if(a===`hot`||a===`magnetar`)u=new G(.3,.92,1),d=new G(.72,.42,1);else if(a===`carbon`)u=new G(1,.42,.14),d=new G(.96,.18,.46);else if(a===`giant`)u=new G(Math.min(1,r[0]*1.15),Math.min(1,r[1]*1.05),Math.min(1,r[2]*.95+.18)),d=new G(.95,.36,.62);else{let e=r[0]>r[2]+.12;u=e?new G(1,.78,.34):new G(.42,.88,1),d=e?new G(.28,.95,.74):new G(.68,.46,1)}let f=new H;f.rotation.z=(c()-.5)*.32+.12,f.rotation.x=(c()-.5)*.22;let p=[{topR:n*.78,botR:n*.46,height:n*.38,yOffset:n*1.01,intensity:a===`magnetar`||a===`hot`?.96:.82,seedOff:0},{topR:n*1.04,botR:n*.62,height:n*.44,yOffset:n*.94,intensity:a===`magnetar`||a===`hot`?.62:.52,seedOff:13.7}];for(let e of p){let t=new z(e.topR,e.botR,e.height,48,6,!0);o.push(t);let n=new V({vertexShader:it,fragmentShader:at,transparent:!0,depthWrite:!1,side:2,blending:2,uniforms:{uTime:{value:0},uSeed:{value:i%1e3*.13+e.seedOff},uPrimaryColor:{value:u.clone()},uSecondaryColor:{value:d.clone()},uIntensity:{value:e.intensity}}});s.push(n),l.push(n);let r=new q(t,n);r.position.y=e.yOffset,r.renderOrder=3,r.frustumCulled=!1,f.add(r);let a=new q(t,n);a.position.y=-e.yOffset,a.rotation.x=Math.PI,a.rotation.y=1.4,a.renderOrder=3,a.frustumCulled=!1,f.add(a)}return e.add(f),l}var ct=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vWorldNormal;
  varying vec3 vViewPos;
  varying vec3 vLocalPos;

  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vLocalPos = position;
    vViewPos = cameraPosition - wp.xyz;
    vec4 mvPos = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>
  }
`,lt=`
  precision highp float;

  uniform vec3 uStarDir;
  uniform vec3 uBaseColor;
  uniform vec3 uAccentColor;
  uniform vec3 uEmissive;
  uniform float uMetallic;
  uniform float uShininess;
  uniform float uPanelFreq;
  uniform float uAmbient;

  varying vec3 vWorldNormal;
  varying vec3 vViewPos;
  varying vec3 vLocalPos;

  #include <logdepthbuf_pars_fragment>

  float mHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uStarDir);
    vec3 V = normalize(vViewPos);
    vec3 H = normalize(L + V);

    float panel = 1.0;
    float seamMask = 1.0;
    if (uPanelFreq > 0.5) {
      vec2 pUv = vLocalPos.xz * uPanelFreq + vLocalPos.y * uPanelFreq * 0.72;
      vec2 cell = floor(pUv);
      vec2 frac = fract(pUv);
      panel = 0.84 + 0.28 * mHash(cell);
      float fineCell = 0.92 + 0.14 * mHash(floor(pUv * 2.5));
      panel *= fineCell;
      seamMask = smoothstep(0.025, 0.075, frac.x) * smoothstep(0.025, 0.075, frac.y);
    }

    vec3 albedo = mix(uBaseColor, uAccentColor, 0.24 * (1.0 - panel)) * panel * (0.78 + 0.22 * seamMask);
    float ndl = max(0.0, dot(N, L));
    float wrapNdl = clamp((dot(N, L) + 0.18) / 1.18, 0.0, 1.0);
    float spec = pow(max(0.0, dot(N, H)), uShininess) * (0.34 + uMetallic * 0.92) * smoothstep(0.0, 0.15, ndl);
    // Secondary broad metallic anisotropic sheen + subtle studio sky/bounce reflection
    float broadSpec = pow(max(0.0, dot(N, H)), max(6.0, uShininess * 0.24)) * (0.12 + uMetallic * 0.22) * wrapNdl;
    vec3 R = reflect(-V, N);
    float envGrad = clamp(R.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 envBounce = mix(vec3(0.06, 0.09, 0.15), vec3(0.28, 0.34, 0.46), envGrad) * (0.25 + 0.75 * uMetallic);
    float fresnel = pow(1.0 - max(0.0, dot(N, V)), 3.0) * (0.16 + uMetallic * 0.34);

    vec3 col = albedo * (uAmbient + wrapNdl * 1.14);
    col += mix(vec3(1.0, 0.96, 0.90), albedo * 1.55, uMetallic * 0.58) * (spec + broadSpec);
    col += envBounce * mix(albedo, vec3(1.0), 0.35) * (0.35 + fresnel * 1.4);
    col += vec3(0.76, 0.86, 1.0) * fresnel * (0.28 + 0.72 * ndl);
    col += uEmissive;

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    #include <logdepthbuf_fragment>
  }
`,ut=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vWorldNormal;
  varying vec3 vViewPos;
  varying vec3 vInstColor;

  void main() {
    vec4 localPos = vec4(position, 1.0);
    vec3 transformedNormal = normal;
    #ifdef USE_INSTANCING
      localPos = instanceMatrix * localPos;
      transformedNormal = mat3(instanceMatrix) * transformedNormal;
    #endif
    #ifdef USE_INSTANCING_COLOR
      vInstColor = instanceColor;
    #else
      vInstColor = vec3(0.56, 0.59, 0.64);
    #endif
    vec4 wp = modelMatrix * localPos;
    vWorldNormal = normalize(mat3(modelMatrix) * transformedNormal);
    vViewPos = cameraPosition - wp.xyz;
    vec4 mvPos = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>
  }
`,dt=`
  precision highp float;
  uniform vec3 uStarDir;
  varying vec3 vWorldNormal;
  varying vec3 vViewPos;
  varying vec3 vInstColor;

  #include <logdepthbuf_pars_fragment>

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uStarDir);
    vec3 V = normalize(vViewPos);
    vec3 H = normalize(L + V);
    float ndl = max(0.0, dot(N, L));
    float wrapNdl = clamp((dot(N, L) + 0.16) / 1.16, 0.0, 1.0);
    float spec = pow(max(0.0, dot(N, H)), 30.0) * 0.52 * smoothstep(0.0, 0.16, ndl);
    float fresnel = pow(1.0 - max(0.0, dot(N, V)), 3.2) * 0.22;
    vec3 col = vInstColor * (0.12 + wrapNdl * 1.12) + vec3(0.84, 0.90, 0.98) * (spec + fresnel * (0.3 + 0.7 * ndl));
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    #include <logdepthbuf_fragment>
  }
`,ft=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vWorldNormal;
  varying vec3 vLocalDir;
  varying vec3 vViewPos;
  varying float vRadialRatio;

  uniform float uRadius;

  void main() {
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vLocalDir = normalize(position);
    vRadialRatio = length(position) / max(0.0001, uRadius);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vViewPos = cameraPosition - wp.xyz;
    vec4 mvPos = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>
  }
`,pt=`
  precision highp float;

  uniform vec3 uStarDir;
  uniform float uTime;
  uniform vec3 uDishDir;

  varying vec3 vWorldNormal;
  varying vec3 vLocalDir;
  varying vec3 vViewPos;
  varying float vRadialRatio;

  #include <logdepthbuf_pars_fragment>

  float dsHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float dsNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(dsHash(i), dsHash(i + vec2(1.0, 0.0)), u.x),
      mix(dsHash(i + vec2(0.0, 1.0)), dsHash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uStarDir);
    vec3 V = normalize(vViewPos);
    vec3 H = normalize(L + V);
    vec3 d = normalize(vLocalDir);

    float lon = atan(d.z, d.x);
    float lat = asin(clamp(d.y, -1.0, 1.0));
    float cosLat = max(0.18, cos(lat));

    // Iconic Death Star I multi-scale Imperial durasteel hull plates (Rogue One / ANH studio contrast)
    float bandIdx = floor(lat * 18.0);
    float sectorCount = floor(20.0 + 24.0 * cosLat);
    float secIdx = floor((lon + 3.14159265) / 6.2831853 * sectorCount);
    float macroHash = dsHash(vec2(secIdx, bandIdx));
    float macroTone = 0.70 + 0.36 * macroHash;

    // Secondary mechanical sub-plates & crisp engraved armor panel seams
    vec2 microUV = vec2(lon * 44.0 * cosLat, lat * 48.0);
    float microTone = 0.82 + 0.24 * dsHash(floor(microUV));
    float fineGrid = step(0.925, fract(microUV.x)) + step(0.925, fract(microUV.y));
    float macroSeam = step(0.96, fract(lat * 18.0)) + step(0.96, fract((lon + 3.14159265) / 6.2831853 * sectorCount));

    // Distinct dark armor sprawl sectors ("city sprawl" surface texture zones like ANH studio model)
    float sprawlPatch = smoothstep(0.52, 0.74, dsNoise(vec2(lon * 8.5 * cosLat, lat * 10.0)));
    float sprawlFine = dsHash(floor(vec2(lon * 130.0 * cosLat, lat * 130.0)));

    // Deep multi-tier equatorial trench & illuminated Docking Bay 327 hangar decks
    float absY = abs(d.y);
    float eqTrench = smoothstep(0.062, 0.038, absY);
    float eqInner = smoothstep(0.034, 0.014, absY);
    float eqRibs = pow(0.5 + 0.5 * cos(lon * 112.0), 4.0) * eqTrench;
    float hangarBay = eqInner * smoothstep(0.80, 0.94, dsHash(vec2(floor(lon * 56.0), floor(d.y * 96.0))));

    // Polar armored caps & meridian ribbing
    float poleCap = smoothstep(0.90, 0.96, absY);
    float poleRing = exp(-pow((absY - 0.915) * 48.0, 2.0));

    // Concave Superlaser Dish interior detail (matches sculpted 3D indentation!)
    float cosAngle = clamp(dot(d, normalize(uDishDir)), -1.0, 1.0);
    float dishAng = acos(cosAngle);
    float dishMask = smoothstep(0.335, 0.305, dishAng);
    float dishRim = exp(-pow((dishAng - 0.320) * 56.0, 2.0));
    float dishRings = pow(0.5 + 0.5 * cos(dishAng * 145.0), 5.0) * dishMask;

    // Azimuthal 8-spoke tributary channels inside the dish
    vec3 upRef = abs(uDishDir.y) > 0.95 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
    vec3 dishRight = normalize(cross(upRef, uDishDir));
    vec3 dishUp = normalize(cross(uDishDir, dishRight));
    float dishLocalX = dot(d, dishRight);
    float dishLocalY = dot(d, dishUp);
    float dishAz = atan(dishLocalY, dishLocalX);
    float dishSpokes = pow(0.5 + 0.5 * cos(dishAz * 8.0), 10.0) * dishMask * smoothstep(0.042, 0.105, dishAng);
    float dishEye = smoothstep(0.072, 0.016, dishAng);

    // Compose crisp three-tone Imperial titanium hull albedo
    vec3 baseSteel = vec3(0.58, 0.61, 0.66) * macroTone * microTone;
    baseSteel *= 1.0 - min(1.0, fineGrid * 0.25 + macroSeam * 0.38);
    baseSteel = mix(baseSteel, vec3(0.30, 0.33, 0.38) * (0.76 + 0.38 * sprawlFine), sprawlPatch * 0.54);
    baseSteel = mix(baseSteel, vec3(0.45, 0.49, 0.55), poleCap * 0.48);
    baseSteel += vec3(0.18, 0.20, 0.24) * poleRing;

    // Dark recessed equatorial trench interior with mechanical ribs
    vec3 trenchCol = mix(vec3(0.09, 0.11, 0.14), vec3(0.32, 0.36, 0.42), eqRibs * 0.78);
    baseSteel = mix(baseSteel, trenchCol, eqTrench * 0.92);

    // Concave dish metallic bowl shading + ambient occlusion from sculpted radial depth
    vec3 dishCol = vec3(0.34, 0.37, 0.43) + vec3(0.18, 0.21, 0.25) * dishRings + vec3(0.16, 0.19, 0.22) * dishSpokes;
    baseSteel = mix(baseSteel, dishCol, dishMask * 0.90);
    baseSteel += vec3(0.28, 0.31, 0.36) * dishRim;

    // Ambient occlusion from actual sculpted 3D depth (deepens dish bowl & trench naturally!)
    float cavityAO = clamp(0.38 + 0.62 * smoothstep(0.86, 0.995, vRadialRatio), 0.32, 1.0);

    // Crisp sunlight + metallic specular sheen + subtle warm planetshine bounce on dish-facing side!
    float ndl = max(0.0, dot(N, L));
    float spec = pow(max(0.0, dot(N, H)), 42.0) * (0.36 + dishRim * 0.40) * smoothstep(0.0, 0.18, ndl);
    float rimLight = pow(1.0 - max(0.0, dot(N, V)), 3.5) * 0.20 * (0.28 + 0.72 * ndl);
    float planetBounce = max(0.0, dot(d, normalize(uDishDir))) * 0.14;

    vec3 lit = baseSteel * cavityAO * (0.085 + ndl * 1.22);
    lit += vec3(0.95, 0.42, 0.22) * baseSteel * planetBounce;
    lit += vec3(0.88, 0.93, 1.0) * spec + vec3(0.58, 0.68, 0.84) * rimLight;

    // Thousands of tiny station viewport windows twinkling in clusters on the shadow hemisphere
    float nightSide = 1.0 - smoothstep(0.0, 0.44, ndl);
    float winCluster = smoothstep(0.48, 0.72, dsNoise(vec2(lon * 15.0 * cosLat, lat * 17.0)));
    float winDot = smoothstep(0.895, 0.985, dsHash(floor(vec2(lon * 145.0 * cosLat, lat * 135.0))));
    float winMask = winDot * winCluster * (1.0 - dishMask) * (1.0 - eqTrench * 0.45);
    vec3 winCol = mix(vec3(0.76, 0.90, 1.0), vec3(1.0, 0.88, 0.64), dsHash(floor(vec2(lon * 62.0, lat * 58.0))));
    lit += winCol * winMask * (0.30 + 0.78 * nightSide) * 0.95;

    // Docking Bay 327 & equatorial trench illuminated hangar strips
    vec3 bayCol = mix(vec3(1.0, 0.74, 0.30), vec3(0.42, 0.88, 1.0), step(0.52, dsHash(vec2(floor(lon * 56.0), 3.7))));
    lit += bayCol * hangarBay * (0.72 + 0.62 * nightSide);

    // Charged emerald-green kyber reactor pulse deep in the superlaser emitter focus eye
    float pulse = 0.80 + 0.20 * sin(uTime * 3.4);
    lit += vec3(0.24, 1.0, 0.44) * (dishEye * 1.45 + dishSpokes * 0.38 * smoothstep(0.30, 0.04, dishAng)) * pulse;

    gl_FragColor = vec4(clamp(lit, 0.0, 1.0), 1.0);
    #include <logdepthbuf_fragment>
  }
`,mt=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vViewPos = cameraPosition - wp.xyz;
    vec4 mvPos = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>
  }
`,ht=`
  precision highp float;

  uniform float uTime;
  uniform vec3 uCoreColor;
  uniform vec3 uOuterColor;
  uniform float uOpacity;
  uniform float uSpeed;
  uniform float uFadeTip;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  #include <logdepthbuf_pars_fragment>

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float core = pow(clamp(abs(dot(N, V)), 0.0, 1.0), 1.35);

    // High-energy streaming plasma surges racing outward along the beam
    float wave1 = 0.5 + 0.5 * sin(vUv.y * 28.0 - uTime * uSpeed);
    float wave2 = 0.5 + 0.5 * sin(vUv.y * 62.0 - uTime * (uSpeed * 1.85) + vUv.x * 12.566);
    float surge = 0.68 + 0.32 * (wave1 * 0.6 + wave2 * 0.4);

    // Smooth entry at muzzle + graceful fade near far tip
    float entry = smoothstep(0.0, 0.06, vUv.y);
    float tip = mix(1.0, smoothstep(1.0, 0.14, vUv.y), uFadeTip);

    vec3 col = mix(uOuterColor, uCoreColor, smoothstep(0.28, 0.88, core)) * surge;
    float alpha = clamp(core * entry * tip * uOpacity * surge, 0.0, 1.0);

    gl_FragColor = vec4(col, alpha);
    #include <logdepthbuf_fragment>
  }
`,gt=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    #include <logdepthbuf_vertex>
  }
`,_t=`
  precision highp float;
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uPhase;

  #include <logdepthbuf_pars_fragment>

  void main() {
    float cyc = fract(uTime * 0.58 + uPhase);
    float blink = smoothstep(0.0, 0.04, cyc) * (1.0 - smoothstep(0.08, 0.16, cyc));
    float glow = 0.32 + 0.95 * blink;
    gl_FragColor = vec4(uColor * glow, 1.0);
    #include <logdepthbuf_fragment>
  }
`;function vt(e){let t=e.accentColor??[Math.min(1,e.baseColor[0]*.72),Math.min(1,e.baseColor[1]*.74),Math.min(1,e.baseColor[2]*.78)],n=e.emissive??[0,0,0];return new V({vertexShader:ct,fragmentShader:lt,side:e.side??0,uniforms:{uStarDir:{value:new G(.8,.4,.4).normalize()},uBaseColor:{value:new G(...e.baseColor)},uAccentColor:{value:new G(...t)},uEmissive:{value:new G(...n)},uMetallic:{value:e.metallic??.55},uShininess:{value:e.shininess??34},uPanelFreq:{value:e.panelFreq??0},uAmbient:{value:e.ambient??.12}}})}function yt(e){return new V({vertexShader:mt,fragmentShader:ht,transparent:!0,depthWrite:!1,blending:2,side:2,uniforms:{uTime:{value:0},uCoreColor:{value:new G(...e.coreColor)},uOuterColor:{value:new G(...e.outerColor)},uOpacity:{value:e.opacity},uSpeed:{value:e.speed},uFadeTip:{value:e.fadeTip??1}}})}var bt=new G(0,.44,.898).normalize();function xt(e,t=e*4.8){let n=new H,r=[],i=[],a=[],o=[],s=[],c=e=>(r.push(e),e),l=(e,t)=>(i.push(e),t?.time&&e instanceof V&&a.push(e),t?.starDir&&e instanceof V&&o.push(e),e),u=bt.clone(),d=.32,f=c(new K(e,128,96)),p=f.getAttribute(`position`),m=new G;for(let t=0;t<p.count;t++){m.fromBufferAttribute(p,t);let n=m.length()||1,r=m.x/n,i=m.y/n,a=m.z/n,o=1,s=Math.max(-1,Math.min(1,r*u.x+i*u.y+a*u.z)),c=Math.acos(s);if(c<.368){if(c<d){let e=c/d,t=(1-e*e)*.138,n=Math.sin(e*Math.PI*8)*.0052*(1-e*.35);o-=t-n}let e=(c-d)/.02;o+=Math.exp(-e*e)*.018}let l=Math.abs(i);if(l<.062){let e=Math.max(0,Math.min(1,(.062-l)/.02)),t=Math.max(0,Math.min(1,(.036-l)/.014)),n=e*e*(3-2*e),r=t*t*(3-2*t);o-=n*.042+r*.036}p.setXYZ(t,r*e*o,i*e*o,a*e*o)}p.needsUpdate=!0,f.computeVertexNormals();let h=l(new V({vertexShader:ft,fragmentShader:pt,uniforms:{uStarDir:{value:new G(.8,.35,.45).normalize()},uTime:{value:0},uRadius:{value:e},uDishDir:{value:u.clone()}}}),{time:!0,starDir:!0}),g=new q(f,h);g.frustumCulled=!1,n.add(g);let _=l(vt({baseColor:[.68,.71,.76],accentColor:[.44,.47,.52],metallic:.68,shininess:48,ambient:.12}),{starDir:!0}),v=l(vt({baseColor:[.22,.25,.3],accentColor:[.12,.14,.18],metallic:.76,shininess:56,ambient:.1}),{starDir:!0}),y=l(vt({baseColor:[1,.8,.4],emissive:[.95,.72,.3],metallic:.1,shininess:60,ambient:.5}),{starDir:!0}),b=l(vt({baseColor:[.3,1,.48],emissive:[.26,1,.46],metallic:.2,shininess:72,ambient:.45}),{starDir:!0}),x=new H,S=new G(0,1,0);x.quaternion.setFromUnitVectors(S,u),n.add(x);let C=Math.sin(d)*e,w=Math.cos(d)*e,T=[{r:C*1.01,tube:e*.017,y:w+e*.01,mat:_},{r:C*.86,tube:e*.011,y:w-e*.012,mat:v},{r:C*.66,tube:e*.01,y:w-e*.036,mat:_},{r:C*.44,tube:e*.009,y:w-e*.062,mat:v},{r:C*.22,tube:e*.008,y:w-e*.084,mat:_}];for(let e of T){let t=c(new Fe(e.r,e.tube,12,72)),n=new q(t,e.mat);n.rotation.x=Math.PI/2,n.position.y=e.y,n.frustumCulled=!1,x.add(n)}let E=new H;E.position.y=w-e*.072,x.add(E),s.push({obj:E,speed:.35,axis:`y`});let D=c(new J(e*.012,e*.014,e*.055));for(let e=0;e<8;e++){let t=e/8*Math.PI*2,n=new q(D,_);n.position.set(Math.cos(t)*C*.32,0,Math.sin(t)*C*.32),n.rotation.y=-t+.42,n.frustumCulled=!1,E.add(n)}let O=e*.862,k=e*.115,A=c(new z(e*.015,e*.042,k,16)),j=new q(A,v);j.position.y=O+k*.5,j.frustumCulled=!1,x.add(j);let M=c(new Fe(e*.032,e*.007,8,24)),N=new q(M,_);N.rotation.x=Math.PI/2,N.position.y=O+k*.58,N.frustumCulled=!1,x.add(N);let P=c(new Le(e*.025,1)),F=new q(P,b);F.position.y=O+k+e*.01,F.frustumCulled=!1,x.add(F);let I=w+e*.19,L=c(new J(e*.014,e*.012,C*.96)),R=c(new z(e*.017,e*.026,e*.036,8)),ee=c(new K(e*.011,10,8)),B=l(yt({coreColor:[.9,1,.92],outerColor:[.1,.98,.36],opacity:.88,speed:9.5,fadeTip:.08}),{time:!0});for(let t=0;t<8;t++){let n=t/8*Math.PI*2,r=Math.cos(n),i=Math.sin(n),a=new q(L,v);a.position.set(r*C*.5,w-e*.044,i*C*.5),a.lookAt(0,O+e*.018,0),a.frustumCulled=!1,x.add(a);let o=r*C*.84,s=i*C*.84,l=w-e*.006,u=new q(R,_);u.position.set(o,l,s),u.lookAt(0,I,0),u.rotateX(Math.PI/2),u.frustumCulled=!1,x.add(u);let d=new q(ee,b);d.position.set(o*.96,l+e*.012,s*.96),d.frustumCulled=!1,x.add(d);let f=new G(o*.96,l+e*.012,s*.96),p=new G(0,I,0).clone().sub(f),m=p.length(),h=c(new z(e*.0055,e*.011,m,10,1,!0)),g=new q(h,B);g.position.copy(f).addScaledVector(p,.5),g.quaternion.setFromUnitVectors(S,p.clone().normalize()),g.renderOrder=5,g.frustumCulled=!1,x.add(g)}let te=c(new K(e*.034,18,14)),ne=l(new V({vertexShader:gt,fragmentShader:`
        precision highp float;
        uniform float uTime;
        #include <logdepthbuf_pars_fragment>
        void main() {
          float p = 0.82 + 0.18 * sin(uTime * 5.8);
          gl_FragColor = vec4(vec3(0.68, 1.0, 0.74) * p, 0.96);
          #include <logdepthbuf_fragment>
        }
      `,transparent:!0,depthWrite:!1,blending:2,uniforms:{uTime:{value:0}}}),{time:!0}),re=new q(te,ne);re.position.y=I,re.renderOrder=6,re.frustumCulled=!1,x.add(re);let ie=c(new z(e*.014,e*.022,t,16,1,!0)),ae=l(yt({coreColor:[.94,1,.94],outerColor:[.16,1,.42],opacity:.92,speed:14,fadeTip:.88}),{time:!0}),U=new q(ie,ae);U.position.y=I+t*.5,U.renderOrder=6,U.frustumCulled=!1,x.add(U);let se=c(new z(e*.044,e*.056,t*.96,18,1,!0)),W=l(yt({coreColor:[.22,1,.46],outerColor:[.04,.78,.24],opacity:.44,speed:10.2,fadeTip:.95}),{time:!0}),ce=new q(se,W);ce.position.y=I+t*.48,ce.renderOrder=5,ce.frustumCulled=!1,x.add(ce);let le=c(new Fe(e*.997,e*.013,10,112));for(let t of[-1,1]){let r=new q(le,_);r.rotation.x=Math.PI/2,r.position.y=t*e*.062,r.frustumCulled=!1,n.add(r)}let ue=c(new Fe(e*.942,e*.009,8,96)),de=new q(ue,v);de.rotation.x=Math.PI/2,de.frustumCulled=!1,n.add(de);let fe=c(new J(e*.032,e*.125,e*.016)),pe=c(new J(e*.014,e*.022,e*.042));for(let t=0;t<16;t++){let r=t/16*Math.PI*2,i=new q(fe,v);i.position.set(Math.cos(r)*e*.962,0,Math.sin(r)*e*.962),i.rotation.y=-r,i.frustumCulled=!1,n.add(i)}for(let t=0;t<20;t++){let r=(t+.37)/20*Math.PI*2,i=new q(pe,y);i.position.set(Math.cos(r)*e*.934,(t%2*2-1)*e*.016,Math.sin(r)*e*.934),i.rotation.y=-r,i.frustumCulled=!1,n.add(i)}let me=c(new z(e*.006,e*.036,e*.09,12)),he=c(new z(e*.068,e*.088,e*.022,16));for(let t of[-1,1]){let r=new q(he,_);r.position.y=t*e*.996,r.frustumCulled=!1,n.add(r);let i=new q(me,v);t<0&&(i.rotation.x=Math.PI),i.position.y=t*e*1.04,i.frustumCulled=!1,n.add(i)}let ge=c(new J(1,1,1)),_e=l(new V({vertexShader:ut,fragmentShader:dt,uniforms:{uStarDir:{value:new G(.8,.35,.45).normalize()}}}),{starDir:!0}),ve=[],ye=19770525,be=()=>(ye=ye*1664525+0x3c6ef35f>>>0,ye/4294967296),xe=0;for(;ve.length<340&&xe<2600;){xe++;let t=be(),n=be(),r=t*Math.PI*2,i=n*2-1;if(Math.abs(i)<.092||Math.abs(i)>.925)continue;let a=Math.sqrt(Math.max(0,1-i*i)),o=new G(Math.cos(r)*a,i,Math.sin(r)*a);if(Math.acos(Math.max(-1,Math.min(1,o.dot(u))))<.405)continue;let s=be(),c=s<.52,l=s>=.8;ve.push({dir:o,sx:e*(c?.026+be()*.04:l?.011+be()*.014:.018+be()*.024),sy:e*(c?.01+be()*.015:l?.026+be()*.032:.016+be()*.02),sz:e*(c?.024+be()*.038:l?.011+be()*.014:.016+be()*.022),shade:.36+be()*.34})}let Se=new Ke(ge,_e,ve.length);Se.frustumCulled=!1;let Ce=new Te,we=new oe,Ee=new Ae;for(let t=0;t<ve.length;t++){let n=ve[t];Ce.position.copy(n.dir).multiplyScalar(e*.996+n.sy*.42),Ee.setFromUnitVectors(S,n.dir),Ce.quaternion.copy(Ee),Ce.rotateY(be()*Math.PI*2),Ce.scale.set(n.sx,n.sy,n.sz),Ce.updateMatrix(),Se.setMatrixAt(t,Ce.matrix),we.setRGB(n.shade*.96,+n.shade,n.shade*1.06),Se.setColorAt(t,we)}return Se.instanceMatrix.needsUpdate=!0,Se.instanceColor&&(Se.instanceColor.needsUpdate=!0),n.add(Se),{group:n,geometries:r,materials:i,timeMats:a,starDirMats:o,spinObjects:s}}function St(e){let t=new H,n=[],r=[],i=[],a=[],o=[],s=e=>(n.push(e),e),c=(e,t)=>(r.push(e),t?.time&&e instanceof V&&i.push(e),t?.starDir&&e instanceof V&&a.push(e),e),l=new G(1,.04,0).normalize(),u=new G(0,1,0),d=c(vt({baseColor:[.22,.25,.3],accentColor:[.1,.12,.16],metallic:.78,shininess:54,ambient:.12}),{starDir:!0}),f=c(vt({baseColor:[.46,.5,.56],accentColor:[.26,.29,.34],metallic:.7,shininess:48,ambient:.14}),{starDir:!0}),p=c(new V({vertexShader:gt,fragmentShader:`
        precision highp float;
        uniform float uTime;
        #include <logdepthbuf_pars_fragment>
        void main() {
          float pulse = 0.84 + 0.16 * sin(uTime * 4.4);
          gl_FragColor = vec4(vec3(1.0, 0.38, 0.14) * pulse, 1.0);
          #include <logdepthbuf_fragment>
        }
      `,uniforms:{uTime:{value:0}}}),{time:!0}),m=new H;m.quaternion.setFromUnitVectors(u,l),t.add(m);let h=.292,g=Math.sin(h)*e,_=Math.cos(h)*e,v=[{r:g*1.02,tube:e*.026,y:_+e*.018,mat:d},{r:g*.9,tube:e*.016,y:_+e*.026,mat:f},{r:g*.64,tube:e*.015,y:_+e*.032,mat:d},{r:g*.38,tube:e*.014,y:_+e*.038,mat:f}];for(let e of v){let t=s(new Fe(e.r,e.tube,12,64)),n=new q(t,e.mat);n.rotation.x=Math.PI/2,n.position.y=e.y,n.frustumCulled=!1,m.add(n)}let y=s(new J(e*.024,e*.036,g*.88)),b=s(new z(e*.012,e*.024,e*.088,6));for(let t=0;t<12;t++){let n=t/12*Math.PI*2,r=Math.cos(n),i=Math.sin(n),a=new q(y,d);if(a.position.set(r*g*.62,_+e*.022,i*g*.62),a.lookAt(0,_+e*.03,0),a.frustumCulled=!1,m.add(a),t%2==0){let t=new q(b,f);t.position.set(r*g*.96,_+e*.044,i*g*.96),t.frustumCulled=!1,m.add(t)}}let x=e*.11,S=s(new z(e*.082,e*.115,x,24,1,!0)),C=new q(S,d);C.position.y=_+x*.45,C.frustumCulled=!1,m.add(C);let w=s(new K(e*.072,20,14)),T=new q(w,p);T.position.y=_+e*.048,T.scale.set(1,.55,1),T.frustumCulled=!1,m.add(T);let E=e*5.6,D=s(new z(e*.045,e*.068,E,20,1,!0)),O=c(yt({coreColor:[1,.95,.82],outerColor:[1,.18,.1],opacity:.95,speed:14,fadeTip:.92}),{time:!0}),k=new q(D,O);k.position.y=_+e*.06+E*.5,k.renderOrder=6,k.frustumCulled=!1,m.add(k);let A=s(new z(e*.145,e*.118,E*.96,24,1,!0)),j=c(yt({coreColor:[1,.34,.16],outerColor:[.85,.04,.14],opacity:.52,speed:9.5,fadeTip:1}),{time:!0}),M=new q(A,j);M.position.y=_+e*.05+E*.48,M.renderOrder=5,M.frustumCulled=!1,m.add(M);let N=s(new Fe(e*.12,e*.022,10,32)),P=c(yt({coreColor:[1,.86,.55],outerColor:[1,.16,.08],opacity:.72,speed:8,fadeTip:0}),{time:!0}),F=new q(N,P);F.rotation.x=Math.PI/2,F.position.y=_+x*.92,F.renderOrder=6,F.frustumCulled=!1,m.add(F);let I=.34,L=Math.PI*2-I*2,R=s(new Fe(e*1.003,e*.015,10,84,L));for(let n of[-1,1]){let r=new q(R,d);r.rotation.x=Math.PI/2,r.rotation.z=I,r.position.y=n*e*.088,r.frustumCulled=!1,t.add(r)}let ee=s(new Fe(e*1.001,e*.0055,8,84,L)),B=new q(ee,p);return B.rotation.x=Math.PI/2,B.rotation.z=I,B.frustumCulled=!1,t.add(B),{group:t,geometries:n,materials:r,timeMats:i,starDirMats:a,spinObjects:o}}function Ct(e,t,n){let r=new H,i=[],a=[],o=[],s=[],c=[],l=e=>(i.push(e),e),u=(e,t)=>(a.push(e),t?.time&&e instanceof V&&o.push(e),t?.starDir&&e instanceof V&&s.push(e),e),d=e*.96,f=Math.max(e*2,n-d),p=d+f*.5,m=l(new z(t*.42,e*.34,f,28,1,!0)),h=u(yt({coreColor:[1,.72,.24],outerColor:[1,.28,.04],opacity:.42,speed:-6.8,fadeTip:0}),{time:!0}),g=new q(m,h);g.position.y=p,g.renderOrder=4,g.frustumCulled=!1,r.add(g);let _=l(new z(t*.13,e*.13,f*1.02,20,1,!0)),v=u(yt({coreColor:[1,.97,.84],outerColor:[1,.54,.1],opacity:.88,speed:-12.5,fadeTip:0}),{time:!0}),y=new q(_,v);y.position.y=p,y.renderOrder=5,y.frustumCulled=!1,r.add(y);let b=new H;r.add(b),c.push({obj:b,speed:.55,axis:`y`});let x=u(yt({coreColor:[1,.92,.6],outerColor:[1,.36,.06],opacity:.68,speed:-10,fadeTip:0}),{time:!0});for(let n=0;n<3;n++){let r=n/3*Math.PI*2,i=[];for(let n=0;n<=28;n++){let a=n/28,o=d+a*f,s=e*.24*(1-a)+t*.3*a**1.45,c=r+a*Math.PI*3.5;i.push(new G(Math.cos(c)*s,o,Math.sin(c)*s))}let a=new le(i),o=l(new ee(a,44,e*.065,8,!1)),s=new q(o,x);s.renderOrder=5,s.frustumCulled=!1,b.add(s)}let S=l(new Fe(e*.32,e*.068,12,36)),C=u(yt({coreColor:[1,.94,.72],outerColor:[1,.42,.08],opacity:.85,speed:9,fadeTip:0}),{time:!0}),w=new q(S,C);w.rotation.x=Math.PI/2,w.position.y=e*.99,w.renderOrder=6,w.frustumCulled=!1,r.add(w);let T=l(new K(e*.2,18,14)),E=u(new V({vertexShader:gt,fragmentShader:`
        precision highp float;
        uniform float uTime;
        #include <logdepthbuf_pars_fragment>
        void main() {
          float p = 0.84 + 0.16 * sin(uTime * 6.5);
          gl_FragColor = vec4(vec3(1.0, 0.84, 0.48) * p, 0.88);
          #include <logdepthbuf_fragment>
        }
      `,transparent:!0,depthWrite:!1,blending:2,uniforms:{uTime:{value:0}}}),{time:!0}),D=new q(T,E);return D.position.y=e*1.01,D.scale.set(1.2,.55,1.2),D.renderOrder=6,D.frustumCulled=!1,r.add(D),{group:r,geometries:i,materials:a,timeMats:o,starDirMats:s,spinObjects:c}}function wt(e){let t=new H,n=[],r=[],i=[],a=[],o=[],s=e=>(n.push(e),e),c=(e,t)=>(r.push(e),t?.time&&e instanceof V&&i.push(e),t?.starDir&&e instanceof V&&a.push(e),e),l=new H;t.add(l),o.push({obj:l,speed:.56,axis:`y`});let u=c(vt({baseColor:[.91,.92,.94],accentColor:[.74,.77,.82],metallic:.24,shininess:32,panelFreq:10/Math.max(.01,e),ambient:.22}),{starDir:!0}),d=c(vt({baseColor:[.44,.47,.52],accentColor:[.28,.3,.34],metallic:.78,shininess:56,ambient:.16}),{starDir:!0}),f=c(vt({baseColor:[.09,.12,.18],accentColor:[.04,.06,.1],metallic:.88,shininess:84,ambient:.12}),{starDir:!0}),p=c(vt({baseColor:[.14,.15,.17],accentColor:[.08,.09,.11],metallic:.36,shininess:22,ambient:.14}),{starDir:!0}),m=c(vt({baseColor:[1,.92,.72],emissive:[.95,.82,.5],metallic:.1,shininess:90,ambient:.65}),{starDir:!0}),h=c(vt({baseColor:[.1,.18,.28],emissive:[.08,.18,.26],metallic:.92,shininess:110,ambient:.2}),{starDir:!0}),g=c(yt({coreColor:[.85,.96,1],outerColor:[.35,.72,1],opacity:.72,speed:8.5,fadeTip:1}),{time:!0}),_=e*.86,v=e*.23,y=e*.155,b=e*.285,x=s(new J(v,y,b)),S=s(new J(v*1.05,y*1.04,b*.12)),C=s(new J(v*.84,y*.09,b*.76)),w=s(new J(v*1.04,y*.16,b*.44)),T=s(new z(e*.044,e*.044,e*.24,12)),E=s(new z(e*.022,e*.042,e*.095,14)),D=s(new fe(e*.036,e*.17,12,1,!0)),O=s(new z(e*.046,e*.068,e*.055,8)),k=s(new Fe(_,e*.011,8,72));for(let e of[-y*.42,y*.42]){let t=new q(k,d);t.rotation.x=Math.PI/2,t.position.y=e,t.frustumCulled=!1,l.add(t)}for(let t=0;t<12;t++){let n=t/12*Math.PI*2,r=(t+1)/12*Math.PI*2,i=new H;i.position.set(Math.cos(n)*_,0,Math.sin(n)*_),i.rotation.y=-n,l.add(i);let a=t===0||t===6,o=t===3||t===9,s=t===1||t===4||t===7||t===10,c=new q(x,u);c.frustumCulled=!1,i.add(c);for(let e of[-1,1]){let t=new q(S,d);t.position.z=e*b*.46,t.frustumCulled=!1,i.add(t)}for(let e of[-1,1]){let t=new q(C,f);t.position.y=y*.51*e,t.frustumCulled=!1,i.add(t)}if(a||s){let e=new q(w,m);e.frustumCulled=!1,i.add(e)}if(a){let e=new q(O,d);e.position.y=y*.66,e.frustumCulled=!1,i.add(e)}if(o)for(let t of[-b*.24,b*.24]){let n=new q(E,p);n.position.set(0,-y*.68,t),n.frustumCulled=!1,i.add(n);let r=new q(D,g);r.rotation.x=Math.PI,r.position.set(0,-y*.68-e*.12,t),r.renderOrder=5,r.frustumCulled=!1,i.add(r)}let h=new G(Math.cos(n)*_,0,Math.sin(n)*_),v=new G(Math.cos(r)*_,0,Math.sin(r)*_),k=h.clone().add(v).multiplyScalar(.5),A=v.clone().sub(h).normalize(),j=new q(T,d);j.position.copy(k),j.quaternion.setFromUnitVectors(new G(0,1,0),A),j.frustumCulled=!1,l.add(j)}let A=s(new z(e*.115,e*.125,e*.34,16)),j=new q(A,u);j.frustumCulled=!1,l.add(j);let M=s(new Fe(e*.122,e*.018,10,24));for(let t of[-e*.14,0,e*.14]){let e=new q(M,d);e.rotation.x=Math.PI/2,e.position.y=t,e.frustumCulled=!1,l.add(e)}let N=s(new z(e*.075,e*.095,e*.06,12)),P=new q(N,p);P.position.y=e*.19,P.frustumCulled=!1,l.add(P);let F=_-e*.12,I=s(new z(e*.055,e*.062,F,14)),L=new q(I,u);L.rotation.z=Math.PI/2,L.position.x=F*.5+e*.05,L.frustumCulled=!1,l.add(L);let R=s(new Fe(e*.062,e*.01,8,18));for(let t=1;t<=3;t++){let n=new q(R,d);n.rotation.y=Math.PI/2,n.position.x=e*(.2+t*.16),n.frustumCulled=!1,l.add(n)}let ee=s(new z(e*.014,e*.014,F*.92,8));for(let t of[-1,1]){let n=new G(e*.08,0,t*e*.09),r=new G(_*.94,0,t*e*.25).clone().sub(n),i=new q(ee,d);i.position.copy(n).addScaledVector(r,.5),i.quaternion.setFromUnitVectors(new G(0,1,0),r.normalize()),i.frustumCulled=!1,l.add(i)}let B=new et;B.moveTo(0,e*.19),B.lineTo(e*.105,-e*.13),B.lineTo(e*.065,-e*.16),B.lineTo(-e*.065,-e*.16),B.lineTo(-e*.105,-e*.13),B.closePath();let te=s(new me(B,{depth:e*.044,bevelEnabled:!0,bevelThickness:e*.012,bevelSize:e*.01,bevelSegments:2}));te.center();let ne=s(new J(e*.072,e*.032,e*.088)),re=s(new J(e*.13,e*.014,e*.21));for(let t of[2,8]){let n=t/12*Math.PI*2,r=new H;r.position.set(Math.cos(n)*(_+e*.155),y*.24,Math.sin(n)*(_+e*.155)),r.rotation.y=-n+Math.PI/2,l.add(r);let i=new q(te,u);i.rotation.x=Math.PI/2,i.frustumCulled=!1,r.add(i);let a=new q(ne,h);a.position.set(0,e*.026,-e*.025),a.frustumCulled=!1,r.add(a);let o=new q(re,p);o.position.set(0,-e*.028,0),o.frustumCulled=!1,r.add(o)}let ie=s(new J(e*.14,e*.075,e*.22)),ae=s(new J(e*.044,e*.056,e*.25)),oe=s(new J(e*.1,e*.03,e*.035));for(let t of[5,11]){let n=t/12*Math.PI*2,r=new H;r.position.set(Math.cos(n)*(_+e*.165),-y*.2,Math.sin(n)*(_+e*.165)),r.rotation.y=-n+Math.PI/2,l.add(r);let i=new q(ie,u);i.frustumCulled=!1,r.add(i);for(let t of[-1,1]){let n=new q(ae,d);n.position.set(t*e*.088,-e*.012,0),n.frustumCulled=!1,r.add(n)}let a=new q(oe,h);a.position.set(0,e*.014,e*.102),a.frustumCulled=!1,r.add(a)}let U=s(new K(e*.016,10,8)),se=[{pos:[0,e*.23,0],color:[1,.96,.88],phase:0},{pos:[0,-e*.2,0],color:[1,.96,.88],phase:.5},{pos:[_,y*.68,0],color:[.35,1,.52],phase:.25},{pos:[-_,y*.68,0],color:[1,.26,.22],phase:.75}];for(let e of se){let t=c(new V({vertexShader:gt,fragmentShader:_t,uniforms:{uTime:{value:0},uColor:{value:new G(...e.color)},uPhase:{value:e.phase}}}),{time:!0}),n=new q(U,t);n.position.set(e.pos[0],e.pos[1],e.pos[2]),n.frustumCulled=!1,l.add(n)}return{group:t,geometries:n,materials:r,timeMats:i,starDirMats:a,spinObjects:o}}var Tt=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vWorldNormal;
  varying vec3 vLocalCenter;
  varying vec3 vViewPos;
  varying vec3 vInstColor;
  varying vec2 vPanelUv;
  varying float vLocalY;

  void main() {
    vec4 localPos = vec4(position, 1.0);
    vec3 transformedNormal = normal;
    vec3 instOrigin = vec3(0.0);
    #ifdef USE_INSTANCING
      localPos = instanceMatrix * localPos;
      transformedNormal = mat3(instanceMatrix) * transformedNormal;
      instOrigin = instanceMatrix[3].xyz;
    #endif
    #ifdef USE_INSTANCING_COLOR
      vInstColor = instanceColor;
    #else
      vInstColor = vec3(0.14, 0.17, 0.23);
    #endif
    vPanelUv = position.xz;
    vLocalY = position.y;
    vLocalCenter = normalize(mat3(modelMatrix) * (instOrigin + vec3(1e-5)));
    vec4 wp = modelMatrix * localPos;
    vWorldNormal = normalize(mat3(modelMatrix) * transformedNormal);
    vViewPos = cameraPosition - wp.xyz;
    vec4 mvPos = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>
  }
`,Et=`
  precision highp float;
  uniform float uTime;
  uniform vec3 uStarGlowColor;
  varying vec3 vWorldNormal;
  varying vec3 vLocalCenter;
  varying vec3 vViewPos;
  varying vec3 vInstColor;
  varying vec2 vPanelUv;
  varying float vLocalY;

  #include <logdepthbuf_pars_fragment>

  float dHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(vViewPos);
    // Light blazes radially outward from the enclosed star (inner face receives fierce starlight!)
    vec3 Lstar = normalize(-vLocalCenter);
    float innerLit = max(0.0, dot(N, Lstar));
    float sideLit = 1.0 - abs(dot(N, vLocalCenter));
    float outerLit = max(0.0, dot(N, vLocalCenter));
    float fresnel = pow(1.0 - max(0.0, dot(N, V)), 2.8);

    // Rich beveled hexagonal collector tile micro-architecture
    float rHex = length(vPanelUv);
    float outerBevel = smoothstep(0.072, 0.094, rHex);
    float midRing = smoothstep(0.011, 0.003, abs(rHex - 0.056));
    float coreNode = smoothstep(0.022, 0.008, rHex);

    // Fine hexagonal solar-cell grid etched into every collector plate
    vec2 cellGrid = abs(fract(vPanelUv * 42.0) - 0.5);
    float microSeam = smoothstep(0.42, 0.49, max(cellGrid.x, cellGrid.y));
    float cellTone = 0.84 + 0.24 * dHash(floor(vPanelUv * 42.0));

    float phase = dot(vLocalCenter, vec3(11.3, 17.7, 9.1));
    float energyPulse = 0.62 + 0.38 * sin(uTime * 2.1 + phase);

    // Exterior: dark obsidian-titanium heat-shield armor with crisp brushed-gold bevels & specular sheen
    vec3 obsidianArmor = vInstColor * cellTone * (1.0 - microSeam * 0.28);
    vec3 brushedGold = vec3(0.95, 0.74, 0.28);
    vec3 col = mix(obsidianArmor, brushedGold * 0.85, outerBevel * 0.78);

    // Outer face catches grazing starlight bleed from neighboring apertures + crisp metallic Fresnel
    vec3 H = normalize(normalize(vLocalCenter + vec3(0.4, 0.6, 0.3)) + V);
    float spec = pow(max(0.0, dot(N, H)), 38.0) * (0.45 + 0.55 * outerBevel);
    col *= (0.32 + 0.58 * outerLit + 0.45 * sideLit);
    col += mix(uStarGlowColor, vec3(0.88, 0.94, 1.0), 0.45) * (spec * 0.65 + fresnel * 0.36);

    // Inner-facing solar collector surface & beveled sidewalls glow hotly with harvested starlight!
    col += uStarGlowColor * (innerLit * 1.25 + sideLit * 0.55 + outerBevel * 0.26);

    // Luminous cyan-gold power conduit channels & collector hub nodes running across the shell
    vec3 conduitCol = mix(vec3(1.0, 0.78, 0.32), vec3(0.28, 0.92, 1.0), 0.52);
    col += conduitCol * (midRing * 0.68 + coreNode * 0.52) * energyPulse * (0.42 + 0.58 * outerLit);

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    #include <logdepthbuf_fragment>
  }
`,Dt=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 mvPos = viewMatrix * modelMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>
  }
`,Ot=`
  precision highp float;
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;

  #include <logdepthbuf_pars_fragment>

  void main() {
    float flow1 = sin(vUv.x * 28.0 - uTime * 5.6) * 0.5 + 0.5;
    float flow2 = sin(vUv.x * 64.0 - uTime * 9.2 + vUv.y * 6.283) * 0.5 + 0.5;
    float core = pow(sin(vUv.y * 3.14159265), 1.65);
    float endFade = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
    vec3 col = mix(uColorA, uColorB, flow1 * 0.55 + vUv.x * 0.45);
    col += vec3(1.0, 0.96, 0.88) * pow(core, 3.0) * flow2 * 0.55;
    float alpha = core * endFade * (0.48 + 0.52 * flow1);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col * 1.45, alpha);
    #include <logdepthbuf_fragment>
  }
`;function kt(e,t,n,r=112){let i=(t-e)*.22,a=[new se(e,-n*.68),new se(e+i,-n),new se(t-i,-n),new se(t,-n*.64),new se(t,n*.64),new se(t-i,n),new se(e+i,n),new se(e,n*.68),new se(e,-n*.68)];return new ie(a,r)}function At(e,t=[1,.78,.42]){let n=new H,r=[],i=[],a=[],o=[],s=[],c=e=>(r.push(e),e),l=(e,t)=>(i.push(e),t?.time&&e instanceof V&&a.push(e),t?.starDir&&e instanceof V&&o.push(e),e),u=(t,n,r,i,a=46)=>l(new V({vertexShader:ct,fragmentShader:lt,uniforms:{uStarDir:{value:new G(.7,.5,.5).normalize()},uBaseColor:{value:new G(...t)},uAccentColor:{value:new G(...n)},uEmissive:{value:new G(...r)},uMetallic:{value:i},uShininess:{value:a},uPanelFreq:{value:14/Math.max(.05,e)},uAmbient:{value:.36}}}),{starDir:!0}),d=u([.13,.16,.22],[.26,.31,.4],[.04,.04,.05],.9,48),f=u([.24,.28,.35],[.42,.47,.55],[.03,.04,.06],.86,40),p=u([.94,.72,.24],[1,.88,.52],[.18,.12,.02],.98,68),m=u([.95,.52,.16],[1,.78,.32],[.42,.18,.04],.75,36),h=l(new Ue({color:6484735,transparent:!0,opacity:.92,blending:2,depthWrite:!1})),g=new H;n.add(g),s.push({obj:g,speed:.014,axis:`y`});let _=c(new z(.096,.088,.024,6)),v=l(new V({vertexShader:Tt,fragmentShader:Et,uniforms:{uTime:{value:0},uStarGlowColor:{value:new G(...t)}}}),{time:!0}),y=[],b=Math.PI*(3-Math.sqrt(5));for(let t=0;t<560;t++){let n=1-t/559*2,r=Math.abs(n);if(r>.85)continue;let i=Math.sqrt(Math.max(0,1-n*n)),a=b*t,o=Math.cos(a)*i,s=Math.sin(a)*i,c=(a%(Math.PI*2)+Math.PI*2)%(Math.PI*2),l=r<.095,u=r<.48&&(Math.abs(c-.85)<.34||Math.abs(c-2.95)<.34||Math.abs(c-5.05)<.34);if(l||u)continue;let d=e*(1.2+(t%4==0?.048:t%2*.022)),f=e*(1.06+t%3*.08),p=.11+t%5*.018,m=new oe().setRGB(p*.92,p*1.05,p*1.32);y.push({dir:new G(o,n,s).normalize(),rad:d,scale:f,tint:m})}let x=new Ke(_,v,y.length);x.frustumCulled=!1;let S=new Te,C=new G(0,1,0),w=new Ae;for(let e=0;e<y.length;e++){let t=y[e];S.position.copy(t.dir).multiplyScalar(t.rad),w.setFromUnitVectors(C,t.dir),S.quaternion.copy(w),S.scale.set(t.scale,t.scale,t.scale),S.updateMatrix(),x.setMatrixAt(e,S.matrix),x.setColorAt(e,t.tint)}x.instanceMatrix.needsUpdate=!0,x.instanceColor&&(x.instanceColor.needsUpdate=!0),g.add(x);let T=c(new Fe(e*1.245,e*.018,8,96)),E=c(new Fe(e*1.215,e*.009,6,96));for(let e=0;e<3;e++){let t=e/3*Math.PI+.42,n=new q(T,d);n.rotation.y=t,n.frustumCulled=!1,g.add(n);let r=new q(E,p);r.rotation.y=t,r.frustumCulled=!1,g.add(r)}let D=[{r:e*1.42,thick:e*.085,halfH:e*.095,rx:.05,rz:0,speed:.044,axis:`y`},{r:e*1.58,thick:e*.072,halfH:e*.075,rx:.92,rz:.34,speed:-.036,axis:`y`},{r:e*1.74,thick:e*.062,halfH:e*.064,rx:-1.04,rz:-.46,speed:.028,axis:`y`}],O=c(new J(e*.14,e*.026,e*.06)),k=c(new J(e*.085,e*.22,e*.085));for(let t of D){let r=new H;r.rotation.set(t.rx,0,t.rz),n.add(r);let i=new H;r.add(i),s.push({obj:i,speed:t.speed,axis:t.axis});let a=c(kt(t.r-t.thick*.45,t.r+t.thick*.55,t.halfH,112)),o=new q(a,d);o.frustumCulled=!1,i.add(o);let l=c(kt(t.r-t.thick*.72,t.r-t.thick*.42,t.halfH*.62,112)),u=new q(l,p);u.frustumCulled=!1,i.add(u);let g=c(new Fe(t.r+t.thick*.56,e*.0085,8,112));for(let e of[-1,1]){let n=new q(g,h);n.rotation.x=Math.PI/2,n.position.y=e*t.halfH*.62,n.frustumCulled=!1,i.add(n)}for(let e=0;e<16;e++){let n=e/16*Math.PI*2,r=new q(k,e%2==0?f:p);r.position.set(Math.cos(n)*(t.r+t.thick*.15),0,Math.sin(n)*(t.r+t.thick*.15)),r.rotation.y=-n,r.frustumCulled=!1,i.add(r);let a=new q(O,e%4==0?m:f);a.position.set(Math.cos(n)*(t.r+t.thick*1.12),0,Math.sin(n)*(t.r+t.thick*1.12)),a.rotation.y=-n,a.frustumCulled=!1,i.add(a)}}let A=new H;n.add(A),s.push({obj:A,speed:-.068,axis:`y`});let j=c(new J(e*.045,e*.006,e*.026)),M=l(new V({vertexShader:ut,fragmentShader:dt,uniforms:{uStarDir:{value:new G(.7,.5,.5).normalize()}}}),{starDir:!0}),N=new Ke(j,M,240);N.frustumCulled=!1;let P=new oe;for(let t=0;t<240;t++){let n=t%3,r=t/240*Math.PI*2*3,i=n===0?.34:n===1?-.52:.88,a=n*2.1,o=e*(1.33+t%7*.022+n*.06),s=Math.cos(r)*o,c=Math.sin(r)*Math.sin(i)*o,l=Math.sin(r)*Math.cos(i)*o,u=s*Math.cos(a)-l*Math.sin(a),d=s*Math.sin(a)+l*Math.cos(a);S.position.set(u,c,d),S.lookAt(0,0,0),S.scale.setScalar(.75+t%4*.22),S.updateMatrix(),N.setMatrixAt(t,S.matrix),t%5==0?P.setRGB(.42,.92,1):P.setRGB(.98,.78+t%3*.06,.32),N.setColorAt(t,P)}N.instanceMatrix.needsUpdate=!0,N.instanceColor&&(N.instanceColor.needsUpdate=!0),A.add(N);let F=c(kt(e*.34,e*.44,e*.048,64)),I=c(kt(e*.16,e*.24,e*.042,48)),L=c(new z(e*.052,e*.11,e*.34,8)),R=c(new fe(e*.052,e*.42,8)),B=c(new z(e*.032,e*.072,e*1.15,24,1,!0)),te=l(new V({vertexShader:mt,fragmentShader:ht,transparent:!0,depthWrite:!1,blending:2,side:2,uniforms:{uTime:{value:0},uCoreColor:{value:new G(.94,.98,1)},uOuterColor:{value:new G(.28,.86,1)},uOpacity:{value:.72},uSpeed:{value:6.4},uFadeTip:{value:1}}}),{time:!0});for(let t of[-1,1]){let r=new q(F,d);r.position.set(0,t*e*1.28,0),r.frustumCulled=!1,n.add(r);let i=new q(I,p);i.position.set(0,t*e*1.38,0),i.frustumCulled=!1,n.add(i);let a=new q(L,f);a.position.set(0,t*e*1.56,0),t<0&&(a.rotation.x=Math.PI),a.frustumCulled=!1,n.add(a);let o=new q(R,p);o.position.set(0,t*e*1.92,0),t<0&&(o.rotation.x=Math.PI),o.frustumCulled=!1,n.add(o);let s=new q(B,te);s.position.set(0,t*e*1.98,0),t<0&&(s.rotation.x=Math.PI),s.frustumCulled=!1,s.renderOrder=6,n.add(s)}let ne=l(new V({vertexShader:Dt,fragmentShader:Ot,transparent:!0,depthWrite:!1,blending:2,side:2,uniforms:{uTime:{value:0},uColorA:{value:new G(...t)},uColorB:{value:new G(.36,.92,1)}}}),{time:!0});for(let t=0;t<10;t++){let r=t/10*Math.PI*2+.18,i=t%2==0?1:-1,a=new G(Math.cos(r)*e*1,i*.16*e,Math.sin(r)*e*1),o=new G(Math.cos(r+.14)*e*1.18,i*.34*e,Math.sin(r+.14)*e*1.18),s=new G(Math.cos(r+.24)*e*1.34,i*.14*e,Math.sin(r+.24)*e*1.34),l=new G(Math.cos(r+.16)*e*1.42,0,Math.sin(r+.16)*e*1.42),u=new le([a,o,s,l]),d=c(new ee(u,28,e*.015,6,!1)),f=new q(d,ne);f.frustumCulled=!1,f.renderOrder=5,n.add(f)}return{group:n,geometries:r,materials:i,timeMats:a,starDirMats:o,spinObjects:s}}var jt=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    // Inward-facing cylinder rendered with BackSide: flip normal to point inward toward the ring center!
    vWorldNormal = normalize(-mat3(modelMatrix) * normal);
    vViewPos = cameraPosition - wp.xyz;
    vec4 mvPos = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>
  }
`,Mt=`
  precision highp float;
  uniform vec3 uStarDir;
  uniform float uTime;
  uniform float uSeed;
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vViewPos;

  #include <logdepthbuf_pars_fragment>

  float rHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float rNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(rHash(i), rHash(i + vec2(1.0, 0.0)), f.x),
      mix(rHash(i + vec2(0.0, 1.0)), rHash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float rFbm(vec2 p) {
    float v = 0.0;
    float a = 0.52;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      v += a * rNoise(p);
      p = rot * p * 2.06 + vec2(17.3, 9.1);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uStarDir);
    vec3 V = normalize(vViewPos);
    vec3 H = normalize(L + V);

    // Seamless cylindrical wrap around the entire Halo circumference + domain warping for organic coastlines!
    float ang = vUv.x * 6.2831853;
    vec2 ringPos = vec2(cos(ang), sin(ang));
    vec2 baseCoord = ringPos * 3.6 + vec2(uSeed * 0.13, vUv.y * 4.2);
    vec2 warp = vec2(
      rFbm(baseCoord * 1.4 + vec2(3.1, -2.4)),
      rFbm(baseCoord * 1.4 + vec2(-5.2, 4.7))
    );
    vec2 p = baseCoord + (warp - 0.5) * 1.25;

    float cont = rFbm(p);
    float ridge = 1.0 - abs(rFbm(p * 3.1 + vec2(8.2, -3.5)) * 2.0 - 1.0);
    float moisture = rFbm(p * 1.9 + vec2(-9.4, 6.1));
    float elev = cont * 0.78 + ridge * ridge * 0.22;

    float wallProx = abs(vUv.y - 0.5) * 2.0;

    // Rich bathymetry: abyssal ocean -> sapphire sea -> turquoise coral shelf -> golden beach -> emerald biomes -> alpine snow
    float seaLevel = 0.485;
    float isLand = smoothstep(seaLevel - 0.018, seaLevel + 0.018, elev);
    vec3 abyssOcean = vec3(0.015, 0.085, 0.26);
    vec3 midOcean = vec3(0.035, 0.22, 0.48);
    vec3 coralShelf = vec3(0.08, 0.58, 0.68);
    vec3 oceanCol = mix(abyssOcean, midOcean, smoothstep(0.24, seaLevel - 0.05, elev));
    oceanCol = mix(oceanCol, coralShelf, smoothstep(seaLevel - 0.075, seaLevel - 0.005, elev));

    vec3 coastalSand = vec3(0.76, 0.72, 0.54);
    vec3 lushForest = vec3(0.09, 0.38, 0.18);
    vec3 emeraldPlain = vec3(0.18, 0.48, 0.22);
    vec3 goldenSteppe = vec3(0.58, 0.52, 0.30);
    vec3 alpineRock = vec3(0.42, 0.41, 0.40);
    vec3 snowPeak = vec3(0.92, 0.96, 1.0);

    vec3 vegCol = mix(goldenSteppe, mix(emeraldPlain, lushForest, moisture), smoothstep(0.32, 0.66, moisture));
    vec3 landCol = mix(coastalSand, vegCol, smoothstep(seaLevel + 0.008, seaLevel + 0.055, elev));
    landCol = mix(landCol, alpineRock, smoothstep(0.67, 0.79, elev));
    landCol = mix(landCol, snowPeak, smoothstep(0.77, 0.87, elev) + smoothstep(0.84, 0.97, wallProx) * 0.65);

    vec3 albedo = mix(oceanCol, landCol, isLand);

    // Subtle engraved Forerunner geometric control lines across the ring floor
    float forerunnerGrid =
      smoothstep(0.012, 0.002, abs(fract(vUv.x * 24.0) - 0.5)) *
      smoothstep(0.06, 0.008, abs(vUv.y - 0.5));
    albedo = mix(albedo, vec3(0.24, 0.64, 0.78), forerunnerGrid * 0.38);

    // Multi-layered animated swirling cloud weather bands WITH soft drop shadows on the world below!
    vec2 cloudCoord = vec2(cos(ang + uTime * 0.012), sin(ang + uTime * 0.012)) * 4.2 + vec2(0.0, vUv.y * 5.8);
    vec2 cloudWarp = vec2(rFbm(cloudCoord * 1.2 + vec2(1.4, 2.2)), rFbm(cloudCoord * 1.2 - vec2(2.7, 1.9)));
    float cloudDensity = smoothstep(0.50, 0.78, rFbm(cloudCoord + (cloudWarp - 0.5) * 1.1));
    float cloudShadow = smoothstep(0.50, 0.78, rFbm(cloudCoord + vec2(0.08, 0.05) + (cloudWarp - 0.5) * 1.1));

    // Apply soft cloud shadow onto terrain before compositing bright white cloud tops
    albedo *= 1.0 - cloudShadow * 0.30;
    vec3 cloudCol = vec3(0.96, 0.98, 1.0);

    // Illumination: sunlit inner arc + gentle bounce glow from opposite brightly lit ring arc!
    float ndl = max(0.0, dot(N, L));
    float wrapNdl = clamp((dot(N, L) + 0.16) / 1.16, 0.0, 1.0);
    float ringBounce = 0.16 + 0.14 * max(0.0, -dot(N, L));
    float oceanSpec = pow(max(0.0, dot(N, H)), 48.0) * (1.0 - isLand) * (1.0 - cloudDensity * 0.9) * smoothstep(0.0, 0.15, ndl);

    vec3 surfLit = albedo * (ringBounce + wrapNdl * 1.16) + vec3(0.88, 0.95, 1.0) * oceanSpec * 0.92;
    vec3 cloudLit = cloudCol * (ringBounce * 1.1 + wrapNdl * 1.18);
    vec3 col = mix(surfLit, cloudLit, cloudDensity * 0.78);

    // Delicate golden-white ancient metropolis webs & cyan Forerunner nodes on the night-side arc!
    float nightMask = smoothstep(0.16, -0.14, dot(N, L));
    float cityCluster = smoothstep(0.52, 0.78, rNoise(p * 4.5));
    float cityLights = smoothstep(0.74, 0.89, rNoise(p * 18.0)) * cityCluster * isLand * (1.0 - cloudDensity * 0.65);
    col += vec3(1.0, 0.84, 0.48) * cityLights * nightMask * 0.95;
    col += vec3(0.32, 0.92, 1.0) * forerunnerGrid * (0.35 + 0.85 * nightMask);

    // Lush cerulean atmospheric limb scatter hugging the inner horizon & containment rim walls
    float rimAtmo = smoothstep(0.62, 1.0, wallProx);
    float fresnel = pow(1.0 - max(0.0, dot(N, V)), 2.6);
    col += vec3(0.28, 0.68, 1.0) * (rimAtmo * 0.36 + fresnel * 0.34 * (0.32 + 0.68 * wrapNdl));

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    #include <logdepthbuf_fragment>
  }
`,Nt=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vViewPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(-mat3(modelMatrix) * normal);
    vViewPos = cameraPosition - wp.xyz;
    vec4 mvPos = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>
  }
`,Pt=`
  precision highp float;
  uniform vec3 uStarDir;
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vViewPos;
  #include <logdepthbuf_pars_fragment>

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uStarDir);
    vec3 V = normalize(vViewPos);
    float fresnel = pow(1.0 - max(0.0, abs(dot(N, V))), 2.2);
    float edgeFade = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
    float day = 0.28 + 0.72 * clamp((dot(N, L) + 0.25) / 1.25, 0.0, 1.0);
    vec3 skyCol = mix(vec3(0.22, 0.58, 1.0), vec3(0.62, 0.90, 1.0), fresnel);
    float alpha = (0.06 + fresnel * 0.44) * edgeFade * day;
    if (alpha < 0.005) discard;
    gl_FragColor = vec4(skyCol, alpha);
    #include <logdepthbuf_fragment>
  }
`,Ft=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewPos = cameraPosition - wp.xyz;
    vec4 mvPos = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>
  }
`,It=`
  precision highp float;
  uniform vec3 uStarDir;
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vViewPos;

  #include <logdepthbuf_pars_fragment>

  float hHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uStarDir);
    vec3 V = normalize(vViewPos);
    vec3 H = normalize(L + V);

    // Multi-scale Forerunner titanium outer armor plates & engraved geometric trench lines
    vec2 macroCell = floor(vec2(vUv.x * 84.0, vUv.y * 6.0));
    vec2 macroFrac = fract(vec2(vUv.x * 84.0, vUv.y * 6.0));
    float macroVal = 0.72 + 0.34 * hHash(macroCell);
    float macroSeam = smoothstep(0.03, 0.08, macroFrac.x) * smoothstep(0.04, 0.10, macroFrac.y);

    vec2 microCell = floor(vec2(vUv.x * 240.0, vUv.y * 18.0));
    float microVal = 0.88 + 0.18 * hHash(microCell);

    // Central recessed spine trench
    float centerTrench = smoothstep(0.11, 0.04, abs(vUv.y - 0.5));

    vec3 hullBase = vec3(0.24, 0.28, 0.35) * macroVal * microVal * (0.68 + 0.32 * macroSeam);
    hullBase = mix(hullBase, vec3(0.10, 0.13, 0.18), centerTrench * 0.72);

    float ndl = max(0.0, dot(N, L));
    float wrapNdl = clamp((dot(N, L) + 0.18) / 1.18, 0.0, 1.0);
    float spec = pow(max(0.0, dot(N, H)), 44.0) * 0.72 * smoothstep(0.0, 0.16, ndl);
    float fresnel = pow(1.0 - max(0.0, dot(N, V)), 3.0) * 0.26;

    vec3 col = hullBase * (0.16 + wrapNdl * 1.12) + vec3(0.84, 0.92, 1.0) * (spec + fresnel * (0.35 + 0.65 * ndl));

    // Glowing cyan Forerunner stabilizer conduits along the spine trench & secondary trim lines
    float spineGlow = smoothstep(0.032, 0.008, abs(vUv.y - 0.5)) * step(0.55, hHash(vec2(macroCell.x, 3.0)));
    float flankTrim = smoothstep(0.016, 0.004, abs(abs(vUv.y - 0.5) - 0.34)) * step(0.72, hHash(vec2(macroCell.x, 9.0)));
    col += vec3(0.28, 0.90, 1.0) * (spineGlow * 0.92 + flankTrim * 0.55);

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    #include <logdepthbuf_fragment>
  }
`;function Lt(e,t=404){let n=new H,r=[],i=[],a=[],o=[],s=[],c=e=>(r.push(e),e),l=(e,t)=>(i.push(e),t?.time&&e instanceof V&&a.push(e),t?.starDir&&e instanceof V&&o.push(e),e),u=new H;u.rotation.set(.46,0,.24),n.add(u);let d=new H;u.add(d),s.push({obj:d,speed:.038,axis:`y`});let f=e*1.92,p=e*.44,m=e*.068,h=c(new z(f,f,p,144,16,!0)),g=l(new V({vertexShader:jt,fragmentShader:Mt,side:1,uniforms:{uStarDir:{value:new G(.8,.35,.45).normalize()},uTime:{value:0},uSeed:{value:t%997*.37}}}),{time:!0,starDir:!0}),_=new q(h,g);_.frustumCulled=!1,d.add(_);let v=c(new z(f-m*.36,f-m*.36,p*.96,128,1,!0)),y=l(new V({vertexShader:Nt,fragmentShader:Pt,transparent:!0,depthWrite:!1,blending:2,side:1,uniforms:{uStarDir:{value:new G(.8,.35,.45).normalize()}}}),{starDir:!0}),b=new q(v,y);b.frustumCulled=!1,b.renderOrder=3,d.add(b);let x=c(new z(f+m,f+m,p*1.03,144,1,!0)),S=l(new V({vertexShader:Ft,fragmentShader:It,side:0,uniforms:{uStarDir:{value:new G(.8,.35,.45).normalize()}}}),{starDir:!0}),C=new q(x,S);C.frustumCulled=!1,d.add(C);let w=l(new V({vertexShader:ct,fragmentShader:lt,side:2,uniforms:{uStarDir:{value:new G(.8,.35,.45).normalize()},uBaseColor:{value:new G(.46,.52,.6)},uAccentColor:{value:new G(.22,.26,.33)},uEmissive:{value:new G(.02,.04,.07)},uMetallic:{value:.88},uShininess:{value:44},uPanelFreq:{value:20/Math.max(.05,e)},uAmbient:{value:.24}}}),{starDir:!0}),T=c(kt(f-m*.56,f+m*1.06,e*.024,144)),E=c(new Fe(f-m*.54,e*.0055,8,144)),D=l(new Ue({color:6479103,transparent:!0,opacity:.62,blending:2,depthWrite:!1}));for(let t of[-1,1]){let n=new q(T,w);n.position.y=p*.5*t,n.frustumCulled=!1,d.add(n);let r=new q(E,D);r.rotation.x=Math.PI/2,r.position.y=t*(p*.5-e*.02),r.frustumCulled=!1,r.renderOrder=4,d.add(r)}let O=c(new J(m*.62,p*1.08,e*.022)),k=l(new V({vertexShader:ut,fragmentShader:dt,uniforms:{uStarDir:{value:new G(.8,.35,.45).normalize()}}}),{starDir:!0}),A=new Ke(O,k,168);A.frustumCulled=!1;let j=new Te,M=new oe;for(let e=0;e<168;e++){let t=e/168*Math.PI*2,n=e%14==0,r=e%7==0,i=f+m+(n?m*.44:r?m*.25:m*.1);j.position.set(Math.cos(t)*i,0,Math.sin(t)*i),j.rotation.set(0,-t,0),j.scale.set(n?2.1:r?1.4:.9,n?1.07:.94,n?1.8:1),j.updateMatrix(),A.setMatrixAt(e,j.matrix);let a=n?.54:.28+e%3*.07;M.setRGB(a*.9,a*.96,a*1.08),A.setColorAt(e,M)}A.instanceMatrix.needsUpdate=!0,A.instanceColor&&(A.instanceColor.needsUpdate=!0),d.add(A);let N=c(new J(m*2.1,p*1.18,e*.095)),P=c(new J(m*1.4,p*1.32,e*.052)),F=c(new J(m*.55,p*.46,e*.022)),I=l(new Ue({color:8319743,transparent:!0,opacity:.94,blending:2,depthWrite:!1}));for(let e=0;e<8;e++){let t=e/8*Math.PI*2,n=new H;n.position.set(Math.cos(t)*(f+m*1.15),0,Math.sin(t)*(f+m*1.15)),n.rotation.y=-t,d.add(n);let r=new q(N,w);r.frustumCulled=!1,n.add(r);let i=new q(P,w);i.position.x=m*.65,i.frustumCulled=!1,n.add(i);let a=new q(F,I);a.position.x=m*1.38,a.frustumCulled=!1,a.renderOrder=4,n.add(a)}return{group:n,geometries:r,materials:i,timeMats:a,starDirMats:o,spinObjects:s}}var Rt=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vWorldNormal;
  varying vec3 vViewPos;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewPos = cameraPosition - wp.xyz;
    vec4 mvPos = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>
  }
`,zt=`
  precision highp float;
  uniform vec3 uStarDir;
  uniform float uScale;
  varying vec3 vWorldNormal;
  varying vec3 vViewPos;
  varying vec3 vLocalPos;

  #include <logdepthbuf_pars_fragment>

  float sHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uStarDir);
    vec3 V = normalize(vViewPos);
    vec3 H = normalize(L + V);

    vec3 pNorm = vLocalPos / max(0.0001, uScale);

    // Multi-scale Imperial durasteel armor plates & deep etched panel seams
    vec2 macroCell = floor(pNorm.xz * 18.0);
    vec2 macroFrac = fract(pNorm.xz * 18.0);
    float macroShade = 0.78 + 0.30 * sHash(macroCell);
    float macroSeam = smoothstep(0.025, 0.075, macroFrac.x) * smoothstep(0.025, 0.075, macroFrac.y);

    vec2 microCell = floor(pNorm.xz * 56.0);
    float microShade = 0.88 + 0.18 * sHash(microCell);

    // Iconic Executor dark recessed central city-trench strip vs sleek light-grey outer wedge armor
    float spineFactor = smoothstep(0.24, 0.10, abs(pNorm.x)) * smoothstep(-0.84, -0.58, pNorm.z) * smoothstep(0.62, 0.25, pNorm.z);
    vec3 outerArmor = vec3(0.46, 0.50, 0.57) * macroShade * microShade * (0.72 + 0.28 * macroSeam);
    vec3 innerTrench = vec3(0.16, 0.20, 0.27) * microShade;
    vec3 baseSteel = mix(outerArmor, innerTrench, spineFactor * 0.78);

    float ndl = max(0.0, dot(N, L));
    float wrapNdl = clamp((dot(N, L) + 0.20) / 1.20, 0.0, 1.0);
    float spec = pow(max(0.0, dot(N, H)), 42.0) * 0.68 * smoothstep(0.0, 0.14, ndl);
    float fresnel = pow(1.0 - max(0.0, dot(N, V)), 3.2) * 0.26;

    vec3 col = baseSteel * (0.16 + wrapNdl * 1.12) + vec3(0.86, 0.92, 1.0) * (spec + fresnel * (0.35 + 0.65 * ndl));

    // Crisp glowing Imperial viewport rows etched along the beveled side brim trenches & stern
    float isSideTrench = smoothstep(0.30, 0.78, abs(N.x)) + smoothstep(0.42, 0.85, abs(N.z));
    vec2 winCell = floor(vec2(pNorm.z * 118.0, pNorm.y * 165.0 + pNorm.x * 72.0));
    float winDot = step(0.80, sHash(winCell)) * isSideTrench;
    vec3 winCol = mix(vec3(0.76, 0.92, 1.0), vec3(1.0, 0.90, 0.68), step(0.62, sHash(winCell + 7.3)));
    col += winCol * winDot * 0.95;

    // Signature glowing blue-white Executor dorsal "cityscape canyon" light clusters!
    vec2 cityCell = floor(pNorm.xz * 96.0);
    float cityGlow = step(0.76, sHash(cityCell)) * spineFactor * smoothstep(0.15, 0.65, N.y);
    vec3 cityCol = mix(vec3(0.54, 0.84, 1.0), vec3(0.95, 0.98, 1.0), step(0.65, sHash(cityCell + 13.7)));
    col += cityCol * cityGlow * 0.92;

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    #include <logdepthbuf_fragment>
  }
`,Bt=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 mvPos = viewMatrix * modelMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>
  }
`,Vt=`
  precision highp float;
  uniform float uTime;
  varying vec2 vUv;
  #include <logdepthbuf_pars_fragment>

  void main() {
    float flick = 0.88 + 0.12 * sin(uTime * 22.0 + vUv.y * 18.0);
    float tailFade = smoothstep(0.0, 0.88, vUv.y);
    float hotCore = pow(tailFade, 2.2);
    // Authentic Empire Strikes Back fiery electric-blue & incandescent white-orange ion exhaust!
    vec3 outerBlue = vec3(0.22, 0.62, 1.0);
    vec3 innerWhite = vec3(0.96, 0.98, 1.0);
    vec3 coreCol = mix(outerBlue, innerWhite, hotCore);
    float alpha = tailFade * 0.95 * flick;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(coreCol * 1.45, alpha);
    #include <logdepthbuf_fragment>
  }
`;function Ht(e,t,n,r,i=n*.16){let a=[[0,0,e*1.18],[-t,i,-e*.56],[-t,-i,-e*.56],[t,i,-e*.56],[t,-i,-e*.56],[-t*.46,i*1.15,-e*.9],[-t*.46,-i*1.15,-e*.9],[t*.46,i*1.15,-e*.9],[t*.46,-i*1.15,-e*.9],[0,i*1.3,-e*.95],[0,-i*1.3,-e*.95],[0,n,-e*.36],[0,-r,-e*.4],[0,n*.58,e*.36]],o=[[0,13,1],[0,3,13],[13,11,1],[13,3,11],[11,5,1],[11,3,7],[11,9,5],[11,7,9],[0,2,12],[0,12,4],[12,2,6],[12,8,4],[12,6,10],[12,10,8],[0,1,2],[1,5,6],[1,6,2],[0,4,3],[3,4,8],[3,8,7],[5,9,10],[5,10,6],[9,7,8],[9,8,10]],s=new Float32Array(o.length*9);for(let e=0;e<o.length;e++){let[t,n,r]=o[e],i=a[t],c=a[n],l=a[r];s[e*9+0]=i[0],s[e*9+1]=i[1],s[e*9+2]=i[2],s[e*9+3]=c[0],s[e*9+4]=c[1],s[e*9+5]=c[2],s[e*9+6]=l[0],s[e*9+7]=l[1],s[e*9+8]=l[2]}let c=new W;return c.setAttribute(`position`,new U(s,3)),c.computeVertexNormals(),c}function Ut(e){let t=new H,n=[],r=[],i=[],a=[],o=[],s=e=>(n.push(e),e),c=(e,t)=>(r.push(e),t?.time&&e instanceof V&&i.push(e),t?.starDir&&e instanceof V&&a.push(e),e),l=e*1.72,u=e*.56,d=c(new V({vertexShader:Rt,fragmentShader:zt,uniforms:{uStarDir:{value:new G(.8,.35,.45).normalize()},uScale:{value:l}}}),{starDir:!0}),f=c(new V({vertexShader:ct,fragmentShader:lt,uniforms:{uStarDir:{value:new G(.8,.35,.45).normalize()},uBaseColor:{value:new G(.2,.24,.3)},uAccentColor:{value:new G(.36,.41,.49)},uEmissive:{value:new G(.02,.03,.05)},uMetallic:{value:.78},uShininess:{value:36},uPanelFreq:{value:26/Math.max(.05,e)},uAmbient:{value:.22}}}),{starDir:!0}),p=c(new V({vertexShader:ct,fragmentShader:lt,uniforms:{uStarDir:{value:new G(.8,.35,.45).normalize()},uBaseColor:{value:new G(.5,.54,.61)},uAccentColor:{value:new G(.34,.38,.45)},uEmissive:{value:new G(.015,.02,.03)},uMetallic:{value:.74},uShininess:{value:42},uPanelFreq:{value:22/Math.max(.05,e)},uAmbient:{value:.24}}}),{starDir:!0}),m=c(new Ue({color:0xc8f4ff})),h=s(Ht(l,u,e*.135,e*.085,e*.022)),g=new q(h,d);g.frustumCulled=!1,t.add(g);let _=s(Ht(l*.64,u*.44,e*.075,e*.01,e*.014)),v=new q(_,f);v.position.set(0,e*.078,-l*.14),v.frustumCulled=!1,t.add(v);let y=s(Ht(l*.46,u*.31,e*.068,e*.01,e*.012)),b=new q(y,p);b.position.set(0,e*.125,-l*.24),b.frustumCulled=!1,t.add(b);let x=s(Ht(l*.28,u*.18,e*.052,e*.008,e*.01)),S=new q(x,f);S.position.set(0,e*.168,-l*.34),S.frustumCulled=!1,t.add(S);let C=s(new J(u*.32,e*.055,l*.46)),w=new q(C,f);w.position.set(0,-e*.075,-l*.34),w.frustumCulled=!1,t.add(w);let T=s(new J(1,1,1)),E=c(new V({vertexShader:ut,fragmentShader:dt,uniforms:{uStarDir:{value:new G(.8,.35,.45).normalize()}}}),{starDir:!0}),D=new Ke(T,E,260);D.frustumCulled=!1;let O=new Te,k=new oe,A=19800521,j=()=>(A=A*1664525+0x3c6ef35f>>>0,A/4294967296);for(let t=0;t<260;t++){let n=j()**1.15,r=-l*.72+n*l*1.12,i=u*(.28*(1-n*.84)),a=(j()*2-1)*i,o=1-Math.abs(a)/Math.max(.01,i),s=e*(.072+o*.088)*(1-n*.46),c=e*(.016+j()*.032),d=e*(.014+j()*.044)*(.55+o*.65),f=e*(.024+j()*.056);O.position.set(a,s+d*.45,r),O.rotation.set(0,0,0),O.scale.set(c,d,f),O.updateMatrix(),D.setMatrixAt(t,O.matrix);let p=j();if(p<.24)k.setRGB(.64,.88,1);else if(p<.34)k.setRGB(.95,.86,.64);else{let e=.22+j()*.34;k.setRGB(e*.9,e*.95,e*1.06)}D.setColorAt(t,k)}D.instanceMatrix.needsUpdate=!0,D.instanceColor&&(D.instanceColor.needsUpdate=!0),t.add(D);let M=new H;M.position.set(0,e*.205,-l*.47),t.add(M);let N=s(new J(e*.072,e*.145,e*.095)),P=new q(N,f);P.position.set(0,e*.062,0),P.rotation.x=-.16,P.frustumCulled=!1,M.add(P);let F=s(new J(e*.27,e*.054,e*.078)),I=new q(F,p);I.position.set(0,e*.148,e*.008),I.frustumCulled=!1,M.add(I);let L=s(new J(e*.21,e*.022,e*.062)),R=new q(L,f);R.position.set(0,e*.18,e*.004),R.frustumCulled=!1,M.add(R);let ee=s(new J(e*.22,e*.013,e*.01)),B=new q(ee,m);B.position.set(0,e*.148,e*.048),B.frustumCulled=!1,M.add(B);let ne=s(new J(e*.014,e*.062,e*.032)),re=new q(ne,f);re.position.set(0,e*.216,e*.002),re.frustumCulled=!1,M.add(re);let ie=s(new ae(e*.03,1)),U=s(new z(e*.008,e*.013,e*.03,8));for(let t of[-1,1]){let n=new q(U,f);n.position.set(t*e*.092,e*.194,e*.004),n.frustumCulled=!1,M.add(n);let r=new q(ie,p);r.position.set(t*e*.092,e*.222,e*.004),r.frustumCulled=!1,M.add(r)}let se=s(new z(e*.032,e*.042,e*.072,14)),W=s(new te(e*.028,12)),ce=s(new fe(e*.035,e*.34,14,1,!0)),le=c(new Ue({color:0xe6f8ff})),ue=c(new V({vertexShader:Bt,fragmentShader:Vt,transparent:!0,depthWrite:!1,blending:2,side:2,uniforms:{uTime:{value:0}}}),{time:!0}),de=[[0,.018,-l*.93,1.18],[-.078,.018,-l*.92,1.02],[.078,.018,-l*.92,1.02],[-.042,-.042,-l*.92,.94],[.042,-.042,-l*.92,.94],[-.175,.012,-l*.89,.95],[-.245,.01,-l*.87,.86],[-.195,-.042,-l*.89,.82],[-.315,-.008,-l*.83,.74],[.175,.012,-l*.89,.95],[.245,.01,-l*.87,.86],[.195,-.042,-l*.89,.82],[.315,-.008,-l*.83,.74]];for(let[n,r,i,a]of de){let o=new q(se,f);o.position.set(n*e,r*e,i),o.rotation.x=Math.PI/2,o.scale.setScalar(a),o.frustumCulled=!1,t.add(o);let s=new q(W,le);s.position.set(n*e,r*e,i-e*.036*a),s.rotation.y=Math.PI,s.scale.setScalar(a),s.frustumCulled=!1,t.add(s);let c=new q(ce,ue);c.position.set(n*e,r*e,i-e*.19*a),c.rotation.x=-Math.PI/2,c.scale.setScalar(a),c.frustumCulled=!1,c.renderOrder=4,t.add(c)}return{group:t,geometries:n,materials:r,timeMats:i,starDirMats:a,spinObjects:o}}var Wt=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vWorldNormal;
  varying vec3 vViewPos;
  varying vec3 vLocalDir;

  void main() {
    vLocalDir = normalize(position);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    // World-space view vector (matches vWorldNormal so grazing Einstein lensing works from every angle!)
    vViewPos = cameraPosition - wp.xyz;
    vec4 mvPos = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>
  }
`,Gt=`
  precision highp float;
  uniform float uTime;
  varying vec3 vWorldNormal;
  varying vec3 vViewPos;
  varying vec3 vLocalDir;

  #include <logdepthbuf_pars_fragment>

  float wHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float wNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(wHash(i), wHash(i + vec2(1.0, 0.0)), f.x),
      mix(wHash(i + vec2(0.0, 1.0)), wHash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float wFbm(vec2 p) {
    float v = 0.0;
    float a = 0.52;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      v += a * wNoise(p);
      p = rot * p * 2.08 + vec2(7.4, -5.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(vViewPos);
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    // Impact parameter b/R: 0.0 dead center looking straight through throat, 1.0 at grazing Einstein sphere limb!
    float impact = sqrt(max(0.0, 1.0 - ndv * ndv));

    // Kip Thorne Morris-Thorne spacetime metric ray deflection:
    // Rays near the edge wrap violently around the wormhole throat, forming curved Einstein arcs!
    float throatWarp = 1.0 + 4.8 * pow(impact, 3.0) / (1.08 - impact * 0.72);
    vec3 lookDir = normalize(mix(-V, -reflect(V, N), pow(impact, 2.1) * 0.88));
    float lon = atan(lookDir.z, lookDir.x) * (1.0 + 0.35 * pow(impact, 2.2)) + uTime * 0.025;
    float lat = asin(clamp(lookDir.y, -1.0, 1.0)) * throatWarp;

    // 1. Deep velvety intergalactic black + sweeping Pantagruel Galaxy spiral band & copper-indigo nebulae!
    float galTilt = lat + sin(lon * 1.1 + 0.6) * 0.42;
    float galBand = exp(-pow(galTilt * 2.4, 2.0));
    float dustLane = smoothstep(0.32, 0.68, wFbm(vec2(lon * 2.8, galTilt * 4.5 + 1.2)));
    float nebCloud = wFbm(vec2(lon * 1.6, lat * 2.2) + vec2(uTime * 0.012, -0.4));
    float fineCloud = wFbm(vec2(lon * 4.2 + 3.7, lat * 5.0 - 2.1));

    vec3 deepVoid = vec3(0.008, 0.012, 0.032);
    vec3 sapphireNeb = vec3(0.14, 0.32, 0.74);
    vec3 violetNeb = vec3(0.34, 0.18, 0.58);
    vec3 amberCore = vec3(1.0, 0.68, 0.30);

    vec3 col = deepVoid;
    col += mix(sapphireNeb, violetNeb, fineCloud) * galBand * (0.35 + 0.95 * nebCloud);
    col += amberCore * pow(galBand, 2.6) * (0.45 + 0.65 * fineCloud) * (1.0 - dustLane * 0.62);
    // Dark absorbing galactic dust rifts add dramatic photographic contrast!
    col *= 1.0 - dustLane * galBand * 0.48;

    // 2. Distant Gargantua golden accretion ring glowing faintly inside the far galaxy!
    vec3 gargDir = normalize(vec3(0.42, 0.16, -0.89));
    float gargDot = dot(lookDir, gargDir);
    float gargAng = acos(clamp(gargDot, -1.0, 1.0));
    float gargRing = exp(-pow((gargAng - 0.16) * 28.0, 2.0)) * smoothstep(0.88, 0.55, impact);
    float gargShadow = smoothstep(0.11, 0.145, gargAng);
    col *= mix(0.08, 1.0, gargShadow);
    col += vec3(1.0, 0.76, 0.36) * gargRing * 1.25;

    // 3. Refracted background stars stretched tangentially into curved gravitational-lensing arcs near the limb!
    float stretchU = 16.0 + 18.0 * pow(impact, 2.5);
    vec2 starUv = vec2(lon * stretchU, lat * 16.0);
    vec2 starCell = floor(starUv);
    vec2 starFrac = fract(starUv) - 0.5;
    // Compress star dot radially near limb so stars visibly smear into curved Einstein streaks!
    starFrac.x *= (1.0 - 0.68 * pow(impact, 2.0));
    float sSeed = wHash(starCell);
    if (sSeed > 0.87) {
      float starBright = smoothstep(0.18, 0.015, length(starFrac));
      vec3 starCol = mix(vec3(0.70, 0.86, 1.0), vec3(1.0, 0.88, 0.66), fract(sSeed * 43.1));
      col += starCol * starBright * 1.35;
    }

    // 4. Razor-sharp, delicate chromatic Einstein ring caustic RIGHT at the grazing limb (NOT a blown-out white sphere!)
    float einsteinRing = exp(-pow((impact - 0.968) * 34.0, 2.0));
    float outerGlassRim = smoothstep(0.84, 0.99, impact) * 0.38;
    float causticShimmer = 0.78 + 0.22 * sin(atan(N.y, N.x) * 6.0 - uTime * 1.8);
    // Subtle prismatic blue-to-warm-gold dispersion along the razor-thin photon sphere!
    vec3 prismRim = mix(vec3(0.36, 0.68, 1.0), vec3(1.0, 0.78, 0.44), smoothstep(0.92, 0.995, impact));
    col += prismRim * (einsteinRing * 0.95 * causticShimmer + outerGlassRim * 0.42);

    // Subtle dark relativistic shadow crease just inside the Einstein ring for glass-orb 3D depth
    float innerCrease = exp(-pow((impact - 0.90) * 18.0, 2.0));
    col *= 1.0 - innerCrease * 0.32;

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    #include <logdepthbuf_fragment>
  }
`,Kt=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vWorldNormal;
  varying vec3 vViewPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewPos = cameraPosition - wp.xyz;
    vec4 mvPos = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPos;
    #include <logdepthbuf_vertex>
  }
`,qt=`
  precision highp float;
  uniform float uTime;
  varying vec3 vWorldNormal;
  varying vec3 vViewPos;
  #include <logdepthbuf_pars_fragment>

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(vViewPos);
    float ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    // Thin outer gravitational distortion aureole fading softly out into black space
    float band = exp(-pow((ndv - 0.52) * 5.2, 2.0));
    float shimmer = 0.80 + 0.20 * sin(uTime * 1.9 + atan(N.y, N.x) * 4.0);
    vec3 col = mix(vec3(0.28, 0.56, 0.96), vec3(1.0, 0.76, 0.42), ndv * 0.55);
    float alpha = band * 0.36 * shimmer;
    if (alpha < 0.005) discard;
    gl_FragColor = vec4(col, alpha);
    #include <logdepthbuf_fragment>
  }
`;function Jt(e){let t=new H,n=[],r=[],i=[],a=[],o=[],s=e=>(n.push(e),e),c=(e,t)=>(r.push(e),t?.time&&e instanceof V&&i.push(e),t?.starDir&&e instanceof V&&a.push(e),e),l=s(new K(e,72,54)),u=c(new V({vertexShader:Wt,fragmentShader:Gt,uniforms:{uTime:{value:0}}}),{time:!0}),d=new q(l,u);d.frustumCulled=!1,d.renderOrder=3,t.add(d);let f=s(new K(e*1.24,56,40)),p=c(new V({vertexShader:Kt,fragmentShader:qt,transparent:!0,depthWrite:!1,blending:2,side:1,uniforms:{uTime:{value:0}}}),{time:!0}),m=new q(f,p);m.frustumCulled=!1,m.renderOrder=4,t.add(m);let h=c(new Ue({color:7252223,transparent:!0,opacity:.14,blending:2,depthWrite:!1}));for(let n=0;n<2;n++){let r=s(new Fe(e*(1.14+n*.14),e*.0045,8,84)),i=new q(r,h);i.rotation.set(n===0?.62:-.78,n===0?.26:-.42,.14),i.frustumCulled=!1,i.renderOrder=4,t.add(i),o.push({obj:i,speed:n===0?.065:-.048,axis:`z`})}return{group:t,geometries:n,materials:r,timeMats:i,starDirMats:a,spinObjects:o}}function Yt(e,t){let n=[[0,0,0],[-t*.14,0,e*.56],[t*.14,0,e*.56],[t,0,e*.1],[t*.94,0,-e*.06],[t*.18,0,-e*.44],[-t*.18,0,-e*.44],[-t*.94,0,-e*.06],[-t,0,e*.1]],r=[[0,1,2],[0,2,3],[0,3,4],[0,4,5],[0,5,6],[0,6,7],[0,7,8],[0,8,1]],i=new Float32Array(r.length*9);for(let e=0;e<r.length;e++){let[t,a,o]=r[e];i[e*9+0]=n[t][0],i[e*9+1]=n[t][1],i[e*9+2]=n[t][2],i[e*9+3]=n[a][0],i[e*9+4]=n[a][1],i[e*9+5]=n[a][2],i[e*9+6]=n[o][0],i[e*9+7]=n[o][1],i[e*9+8]=n[o][2]}let a=new W;return a.setAttribute(`position`,new U(i,3)),a.computeVertexNormals(),a}function Xt(e){let t=new H,n=[],r=[],i=[],a=[],o=[],s=e=>(n.push(e),e),c=(e,t)=>(r.push(e),t?.time&&e instanceof V&&i.push(e),t?.starDir&&e instanceof V&&a.push(e),e),l=(e,t,n,r,i,a=0,o=!1)=>c(new V({vertexShader:ct,fragmentShader:lt,side:o?2:0,uniforms:{uStarDir:{value:new G(.8,.35,.45).normalize()},uBaseColor:{value:new G(...e)},uAccentColor:{value:new G(...t)},uEmissive:{value:new G(...n)},uMetallic:{value:r},uShininess:{value:i},uPanelFreq:{value:a},uAmbient:{value:.3}}}),{starDir:!0}),u=l([1,.78,.18],[1,.94,.56],[.12,.08,.01],.98,84),d=l([.09,.1,.13],[.18,.2,.25],[.01,.01,.02],.45,24,14/Math.max(.05,e)),f=l([.86,.88,.92],[.96,.97,1],[.03,.03,.04],.94,62,9/Math.max(.05,e),!0),p=l([.66,.5,.8],[.84,.72,.96],[.05,.03,.08],.9,56,9/Math.max(.05,e),!0),m=l([.82,.6,.18],[.96,.78,.34],[.03,.02,0],.88,42,18/Math.max(.05,e)),h=l([.08,.2,.56],[.22,.46,.9],[.02,.06,.16],.82,64,26/Math.max(.05,e)),g=e*2.48,_=e*1.06,v=s(Yt(g,_));for(let n=0;n<5;n++){let r=1-n*.036,i=new q(v,n<=1?f:p);i.position.set(0,-e*.23+n*e*.044,0),i.scale.set(r,1,r),i.frustumCulled=!1,t.add(i)}let y=s(new z(e*.012,e*.012,e*.25,8)),b=[[0,g*.54],[_*.95,g*.08],[0,-g*.42],[-_*.95,g*.08]];for(let[n,r]of b){let i=new q(y,d);i.position.set(n,-e*.14,r),i.frustumCulled=!1,t.add(i)}let x=s(new z(e*.058,e*.072,e*.46,12)),S=new q(x,d);S.position.set(0,e*.14,-e*.12),S.frustumCulled=!1,t.add(S);let C=new H;C.position.set(0,e*.62,-e*.1),t.add(C);let w=e*.142,T=e*.026,E=s(new z(w*.96,w*.99,T,6)),D=s(new z(w*1.02,w*1.02,T*.95,6)),O=[];for(let e=-2;e<=2;e++)for(let t=-2;t<=2;t++){let n=-e-t,r=Math.max(Math.abs(e),Math.abs(t),Math.abs(n));(r===1||r===2)&&O.push([e,t])}for(let[t,n]of O){let r=w*1.045*Math.sqrt(3)*(t+n*.5),i=w*1.045*1.5*n,a=(r*r+i*i)*.24/Math.max(.05,e),o=new H;o.position.set(r,i,a),o.lookAt(0,0,e*1.48),C.add(o);let s=new q(E,u);s.rotation.x=Math.PI/2,s.frustumCulled=!1,o.add(s);let c=new q(D,d);c.rotation.x=Math.PI/2,c.position.z=-T*.68,c.frustumCulled=!1,o.add(c)}let k=s(new fe(w*.72,e*.28,12)),A=new q(k,d);A.rotation.x=Math.PI/2,A.position.set(0,0,e*.13),A.frustumCulled=!1,C.add(A);let j=s(new J(e*.56,e*.54,e*.34)),M=new q(j,d);M.position.set(0,-e*.02,-e*.22),M.frustumCulled=!1,C.add(M);let N=s(new J(e*.42,e*.42,e*.08)),P=new q(N,f);P.position.set(0,-e*.02,-e*.42),P.frustumCulled=!1,C.add(P);let F=new G(0,0,e*.9),I=[new G(0,e*.58,e*.04),new G(-e*.45,-e*.45,e*.04),new G(e*.45,-e*.45,e*.04)],L=s(new z(e*.015,e*.015,1,8)),R=new G(0,1,0);for(let e of I){let t=F.clone().sub(e),n=t.length(),r=new q(L,d);r.position.copy(e).addScaledVector(t,.5),r.scale.set(1,n,1),r.quaternion.setFromUnitVectors(R,t.normalize()),r.frustumCulled=!1,C.add(r)}let ee=s(new z(e*.095,e*.112,e*.056,16)),B=new q(ee,d);B.rotation.x=Math.PI/2,B.position.copy(F),B.frustumCulled=!1,C.add(B);let te=s(new z(e*.084,e*.084,e*.018,16)),ne=new q(te,u);ne.rotation.x=Math.PI/2,ne.position.set(F.x,F.y,F.z-e*.032),ne.frustumCulled=!1,C.add(ne);let re=s(new J(e*.38,e*.22,e*.44)),ie=new q(re,m);ie.position.set(0,-e*.36,-e*.08),ie.frustumCulled=!1,t.add(ie);let ae=s(new J(e*.2,e*.016,e*.72)),oe=new q(ae,h);oe.position.set(0,-e*.38,-e*.66),oe.rotation.x=.22,oe.frustumCulled=!1,t.add(oe);let U=s(new fe(e*.1,e*.048,18,1,!0)),se=new q(U,f);return se.position.set(e*.24,-e*.42,e*.06),se.rotation.x=Math.PI*.72,se.frustumCulled=!1,t.add(se),{group:t,geometries:n,materials:r,timeMats:i,starDirMats:a,spinObjects:o}}var Y=new Uint8Array(512),Zt=new Float32Array(256);(function(){let e=new Uint8Array(256);for(let t=0;t<256;t++)e[t]=t;let t=0x47415247;for(let n=255;n>0;n--){t=Math.imul(t,1664525)+0x3c6ef35f>>>0;let r=t%(n+1),i=e[n];e[n]=e[r],e[r]=i}for(let t=0;t<512;t++)Y[t]=e[t&255];for(let e=0;e<256;e++)t=Math.imul(t,1664525)+0x3c6ef35f>>>0,Zt[e]=t/4294967296})();function Qt(e){return e<0?0:e>1?1:e}function X(e,t,n){return e+(t-e)*n}function $t(e,t,n){let r=Qt((n-e)/(t-e));return r*r*(3-2*r)}function en(e,t,n,r){let i=Math.floor(e),a=Math.floor(t),o=e-i,s=t-a,c=o*o*(3-2*o),l=s*s*(3-2*s),u=(i%n+n)%n,d=(u+1)%n,f=(a%r+r)%r,p=(f+1)%r,m=Y[u&255],h=Y[d&255],g=Zt[Y[m+f&255]],_=Zt[Y[h+f&255]],v=Zt[Y[m+p&255]],y=Zt[Y[h+p&255]],b=g+(_-g)*c;return b+(v+(y-v)*c-b)*l}function tn(e,t,n,r,i,a){let o=0,s=.52,c=0,l=n,u=r;for(let n=0;n<4;n++)o+=s*en(e*l+i,t*u+a,l,u),c+=s,s*=.5,l*=2,u*=2;return o/c}function nn(e=4){let t=new Uint8Array(1048576);for(let e=0;e<512;e++){let n=e/512,r=e*512*4;for(let e=0;e<512;e++){let i=e/512,a=tn(i,n,6,10,3.1,7.4),o=tn(i+a*.08,n+a*.04,8,24,11.2,4.7),s=tn(i-a*.05,n,16,48,23.8,15.1),c=en(i*32+s*2.2,n*96,32,96),l=Qt(s*.65+c*.35),u=1-Math.abs(tn(i,n+a*.03,6,28,37.5,19.3)*2-1),d=Qt(u*u*.72+o*.28),f=tn(i,n,4,8,53.1,29.7),p=r+e*4;t[p]=Qt(o)*255+.5|0,t[p+1]=Qt(l)*255+.5|0,t[p+2]=Qt(d)*255+.5|0,t[p+3]=Qt(f)*255+.5|0}}let n=new he(t,512,512,be);return n.colorSpace=``,n.flipY=!1,n.wrapS=rt,n.wrapT=rt,n.minFilter=De,n.magFilter=R,n.generateMipmaps=!0,n.anisotropy=Math.min(8,Math.max(1,e)),n.needsUpdate=!0,n}function rn(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=Math.floor(n),o=e-r,s=t-i,c=n-a,l=o*o*(3-2*o),u=s*s*(3-2*s),d=c*c*(3-2*c),f=r&255,p=i&255,m=a&255,h=Y[f],g=Y[f+1],_=Y[h+p],v=Y[h+p+1],y=Y[g+p],b=Y[g+p+1],x=Zt[Y[_+m]],S=Zt[Y[y+m]],C=Zt[Y[v+m]],w=Zt[Y[b+m]],T=Zt[Y[_+m+1]],E=Zt[Y[y+m+1]],D=Zt[Y[v+m+1]],O=Zt[Y[b+m+1]],k=x+(S-x)*l,A=C+(w-C)*l,j=T+(E-T)*l,M=D+(O-D)*l,N=k+(A-k)*u;return N+(j+(M-j)*u-N)*d}function an(e,t,n){let r=.54*rn(e,t,n),i=e*2.04+17.1,a=t*2.04-11.4,o=n*2.04+7.8;return r+=.28*rn(i,a,o),i=i*2.04+17.1,a=a*2.04-11.4,o=o*2.04+7.8,r+=.14*rn(i,a,o),r/.96}function on(e,t,n){let r=.52*rn(e,t,n),i=e*2.06+17.1,a=t*2.06-11.4,o=n*2.06+7.8;return r+=.26*rn(i,a,o),i=i*2.06+17.1,a=a*2.06-11.4,o=o*2.06+7.8,r+=.13*rn(i,a,o),i=i*2.06+17.1,a=a*2.06-11.4,o=o*2.06+7.8,r+=.065*rn(i,a,o),r/.975}function sn(e,t,n){let r=1-Math.abs(rn(e,t,n)*2-1),i=.56*r*r,a=e*2.12+19.3,o=t*2.12-14.7,s=n*2.12+9.1;return r=1-Math.abs(rn(a,o,s)*2-1),i+=.28*r*r,a=a*2.12+19.3,o=o*2.12-14.7,s=s*2.12+9.1,r=1-Math.abs(rn(a,o,s)*2-1),i+=.14*r*r}function cn(e,t,n,r){let i=new he(e,t,n,be);return i.colorSpace=``,i.flipY=!1,i.wrapS=rt,i.wrapT=re,i.minFilter=De,i.magFilter=R,i.generateMipmaps=!0,i.anisotropy=Math.min(8,Math.max(1,r)),i.needsUpdate=!0,i}function ln(e,t,n,r,i,a){e[t]=Qt(n)*255+.5|0,e[t+1]=Qt(r)*255+.5|0,e[t+2]=Qt(i)*255+.5|0,e[t+3]=Qt(a)*255+.5|0}function un(e,t,n=4,r=512,i=256){let a=new Uint8Array(r*i*4),o=new Uint8Array(r*i*4),s=new Float32Array(r),c=new Float32Array(r);for(let e=0;e<r;e++){let t=(e+.5)/r*Math.PI*2;s[e]=Math.cos(t),c[e]=Math.sin(t)}let l=t*1.9,u=t*-1.3,d=t*2.1,f=0,p=null,m=t=>{let n=(1-(t+.5)/i)*Math.PI,f=Math.sin(n),p=Math.cos(n),m=t*r*4;for(let t=0;t<r;t++){let n=-s[t]*f,r=c[t]*f,i=m+t*4,h=n+l,g=p+u,_=r+d;if(e===0){let e=an(h*3,g*3,_*3),t=on(h*4.4+e,g*4.4,_*4.4-e),s=n*5.8+r*4.2+p*1.9+(e-.5)*2.5,c=Qt((Math.max(0,Math.sin(s))**5+Math.max(0,Math.sin(s*1.85+1.1))**4*.45)*$t(.35,.72,t)),l=X(.05,.14,$t(.25,.78,t)),u=X(.18,.44,$t(.25,.78,t)),d=X(.36,.66,$t(.25,.78,t));l=X(l,.78,c*.75),u=X(u,.9,c*.75),d=X(d,.98,c*.75),ln(a,i,l,u,d,1-c*.6);let f=an(h*3.4+2.1,g*3.4,_*3.4-4.3),m=Qt($t(.49,.78,on(n*4.2+f*1.5,p*9+f*.9,r*4.2-f*1.3))*.78);ln(o,i,.95,.97,1,m)}else if(e===1){let e=an(h*2.8,g*2.8,_*2.8),t=on(h*4+e,g*4-e*.7,_*4+e*.8),s=sn(h*11.2+e*.9,g*11.2,_*11.2-e*.8),c=an(h*18,g*18,_*18),l=$t(.2,.82,t*.72+c*.28),u=X(.56,.9,l),d=X(.66,.94,l),f=X(.75,.98,l),m=$t(.64,.92,s)*.65;u=X(u,.3,m),d=X(d,.44,m),f=X(f,.58,m);let v=$t(.68,.86,t)*$t(.45,.8,s);u=X(u,.42,v*.65),d=X(d,.47,v*.65),f=X(f,.54,v*.65),ln(a,i,u,d,f,.14);let y=an(h*4-3.2,g*4,_*4+5.1),b=Qt($t(.45,.76,on(n*4.8+y*1.4,p*8.2+y*1,r*4.8-y*1.2))*.84);ln(o,i,.88,.93,.98,b)}else{let e=an(h*2.5,g*2.5,_*2.5)*1.1,t=on(h*3.2+e,g*3.2-e*.7,_*3.2+e*.9),s=sn(h*10.2+e*.7,g*10.2,_*10.2-e*.6),c=an(h*16,g*16,_*16),l=.42,u=t<l,d,f,m,v=0;if(u){let e=$t(.26,l,t);d=X(.06,.18,e),f=X(.24,.58,e),m=X(.42,.68,e),v=1}else{let e=$t(l,.78,t),n=$t(.5,.425,t)*(1-$t(.55,.82,Math.abs(p)));d=X(.76,.56,e),f=X(.58,.36,e),m=X(.39,.23,e);let r=$t(.3,.85,s*.65+c*.35);d=X(d,d*.72,r*.45),f=X(f,f*.68,r*.45),m=X(m,m*.64,r*.45),d=X(d,.32,n*.55),f=X(f,.44,n*.55),m=X(m,.26,n*.55)}let y=$t(.84,.94,Math.abs(p)+(c-.5)*.08)*.85;d=X(d,.92,y),f=X(f,.94,y),m=X(m,.96,y),v*=1-y,ln(a,i,d,f,m,v);let b=an(h*3.6+6.4,g*3.6,_*3.6-1.9),x=Qt($t(.55,.83,on(n*4.5+b*1.4,p*8.5+b*.8,r*4.5-b*1.1))*.64);ln(o,i,.97,.96,.94,x)}}};return{step(e=10){if(p)return p;let t=performance.now()+e;for(;f<i&&(m(f),f++,!(!(f&3)&&performance.now()>=t)););return f>=i?p={albedoTex:cn(a,r,i,n),cloudsTex:cn(o,r,i,n),width:r,height:i}:null}}}function dn(e,t,n){let r=Math.imul(e,374761393)+Math.imul(t,668265263)+Math.imul(n,0x55fdc781);return r=(r^r>>>13)*0x4bf19f61,((r^r>>>16)>>>0)/4294967296}function fn(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=e-r,o=t-i,s=a*a*(3-2*a),c=o*o*(3-2*o),l=dn(r,i,n),u=dn(r+1,i,n),d=dn(r,i+1,n),f=dn(r+1,i+1,n);return l+(u-l)*s+(d-l)*c+(l-u-d+f)*s*c}function pn(e,t,n,r=5){let i=0,a=.52,o=1;for(let s=0;s<r;s++){i+=a*fn(e*o,t*o,n+s*31);let r=e*.8-t*.6,c=e*.6+t*.8;e=r+11.3,t=c-7.1,o*=2.02,a*=.5}return i}function mn(e,t,n,r=4){let i=0,a=.55,o=1;for(let s=0;s<r;s++){let r=1-Math.abs(fn(e*o,t*o,n+s*47)*2-1);i+=a*r*r;let c=e*.78-t*.62,l=e*.62+t*.78;e=c-5.7,t=l+9.4,o*=2.1,a*=.5}return i}function hn(e=101){let t=new Uint8Array(1048576);for(let n=0;n<512;n++){let r=n/511*2-1;for(let i=0;i<512;i++){let a=i/511*2-1,o=Math.hypot(a,r),s=(n*512+i)*4;if(o>=1.04){t[s]=0,t[s+1]=0,t[s+2]=0,t[s+3]=0;continue}let c=Math.log(Math.max(.03,o))*2.15,l=Math.cos(c),u=Math.sin(c),d=a*l-r*u,f=a*u+r*l,p=pn(d*3.8+4.1,f*3.8-2.3,e+7,4)-.5,m=pn(d*3.8-6.2,f*3.8+5.7,e+19,4)-.5,h=d*6.5+p*1.9,g=f*6.5+m*1.9,_=Math.max(0,Math.min(1,pn(h*1.4,g*1.4,e+3,5))),v=Math.max(0,Math.min(1,mn(h*1.65,g*1.65,e+41,4))),y=pn(h*3.4,g*3.4,e+83,3),b=Math.max(0,Math.min(1,(y-.56)*3.4)),x=Math.max(0,Math.min(1,pn(a*4.5+p,r*4.5+m,e+113,4)));t[s]=Math.round(_*255),t[s+1]=Math.round(v*255),t[s+2]=Math.round(b*b*255),t[s+3]=Math.round(x*255)}}let n=new he(t,512,512,be);return n.wrapS=re,n.wrapT=re,n.magFilter=R,n.minFilter=De,n.generateMipmaps=!0,n.needsUpdate=!0,n}var gn=6e3,Z=new G;function _n(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Q(e,t,n){let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)}function vn(e,t,n,r,i){if(e<=t||e>=i)return 0;let a=Math.log10(Math.max(1e-9,e));return Q(Math.log10(t),Math.log10(n),a)*(1-Q(Math.log10(r),Math.log10(i),a))}function yn(e,t){return new V({vertexShader:We,fragmentShader:Oe,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,uniforms:{uOpacity:{value:0},uPixelRatio:{value:t},uSizeScale:{value:e}}})}function bn(){return new V({vertexShader:Ee,fragmentShader:Qe,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,uniforms:{uOpacity:{value:0}}})}var xn={barred_spiral:0,spiral:1,compact_spiral:2,irregular:3,elliptical:4,ring:5,sombrero:6,grand_spiral:7,lenticular:8,interacting:9,polar_ring:10,quasar_blazar:11,flocculent_spiral:12,one_armed_spiral:13,triple_merger:14,jellyfish_galaxy:15,tidal_tail_tadpole:16,shell_elliptical:17,hoag_ring:18,double_ring:19,spoked_cartwheel:20,three_arm_spiral:21,multi_arm_pinwheel:22,warped_edge_disk:23,radio_jet_galaxy:24,starburst_cigar:25,dust_lane_elliptical:26,ultra_diffuse:27,blue_compact_dwarf:28,theta_barred_ring:29,x_shaped_bulge:30,chain_galaxy:31,green_bean_agn:32,quad_spiral_clover:33,hexagonal_ring_galaxy:34,double_helix_tidal:35,lopsided_comet_spiral:36,criss_cross_polar:37,prism_rainbow_spiral:38,emerald_agn_cone:39,crimson_starburst_halo:40,concentric_bullseye_disk:41,yin_yang_binary:42,hourglass_bipolar_gal:43,void_hollow_ring:44,golden_bar_bowtie:45,spiderweb_filament:46,violet_quasar_cross:47,boomerang_arc_gal:48,snowflake_six_arm:49,ember_ash_elliptical:50,aqua_feather_spiral:51,aurora_halo_spiral:52},Sn={black_eye:1,whirlpool:2,cartwheel:3,hoags_object:4,antennae:5,tadpole:6,cigar_m82:7,centaurus_a:8,arp_273:9,mice:10,shell_ngc474:11,mayalls_object:12,stephans_quintet:13},Cn={emission:0,pillars:1,ring_planetary:2,supernova:3,reflection:4,horsehead:5,trifid:6,rosette:7,bipolar:8,veil_arc:9,carina_cliffs:10,spiral_filament:11,wolf_rayet_bubble:12,dark_bok_cloud:13,jellyfish_shock:14,hourglass_ring:15,starburst_web:16,cats_eye_shells:17,eagle_spire:18,crab_filament_web:19,boomerang_cone:20,eskimo_parka:21,bubble_crescent:22,stingray_petals:23,ant_bipolar_jets:24,helix_cometary:25,flame_dark_tree:26,lagoon_canyon:27,witch_head_veil:28,pacman_cavity:29,elephant_trunk:30,iris_blossom:31,crescent_brain:32,california_wave:33,heart_cavity:34,soul_archipelago:35,southern_ring_foam:36,red_rectangle_x:37,calabash_rotten_egg:38,owl_double_eye:39,dumbbell_apple:40,twin_jet_wings:41,spirograph_weave:42,medusa_braids:43,tarantula_cavern:44,herbig_haro_jet:45,pulsar_wind_torus:46};function $(e,t,n,r,i,a=!1,o=0){return new V({vertexShader:je,fragmentShader:Re,transparent:!0,depthWrite:!1,depthTest:!0,side:2,blending:a?1:2,uniforms:{uOpacity:{value:0},uKind:{value:e},uSpecial:{value:o},uSeed:{value:t},uCoreColor:{value:new G(n[0],n[1],n[2])},uArmColor:{value:new G(r[0],r[1],r[2])},uDetailTex:{value:i}}})}function wn(e){return new V({vertexShader:ye,fragmentShader:ke,transparent:!0,depthWrite:!1,depthTest:!0,side:2,blending:2,uniforms:{uOpacity:{value:0},uSeed:{value:e}}})}function Tn(e,t){return new V({vertexShader:tt,fragmentShader:Se,transparent:!0,depthWrite:!1,depthTest:!0,side:2,blending:2,uniforms:{uOpacity:{value:0},uCoreColor:{value:new G(e[0],e[1],e[2])},uRimColor:{value:new G(t[0],t[1],t[2])}}})}function En(e,t,n,r=0){let i=(e%97+97)%97,a=Math.abs(Math.sin(i*12.9898+r*4.1414)*43758.5453)%1,o=Math.abs(Math.sin(i*78.233+r*19.31)*28461.123)%1,s=Math.abs(Math.sin(i*39.425+r*7.77)*19384.712)%1,c=Math.abs(Math.sin(i*93.117+r*11.53)*37192.419)%1,l=.36+a*.28,u=.8+o*.52,d=(s-.5)*.44,f=.78+c*.58,p=[[1,.74,.28],[.34,.92,1],[.98,.36,.72],[.64,.46,1],[.34,.96,.66]],m=p[Math.floor((a+o)*5)%p.length],h=new G(t[0]*.35+n[0]*.25+m[0]*.4,t[1]*.35+n[1]*.25+m[1]*.4,t[2]*.35+n[2]*.25+m[2]*.4);return new V({vertexShader:nt,fragmentShader:$e,transparent:!0,depthWrite:!1,depthTest:!0,side:1,blending:1,uniforms:{uOpacity:{value:0},uRot:{value:i},uMorphology:{value:r},uPrimaryColor:{value:new G(t[0],t[1],t[2])},uSecondaryColor:{value:new G(n[0],n[1],n[2])},uAccentColor:{value:h},uRandParams:{value:new ue(l,u,d,f)}}})}var Dn=class e{static{this.PROXIMITY_SLOT_COUNT=16}static{this.PROXIMITY_GALAXY_SLOT_COUNT=12}static{this.PROXIMITY_CLUSTER_SLOT_COUNT=8}constructor(e=1){this.root=new H,this.ownedGeometries=[],this.ownedMaterials=[],this.ownedTextures=[],this.foreignOwnedGeos=[],this.foreignOwnedMats=[],this.foreignDiskMats=[],this.foreignDiskBaseOpacities=[],this.activeForeignGalaxy=null,this.foreignGalaxies=[],this.dynamicLandmarkIds=new Set,this.landmarksDirty=!1,this.nasaStarCloudInjected=!1,this.clusterOwnedGeos=[],this.clusterOwnedMats=[],this.activeSupercluster=null,this.landmarks=[],this.landmarkBuffer=[],this.localUnlabeledPos=new Float64Array,this.localUnlabeledSpec=new Uint8Array,this.mwUnlabeledPos=new Float64Array,this.mwUnlabeledSpec=new Uint8Array,this.foreignUnlabeledPos=new Float64Array,this.foreignUnlabeledSpec=new Uint8Array,this.unlabeledStarExactIndex=null,this.unlabeledStarPrefixIndex=null,this.unlabeledGalaxies=[],this.activeClusterGalaxies=[],this.unlabeledClusterPos=new Float64Array,this.proximitySlotIndices=[],this.proximityGalaxySlotIndices=[],this.proximityClusterSlotIndices=[],this.pinnedProximitySlotId=null,this.pinnedProximityStar=null,this.pinnedGalaxySlotId=null,this.pinnedProximityGalaxy=null,this.pinnedClusterSlotId=null,this.pinnedProximityCluster=null,this.mwStarMat=null,this.proxCandidates=[],this.proxGalCandidates=[],this.proxClusterCandidates=[],this.landmarkOrder=[],this.landmarkDistSq=new Float64Array,this.landmarkPrio=new Uint8Array,this.placedScratch=[],this.landmarksWereVisible=!1,this.proxTick=0,this.lastProxRefDistLy=0,this.lastProxForeignId=``,this.activeProxStarSlots=[],this.activeProxGalSlots=[],this.activeProxClusterSlots=[],this.pixelRatio=e,this.root.visible=!1,this.root.renderOrder=-2,this.galaxyDetailTex=hn(101),this.ownedTextures.push(this.galaxyDetailTex),this.sharedGalPlane=new Ge(1,1),this.sharedGalPlane.rotateX(-Math.PI*.5),this.sharedGalPlane.computeBoundingSphere(),this.sharedGalPlane.boundingSphere&&(this.sharedGalPlane.boundingSphere.radius=.85),this.sharedNebulaSphere=new K(1,20,14),this.sharedNebulaSphere.computeBoundingSphere(),this.sharedNebulaSphere.boundingSphere&&(this.sharedNebulaSphere.boundingSphere.radius=1.15),this.ownedGeometries.push(this.sharedGalPlane,this.sharedNebulaSphere),this.buildOortTier(),this.buildInterstellarTier(),this.buildMilkyWayTier(),this.buildLocalGroupTier(),this.buildLaniakeaTier(),this.buildObservableUniverseTier(),this.foreignGalaxyTier=this.registerTier(1e3,[0,0,0]),this.activeClusterTier=this.registerTier(1e6,[0,0,0]),this.buildPinnedBeacon(),this.buildLandmarkCatalog()}buildPinnedBeacon(){let e=new W;this.pinnedBeaconPosAttr=new U(new Float32Array([0,0,0]),3),this.pinnedBeaconColAttr=new U(new Float32Array([1,.92,.72]),3),e.setAttribute(`position`,this.pinnedBeaconPosAttr),e.setAttribute(`aColor`,this.pinnedBeaconColAttr),e.setAttribute(`aSize`,new U(new Float32Array([26]),1)),this.ownedGeometries.push(e),this.pinnedBeaconMat=yn(18,this.pixelRatio),this.ownedMaterials.push(this.pinnedBeaconMat),this.pinnedBeaconPoints=new ze(e,this.pinnedBeaconMat),this.pinnedBeaconPoints.frustumCulled=!1,this.pinnedBeaconPoints.visible=!1,this.pinnedBeaconPoints.renderOrder=4,this.root.add(this.pinnedBeaconPoints)}setPixelRatio(e){this.pixelRatio=e;for(let t of this.ownedMaterials)t instanceof V&&t.uniforms.uPixelRatio&&(t.uniforms.uPixelRatio.value=e);for(let t of this.foreignOwnedMats)t instanceof V&&t.uniforms.uPixelRatio&&(t.uniforms.uPixelRatio.value=e);for(let t of this.clusterOwnedMats)t instanceof V&&t.uniforms.uPixelRatio&&(t.uniforms.uPixelRatio.value=e)}consumeLandmarksDirty(){return this.landmarksDirty?(this.landmarksDirty=!1,!0):!1}getActiveForeignGalaxy(){return this.activeForeignGalaxy}getActiveSupercluster(){return this.activeSupercluster}getForeignGalaxyById(e){let t=this.foreignGalaxies.find(t=>t.id===e);if(t)return t;if(this.pinnedProximityGalaxy?.id===e)return this.pinnedProximityGalaxy;let n=[...this.unlabeledGalaxies,...this.activeClusterGalaxies];for(let t=0;t<n.length;t++){let r=n[t],i=E(r.poolTag,r.idx,r.kindIdx);if(i.galaxyId===e){let e={id:i.galaxyId,name:i.name,posLy:r.posLy,diameterLy:r.diameterLy,morphology:i.morphology,tiltRad:r.tiltRad,coreColor:r.coreColor,armColor:r.armColor};return this.foreignGalaxies.push(e),e}}}getLandmarkDefinitions(){return this.landmarks.map(e=>({id:e.id,name:e.name,kind:e.kind,explorable:!!(e.explorableSeed||e.nativeSystemId||e.catalogRecord?.kind===`star`||e.catalogRecord?.kind===`black_hole`||e.catalogRecord?.kind===`pulsar`),galaxyId:e.galaxyId,subtitle:e.subtitle}))}getLandmarkById(e){return this.landmarks.find(t=>t.id===e)}rebuildLandmarkBuffer(){this.landmarkBuffer=this.landmarks.map(e=>({id:e.id,name:e.name,x:0,y:0,visible:!1,opacity:0,kind:e.kind,posLy:e.posLy,focusDistLy:e.focusDistLy,explorableSeed:e.explorableSeed,explorableSpectral:e.explorableSpectral,explorableGalaxy:e.explorableGalaxy,nativeSystemId:e.nativeSystemId,galaxyId:e.galaxyId,starRank:e.starRank,subtitle:e.subtitle,isSecret:e.isSecret,isProximitySlot:e.isProximitySlot})),this.proximitySlotIndices.length=0,this.proximityGalaxySlotIndices.length=0,this.proximityClusterSlotIndices.length=0;for(let e=0;e<this.landmarks.length;e++){let t=this.landmarks[e];t.isProximitySlot&&(t.kind===`galaxy`?this.proximityGalaxySlotIndices.push(e):t.kind===`cluster`?this.proximityClusterSlotIndices.push(e):this.proximitySlotIndices.push(e))}this.landmarksDirty=!0}clearPinnedProximityStar(){this.pinnedProximityStar=null,this.pinnedProximitySlotId=null,this.pinnedBeaconPoints&&(this.pinnedBeaconPoints.visible=!1)}clearPinnedProximityGalaxy(){this.pinnedProximityGalaxy=null,this.pinnedGalaxySlotId=null}clearPinnedProximityCluster(){this.pinnedProximityCluster=null,this.pinnedClusterSlotId=null}pinProximitySlot(e){let t=this.landmarks.find(t=>t.id===e&&t.isProximitySlot);if(!t)return!1;if(t.kind===`galaxy`&&t.galaxyId){let n=this.getForeignGalaxyById(t.galaxyId);return n?(this.pinnedGalaxySlotId=e,this.pinnedProximityGalaxy=n,!0):!1}if(t.kind===`cluster`&&t.proximityClusterKey)return this.pinnedClusterSlotId=e,this.pinnedProximityCluster={clusterKey:t.proximityClusterKey,name:t.name,posLy:[t.posLy[0],t.posLy[1],t.posLy[2]],radiusLy:85e6,seed:t.proximityClusterSeed??a(t.proximityClusterKey),focusDistLy:t.focusDistLy},!0;if(t.explorableSeed===void 0||!t.proximityStarKey)return!1;let n=t.explorableSpectral&&t.explorableSpectral!==`O`&&t.explorableSpectral!==`binary`?t.explorableSpectral:`G`;return this.pinnedProximitySlotId=e,this.pinnedProximityStar={starKey:t.proximityStarKey,name:t.name,posLy:[t.posLy[0],t.posLy[1],t.posLy[2]],seed:t.explorableSeed,spectral:n,galaxyName:t.explorableGalaxy??`Milky Way`,focusDistLy:t.focusDistLy},this.syncPinnedBeaconColor(n),!0}pinUnlabeledStar(e){let t=null;for(let n=0;n<this.proximitySlotIndices.length;n++){let r=this.landmarks[this.proximitySlotIndices[n]];if(r.proximityStarKey===e.starKey){t=r.id;break}}return!t&&this.proximitySlotIndices.length>0&&(t=this.landmarks[this.proximitySlotIndices[0]].id),t?(this.pinnedProximitySlotId=t,this.pinnedProximityStar={starKey:e.starKey,name:e.name,posLy:[e.posLy[0],e.posLy[1],e.posLy[2]],seed:e.seed,spectral:e.spectral,galaxyName:e.galaxyName,focusDistLy:e.focusDistLy},this.applyStarToSlot(t,this.pinnedProximityStar),this.syncPinnedBeaconColor(e.spectral),t):null}pinUnlabeledGalaxy(e){let t=null;for(let n=0;n<this.proximityGalaxySlotIndices.length;n++){let r=this.landmarks[this.proximityGalaxySlotIndices[n]];if(r.galaxyId===e.galaxyId){t=r.id;break}}if(!t&&this.proximityGalaxySlotIndices.length>0&&(t=this.landmarks[this.proximityGalaxySlotIndices[0]].id),!t)return null;let n={id:e.galaxyId,name:e.name,posLy:[e.posLy[0],e.posLy[1],e.posLy[2]],diameterLy:e.diameterLy,morphology:e.morphology,tiltRad:e.tiltRad,coreColor:e.coreColor,armColor:e.armColor};return this.foreignGalaxies.some(e=>e.id===n.id)||this.foreignGalaxies.push(n),this.pinnedGalaxySlotId=t,this.pinnedProximityGalaxy=n,this.applyGalaxyToSlot(t,n,e.focusDistLy),t}pinUnlabeledCluster(e){let t=null;for(let n=0;n<this.proximityClusterSlotIndices.length;n++){let r=this.landmarks[this.proximityClusterSlotIndices[n]];if(r.proximityClusterKey===e.clusterKey){t=r.id;break}}return!t&&this.proximityClusterSlotIndices.length>0&&(t=this.landmarks[this.proximityClusterSlotIndices[0]].id),t?(this.pinnedClusterSlotId=t,this.pinnedProximityCluster={clusterKey:e.clusterKey,name:e.name,posLy:[e.posLy[0],e.posLy[1],e.posLy[2]],radiusLy:e.radiusLy,seed:e.seed,focusDistLy:e.focusDistLy},this.applyClusterToSlot(t,this.pinnedProximityCluster),t):null}applyGalaxyToSlot(e,t,n){let r=this.landmarks.findIndex(t=>t.id===e);if(r<0)return;let i=this.landmarks[r],a=this.landmarkBuffer[r];i.name=t.name,i.posLy[0]=t.posLy[0],i.posLy[1]=t.posLy[1],i.posLy[2]=t.posLy[2],i.galaxyId=t.id,i.focusDistLy=n,i.subtitle=`${t.morphology.replace(`_`,` `)} galaxy`,a&&(a.name=t.name,a.posLy=i.posLy,a.galaxyId=t.id,a.focusDistLy=n,a.subtitle=i.subtitle)}applyClusterToSlot(e,t){let n=this.landmarks.findIndex(t=>t.id===e);if(n<0)return;let r=this.landmarks[n],i=this.landmarkBuffer[n];r.name=t.name,r.posLy[0]=t.posLy[0],r.posLy[1]=t.posLy[1],r.posLy[2]=t.posLy[2],r.focusDistLy=t.focusDistLy,r.proximityClusterKey=t.clusterKey,r.proximityClusterSeed=t.seed,r.subtitle=`Cosmic Web Supercluster Knot`,i&&(i.name=t.name,i.posLy=r.posLy,i.focusDistLy=t.focusDistLy,i.subtitle=r.subtitle)}syncPinnedBeaconColor(e){let t=this.pinnedBeaconColAttr.array;e===`B`?(t[0]=.68,t[1]=.84,t[2]=1):e===`A`?(t[0]=.88,t[1]=.94,t[2]=1):e===`F`?(t[0]=1,t[1]=.96,t[2]=.86):e===`G`?(t[0]=1,t[1]=.88,t[2]=.64):e===`K`?(t[0]=1,t[1]=.72,t[2]=.44):(t[0]=1,t[1]=.52,t[2]=.34),this.pinnedBeaconColAttr.needsUpdate=!0}applyStarToSlot(e,t){let n=this.landmarks.findIndex(t=>t.id===e);if(n<0)return;let r=this.landmarks[n],i=this.landmarkBuffer[n];r.name=t.name,r.posLy[0]=t.posLy[0],r.posLy[1]=t.posLy[1],r.posLy[2]=t.posLy[2],r.explorableSeed=t.seed,r.explorableSpectral=t.spectral,r.explorableGalaxy=t.galaxyName,r.focusDistLy=t.focusDistLy,r.proximityStarKey=t.starKey,r.subtitle=`${t.spectral}-Type Star · ${t.galaxyName}`,i&&(i.name=t.name,i.posLy=r.posLy,i.explorableSeed=t.seed,i.explorableSpectral=t.spectral,i.explorableGalaxy=t.galaxyName,i.focusDistLy=t.focusDistLy,i.subtitle=r.subtitle)}registerTier(e,t=[0,0,0]){let n=new H;return n.visible=!1,this.root.add(n),{group:n,unitLy:e,originLy:t,materials:[],baseOpacities:[]}}addPoints(e,t,n,r,i,a,o=0){let s=new W;s.setAttribute(`position`,new U(t,3)),s.setAttribute(`aColor`,new U(n,3)),s.setAttribute(`aSize`,new U(r,1)),this.ownedGeometries.push(s);let c=yn(i,this.pixelRatio);this.ownedMaterials.push(c);let l=new ze(s,c);return l.frustumCulled=!1,l.renderOrder=o,e.group.add(l),e.materials.push(c),e.baseOpacities.push(a),l}buildOortTier(){let e=this.registerTier(1);this.oortTier=e;let t=_n(4702477),n=1101,r=new Float32Array(n*3),i=new Float32Array(n*3),a=new Float32Array(n);r[0]=0,r[1]=0,r[2]=0,i[0]=1,i[1]=.9,i[2]=.62,a[0]=32;for(let e=1;e<n;e++){let n=e<320,o=t()*2-1,s=t()*Math.PI*2,c=Math.sqrt(Math.max(0,1-o*o)),l=n?.015+t()**1.4*.28:.22+t()**.72*1.25,u=n?.34:1;r[e*3]=l*c*Math.cos(s),r[e*3+1]=l*o*u,r[e*3+2]=l*c*Math.sin(s);let d=t();i[e*3]=.56+d*.26,i[e*3+1]=.72+d*.2,i[e*3+2]=.92+d*.08,a[e]=3.5+t()*6.5}this.addPoints(e,r,i,a,14,.78);let o=new Float32Array(576),s=new Float32Array(576),c=121/63241.077;for(let e=0;e<96;e++){let t=e/96*Math.PI*2,n=(e+1)/96*Math.PI*2,r=e*6;o[r]=Math.cos(t)*c,o[r+1]=0,o[r+2]=Math.sin(t)*c,o[r+3]=Math.cos(n)*c,o[r+4]=0,o[r+5]=Math.sin(n)*c;for(let e=0;e<2;e++)s[r+e*3]=.35,s[r+e*3+1]=.72,s[r+e*3+2]=.98}let l=new W;l.setAttribute(`position`,new U(o,3)),l.setAttribute(`aColor`,new U(s,3)),this.ownedGeometries.push(l);let u=bn();this.ownedMaterials.push(u);let d=new de(l,u);d.frustumCulled=!1,e.group.add(d),e.materials.push(u),e.baseOpacities.push(.45)}buildInterstellarTier(){let e=this.registerTier(1);this.interstellarTier=e;let t=_n(0x57a4f1e1),n=5600,r=D.length+1+n,i=new Float32Array(r*3),a=new Float32Array(r*3),o=new Float32Array(r);i[0]=0,i[1]=0,i[2]=0,a[0]=1,a[1]=.9,a[2]=.56,o[0]=28;for(let e=0;e<D.length;e++){let t=D[e],n=e+1;i[n*3]=t.posLy[0],i[n*3+1]=t.posLy[1],i[n*3+2]=t.posLy[2],a[n*3]=t.color[0],a[n*3+1]=t.color[1],a[n*3+2]=t.color[2],o[n]=t.isNebula?32*t.luminosity:18*t.luminosity}let s=[[.65,.8,1],[.86,.92,1],[1,.96,.86],[1,.88,.64],[1,.72,.44],[1,.52,.34]];this.localUnlabeledPos=new Float64Array(n*3),this.localUnlabeledSpec=new Uint8Array(n);for(let e=0;e<n;e++){let n=D.length+1+e,r=10**(.65+t()*3.32),c=t()*Math.PI*2,l=t()*2-1,u=Math.sqrt(Math.max(0,1-l*l)),d=1/(1+r/650),f=r*u*Math.cos(c),p=r*l*Math.max(.14,d),m=r*u*Math.sin(c);i[n*3]=f,i[n*3+1]=p,i[n*3+2]=m;let h=Math.floor(t()**.75*s.length),g=s[h];a[n*3]=g[0],a[n*3+1]=g[1],a[n*3+2]=g[2],o[n]=5.5+t()**2.2*16,this.localUnlabeledPos[e*3]=f,this.localUnlabeledPos[e*3+1]=p,this.localUnlabeledPos[e*3+2]=m,this.localUnlabeledSpec[e]=h}this.addPoints(e,i,a,o,17.5,.95);let c=[],l=[],u=[];for(let n=0;n<j.length;n++){let r=j[n],i=Cn[r.morphology??`emission`]??0,a=En(r.seed*.73,r.primaryColor,r.secondaryColor,i);this.ownedMaterials.push(a);let o=new q(this.sharedNebulaSphere,a);o.position.set(r.posLy[0],r.posLy[1],r.posLy[2]);let s=i===1||i===5||i===10;i===0||i===4||i===6?o.scale.set(r.radiusLy*1.24,r.radiusLy*.86,r.radiusLy*1.04):i===8?o.scale.set(r.radiusLy*1.28,r.radiusLy*.84,r.radiusLy*.84):o.scale.setScalar(r.radiusLy),o.rotation.set(s?(r.seed%5-2)*.08:r.seed*.37%1.4-.7,r.seed*.71%(Math.PI*2),s?(r.seed%7-3)*.06:r.seed*.29%1.2-.6),o.frustumCulled=!0,o.renderOrder=2,e.group.add(o),e.materials.push(a),e.baseOpacities.push(.95);let d=i===4?22:12;for(let e=0;e<d;e++){let n=t()**.7*r.radiusLy*.62,a=t()*Math.PI*2,o=t()*2-1,s=Math.sqrt(Math.max(0,1-o*o));c.push(r.posLy[0]+n*s*Math.cos(a),r.posLy[1]+n*o,r.posLy[2]+n*s*Math.sin(a));let d=i===4||t()>.35;l.push(d?.8:1,d?.92:.88,d?1:.72),u.push(e<3?22+t()*10:8+t()*10)}}let d=[{cx:420,cy:38,cz:-310,radiusLy:55,count:95,kind:`open`},{cx:-580,cy:-45,cz:490,radiusLy:68,count:105,kind:`open`},{cx:1150,cy:120,cz:880,radiusLy:85,count:110,kind:`open`},{cx:-1420,cy:95,cz:-1080,radiusLy:92,count:100,kind:`open`},{cx:2450,cy:-180,cz:1920,radiusLy:120,count:115,kind:`open`},{cx:-2900,cy:260,cz:2150,radiusLy:135,count:120,kind:`globular`},{cx:4200,cy:-340,cz:-3600,radiusLy:165,count:125,kind:`open`},{cx:-4800,cy:520,cz:-4100,radiusLy:180,count:130,kind:`globular`},{cx:6800,cy:290,cz:5900,radiusLy:210,count:120,kind:`open`},{cx:-7900,cy:-410,cz:6200,radiusLy:240,count:125,kind:`open`},{cx:10800,cy:640,cz:-8400,radiusLy:280,count:130,kind:`globular`},{cx:14500,cy:-220,cz:11200,radiusLy:310,count:120,kind:`open`},{cx:18800,cy:1850,cz:-12400,radiusLy:340,count:135,kind:`globular`},{cx:23400,cy:-980,cz:16500,radiusLy:360,count:125,kind:`open`},{cx:27900,cy:2400,cz:4200,radiusLy:380,count:140,kind:`globular`},{cx:33200,cy:-1650,cz:-18900,radiusLy:400,count:130,kind:`open`},{cx:39600,cy:890,cz:21400,radiusLy:420,count:125,kind:`open`},{cx:46800,cy:-2900,cz:-14200,radiusLy:450,count:140,kind:`globular`}],f=[],p=[];for(let e of d)for(let n=0;n<e.count;n++){let n=t()**2.15*e.radiusLy,r=t()*Math.PI*2,i=t()*2-1,a=Math.sqrt(Math.max(0,1-i*i)),o=e.cx+n*a*Math.cos(r),s=e.cy+n*i,d=e.cz+n*a*Math.sin(r);c.push(o,s,d);let m=1-Math.min(1,n/e.radiusLy),h=3;if(e.kind===`globular`){l.push(1,.78+m*.16,.48+m*.34);let e=t();h=e<.42?4:e<.8?5:3}else{let e=t()>.32;l.push(e?.76:1,e?.89:.86,e?1:.66),h=e?t()<.55?0:1:t()<.55?2:3}u.push(6+t()**2*14+m*4.5),f.push(o,s,d),p.push(h)}if(p.length>0){let e=this.localUnlabeledPos,t=this.localUnlabeledSpec,n=new Float64Array(e.length+f.length);n.set(e,0),n.set(f,e.length);let r=new Uint8Array(t.length+p.length);r.set(t,0),r.set(p,t.length),this.localUnlabeledPos=n,this.localUnlabeledSpec=r}c.length>0&&this.addPoints(e,new Float32Array(c),new Float32Array(l),new Float32Array(u),14,.92,3)}buildMilkyWayTier(){let e=this.registerTier(1e3,[v,0,0]);this.milkyWayTier=e;let t=_n(295806071),n=new Ge(132,132);n.rotateX(-Math.PI*.5),this.ownedGeometries.push(n);let r=$(0,1.37,[1,.76,.38],[.34,.66,1],this.galaxyDetailTex);this.ownedMaterials.push(r);let i=new q(n,r);i.frustumCulled=!1,i.renderOrder=1,e.group.add(i),e.materials.push(r),e.baseOpacities.push(.96);let a=new Ge(46,26);this.ownedGeometries.push(a);let o=$(4,2.91,[1,.78,.42],[.85,.68,.48],this.galaxyDetailTex);this.ownedMaterials.push(o);let s=new q(a,o);s.rotation.y=.47,s.frustumCulled=!1,s.renderOrder=1,e.group.add(s),e.materials.push(o),e.baseOpacities.push(.42);let c=16e3,l=new Float32Array(c*3),u=new Float32Array(c*3),d=new Float32Array(c),f=C/1e3;for(let e=0;e<c;e++){let n=0,r=0,i=0,a=1,o=1,s=1,c=8;if(e<3200){let e=t()**1.8*14,l=t()*Math.PI*2,u=t()*2-1,d=Math.sqrt(Math.max(0,1-u*u)),f=e*d*Math.cos(l)*1.42,p=e*d*Math.sin(l)*.62,m=.47;n=f*Math.cos(m)-p*Math.sin(m),i=f*Math.sin(m)+p*Math.cos(m),r=e*u*.46;let h=Math.exp(-e/7.5);a=1,o=.76+h*.18,s=.44+h*.32,c=7+t()*10}else if(e<14900){let l=e%4,u=.08+t()**.78*.92,d=u*f,p=l*Math.PI/2+Math.log(Math.max(.06,u))*4.35+((t()-.5)*(.48+u*.45)+(t()-.5)*.32),m=(1.6-u*.8)*(t()-.5)*(t()<.7?1:2.6);if(n=Math.cos(p)*d,r=m,i=Math.sin(p)*d,t()>.935&&u>.22&&u<.85)a=1,o=.38,s=.68,c=12+t()*10;else{let e=Math.exp(-u*3);a=.58+e*.42,o=.78+e*.12,s=1-e*.38,c=5+t()**2*11.5}}else{let e=12+t()**.8*58,l=t()*2-1,u=t()*Math.PI*2,d=Math.sqrt(Math.max(0,1-l*l));n=e*d*Math.cos(u),r=e*l,i=e*d*Math.sin(u),a=1,o=.86,s=.68,c=7+t()*9}l[e*3]=n,l[e*3+1]=r,l[e*3+2]=i,u[e*3]=a,u[e*3+1]=o,u[e*3+2]=s,d[e]=c}let p=5333;this.mwUnlabeledPos=new Float64Array(p*3),this.mwUnlabeledSpec=new Uint8Array(p);for(let e=0;e<p;e++){let t=e*3;this.mwUnlabeledPos[e*3]=v+l[t*3]*1e3,this.mwUnlabeledPos[e*3+1]=l[t*3+1]*1e3,this.mwUnlabeledPos[e*3+2]=l[t*3+2]*1e3;let n=u[t*3],r=u[t*3+2];this.mwUnlabeledSpec[e]=r>.9&&n<.75?0:r>.82?1:r>.7?2:r>.56?3:r>.42?4:5}let m=8e3,h=new Float32Array(m*3),g=new Float32Array(m*3),_=new Float32Array(m);for(let e=0;e<m;e++){let t=e*2;h[e*3]=l[t*3],h[e*3+1]=l[t*3+1],h[e*3+2]=l[t*3+2],g[e*3]=u[t*3],g[e*3+1]=u[t*3+1],g[e*3+2]=u[t*3+2],_[e]=d[t]*1.12}let y=this.addPoints(e,h,g,_,12.6,.66,2);this.mwStarMat=y.material}spawnGalaxyAssembly(e,t){let n=t.diameterLy/1e6*1.24,r=t.posLy[0]/1e6,i=t.posLy[1]/1e6,a=t.posLy[2]/1e6;if(t.specialStyle===`cigar_m82`){let o=new H;o.position.set(r,i,a),o.rotation.set(t.tiltRad[0],t.tiltRad[1],t.tiltRad[2]);let s=new Ge(n*.96,n*1.22);this.ownedGeometries.push(s);for(let n=0;n<2;n++){let r=wn(t.seed+n*17.3);this.ownedMaterials.push(r);let i=new q(s,r);i.rotation.y=n===0?0:Math.PI*.5,i.frustumCulled=!1,i.renderOrder=2,o.add(i),e.materials.push(r),e.baseOpacities.push(.95)}let c=new Ge(n*1.22,n*.96);this.ownedGeometries.push(c);let l=$(xn.irregular,t.seed,t.coreColor,t.armColor,this.galaxyDetailTex,!0,Sn.cigar_m82);this.ownedMaterials.push(l);let u=new q(c,l);u.frustumCulled=!1,u.renderOrder=3;let d=new q(this.sharedGalPlane,l);d.scale.set(n*1.22,1,n*.62),d.frustumCulled=!1,d.renderOrder=3,o.add(u,d),e.materials.push(l),e.baseOpacities.push(.98),e.group.add(o);return}if(t.specialStyle===`centaurus_a`){let o=new H;o.position.set(r,i,a),o.rotation.set(t.tiltRad[0],t.tiltRad[1],t.tiltRad[2]);let s=new Ge(n*1.02,n*.96);this.ownedGeometries.push(s);for(let n=0;n<2;n++){let r=Tn(t.coreColor,[.96,.78,.46]);this.ownedMaterials.push(r);let i=new q(s,r);i.rotation.y=n===0?0:Math.PI*.5,i.frustumCulled=!1,i.renderOrder=2,o.add(i),e.materials.push(r),e.baseOpacities.push(.86)}let c=new Ge(n*1.08,n*1.08);this.ownedGeometries.push(c);let l=$(xn.elliptical,t.seed,t.coreColor,t.armColor,this.galaxyDetailTex,!0,Sn.centaurus_a);this.ownedMaterials.push(l);let u=new q(c,l);u.frustumCulled=!1,u.renderOrder=3;let d=$(xn.sombrero,t.seed+9.1,t.coreColor,t.armColor,this.galaxyDetailTex,!0);this.ownedMaterials.push(d);let f=new q(this.sharedGalPlane,d);f.scale.setScalar(n*.96),f.rotation.z=.14,f.frustumCulled=!1,f.renderOrder=3,o.add(u,f),e.materials.push(l,d),e.baseOpacities.push(.98,.88);let p=n*1.75,m=new Float32Array([0,-p,0,0,p,0]),h=new Float32Array([.36,.78,1,.62,.9,1]),g=new W;g.setAttribute(`position`,new U(m,3)),g.setAttribute(`aColor`,new U(h,3)),this.ownedGeometries.push(g);let _=bn();this.ownedMaterials.push(_);let v=new de(g,_);v.frustumCulled=!1,v.renderOrder=4,o.add(v),e.materials.push(_),e.baseOpacities.push(.84),e.group.add(o);return}if(t.kind===`sombrero`&&!t.specialStyle){let o=new H;o.position.set(r,i,a),o.rotation.set(t.tiltRad[0],t.tiltRad[1],t.tiltRad[2]);let s=new Ge(n*.98,n*.7);this.ownedGeometries.push(s);for(let n=0;n<2;n++){let r=Tn(t.coreColor,[.96,.78,.46]);this.ownedMaterials.push(r);let i=new q(s,r);i.rotation.y=n===0?0:Math.PI*.5,i.frustumCulled=!1,i.renderOrder=2,o.add(i),e.materials.push(r),e.baseOpacities.push(.95)}let c=$(xn.sombrero,t.seed,t.coreColor,t.armColor,this.galaxyDetailTex,!0);this.ownedMaterials.push(c);let l=new q(this.sharedGalPlane,c);l.scale.setScalar(n*1.14),l.frustumCulled=!1,l.renderOrder=3,o.add(l),e.materials.push(c),e.baseOpacities.push(.98),e.group.add(o);return}if(t.kind===`polar_ring`&&!t.specialStyle){let o=new H;o.position.set(r,i,a),o.rotation.set(t.tiltRad[0],t.tiltRad[1],t.tiltRad[2]);let s=$(xn.lenticular,t.seed,t.coreColor,[.92,.8,.6],this.galaxyDetailTex);this.ownedMaterials.push(s);let c=new q(this.sharedGalPlane,s);c.scale.setScalar(n*.72),c.frustumCulled=!1,c.renderOrder=2,o.add(c),e.materials.push(s),e.baseOpacities.push(.96);let l=$(xn.polar_ring,t.seed+19.3,t.coreColor,t.armColor,this.galaxyDetailTex);this.ownedMaterials.push(l);let u=new q(this.sharedGalPlane,l);u.scale.setScalar(n*1.18),u.rotation.x=Math.PI*.46,u.rotation.z=.14,u.frustumCulled=!1,u.renderOrder=3,o.add(u),e.materials.push(l),e.baseOpacities.push(.96),e.group.add(o);return}let o=t.specialStyle?Sn[t.specialStyle]:0,s=t.specialStyle===`black_eye`||t.kind===`dust_lane_elliptical`,c=$(xn[t.kind]??3,t.seed,t.coreColor,t.armColor,this.galaxyDetailTex,s,o);this.ownedMaterials.push(c);let l=new q(this.sharedGalPlane,c);if(l.scale.setScalar(n*(t.specialStyle?1.18:1)),l.position.set(r,i,a),l.rotation.set(t.tiltRad[0],t.tiltRad[1],t.tiltRad[2]),l.frustumCulled=!0,l.renderOrder=s?3:2,e.group.add(l),e.materials.push(c),e.baseOpacities.push(s?.98:.96),t.hasJet||t.kind===`quasar_blazar`||t.kind===`radio_jet_galaxy`){let t=n*1.65,r=new Float32Array([0,-t,0,0,t,0]),i=new Float32Array([.35,.78,1,.55,.88,1]),a=new W;a.setAttribute(`position`,new U(r,3)),a.setAttribute(`aColor`,new U(i,3)),this.ownedGeometries.push(a);let o=bn();this.ownedMaterials.push(o);let s=new de(a,o);s.position.copy(l.position),s.rotation.copy(l.rotation),s.frustumCulled=!1,s.renderOrder=3,e.group.add(s),e.materials.push(o),e.baseOpacities.push(.78)}}buildLocalGroupTier(){let e=this.registerTier(1e6,[0,0,0]);this.localGroupTier=e;let t=_n(0xa4d2031f),n=this.sharedGalPlane;for(let t=0;t<N.length;t++){let n=N[t];if(n.id===`milky_way`)continue;let r=g(n.name,n.id);this.foreignGalaxies.push({id:n.id,name:n.name,posLy:n.posLy,diameterLy:n.diameterLy,morphology:n.kind,specialStyle:r,tiltRad:n.tiltRad,coreColor:n.coreColor,armColor:n.armColor}),this.spawnGalaxyAssembly(e,{posLy:n.posLy,diameterLy:n.diameterLy,kind:n.kind,specialStyle:r,tiltRad:n.tiltRad,coreColor:n.coreColor,armColor:n.armColor,seed:(t+1)*2.13,hasJet:n.hasJet})}let r=[[[1,.76,.38],[.36,.68,1]],[[1,.82,.52],[.58,.48,1]],[[1,.72,.34],[.34,.84,.94]],[[1,.8,.48],[.96,.64,.42]],[[.96,.88,.72],[.46,.76,1]]];for(let i=0;i<76;i++){let a=i<20?1.6+t()*5.2:5.5+t()**.72*58,o=t()*2-1,s=t()*Math.PI*2,c=Math.sqrt(Math.max(0,1-o*o)),l=[0,1,2,4,5,7,7,8,9,10],u=t()<.36?11+Math.floor(t()*42):l[Math.floor(t()*l.length)],d=(.085+t()*.165)*(u===4||u===17||u===24?1.18:1),f=r[i%r.length],p=a*c*Math.cos(s),m=a*o*.72,h=a*c*Math.sin(s),g=[t()*Math.PI,t()*Math.PI*2,(t()-.5)*Math.PI];if(u===10){let t=new H;t.position.set(p,m,h),t.rotation.set(g[0],g[1],g[2]);let r=$(8,31.7+i*3.77,f[0],[.92,.8,.6],this.galaxyDetailTex),a=$(10,51.3+i*3.77,f[0],f[1],this.galaxyDetailTex);this.ownedMaterials.push(r,a);let o=new q(n,r);o.scale.setScalar(d*.72),o.frustumCulled=!0,o.renderOrder=2;let s=new q(n,a);s.scale.setScalar(d*1.18),s.rotation.x=Math.PI*.46,s.frustumCulled=!0,s.renderOrder=3,t.add(o,s),e.group.add(t),e.materials.push(r,a),e.baseOpacities.push(.94,.94)}else{let t=$(u,31.7+i*3.77,f[0],f[1],this.galaxyDetailTex,u===6||u===26);this.ownedMaterials.push(t);let r=new q(n,t);r.scale.setScalar(d),r.position.set(p,m,h),r.rotation.set(g[0],g[1],g[2]),r.frustumCulled=!0,r.renderOrder=u===6||u===26?3:2,e.group.add(r),e.materials.push(t),e.baseOpacities.push(.94)}this.unlabeledGalaxies.push({poolTag:`localgroup`,idx:i,posLy:[p*1e6,m*1e6,h*1e6],diameterLy:d*1e6,kindIdx:u,tiltRad:g,coreColor:f[0],armColor:f[1]})}let i=T.filter(e=>!e.isVoid&&e.posLy[0]*e.posLy[0]+e.posLy[1]*e.posLy[1]+e.posLy[2]*e.posLy[2]<12e17),a=0;for(let o=0;o<i.length;o++){let s=i[o],c=Math.max(8,Math.min(85,s.radiusLy/1e6*.72));for(let i=0;i<5;i++){let i=t()*2-1,l=t()*Math.PI*2,u=Math.sqrt(Math.max(0,1-i*i)),d=(.14+t()**.85*.86)*c,f=s.posLy[0]/1e6+d*u*Math.cos(l),p=s.posLy[1]/1e6+d*i*.74,m=s.posLy[2]/1e6+d*u*Math.sin(l),h=t()<.4?11+Math.floor(t()*42):[0,1,2,4,5,7,8,9][Math.floor(t()*8)],g=.11+t()*.22,_=r[(a+o)%r.length],v=[t()*Math.PI,t()*Math.PI*2,(t()-.5)*Math.PI],y=$(h,211.3+a*4.19,_[0],_[1],this.galaxyDetailTex,h===6||h===26);this.ownedMaterials.push(y);let b=new q(n,y);b.scale.setScalar(g),b.position.set(f,p,m),b.rotation.set(v[0],v[1],v[2]),b.frustumCulled=!0,b.renderOrder=h===6||h===26?3:2,e.group.add(b),e.materials.push(y),e.baseOpacities.push(.95),this.unlabeledGalaxies.push({poolTag:`cluster`,idx:a++,posLy:[f*1e6,p*1e6,m*1e6],diameterLy:g*1e6,kindIdx:h,tiltRad:v,coreColor:_[0],armColor:_[1]})}}let o=N.find(e=>e.id===`andromeda`),s=N.find(e=>e.id===`triangulum`),c=N.find(e=>e.id===`sombrero_m104`),l=N.find(e=>e.id===`lmc`),u=c?950:0,d=4300+u+650+450,f=new Float32Array(d*3),p=new Float32Array(d*3),m=new Float32Array(d),h=0,_=(e,n,r,i)=>{let a=new ne(e.tiltRad[0],e.tiltRad[1],e.tiltRad[2]),o=new G,s=e.diameterLy/1e6*.52,c=e.posLy[0]/1e6,l=e.posLy[1]/1e6,u=e.posLy[2]/1e6;for(let d=0;d<n;d++){let g=d<n*.24;if(g){let e=t()**1.8*s*.26,n=t()*Math.PI*2,r=t()*2-1,i=Math.sqrt(Math.max(0,1-r*r));o.set(e*i*Math.cos(n),e*r*.55,e*i*Math.sin(n))}else{let e=d%r,n=.08+t()**.78*.92,a=n*s,c=e*Math.PI*2/r+Math.log(Math.max(.05,n))*i+(t()-.5)*.65;o.set(Math.cos(c)*a,(t()-.5)*s*.045,Math.sin(c)*a)}o.applyEuler(a),f[h*3]=c+o.x,f[h*3+1]=l+o.y,f[h*3+2]=u+o.z;let _=g?1:Math.exp(-o.length()/(s*.35));p[h*3]=e.armColor[0]+(e.coreColor[0]-e.armColor[0])*_,p[h*3+1]=e.armColor[1]+(e.coreColor[1]-e.armColor[1])*_,p[h*3+2]=e.armColor[2]+(e.coreColor[2]-e.armColor[2])*_,m[h]=g?9+t()*9:5.5+t()*8.5,h++}};if(_(o,3400,2,4.85),_(s,900,2,3.2),c){let e=new ne(c.tiltRad[0],c.tiltRad[1],c.tiltRad[2]),n=new G,r=c.diameterLy/1e6*.56,i=c.posLy[0]/1e6,a=c.posLy[1]/1e6,o=c.posLy[2]/1e6;for(let s=0;s<u;s++){let c=s<u*.62;if(c){let e=t()**1.35*r*.92,i=t()*2-1,a=t()*Math.PI*2,o=Math.sqrt(Math.max(0,1-i*i));n.set(e*o*Math.cos(a),e*i*.62,e*o*Math.sin(a))}else{let e=r*(.74+t()*.24),i=t()*Math.PI*2;n.set(Math.cos(i)*e,(t()-.5)*r*.04,Math.sin(i)*e)}n.applyEuler(e),f[h*3]=i+n.x,f[h*3+1]=a+n.y,f[h*3+2]=o+n.z,p[h*3]=c?1:.94,p[h*3+1]=c?.88:.86,p[h*3+2]=c?.64:.74,m[h]=c?6.5+t()*8:5+t()*6.5,h++}}{let e=l.posLy[0]/1e6,n=l.posLy[1]/1e6,r=l.posLy[2]/1e6;for(let i=0;i<650;i++){let i=t()*2-1,a=t()*Math.PI*2,o=Math.sqrt(Math.max(0,1-i*i)),s=t()**.7*.018;f[h*3]=e+s*o*Math.cos(a)*1.4,f[h*3+1]=n+s*i*.45,f[h*3+2]=r+s*o*Math.sin(a);let c=t()>.9;p[h*3]=c?1:.76,p[h*3+1]=c?.44:.86,p[h*3+2]=c?.72:1,m[h]=5+t()*7,h++}}for(let e=0;e<450;e++){let n=e%2==0,r=n?o.posLy:[0,0,0],i=.15+t()**.75*(n?2.2:4.6),a=t()*2-1,s=t()*Math.PI*2,c=Math.sqrt(Math.max(0,1-a*a));f[h*3]=r[0]/1e6+i*c*Math.cos(s),f[h*3+1]=r[1]/1e6+i*a,f[h*3+2]=r[2]/1e6+i*c*Math.sin(s),p[h*3]=.88+t()*.12,p[h*3+1]=.84+t()*.14,p[h*3+2]=.78+t()*.22,m[h]=6.5+t()*9,h++}this.addPoints(e,f,p,m,14,.88,3)}buildLaniakeaTier(){let e=this.registerTier(1e6,[0,0,0]);this.laniakeaTier=e;let t=_n(440509418),n=T.find(e=>e.id===`great_attractor`),r=new G(n.posLy[0]/1e6,n.posLy[1]/1e6,n.posLy[2]/1e6),i=3960,a=new Float32Array(i*2*3),o=new Float32Array(i*2*3),s=0,c=7e3,l=new Float32Array(c*3),u=new Float32Array(c*3),d=new Float32Array(c),f=0,p=new G,m=new G,h=new G,g=new G;for(let e=0;e<220;e++){let n=T[e%Math.min(8,T.length)],i=120+t()*240,c=t()*Math.PI*2,_=(t()-.5)*.85;e<18?g.set((t()-.5)*35,(t()-.5)*35,(t()-.5)*35):e<90?g.set(n.posLy[0]/1e6+(t()-.5)*110,n.posLy[1]/1e6+(t()-.5)*90,n.posLy[2]/1e6+(t()-.5)*110):g.set(r.x+Math.cos(c)*i,r.y+_*i*.72,r.z+Math.sin(c)*i),h.lerpVectors(g,r,.48),h.x+=(t()-.5)*95,h.y+=(t()-.5)*75,h.z+=(t()-.5)*95;for(let e=0;e<18;e++){let n=e/18,i=(e+1)/18,c=(e,t)=>{let n=1-e;t.set(n*n*g.x+2*n*e*h.x+e*e*r.x,n*n*g.y+2*n*e*h.y+e*e*r.y,n*n*g.z+2*n*e*h.z+e*e*r.z)};c(n,p),c(i,m);let _=Q(0,.95,n),v=Q(0,.95,i),y=Math.sin(n*Math.PI)*.85+.15,b=Math.sin(i*Math.PI)*.85+.15,x=s*6;if(a[x]=p.x,a[x+1]=p.y,a[x+2]=p.z,a[x+3]=m.x,a[x+4]=m.y,a[x+5]=m.z,o[x]=(.28+.72*_)*y,o[x+1]=(.66+.24*_)*y,o[x+2]=(.98-.42*_)*y,o[x+3]=(.28+.72*v)*b,o[x+4]=(.66+.24*v)*b,o[x+5]=(.98-.42*v)*b,s++,f<3600&&t()<.92){let e=6+(1-n)*14;l[f*3]=p.x+(t()-.5)*e,l[f*3+1]=p.y+(t()-.5)*e,l[f*3+2]=p.z+(t()-.5)*e,u[f*3]=.58+.42*_,u[f*3+1]=.78+.14*_,u[f*3+2]=1-.36*_,d[f]=5.5+t()*9.5,f++}}}for(let e=0;e<3400&&f<c;e++){let n=T[e%T.length],r=Math.max(12.5,n.radiusLy/1e6),i=n.isVoid?r*(.94+t()*.42):t()**1.15*r*1.55,a=t()*2-1,o=t()*Math.PI*2,s=Math.sqrt(Math.max(0,1-a*a));l[f*3]=n.posLy[0]/1e6+i*s*Math.cos(o),l[f*3+1]=n.posLy[1]/1e6+i*a*.75,l[f*3+2]=n.posLy[2]/1e6+i*s*Math.sin(o);let c=n.isVoid?.15:Math.exp(-i/Math.max(1,r*.5));u[f*3]=Math.min(1,n.color[0]*(.72+c*.28)),u[f*3+1]=Math.min(1,n.color[1]*(.72+c*.24)),u[f*3+2]=Math.min(1,n.color[2]*(.72+c*.22)),d[f]=(6+t()*11.5)*(.75+n.richness*.35),f++}let _=new W;_.setAttribute(`position`,new U(a,3)),_.setAttribute(`aColor`,new U(o,3)),this.ownedGeometries.push(_);let v=bn();this.ownedMaterials.push(v);let y=new de(_,v);y.frustumCulled=!1,y.renderOrder=1,e.group.add(y),e.materials.push(v),e.baseOpacities.push(.36),this.addPoints(e,l.subarray(0,f*3),u.subarray(0,f*3),d.subarray(0,f),15.5,.92,2)}buildObservableUniverseTier(){let e=this.registerTier(1e9,[0,0,0]);this.universeWebTier=e;let t=this.registerTier(1e9,[0,0,0]);this.cmbTier=t;let n=_n(0x93b11104),r=M/1e9,i=[{x:14,y:12,z:-10,r:9.5},{x:-18,y:-11,z:14,r:10.5},{x:4,y:-22,z:-16,r:9},{x:-12,y:19,z:18,r:10},{x:24,y:-8,z:16,r:9.5}],a=[[0,0,0]],o=0;for(;a.length<500&&o<16e3;){o++;let e=n()*2-1,t=n()*Math.PI*2,s=Math.sqrt(Math.max(0,1-e*e)),c=Math.cbrt(n())*(r*.94),l=c*s*Math.cos(t),u=c*e,d=c*s*Math.sin(t),f=!1;for(let e of i)if(Math.hypot(l-e.x,u-e.y,d-e.z)<e.r){f=!0;break}f||a.push([l,u,d])}this.unlabeledClusterPos=new Float64Array(Math.max(0,a.length-1)*3);for(let e=1;e<a.length;e++){let t=e-1;this.unlabeledClusterPos[t*3]=a[e][0]*1e9,this.unlabeledClusterPos[t*3+1]=a[e][1]*1e9,this.unlabeledClusterPos[t*3+2]=a[e][2]*1e9}let s=[],c=new Set;for(let e=0;e<a.length;e++){let t=a[e],n=[];for(let r=0;r<a.length;r++){if(e===r)continue;let i=a[r],o=t[0]-i[0],s=t[1]-i[1],c=t[2]-i[2],l=o*o+s*s+c*c;l<235&&n.push({idx:r,d2:l})}n.sort((e,t)=>e.d2-t.d2);let r=Math.min(4,n.length);for(let t=0;t<r;t++){let r=n[t].idx,i=e<r?e*1024+r:r*1024+e;c.has(i)||(c.add(i),s.push([e,r]))}}let l=new Float32Array(s.length*3*2*3),u=new Float32Array(s.length*3*2*3),d=a.length*4+s.length*7,f=new Float32Array(d*3),p=new Float32Array(d*3),m=new Float32Array(d),h=0,g=0;for(let e=0;e<a.length;e++){let t=a[e],i=1-Q(.84,1,Math.hypot(t[0],t[1],t[2])/r)*.4,o=e===0?null:k(b(e-1).seed),s=o?o.haloCore:[1,.82,.46],c=o?o.haloSatellite:[.74,.62,1],l=o?o.archetype===`compact_megacluster`||o.archetype===`radial_attractor_hub`?1.24:o.archetype===`void_bubble_ring`?.88:1:1.15;for(let e=0;e<4;e++){let r=e===0?0:(.75+n()*1.45)*l;f[g*3]=t[0]+(n()-.5)*r,f[g*3+1]=t[1]+(n()-.5)*r,f[g*3+2]=t[2]+(n()-.5)*r;let a=e===0||n()>.45?s:c;p[g*3]=a[0]*i,p[g*3+1]=a[1]*i,p[g*3+2]=a[2]*i,m[g]=(e===0?14.5+n()*8.5:6.8+n()*8.2)*l,g++}}for(let e=0;e<s.length;e++){let t=a[s[e][0]],r=a[s[e][1]],i=(t[0]+r[0])*.5+(n()-.5)*2.4,o=(t[1]+r[1])*.5+(n()-.5)*2.4,c=(t[2]+r[2])*.5+(n()-.5)*2.4,_=e=>{let n=1-e;return[n*n*t[0]+2*n*e*i+e*e*r[0],n*n*t[1]+2*n*e*o+e*e*r[1],n*n*t[2]+2*n*e*c+e*e*r[2]]};for(let e=0;e<3;e++){let t=_(e/3),n=_((e+1)/3),r=h*6;l[r]=t[0],l[r+1]=t[1],l[r+2]=t[2],l[r+3]=n[0],l[r+4]=n[1],l[r+5]=n[2];let i=Math.abs(e/3-.5)*2,a=Math.abs((e+1)/3-.5)*2;u[r]=.42+.52*i,u[r+1]=.28+.36*i,u[r+2]=.88-.32*i,u[r+3]=.42+.52*a,u[r+4]=.28+.36*a,u[r+5]=.88-.32*a,h++}for(let e=0;e<7&&g<d;e++){let t=(e+.2+n()*.6)/7,r=_(t),i=Math.abs(t-.5)*2;f[g*3]=r[0]+(n()-.5)*1.1,f[g*3+1]=r[1]+(n()-.5)*1.1,f[g*3+2]=r[2]+(n()-.5)*1.1,p[g*3]=.58+.4*i,p[g*3+1]=.46+.32*i,p[g*3+2]=.96-.38*i,m[g]=4.5+n()*6.5,g++}}let _=new W;_.setAttribute(`position`,new U(l,3)),_.setAttribute(`aColor`,new U(u,3)),this.ownedGeometries.push(_);let v=bn();this.ownedMaterials.push(v);let y=new de(_,v);y.frustumCulled=!1,y.renderOrder=1,e.group.add(y),e.materials.push(v),e.baseOpacities.push(.42),this.addPoints(e,f.subarray(0,g*3),p.subarray(0,g*3),m.subarray(0,g),14.5,.92,2);for(let t=0;t<Math.min(48,a.length);t++){let r=a[t*7%a.length],i=En(t*1.17,t%2==0?[.58,.36,.96]:[.95,.64,.32],[.32,.52,.96],0);this.ownedMaterials.push(i);let o=new q(this.sharedNebulaSphere,i);o.position.set(r[0],r[1],r[2]),o.scale.setScalar(5.8+n()*4.2),o.rotation.set(n()*Math.PI,n()*Math.PI,n()*Math.PI),o.frustumCulled=!1,o.renderOrder=1,e.group.add(o),e.materials.push(i),e.baseOpacities.push(.2)}let x=new K(r,40,28);this.ownedGeometries.push(x);let S=new V({vertexShader:Ie,fragmentShader:we,transparent:!0,depthWrite:!1,depthTest:!0,side:0,blending:1,uniforms:{uOpacity:{value:0},uOuterMode:{value:0}}});this.ownedMaterials.push(S),this.cmbMat=S;let C=new q(x,S);C.frustumCulled=!1,C.renderOrder=3,t.group.add(C),t.materials.push(S),t.baseOpacities.push(.95)}buildLandmarkCatalog(){let t=[{id:`cosmic_sol`,name:`Solar System`,posLy:[0,0,0],minDistLy:.25,maxDistLy:28e4,focusDistLy:1.6,kind:`star`,nativeSystemId:`solar`},{id:`cosmic_sgr_a`,name:`Sagittarius A* (Galactic Core)`,posLy:[v,0,0],minDistLy:12e3,maxDistLy:24e4,focusDistLy:28e3,kind:`galaxy`},{id:`cosmic_gargantua`,name:`Gargantua`,posLy:m,minDistLy:.35,maxDistLy:62e4,focusDistLy:4.5,kind:`black_hole`,nativeSystemId:`gargantua`,starRank:`black_hole`,subtitle:`Supermassive Kerr Black Hole · Pantagruel Galaxy · Shapley Supercluster`}],n=new Map(_.map(e=>[e.id,e])),r=new Set([`alpha_cen`,`proxima_cen`,`sirius`,`eps_eri`,`tau_ceti`,`vega`,`fomalhaut`,`arcturus`,`cancri_55`,`pegasi_51`,`hd_189733`,`trappist1_ref`,`aldebaran`,`spica`,`canopus`,`betelgeuse`,`antares`,`rigel`,`deneb`,`cygnus_x1`,`uy_scuti`,`eta_carinae`]);for(let e of D){if(!r.has(e.id))continue;let i=Math.hypot(e.posLy[0],e.posLy[1],e.posLy[2]),a=n.get(e.id),o=e.id===`trappist1_ref`,s=e.id===`cygnus_x1`;t.push({id:`cosmic_${e.id}`,name:e.name,posLy:e.posLy,minDistLy:o?.35:Math.max(1.2,i*.28),maxDistLy:o?3500:Math.max(40,i*14),focusDistLy:o?1.8:Math.max(2,i*.55),kind:s?`black_hole`:`star`,explorableSeed:a?.seed??(s?9001:void 0),explorableSpectral:a?.spectralHint,explorableGalaxy:a?.galaxyName,nativeSystemId:o?`trappist1`:void 0,starRank:s?`black_hole`:void 0})}let i=[],a=[],o=[],s=[],c=[],l=[];for(let e of _){if(r.has(e.id))continue;let n=Math.hypot(e.posLy[0],e.posLy[1],e.posLy[2]),u=!!e.isSecret,d=!!e.isEasterEgg;t.push({id:`cosmic_${e.id}`,name:e.name,posLy:e.posLy,minDistLy:d?1.5:u?Math.max(2,n*.08):Math.max(6,n*.14),maxDistLy:d?1650:u?Math.max(92e3,n*18):Math.max(48e3,n*10),focusDistLy:d?18:Math.max(6,Math.min(2400,n*.18)),kind:`star`,explorableSeed:e.seed,explorableSpectral:e.spectralHint,explorableGalaxy:e.galaxyName,subtitle:e.subtitle,isSecret:u});let f=u?[.92,.56,1]:e.spectralHint===`O`||e.spectralHint===`B`?[.64,.84,1]:e.spectralHint===`M`?[1,.52,.34]:e.spectralHint===`K`?[1,.78,.48]:[1,.92,.72];i.push(e.posLy[0],e.posLy[1],e.posLy[2]),a.push(f[0],f[1],f[2]),o.push(u?30:16),s.push((e.posLy[0]-v)/1e3,e.posLy[1]/1e3,e.posLy[2]/1e3),c.push(f[0],f[1],f[2]),l.push(u?28:13)}i.length>0&&(this.addPoints(this.interstellarTier,new Float32Array(i),new Float32Array(a),new Float32Array(o),16,.96,2),this.addPoints(this.milkyWayTier,new Float32Array(s),new Float32Array(c),new Float32Array(l),16,.94,3));let u=_n(0x73c1a519),d=[`HD`,`HIP`,`Gliese`,`Kepler`,`TOI`,`WASP`,`LHS`,`Vela`],f=[`G`,`K`,`M`,`F`,`A`,`B`,`M`,`O`];for(let e=0;e<36;e++){let n=e%4,r=.16+e/36*.78,i=r*C,a=n*Math.PI/2+Math.log(Math.max(.08,r))*4.35+(u()-.5)*.42,o=v+Math.cos(a)*i,s=(u()-.5)*1400,c=Math.sin(a)*i,l=d[e%d.length],p=110+Math.floor(u()*8800);t.push({id:`cosmic_mwgen_${e}`,name:`${l}-${p}`,posLy:[o,s,c],minDistLy:1800,maxDistLy:68e3,focusDistLy:2400,kind:`star`,explorableSeed:22e3+e*173,explorableSpectral:f[e%f.length],explorableGalaxy:`Milky Way`})}let p=new Set(t.map(e=>e.id));for(let e of j){let n=`cosmic_${e.id}`;if(p.has(n))continue;let r=Math.hypot(e.posLy[0],e.posLy[1],e.posLy[2]);t.push({id:n,name:e.name,posLy:e.posLy,minDistLy:Math.max(.8,e.radiusLy*.25),maxDistLy:Math.max(1800,r*4.5),focusDistLy:Math.max(8,e.radiusLy*2.55),kind:`nebula`,subtitle:e.morphology===`ring_planetary`?`Planetary Nebula`:e.morphology===`pillars`?`Star-Forming Pillars`:e.morphology===`supernova`?`Supernova Remnant`:`Nebula`})}for(let e of N){let n=e.kind===`sombrero`;t.push({id:`cosmic_${e.id}`,name:e.name,posLy:e.posLy,minDistLy:e.labelMinLy,maxDistLy:e.labelMaxLy,focusDistLy:n?Math.max(e.diameterLy*1.85,92e3):Math.max(e.diameterLy*2.05,13e4),kind:`galaxy`,galaxyId:e.id===`milky_way`?void 0:e.id,subtitle:e.kind.replace(`_`,` `)})}for(let e of T)t.push({id:`cosmic_${e.id}`,name:e.name,posLy:e.posLy,minDistLy:e.labelMinLy,maxDistLy:e.labelMaxLy,focusDistLy:e.isVoid?Math.max(e.radiusLy*1.45,4e7):Math.min(22e7,Math.max(e.radiusLy*.92,24e6)),kind:`cluster`,subtitle:e.isVoid?`Cosmic Supervoid`:`Mapped Supercluster`,description:e.description});t.push({id:`cosmic_cmb_horizon`,name:`Observable Universe · 93.0 Gly`,posLy:[0,M*1.12,0],minDistLy:55e9,maxDistLy:22e10,focusDistLy:148e9,kind:`horizon`});for(let n=0;n<e.PROXIMITY_SLOT_COUNT;n++)t.push({id:`cosmic_prox_${n}`,name:`Star ${n+1}`,posLy:[0,0,0],minDistLy:.25,maxDistLy:42e3,focusDistLy:6,kind:`star`,explorableSeed:1e5+n,explorableSpectral:`G`,explorableGalaxy:`Milky Way`,isProximitySlot:!0});for(let n=0;n<e.PROXIMITY_GALAXY_SLOT_COUNT;n++)t.push({id:`cosmic_gal_prox_${n}`,name:`Galaxy ${n+1}`,posLy:[0,0,0],minDistLy:12e4,maxDistLy:48e7,focusDistLy:22e4,kind:`galaxy`,galaxyId:`prox_gal_localgroup_${n}`,isProximitySlot:!0});for(let n=0;n<e.PROXIMITY_CLUSTER_SLOT_COUNT;n++)t.push({id:`cosmic_clu_prox_${n}`,name:`Supercluster ${n+1}`,posLy:[0,0,0],minDistLy:18e7,maxDistLy:42e9,focusDistLy:95e6,kind:`cluster`,isProximitySlot:!0});this.landmarks=t,this.rebuildLandmarkBuffer()}activateSuperclusterInterior(e){if(this.activeSupercluster?.key===e.key)return!1;for(;this.activeClusterTier.group.children.length>0;)this.activeClusterTier.group.remove(this.activeClusterTier.group.children[0]);this.activeClusterTier.materials.length=0,this.activeClusterTier.baseOpacities.length=0;for(let e of this.clusterOwnedGeos)e.dispose();for(let e of this.clusterOwnedMats)e.dispose();this.clusterOwnedGeos.length=0,this.clusterOwnedMats.length=0,this.activeClusterGalaxies.length=0,this.activeSupercluster=e,this.activeClusterTier.originLy=[e.posLy[0],e.posLy[1],e.posLy[2]];let t=_n(e.seed^0x5f3759df),n=k(e.seed),r=Math.max(18,Math.min(115,e.radiusLy/1e6*(.6+t()*.24))),i=[[[1,.82,.46],[.4,.74,1]],[[1,.86,.56],[.66,.54,1]],[[1,.78,.4],[.36,.86,.96]],[[1,.88,.64],[.94,.78,.58]],[[1,.82,.52],[.54,.78,1]],[[1,.84,.6],[.88,.48,.82]],[[.98,.9,.7],[.28,.92,.78]],[[1,.72,.48],[.98,.38,.62]]],a=new ne((t()-.5)*1.45,t()*Math.PI*2,(t()-.5)*1.25,`YXZ`),o=new G,s=(e,t,n)=>(o.set(e,t,n).applyEuler(a),[o.x,o.y,o.z]),c=[],l=[],u=new Set,d=(e,t)=>{if(e===t||e<0||t<0||e>=c.length||t>=c.length)return;let n=Math.min(e,t),r=Math.max(e,t),i=`${n}_${r}`;u.has(i)||(u.add(i),l.push([n,r]))};switch(n.archetype){case`great_wall_sheet`:for(let e=0;e<3;e++)for(let n=0;n<3;n++){let i=(n-1)*.78+(t()-.5)*.24,a=(e-1)*.52+(t()-.5)*.2,o=Math.sin(i*2.1)*.3+(t()-.5)*.14,l=e===1&&n===1;c.push({pos:s(i*r*1.15,a*r*.78,o*r),rad:r*(l?.26:.14+t()*.1),warm:l?1:.5+t()*.4,isPrimary:l})}for(let e=0;e<3;e++)for(let t=0;t<3;t++){let n=e*3+t;t+1<3&&d(n,n+1),e+1<3&&d(n,n+3),t+1<3&&e+1<3&&(e+t)%2==0&&d(n,n+3+1)}break;case`filament_spine`:for(let e=0;e<7;e++){let n=e/6*2-1,i=n*r*1.25,a=Math.sin(n*Math.PI*1.15)*r*.36+(t()-.5)*r*.1,o=Math.cos(n*Math.PI*.9)*r*.28+(t()-.5)*r*.12;c.push({pos:s(i,a,o),rad:r*(e===3?.25:.13+t()*.1),warm:e===3?1:.48+t()*.42,isPrimary:e===3})}for(let e=0;e<6;e++)d(e,e+1);for(let e=0;e<2;e++){let n=e===0?2:4,i=e===0?1:-1,a=c[n].pos,o=s((t()-.5)*r*.35,i*r*.52,i*r*.42);c.push({pos:[a[0]+o[0],a[1]+o[1],a[2]+o[2]],rad:r*(.14+t()*.08),warm:.45+t()*.35}),d(n,c.length-1)}break;case`binary_merger_bridge`:{let e=r*.62;c.push({pos:s(-e,0,0),rad:r*.32,warm:1,isPrimary:!0},{pos:s(e,0,0),rad:r*.3,warm:.95,isPrimary:!0}),d(0,1);for(let n=0;n<2;n++){let i=n===0?-e:e;for(let e=0;e<2;e++){let a=(e===0?.9:-.9)+(t()-.5)*.4,o=r*(.42+t()*.26);c.push({pos:s(i+(n===0?-1:1)*o*.65,Math.sin(a)*o*.72,Math.cos(a)*o*.68),rad:r*(.14+t()*.09),warm:.48+t()*.36}),d(n,c.length-1)}}d(2,4),d(3,5);break}case`void_bubble_ring`:for(let n=0;n<8;n++){let i=n/8*Math.PI*2+(t()-.5)*.25,a=r*(.76+t()*.22),o=Math.sin(i*2+e.seed)*r*.26;c.push({pos:s(Math.cos(i)*a,o,Math.sin(i)*a),rad:r*(.16+t()*.1),warm:.55+t()*.4,isPrimary:n===0||n===4})}for(let e=0;e<8;e++)d(e,(e+1)%8),e%2==0&&d(e,(e+2)%8);break;case`radial_attractor_hub`:c.push({pos:[0,0,0],rad:r*.34,warm:1,isPrimary:!0});for(let e=0;e<7;e++){let n=e/7*Math.PI*2+(t()-.5)*.42,i=(t()-.5)*1.1,a=r*(.72+t()*.46);c.push({pos:s(Math.cos(n)*Math.cos(i)*a,Math.sin(i)*a*.65,Math.sin(n)*Math.cos(i)*a),rad:r*(.14+t()*.1),warm:.42+t()*.42}),d(0,e+1)}break;case`tri_node_nexus`:for(let e=0;e<3;e++){let n=e/3*Math.PI*2,i=r*.48;c.push({pos:s(Math.cos(n)*i,(t()-.5)*r*.22,Math.sin(n)*i),rad:r*(.24+t()*.06),warm:.92,isPrimary:!0})}d(0,1),d(1,2),d(2,0);for(let e=0;e<3;e++){let n=e/3*Math.PI*2+(t()-.5)*.3,i=r*(.98+t()*.24);c.push({pos:s(Math.cos(n)*i,(t()-.5)*r*.42,Math.sin(n)*i),rad:r*(.14+t()*.08),warm:.45+t()*.35}),d(e,3+e)}break;case`helix_braid_stream`:for(let e=0;e<4;e++){let n=e/3*2-1,i=n*Math.PI*1.45,a=n*r*1.12,o=r*.4;c.push({pos:s(a,Math.sin(i)*o,Math.cos(i)*o),rad:r*(.16+t()*.09),warm:e===1||e===2?.92:.55,isPrimary:e===1}),c.push({pos:s(a,-Math.sin(i)*o,-Math.cos(i)*o),rad:r*(.16+t()*.09),warm:e===1||e===2?.88:.52,isPrimary:e===2})}for(let e=0;e<4;e++)d(e*2,e*2+1),e+1<4&&(d(e*2,(e+1)*2),d(e*2+1,(e+1)*2+1));break;case`compact_megacluster`:c.push({pos:[0,0,0],rad:r*.44,warm:1,isPrimary:!0});for(let e=0;e<5;e++){let n=e/5*Math.PI*2+(t()-.5)*.5,i=(t()-.5)*1.2,a=r*(.34+t()*.24);c.push({pos:s(Math.cos(n)*Math.cos(i)*a,Math.sin(i)*a*.72,Math.sin(n)*Math.cos(i)*a),rad:r*(.18+t()*.08),warm:.76+t()*.22}),d(0,e+1),d(e+1,(e+1)%5+1)}break;case`archipelago_web`:for(let e=0;e<10;e++){let n=t()*2-1,i=t()*Math.PI*2,a=Math.sqrt(Math.max(0,1-n*n)),o=r*(.28+Math.cbrt(t())*.92);c.push({pos:s(o*a*Math.cos(i),o*n*.78,o*a*Math.sin(i)),rad:r*(.12+t()*.11),warm:.44+t()*.5,isPrimary:e===0})}for(let e=0;e<10;e++){let t=[];for(let n=0;n<10;n++){if(e===n)continue;let r=c[e].pos[0]-c[n].pos[0],i=c[e].pos[1]-c[n].pos[1],a=c[e].pos[2]-c[n].pos[2];t.push({j:n,d2:r*r+i*i+a*a})}t.sort((e,t)=>e.d2-t.d2),d(e,t[0].j),d(e,t[1].j)}break;default:for(let e=0;e<8;e++){let n=-Math.PI*.62+e/7*Math.PI*1.24,i=r*(.72+Math.sin(e*1.3)*.14),a=(t()-.5)*r*.28;c.push({pos:s(Math.cos(n)*i,a,Math.sin(n)*i),rad:r*(e===3||e===4?.24:.15+t()*.08),warm:e===3||e===4?.96:.5+t()*.36,isPrimary:e===3||e===4})}for(let e=0;e<7;e++)d(e,e+1);d(1,5),d(2,6)}let f=n.strandsPerBridge,p=new Float32Array(l.length*f*18*2*3),m=new Float32Array(l.length*f*18*2*3),h=n.archetype===`radial_attractor_hub`?.42:n.archetype===`binary_merger_bridge`?.16:.26,g=0;for(let e=0;e<l.length;e++){let i=c[l[e][0]].pos,a=c[l[e][1]].pos,o=(t()-.5)*r*h,s=(t()-.5)*r*h*.8,u=(t()-.5)*r*h;for(let d=0;d<f;d++){let f=d===0?0:r*.082,h=o+(d===0?0:(t()-.5)*f),_=s+(d===0?0:(t()-.5)*f),v=u+(d===0?0:(t()-.5)*f),y=d===0?1:.64;for(let t=0;t<18;t++){let r=t/18,o=(t+1)/18,s=Math.sin(r*Math.PI),u=Math.sin(o*Math.PI),d=i[0]+(a[0]-i[0])*r+h*s,f=i[1]+(a[1]-i[1])*r+_*s,b=i[2]+(a[2]-i[2])*r+v*s,x=i[0]+(a[0]-i[0])*o+h*u,S=i[1]+(a[1]-i[1])*o+_*u,C=i[2]+(a[2]-i[2])*o+v*u;p[g]=d,p[g+1]=f,p[g+2]=b,p[g+3]=x,p[g+4]=S,p[g+5]=C;let w=c[l[e][0]].isPrimary?1-r:.35+.3*Math.sin(r*Math.PI),T=c[l[e][0]].isPrimary?1-o:.35+.3*Math.sin(o*Math.PI);m[g]=(n.filamentSecondary[0]*(1-w)+n.filamentPrimary[0]*w)*y,m[g+1]=(n.filamentSecondary[1]*(1-w)+n.filamentPrimary[1]*w)*y,m[g+2]=(n.filamentSecondary[2]*(1-w)+n.filamentPrimary[2]*w)*y,m[g+3]=(n.filamentSecondary[0]*(1-T)+n.filamentPrimary[0]*T)*y,m[g+4]=(n.filamentSecondary[1]*(1-T)+n.filamentPrimary[1]*T)*y,m[g+5]=(n.filamentSecondary[2]*(1-T)+n.filamentPrimary[2]*T)*y,g+=6}}}let _=new W;_.setAttribute(`position`,new U(p,3)),_.setAttribute(`aColor`,new U(m,3)),this.clusterOwnedGeos.push(_);let v=bn();this.clusterOwnedMats.push(v);let y=new de(_,v);y.frustumCulled=!1,y.renderOrder=1,this.activeClusterTier.group.add(y),this.activeClusterTier.materials.push(v),this.activeClusterTier.baseOpacities.push(n.archetype===`archipelago_web`?.56:.74);for(let t=0;t<c.length;t++){let r=c[t],i=r.isPrimary?n.haloCore:t%2==1?n.haloSatellite:n.haloAccent,a=r.isPrimary?n.filamentPrimary:n.filamentSecondary,o=$(4,901.3+t*7.31+e.seed%97,i,a,this.galaxyDetailTex);this.clusterOwnedMats.push(o);for(let e=0;e<2;e++){let n=new q(this.sharedGalPlane,o);n.position.set(r.pos[0],r.pos[1],r.pos[2]),n.scale.setScalar(r.rad*(r.isPrimary?2.95:2.25)),n.rotation.set(e===0?Math.PI*.22:Math.PI*.68,t*1.17+e*Math.PI*.5,.2),n.frustumCulled=!1,n.renderOrder=1,this.activeClusterTier.group.add(n)}this.activeClusterTier.materials.push(o),this.activeClusterTier.baseOpacities.push(r.isPrimary?.44:.28)}let b=n.galaxyCount,x=1e4+e.seed%5e4*80,S=[0,1,2,4,5,6,7,7,8,9,10],C=Math.max(1,r/22),w=()=>{let e=t();return e<.28?n.preferredRareKinds[Math.floor(t()*n.preferredRareKinds.length)]:e<.44?11+Math.floor(t()*42):S[Math.floor(t()*S.length)]};for(let n=0;n<b;n++){let a,o,s,u,d;if(n<c.length){let e=c[n];a=e.pos[0]+(t()-.5)*e.rad*.14,o=e.pos[1]+(t()-.5)*e.rad*.14,s=e.pos[2]+(t()-.5)*e.rad*.14;let r=e.isPrimary?[4,17,24,26,11]:[4,8,17,26,30];u=r[Math.floor(t()*r.length)],d=(e.isPrimary?.54+t()*.24:.34+t()*.16)*C}else if(n<c.length+Math.floor((b-c.length)*.56)){let e=c[n%c.length],r=t()*2-1,i=t()*Math.PI*2,l=Math.sqrt(Math.max(0,1-r*r)),f=(.24+t()**.78*1.12)*e.rad;a=e.pos[0]+f*l*Math.cos(i),o=e.pos[1]+f*r*.76,s=e.pos[2]+f*l*Math.sin(i),u=w(),d=(.2+t()*.26)*C}else{let e=l[n%Math.max(1,l.length)],i=c[e[0]].pos,f=c[e[1]].pos,p=.12+t()*.76,m=r*(.06+t()*.15);a=i[0]+(f[0]-i[0])*p+(t()-.5)*m,o=i[1]+(f[1]-i[1])*p+(t()-.5)*m*.75,s=i[2]+(f[2]-i[2])*p+(t()-.5)*m,u=w(),d=(.18+t()*.24)*C}let f=i[(n+e.seed)%i.length],p=[t()*Math.PI,t()*Math.PI*2,(t()-.5)*Math.PI];if(u===10){let t=new H;t.position.set(a,o,s),t.rotation.set(p[0],p[1],p[2]);let r=$(8,512.1+e.seed%300+n*2.71,f[0],[.92,.8,.6],this.galaxyDetailTex),i=$(10,531.7+e.seed%300+n*2.71,f[0],f[1],this.galaxyDetailTex);this.clusterOwnedMats.push(r,i);let c=new q(this.sharedGalPlane,r);c.scale.setScalar(d*.72),c.frustumCulled=!1,c.renderOrder=2;let l=new q(this.sharedGalPlane,i);l.scale.setScalar(d*1.18),l.rotation.x=Math.PI*.46,l.frustumCulled=!1,l.renderOrder=3,t.add(c,l),this.activeClusterTier.group.add(t),this.activeClusterTier.materials.push(r,i),this.activeClusterTier.baseOpacities.push(.95,.95)}else{let t=u===6||u===26,r=$(u,512.1+e.seed%300+n*2.71,f[0],f[1],this.galaxyDetailTex,t);this.clusterOwnedMats.push(r);let i=new q(this.sharedGalPlane,r);if(i.scale.setScalar(d),i.position.set(a,o,s),i.rotation.set(p[0],p[1],p[2]),i.frustumCulled=!1,i.renderOrder=t?3:2,this.activeClusterTier.group.add(i),this.activeClusterTier.materials.push(r),this.activeClusterTier.baseOpacities.push(.96),u===11||u===24){let e=d*.92,t=new Float32Array([0,-e,0,0,e,0]),n=new Float32Array([.52,.86,1,.88,.62,1]),r=new W;r.setAttribute(`position`,new U(t,3)),r.setAttribute(`aColor`,new U(n,3)),this.clusterOwnedGeos.push(r);let i=bn();this.clusterOwnedMats.push(i);let c=new de(r,i);c.position.set(a,o,s),c.rotation.set(p[0],p[1],p[2]),c.frustumCulled=!1,c.renderOrder=3,this.activeClusterTier.group.add(c),this.activeClusterTier.materials.push(i),this.activeClusterTier.baseOpacities.push(.82)}}this.activeClusterGalaxies.push({poolTag:`cluster`,idx:x+n,posLy:[e.posLy[0]+a*1e6,e.posLy[1]+o*1e6,e.posLy[2]+s*1e6],diameterLy:d*1e6,kindIdx:u,tiltRad:p,coreColor:f[0],armColor:f[1]})}let T=n.haloPointCount,E=new Float32Array(T*3),D=new Float32Array(T*3),O=new Float32Array(T),A=n.archetype===`void_bubble_ring`;for(let e=0;e<T;e++){let i,a,o,s=.4;if(e<T*.52){let n=c[e%c.length],r=t()*2-1,l=t()*Math.PI*2,u=Math.sqrt(Math.max(0,1-r*r)),d=t()**1.32*n.rad*1.95;i=n.pos[0]+d*u*Math.cos(l),a=n.pos[1]+d*r*.78,o=n.pos[2]+d*u*Math.sin(l),s=n.warm*Math.exp(-d/Math.max(1,n.rad*.85))}else if(e<T*.88&&l.length>0){let n=l[e%l.length],u=c[n[0]].pos,d=c[n[1]].pos,f=t(),p=r*(.04+t()**1.4*.22),m=t()*Math.PI*2;i=u[0]+(d[0]-u[0])*f+Math.cos(m)*p,a=u[1]+(d[1]-u[1])*f+(t()-.5)*p*1.2,o=u[2]+(d[2]-u[2])*f+Math.sin(m)*p,s=.25+(1-Math.abs(f-.5)*2)*.28}else{let e=t()*2-1,n=t()*Math.PI*2,c=Math.sqrt(Math.max(0,1-e*e)),l=A?r*(.85+t()*.65):r*(.7+t()*1.25);i=l*c*Math.cos(n),a=l*e*.72,o=l*c*Math.sin(n),s=.14}E[e*3]=i,E[e*3+1]=a,E[e*3+2]=o,D[e*3]=n.haloSatellite[0]*(1-s)+n.haloCore[0]*s,D[e*3+1]=n.haloSatellite[1]*(1-s)+n.haloCore[1]*s,D[e*3+2]=n.haloSatellite[2]*(1-s)+n.haloCore[2]*s,O[e]=5.2+t()**1.5*12.2}let j=new W;j.setAttribute(`position`,new U(E,3)),j.setAttribute(`aColor`,new U(D,3)),j.setAttribute(`aSize`,new U(O,1)),this.clusterOwnedGeos.push(j);let M=yn(15.2,this.pixelRatio);this.clusterOwnedMats.push(M);let N=new ze(j,M);return N.frustumCulled=!1,N.renderOrder=1,this.activeClusterTier.group.add(N),this.activeClusterTier.materials.push(M),this.activeClusterTier.baseOpacities.push(.92),!0}activateForeignGalaxy(e){if(this.activeForeignGalaxy?.id===e.id)return!1;for(;this.foreignGalaxyTier.group.children.length>0;)this.foreignGalaxyTier.group.remove(this.foreignGalaxyTier.group.children[0]);this.foreignGalaxyTier.materials.length=0,this.foreignGalaxyTier.baseOpacities.length=0;for(let e of this.foreignOwnedGeos)e.dispose();for(let e of this.foreignOwnedMats)e.dispose();this.foreignOwnedGeos.length=0,this.foreignOwnedMats.length=0,this.foreignDiskMats.length=0,this.foreignDiskBaseOpacities.length=0,this.landmarks=this.landmarks.filter(e=>!e.isForeignInterior),this.activeForeignGalaxy=e,this.foreignGalaxyTier.originLy=[e.posLy[0],e.posLy[1],e.posLy[2]];let t=a(`foreign_interior_${e.id}`),n=_n(t),r=new ne(e.tiltRad[0],e.tiltRad[1],e.tiltRad[2]),i=new G,o=Math.max(8,e.diameterLy/1e3*.5),s=Math.hypot(e.posLy[0],e.posLy[1],e.posLy[2])>25e6,c=e.diameterLy/1e3*1.24,l=e.specialStyle??g(e.name,e.id);if(l===`cigar_m82`){let n=new H;n.rotation.set(e.tiltRad[0],e.tiltRad[1],e.tiltRad[2]);let r=new Ge(c*.96,c*1.22);this.foreignOwnedGeos.push(r);for(let e=0;e<2;e++){let i=wn(t%997*.37+e*17.3);this.foreignOwnedMats.push(i);let a=new q(r,i);a.rotation.y=e===0?0:Math.PI*.5,a.frustumCulled=!1,a.renderOrder=1,n.add(a),this.foreignDiskMats.push(i),this.foreignDiskBaseOpacities.push(s?.9:.36)}let i=new Ge(c*1.22,c*.96);this.foreignOwnedGeos.push(i);let a=$(xn.irregular,t%997*.37,e.coreColor,e.armColor,this.galaxyDetailTex,!0,Sn.cigar_m82);this.foreignOwnedMats.push(a);let o=new q(i,a);o.frustumCulled=!1,o.renderOrder=1;let l=new q(this.sharedGalPlane,a);l.scale.set(c*1.22,1,c*.62),l.frustumCulled=!1,l.renderOrder=1,n.add(o,l),this.foreignGalaxyTier.group.add(n),this.foreignDiskMats.push(a),this.foreignDiskBaseOpacities.push(s?.94:.38)}else if(l===`centaurus_a`){let n=new H;n.rotation.set(e.tiltRad[0],e.tiltRad[1],e.tiltRad[2]);let r=new Ge(c*1.02,c*.96);this.foreignOwnedGeos.push(r);for(let t=0;t<2;t++){let i=Tn(e.coreColor,[.96,.78,.46]);this.foreignOwnedMats.push(i);let a=new q(r,i);a.rotation.y=t===0?0:Math.PI*.5,a.frustumCulled=!1,a.renderOrder=1,n.add(a),this.foreignDiskMats.push(i),this.foreignDiskBaseOpacities.push(s?.84:.28)}let i=new Ge(c*1.08,c*1.08);this.foreignOwnedGeos.push(i);let a=$(xn.elliptical,t%997*.37,e.coreColor,e.armColor,this.galaxyDetailTex,!0,Sn.centaurus_a);this.foreignOwnedMats.push(a);let o=new q(i,a);o.frustumCulled=!1,o.renderOrder=1;let l=$(xn.sombrero,(t+13)%997*.37,e.coreColor,e.armColor,this.galaxyDetailTex,!0);this.foreignOwnedMats.push(l);let u=new q(this.sharedGalPlane,l);u.scale.setScalar(c*.96),u.rotation.z=.14,u.frustumCulled=!1,u.renderOrder=1,n.add(o,u),this.foreignGalaxyTier.group.add(n),this.foreignDiskMats.push(a,l),this.foreignDiskBaseOpacities.push(s?.94:.36,s?.86:.28)}else if(e.morphology===`sombrero`&&!l){let n=new H;n.rotation.set(e.tiltRad[0],e.tiltRad[1],e.tiltRad[2]);let r=new Ge(c*.98,c*.7);this.foreignOwnedGeos.push(r);for(let t=0;t<2;t++){let i=Tn(e.coreColor,[.96,.78,.46]);this.foreignOwnedMats.push(i);let a=new q(r,i);a.rotation.y=t===0?0:Math.PI*.5,a.frustumCulled=!1,a.renderOrder=1,n.add(a),this.foreignDiskMats.push(i),this.foreignDiskBaseOpacities.push(s?.88:.28)}let i=$(xn.sombrero,t%997*.37,e.coreColor,e.armColor,this.galaxyDetailTex,!0);this.foreignOwnedMats.push(i);let a=new q(this.sharedGalPlane,i);a.scale.setScalar(c*1.14),a.frustumCulled=!1,a.renderOrder=1,n.add(a),this.foreignGalaxyTier.group.add(n),this.foreignDiskMats.push(i),this.foreignDiskBaseOpacities.push(s?.92:.32)}else if(e.morphology===`polar_ring`&&!l){let n=new H;n.rotation.set(e.tiltRad[0],e.tiltRad[1],e.tiltRad[2]);let r=$(xn.lenticular,t%997*.37,e.coreColor,[.92,.8,.6],this.galaxyDetailTex),i=$(xn.polar_ring,(t+17)%997*.37,e.coreColor,e.armColor,this.galaxyDetailTex);this.foreignOwnedMats.push(r,i);let a=new q(this.sharedGalPlane,r);a.scale.setScalar(c*.72),a.frustumCulled=!1,a.renderOrder=1;let o=new q(this.sharedGalPlane,i);o.scale.setScalar(c*1.18),o.rotation.x=Math.PI*.46,o.rotation.z=.14,o.frustumCulled=!1,o.renderOrder=1,n.add(a,o),this.foreignGalaxyTier.group.add(n),this.foreignDiskMats.push(r,i),this.foreignDiskBaseOpacities.push(s?.9:.3,s?.92:.32)}else{let n=l?Sn[l]:0,r=l===`black_eye`||e.morphology===`dust_lane_elliptical`,i=$(xn[e.morphology]??3,t%997*.37,e.coreColor,e.armColor,this.galaxyDetailTex,r,n);this.foreignOwnedMats.push(i);let a=new q(this.sharedGalPlane,i);a.scale.setScalar(c*(l?1.18:1)),a.rotation.set(e.tiltRad[0],e.tiltRad[1],e.tiltRad[2]),a.frustumCulled=!1,a.renderOrder=1,this.foreignGalaxyTier.group.add(a),this.foreignDiskMats.push(i),this.foreignDiskBaseOpacities.push(s?.92:r?.42:.3)}let u=c*(l?1.18:1)*.5,d=(e,t,n)=>{i.set(e*u,n,-t*u)},f=()=>n()+n()-1,p=3400,m=new Float32Array(p*3),h=new Float32Array(p*3),_=new Float32Array(p);for(let t=0;t<p;t++){let a=.5,o=!1;if(l===`whirlpool`){if(t<p*.16){let e=n()**1.6*.18,t=n()*2-1,r=n()*Math.PI*2,i=Math.sqrt(Math.max(0,1-t*t));d(.58+e*i*Math.cos(r)/1.05,.2+e*i*Math.sin(r)/1.28,e*t*u*.35),a=.92}else if(t<p*.22){let e=n();d(.16+.42*e+f()*.03,.32+-.12*e+Math.sin(e*Math.PI)*.08+f()*.035,f()*u*.025),a=.25+.55*e}else if(t<p*.4){let e=n()**1.65*.52,t=n()*Math.PI*2;d(-.1+Math.cos(t)*e,-.04+Math.sin(t)*e,f()*u*(.045*Math.exp(-e*3)+.015)),a=Math.exp(-e*4.2)}else{let e=t%2,r=.06+n()**.85*.64,i=e*Math.PI+Math.log(Math.max(.04,r))*2.625+f()*(.24+r*.24);d(-.1+Math.cos(i)*r,-.04+Math.sin(i)*r,f()*u*.025),a=Math.exp(-r*3.8)}}else if(l===`cartwheel`){if(t<p*.22){let e=t>p*.11?.24+f()*.045:n()**1.65*.16,r=n()*Math.PI*2;d(Math.cos(r)*e,Math.sin(r)*e,f()*u*.04),a=.92}else if(t<p*.42){let e=t%7,r=n(),i=.24+r*.48,o=(e*Math.PI*2+i*4.8)/7+f()*.13;d(Math.cos(o)*i,Math.sin(o)*i,f()*u*.025),a=.65*(1-r)}else{let e=.72+f()*.075,t=n()*Math.PI*2;d(.05+Math.cos(t)*e,-.03+Math.sin(t)*e,f()*u*.025),a=.1}}else if(l===`hoags_object`){if(t<p*.24){let e=n()**1.75*.18,t=n()*2-1,r=n()*Math.PI*2,i=Math.sqrt(Math.max(0,1-t*t));d(e*i*Math.cos(r),e*i*Math.sin(r),e*t*u*.68),a=.96}else{let e=.68+f()*.068,t=n()*Math.PI*2;d(Math.cos(t)*e,Math.sin(t)*e,f()*u*.02),a=.08}}else if(l===`tadpole`){if(t<p*.56){let e=t<p*.2,r=n()**.95*.3,i=e?n()*Math.PI*2:t%2*Math.PI+Math.log(Math.max(.03,r))*2.25+f()*.38;d(-.5+Math.cos(i)*r,.06+Math.sin(i)*r,f()*u*.03),a=Math.exp(-r*5.2)}else{let e=n();d(-.42+e*1.34,.02-.14*e+.07*Math.sin(e*4.2)+f()*(.038+e*.042),f()*u*.022),a=.1}}else if(l===`cigar_m82`){let e=c*.58;if(t<p*.62){let t=f()*e*.92,n=f()*e*.14*Math.exp(-Math.abs(t)/Math.max(1,e*.55)),r=f()*e*.2;i.set(t,n,r),a=.72}else{let r=t%2==0?1:-1,a=.08+n()**.85*.88,s=(.12+a*.34)*e,l=n()*Math.PI*2,u=n()**.65*s;i.set(Math.cos(l)*u,r*a*c*.54,Math.sin(l)*u),o=!0}}else if(l===`centaurus_a`){let e=c*.48,t=n()**1.55*e,r=n()*2-1,o=n()*Math.PI*2,s=Math.sqrt(Math.max(0,1-r*r));i.set(t*s*Math.cos(o)*1.05,t*r*.92,t*s*Math.sin(o)*.96),a=.88}else if(l===`antennae`){if(t<p*.48){let e=t%2==0?1:-1,r=e>0?-.1:.09,i=e>0?.08:-.1,o=n()**1.25*.26,s=n()*Math.PI*2;d(r+Math.cos(s)*o,i+Math.sin(s)*o,f()*u*.045),a=Math.exp(-o/.11)}else{let e=t%2==0?1:-1,r=n(),i=e>0?-.75+r*2.95:-.75+Math.PI+r*2.95,o=e>0?-.08:.1,s=e>0?.3:-.28,c=.52+f()*.055,l=e>0?1/.86:1/.88;d(o+Math.cos(i)*c*l,s+Math.sin(i)*c/1.02,f()*u*.025),a=.14}}else if(l===`arp_273`){if(t<p*.16){let e=n()**1.55*.34,t=n()*Math.PI*2;d(-.02+Math.cos(t)*e,.24+Math.sin(t)*e,f()*u*.032),a=Math.exp(-e*5)}else if(t<p*.62){let e=t%2,r=.06+n()**.82*.44,i=e*Math.PI+Math.log(Math.max(.035,r))*2.15+f()*(.34+r*.32),o=r*(1+.22*Math.sin(i-.8));d(-.02+Math.cos(i)*o,.24+Math.sin(i)*o,f()*u*.024),a=Math.exp(-r*4.5)}else if(t<p*.74){let e=-.35+n()*(Math.PI+.7),t=.44+.08*Math.sin(e+.6)+f()*.048;d(-.02+Math.cos(e)*t,.24+Math.sin(e)*t,f()*u*.022),a=.14}else if(t<p*.96){let e=f()*.25,t=f()*.062,n=e*.88+t*.47,r=-e*.47+t*.88;d(.06+n,-.52+r,f()*u*.024),a=.55+.42*Math.exp(-Math.abs(e)*6.5)}else{let e=-.44+n()*.48;d(.02-e*.08+Math.sin(e*5)*.03+f()*.035,e,f()*u*.02),a=.3}}else if(l===`black_eye`){if(t<p*.34){let e=n()**1.65*.34,t=n()*Math.PI*2;d(Math.cos(t)*e/.94,Math.sin(t)*e/1.24,f()*u*.04),a=.92}else{let e=t%2,r=.14+n()**.85*.68,i=e*Math.PI+Math.log(Math.max(.05,r))*2.8+f()*.55;d(Math.cos(i)*r/.94,Math.sin(i)*r/1.24,f()*u*.025),a=Math.exp(-r*2.8)}}else if(l===`mice`){if(t<p*.28){let e=n()**1.5*.18,t=n()*Math.PI*2;d(-.16+Math.cos(t)*e*.78,.06+Math.sin(t)*e,f()*u*.03),a=.86}else if(t<p*.52){let e=Math.hypot(-.58,.74),t=-.58/e,r=.74/e,i=.05+n()*.76,o=f()*(.038+i*.048)+.025*Math.sin(i*3.5);d(-.16+t*i-r*o,.06+r*i+t*o,f()*u*.022),a=.16}else if(t<p*.76){let e=n()**1.35*.22,r=t%2*Math.PI+Math.log(Math.max(.03,e))*1.9+f()*.48;d(.18+Math.cos(r)*e,-.1+Math.sin(r)*e,f()*u*.03),a=Math.exp(-e*5)}else{let e=Math.hypot(.68,-.58),t=.68/e,r=-.58/e,i=.05+n()*.74,o=.09*Math.sin(i*3.2)+f()*(.044+i*.062);d(.18+t*i-r*o,-.1+r*i+t*o,f()*u*.022),a=.16}}else if(l===`shell_ngc474`){if(t<p*.42){let e=n()**1.65*.3,t=n()*Math.PI*2;d(Math.cos(t)*e,Math.sin(t)*e,f()*u*.05),a=.94}else{let e=[.36,.5,.64,.77,.88][t%5],n=[.5,-2.4,1.35,-1.15,2.65][t%5]+f()*1.15,r=e+f()*.032;d(Math.cos(n)*r,Math.sin(n)*r,f()*u*.03),a=.35+.55*Math.exp(-e*1.4)}}else if(l===`mayalls_object`){if(t<p*.6){let e=n()*Math.PI*2,t=.34+f()*.05;d(-.22+Math.cos(e)*t,-.02+Math.sin(e)*t/1.48,f()*u*.025),a=.2}else{let e=f()*.3,t=f()*.055;d(.36+e*.92-t*.39,.08+e*.39+t*.92,f()*u*.025),a=.88}}else if(l===`stephans_quintet`){let e=[[-.4,-.34,.22],[-.04,.05,.16],[.11,-.02,.19],[.44,.3,.18],[.38,-.44,.14]];if(t<p*.9){let r=t%5,[i,o,s]=e[r],c=n()**1.35*s,l=n()*Math.PI*2;d(i+Math.cos(l)*c,o+Math.sin(l)*c*(r===0?.74:1),f()*u*.03),a=r===0?.22:.78}else{let e=-.22+n()*.54;d(.21+Math.sin(e*5.8)*.05+f()*.032,e,f()*u*.022),a=.15}}else if(e.morphology===`sombrero`){if(t<p*.55){let e=n()**1.55*u*.78,t=n()*2-1,r=n()*Math.PI*2,o=Math.sqrt(Math.max(0,1-t*t));i.set(e*o*Math.cos(r),e*t*.56,e*o*Math.sin(r)),a=.92}else{let e=u*(.64+n()*.26),t=n()*Math.PI*2;i.set(Math.cos(t)*e,f()*u*.032,Math.sin(t)*e),a=.28}}else if(e.morphology===`polar_ring`){if(t<p*.48){let e=n()**1.5*u*.6,t=n()*Math.PI*2;i.set(Math.cos(t)*e,f()*u*(.12*Math.exp(-e/(u*.3))+.025),Math.sin(t)*e),a=.88}else{let e=u*(.72+f()*.12),t=n()*Math.PI*2;i.set(Math.cos(t)*e,Math.sin(t)*e*.96,f()*u*.05),a=.14}}else if(e.morphology===`interacting`){if(t<p*.4){let e=n()**.95*.46,r=t%2*Math.PI+Math.log(Math.max(.04,e))*1.9+f()*.52;d(-.24+Math.cos(r)*e,-.06+Math.sin(r)*e,f()*u*.04),a=Math.exp(-e*4.5)}else if(t<p*.72){let e=n()**.95*.36,r=t%2*Math.PI-Math.log(Math.max(.04,e))*1.6+f()*.52;d(.28+Math.cos(r)*e,.14+Math.sin(r)*e,f()*u*.04),a=Math.exp(-e*5)}else{let e=n();if(t%2==0)d(-.24+.52*e+f()*.06,-.06+.2*e-Math.sin(e*Math.PI)*.06+f()*.06,f()*u*.03);else{let n=(t%4==1?1:-1)>0?.5+e*2.2:Math.PI+.5+e*2.2,r=.36+e*.5;d(Math.cos(n)*r,Math.sin(n)*r,f()*u*.035)}a=.16}}else if(e.morphology===`lenticular`){let e=n()**1.55*.85,t=n()*Math.PI*2,r=.24*Math.exp(-e/.32)+.03;d(Math.cos(t)*e*1.05,Math.sin(t)*e*.86,f()*u*r),a=.72+.25*Math.exp(-e/.4)}else if(e.morphology===`elliptical`||e.morphology===`shell_elliptical`||e.morphology===`dust_lane_elliptical`||e.morphology===`quasar_blazar`||e.morphology===`radio_jet_galaxy`||e.morphology===`ultra_diffuse`){if(e.morphology===`radio_jet_galaxy`&&t>=p*.72){let e=t%2==0?1:-1,r=n();d(e*(.14+r*.68),f()*(.04+r*.14),f()*u*.05),a=.18}else{let t=n()**(e.morphology===`ultra_diffuse`?.95:1.65)*u*.86,r=n()*2-1,o=n()*Math.PI*2,s=Math.sqrt(Math.max(0,1-r*r));i.set(t*s*Math.cos(o)*1.12,t*r*.76,t*s*Math.sin(o)*.9),a=e.morphology===`quasar_blazar`?.42:.88}}else if(e.morphology===`ring`||e.morphology===`hoag_ring`||e.morphology===`double_ring`||e.morphology===`spoked_cartwheel`||e.morphology===`theta_barred_ring`){if(t<p*.26){let e=n()**1.8*.22,t=n()*2-1,r=n()*Math.PI*2,i=Math.sqrt(Math.max(0,1-t*t));d(e*i*Math.cos(r),e*i*Math.sin(r),e*t*u*.42),a=.95}else if(e.morphology===`double_ring`&&t<p*.54){let e=.36+f()*.06,t=n()*Math.PI*2;d(Math.cos(t)*e,Math.sin(t)*e,f()*u*.03),a=.52}else{let t=(e.morphology===`double_ring`||e.morphology===`spoked_cartwheel`?.72:.64)+f()*.09,r=n()*Math.PI*2;d(Math.cos(r)*t,Math.sin(r)*t,f()*u*.03),a=.14}}else if(e.morphology===`triple_merger`){let e=[[-.26,.16],[.26,.12],[.02,-.28]][t%3],r=n()**1.15*.34,i=n()*Math.PI*2;d(e[0]+Math.cos(i)*r,e[1]+Math.sin(i)*r,f()*u*.05),a=Math.exp(-r*5)}else if(e.morphology===`jellyfish_galaxy`||e.morphology===`tidal_tail_tadpole`){if(t<p*.56){let t=e.morphology===`jellyfish_galaxy`?-.28:-.42,r=e.morphology===`jellyfish_galaxy`?.18:.06,i=n()**1.1*.28,o=n()*Math.PI*2;d(t+Math.cos(o)*i,r+Math.sin(o)*i,f()*u*.04),a=Math.exp(-i*5.5)}else{let r=n();if(e.morphology===`jellyfish_galaxy`){let e=(t%5-2)*.075;d(-.22+r*.85+e*.5,.14-r*.82+e*.5,f()*u*.03)}else{let e=-.34+r*1.18;d(e,.06-(e+.42)*.14+Math.sin((e+.42)*3.8)*.075+f()*.04,f()*u*.03)}a=.15}}else if(e.morphology===`warped_edge_disk`||e.morphology===`starburst_cigar`||e.morphology===`x_shaped_bulge`||e.morphology===`chain_galaxy`){let r=(n()*2-1)*.84;d(r,e.morphology===`warped_edge_disk`?.22*Math.sin(r*3.15)*Math.min(1,Math.abs(r)*1.3)+f()*.06:e.morphology===`chain_galaxy`?Math.sin(r*3.4)*.16+f()*.07:e.morphology===`starburst_cigar`&&t>=p*.62?(n()*2-1)*.72:f()*.1,f()*u*.04),a=e.morphology===`chain_galaxy`?.24:Math.exp(-Math.abs(r)*2.6)}else if(e.morphology===`irregular`||e.morphology===`blue_compact_dwarf`||e.morphology===`green_bean_agn`){let e=n()**.85*u*.82,t=n()*2-1,r=n()*Math.PI*2,o=Math.sqrt(Math.max(0,1-t*t));i.set(e*o*Math.cos(r)*1.2,e*t*.34,e*o*Math.sin(r)),a=n()*.45}else{let r=t<p*.24,i=!r&&t<p*.46;if(r){let e=n()**1.75*.22,t=n()*2-1,r=n()*Math.PI*2,i=Math.sqrt(Math.max(0,1-t*t));d(e*i*Math.cos(r)*1.18,e*i*Math.sin(r)*.88,e*t*u*.42),a=.95}else if(i||e.morphology===`flocculent_spiral`){let e=.08+n()**.92*.78,t=n()*Math.PI*2;d(Math.cos(t)*e,Math.sin(t)*e,f()*u*.035),a=Math.exp(-e*2.8)}else{let r=e.morphology===`grand_spiral`,i=e.morphology===`barred_spiral`,o=e.morphology===`compact_spiral`,s=e.morphology===`one_armed_spiral`?1:e.morphology===`three_arm_spiral`?3:e.morphology===`multi_arm_pinwheel`?6:i?4:2,c=e.morphology===`multi_arm_pinwheel`?7.8:e.morphology===`three_arm_spiral`?5.6:r?5.35:i?4.35:o?3.25:4.95,l=t%s,p=.08+n()**.82*.78,m=r?.3+p*.26:.48+p*.34,h=l*Math.PI*2/s+c*.5*Math.log(Math.max(.04,p))+f()*m;d(Math.cos(h)*p,Math.sin(h)*p,f()*u*.03),a=Math.exp(-p*3)}}i.applyEuler(r),m[t*3]=i.x,m[t*3+1]=i.y,m[t*3+2]=i.z;let s=n()>.958&&a<.5;o?(h[t*3]=1,h[t*3+1]=.22+n()*.22,h[t*3+2]=.34+n()*.16,_[t]=7.5+n()*9):s?(h[t*3]=1,h[t*3+1]=.42,h[t*3+2]=.72,_[t]=9.5+n()*7):(h[t*3]=e.armColor[0]+(e.coreColor[0]-e.armColor[0])*a,h[t*3+1]=e.armColor[1]+(e.coreColor[1]-e.armColor[1])*a,h[t*3+2]=e.armColor[2]+(e.coreColor[2]-e.armColor[2])*a,_[t]=4.6+n()**2.1*10.5)}let v=new W;v.setAttribute(`position`,new U(m,3)),v.setAttribute(`aColor`,new U(h,3)),v.setAttribute(`aSize`,new U(_,1)),this.foreignOwnedGeos.push(v);let y=yn(11.8,this.pixelRatio);this.foreignOwnedMats.push(y);let b=new ze(v,y);b.frustumCulled=!1,b.renderOrder=2,this.foreignGalaxyTier.group.add(b),this.foreignGalaxyTier.materials.push(y),this.foreignGalaxyTier.baseOpacities.push(.76);let x=1700;this.foreignUnlabeledPos=new Float64Array(x*3),this.foreignUnlabeledSpec=new Uint8Array(x);for(let t=0;t<x;t++){let n=t*2;this.foreignUnlabeledPos[t*3]=e.posLy[0]+m[n*3]*1e3,this.foreignUnlabeledPos[t*3+1]=e.posLy[1]+m[n*3+1]*1e3,this.foreignUnlabeledPos[t*3+2]=e.posLy[2]+m[n*3+2]*1e3;let r=h[n*3],i=h[n*3+2];this.foreignUnlabeledSpec[t]=i>.86&&r<.76?0:i>.78?1:i>.65?3:4}let S=L(e.id,e.name,e.diameterLy,e.morphology),C=l===`arp_273`?[-.02,.24]:l===`whirlpool`?[-.1,-.04]:l===`tadpole`?[-.5,.06]:l===`mice`?[-.16,.06]:l===`mayalls_object`?[-.22,-.02]:null,w=C?C[0]*u*1e3:0,T=C?-C[1]*u*1e3:0;for(let t of S){let n=C?.65:1;i.set(w+t.offsetLy[0]*n,t.offsetLy[1],T+t.offsetLy[2]*n).applyEuler(r);let a=[e.posLy[0]+i.x,e.posLy[1]+i.y,e.posLy[2]+i.z];if(t.kind===`nebula`){let e=Cn[t.nebulaMorphology??`emission`]??0,n=En(t.seed*.73,t.primaryColor??[.96,.36,.64],t.secondaryColor??[.34,.72,1],e);this.foreignOwnedMats.push(n);let a=new q(this.sharedNebulaSphere,n),s=new G(i.x/1e3,i.y/1e3,i.z/1e3);a.position.copy(s);let c=t.nebulaRadiusLy?Math.max(.75,Math.min(3.8,t.nebulaRadiusLy/1e3*1.45)):Math.max(.85,o*.05),l=(t.seed>>>0)%997,u=.8+l*17%100*.0052,d=.76+l*31%100*.0046,f=.8+l*53%100*.005,p=e===1||e===5||e===10||e===14||e===15||e===18||e===20||e===24||e===26||e===34||e===37||e===38||e===40||e===45;e===0||e===4||e===6||e===16||e===27||e===30||e===33||e===35||e===44?a.scale.set(c*1.24*u,c*.86*d,c*1.04*f):e===8||e===15||e===41?a.scale.set(c*1.26*u,c*.88*d,c*.88*f):e===18||e===24||e===38||e===45?a.scale.set(c*.86*u,c*1.28*d,c*.86*f):a.scale.set(c*u,c*d,c*f),a.rotation.set(p?(l%7-3)*.09:r.x+l*.37%2.4-1.2,r.y+l*.71%(Math.PI*2),p?(l%9-4)*.07:r.z+l*.29%2.2-1.1),a.frustumCulled=!0,a.renderOrder=2,this.foreignGalaxyTier.group.add(a),this.foreignGalaxyTier.materials.push(n),this.foreignGalaxyTier.baseOpacities.push(.95);let m=e===4?24:18,h=new Float32Array(m*3),g=new Float32Array(m*3),_=new Float32Array(m),v=_n(t.seed^5351875);for(let t=0;t<m;t++){let n=v()**.72*c*.62,r=v()*Math.PI*2,i=v()*2-1,a=Math.sqrt(Math.max(0,1-i*i));h[t*3]=s.x+n*a*Math.cos(r),h[t*3+1]=s.y+n*i,h[t*3+2]=s.z+n*a*Math.sin(r);let o=e===4||v()>.32;g[t*3]=o?.8:1,g[t*3+1]=o?.92:.88,g[t*3+2]=o?1:.72,_[t]=t<3?20+v()*10:8+v()*9.5}let y=new W;y.setAttribute(`position`,new U(h,3)),y.setAttribute(`aColor`,new U(g,3)),y.setAttribute(`aSize`,new U(_,1)),this.foreignOwnedGeos.push(y);let b=yn(14,this.pixelRatio);this.foreignOwnedMats.push(b);let x=new ze(y,b);x.frustumCulled=!1,x.renderOrder=3,this.foreignGalaxyTier.group.add(x),this.foreignGalaxyTier.materials.push(b),this.foreignGalaxyTier.baseOpacities.push(.92)}let s=t.kind===`black_hole`,c=t.kind===`nebula`,l=c?Math.max(1350,Math.min(5200,(t.nebulaRadiusLy?Math.max(750,Math.min(3800,t.nebulaRadiusLy*1.45)):Math.max(850,o*50))*2.15)):Math.max(1400,e.diameterLy*.03),u={id:t.id,name:t.name,subtitle:t.subtitle,kind:s?`black_hole`:c?`nebula`:`star`,source:t.id.includes(`_star_`)?`generated`:`built-in`,distanceLy:Math.hypot(a[0],a[1],a[2]),posLy:a,spectralClass:t.spectralClass,starRank:t.starRank??(s?`black_hole`:`main_sequence`),nebulaMorphology:t.nebulaMorphology,nebulaRadiusLy:t.nebulaRadiusLy??(c?Math.max(400,e.diameterLy*.025):void 0),primaryColor:t.primaryColor,secondaryColor:t.secondaryColor,description:t.description,seed:t.seed};this.landmarks.push({id:`foreign_${t.id}`,name:t.name,posLy:a,minDistLy:120,maxDistLy:Math.max(115e3,e.diameterLy*1.45),focusDistLy:l,kind:s?`black_hole`:c?`nebula`:`star`,explorableSeed:c?void 0:t.seed,explorableSpectral:t.spectralClass,explorableGalaxy:e.name,starRank:u.starRank,subtitle:t.subtitle,description:t.description,catalogRecord:u,isForeignInterior:!0})}return this.rebuildLandmarkBuffer(),!0}ensureCatalogObject(e){if(e.landmarkId){let t=this.landmarks.find(t=>t.id===e.landmarkId);if(t)return t.catalogRecord=e,t.subtitle=e.subtitle,t.description=e.description,t}let t=this.landmarks.find(t=>t.id===`dyn_${e.id}`||t.id===`cosmic_${e.id}`);if(t)return t.catalogRecord=e,t;let n=`dyn_${e.id}`,r=_n(e.seed);if(e.kind===`galaxy`){let t=e.galaxyDiameterLy??11e4,i=e.galaxyMorphology??`spiral`,a=e.galaxySpecial??g(e.name,e.id,e.aliases),o=i===`sombrero`||a===`cigar_m82`||a===`centaurus_a`,s=!(!a||o),c=e.galaxyTiltRad??[o?.08:s?.14:(r()-.5)*1.6,o?.18:s?(r()-.5)*.45:r()*Math.PI,o?-.06:s?.08:(r()-.5)*.5],l=e.primaryColor??[1,.84,.56],u=e.secondaryColor??[.44,.72,1];Math.hypot(e.posLy[0],e.posLy[1],e.posLy[2])<6e8&&this.spawnGalaxyAssembly(this.localGroupTier,{posLy:e.posLy,diameterLy:t,kind:i,specialStyle:a,tiltRad:c,coreColor:l,armColor:u,seed:e.seed%997*.37,hasJet:e.hasJet}),this.foreignGalaxies.push({id:e.id,name:e.name,posLy:e.posLy,diameterLy:t,morphology:i,specialStyle:a,tiltRad:c,coreColor:l,armColor:u});let d={id:n,name:e.name,posLy:e.posLy,minDistLy:Math.max(4e4,t*.45),maxDistLy:Math.max(8e7,e.distanceLy*8),focusDistLy:Math.max(t*1.9,95e3),kind:`galaxy`,galaxyId:e.id,subtitle:e.subtitle,description:e.description,catalogRecord:e,isDynamic:!0};return this.landmarks.push(d),this.dynamicLandmarkIds.add(n),this.rebuildLandmarkBuffer(),d}if(e.kind===`nebula`){let t=Math.min(120,Math.max(12,e.nebulaRadiusLy??24)),r=Cn[e.nebulaMorphology??`emission`]??0,i=e.primaryColor??[.96,.38,.62],a=e.secondaryColor??[.34,.78,1],o=En(e.seed*.13,i,a,r);this.ownedMaterials.push(o);let s=new q(this.sharedNebulaSphere,o);s.position.set(e.posLy[0],e.posLy[1],e.posLy[2]),s.scale.setScalar(t),s.rotation.set(.18,e.seed*.43%(Math.PI*2),-.12),s.frustumCulled=!1,s.renderOrder=2,this.interstellarTier.group.add(s),this.interstellarTier.materials.push(o),this.interstellarTier.baseOpacities.push(.95);let c={id:n,name:e.name,posLy:e.posLy,minDistLy:Math.max(.5,t*.2),maxDistLy:Math.max(2e4,e.distanceLy*6),focusDistLy:Math.max(10,t*2.55),kind:`nebula`,subtitle:e.subtitle,description:e.description,catalogRecord:e,isDynamic:!0};return this.landmarks.push(c),this.dynamicLandmarkIds.add(n),this.rebuildLandmarkBuffer(),c}if(e.kind===`cluster`){let t=/open/i.test(e.subtitle),i=t?18:65,a=t?240:480,o=new Float32Array(a*3),s=new Float32Array(a*3),c=new Float32Array(a),l=e.primaryColor??[1,.9,.72],u=e.secondaryColor??[.64,.84,1];for(let n=0;n<a;n++){let a=Math.max(.015,r()),d=Math.min(1,a**(t?.55:1.75)),f=d*i,p=r()*2-1,m=Math.sqrt(Math.max(0,1-p*p)),h=r()*Math.PI*2;o[n*3]=e.posLy[0]+f*m*Math.cos(h),o[n*3+1]=e.posLy[1]+f*p,o[n*3+2]=e.posLy[2]+f*m*Math.sin(h);let g=r()<.25?.65+r()*.35:r()*.45;s[n*3]=l[0]*(1-g)+u[0]*g,s[n*3+1]=l[1]*(1-g)+u[1]*g,s[n*3+2]=l[2]*(1-g)+u[2]*g,c[n]=n<12?22+r()*14:6+(1-d)*14+r()*8}this.addPoints(this.interstellarTier,o,s,c,18,.96,2);let d=new Float32Array([(e.posLy[0]-v)/1e3,e.posLy[1]/1e3,e.posLy[2]/1e3]);this.addPoints(this.milkyWayTier,d,new Float32Array(l),new Float32Array([36]),18,.96,3);let f={id:n,name:e.name,posLy:e.posLy,minDistLy:Math.max(4,i*.25),maxDistLy:Math.max(12e4,e.distanceLy*10),focusDistLy:i*2.2,kind:`cluster`,subtitle:e.subtitle,description:e.description,catalogRecord:e,isDynamic:!0};return this.landmarks.push(f),this.dynamicLandmarkIds.add(n),this.rebuildLandmarkBuffer(),f}let i=new Float32Array(e.posLy),a=e.primaryColor??(e.kind===`black_hole`?[1,.64,.26]:e.kind===`pulsar`?[.55,.92,1]:e.spectralClass===`O`||e.spectralClass===`B`?[.68,.84,1]:e.spectralClass===`M`?[1,.48,.3]:[1,.88,.62]),o=new Float32Array(a),s=new Float32Array([e.starRank===`hypergiant`?36:28]);this.addPoints(this.interstellarTier,i,o,s,18,.98,2);let c=new Float32Array([(e.posLy[0]-v)/1e3,e.posLy[1]/1e3,e.posLy[2]/1e3]);this.addPoints(this.milkyWayTier,c,o,new Float32Array([32]),18,.98,3);let l={id:n,name:e.name,posLy:e.posLy,minDistLy:.25,maxDistLy:Math.max(12e4,e.distanceLy*14),focusDistLy:Math.max(2.5,Math.min(1200,Math.max(8,e.distanceLy*.12))),kind:e.kind===`black_hole`?`black_hole`:`star`,explorableSeed:e.seed,explorableSpectral:e.spectralClass??`G`,explorableGalaxy:`Milky Way`,starRank:e.starRank,subtitle:e.subtitle,description:e.description,catalogRecord:e,isDynamic:!0,isSecret:e.id.startsWith(`secret_`)};return this.landmarks.push(l),this.dynamicLandmarkIds.add(n),this.rebuildLandmarkBuffer(),l}syncTier(e,t,n,r,i,a){let o=a>.004;if(e.group.visible=o,!o)return;let s=e.originLy[0]-t,c=e.originLy[1]-n,l=e.originLy[2]-r;e.group.position.set(s*i,c*i,l*i),e.group.scale.setScalar(e.unitLy*i);for(let t=0;t<e.materials.length;t++)e.materials[t].uniforms.uOpacity.value=e.baseOpacities[t]*a}update(e,t,n,r,i,o=!0){if(!e||i<55e-5)return this.root.visible=!1,{skyDomeOpacity:1,glPerLy:1};this.root.visible=!0;let s=gn/Math.max(1e-5,i),c=Math.hypot(t,n,r),l=Math.max(i,c),u=1-Q(4.5,16,c),d=1-Q(7e4,14e4,c),f=vn(i,.004,.028,2.5,16)*u,p=vn(i,o?.065:8e-4,o?.65:.06,6500,46e3)*d,m=Math.hypot(t-v,n,r),h=null,g=1/0;for(let e=0;e<this.foreignGalaxies.length;e++){let i=this.foreignGalaxies[e],a=t-i.posLy[0],o=n-i.posLy[1],s=r-i.posLy[2],c=a*a+o*o+s*s;c<g&&(g=c,h=i)}let _=h===null?1/0:Math.sqrt(g),y=h!==null&&_<Math.max(h.diameterLy*3.6,44e4)&&_<Math.min(c*.85,m*.85);if(y&&h)this.activateForeignGalaxy(h);else if(this.activeForeignGalaxy){let e=t-this.activeForeignGalaxy.posLy[0],i=n-this.activeForeignGalaxy.posLy[1],a=r-this.activeForeignGalaxy.posLy[2],o=Math.max(this.activeForeignGalaxy.diameterLy*6.5,95e4);(e*e+i*i+a*a>o*o||c<3e4)&&(this.activeForeignGalaxy=null)}let x=1-Q(22e6,65e6,c),S=vn(i,1400,18e3,18e6,68e6)*x,C=1-Q(68e7,14e8,c),w=vn(i,y?14e3:85e3,y?58e3:38e4,14e7,68e7)*C,E=y?Math.max(w,.34*Q(2500,32e3,i)*C):w;if(c>16e7&&i<95e7){let e=null,i=3844e14;for(let o=0;o<T.length;o++){let s=T[o];if(s.isVoid)continue;let c=t-s.posLy[0],l=n-s.posLy[1],u=r-s.posLy[2],d=c*c+l*l+u*u,f=Math.max(s.radiusLy*2.4,24e7);d<f*f&&d<i&&(i=d,e={key:`mapped_${s.id}`,name:s.name,posLy:s.posLy,radiusLy:s.radiusLy,seed:a(`sc_${s.id}`)})}if(!e&&this.unlabeledClusterPos.length>0){let a=this.unlabeledClusterPos.length/3,o=-1;for(let e=0;e<a;e++){let a=t-this.unlabeledClusterPos[e*3],s=n-this.unlabeledClusterPos[e*3+1],c=r-this.unlabeledClusterPos[e*3+2],l=a*a+s*s+c*c;l<i&&(i=l,o=e)}if(o>=0){let t=b(o);e={key:t.clusterKey,name:t.name,posLy:[this.unlabeledClusterPos[o*3],this.unlabeledClusterPos[o*3+1],this.unlabeledClusterPos[o*3+2]],radiusLy:11e7,seed:t.seed}}}e&&this.activateSuperclusterInterior(e)}let D=0;if(this.activeSupercluster){let e=this.activeSupercluster,a=Math.hypot(t-e.posLy[0],n-e.posLy[1],r-e.posLy[2]),o=1-Q(Math.max(e.radiusLy*2.8,34e7),Math.max(e.radiusLy*5.8,12e8),a);D=vn(i,14e3,9e4,68e7,24e8)*o}let O=0,k=0,A=!1;if(this.activeForeignGalaxy){let e=this.activeForeignGalaxy;A=Math.hypot(e.posLy[0],e.posLy[1],e.posLy[2])>25e6;let a=Math.hypot(t-e.posLy[0],n-e.posLy[1],r-e.posLy[2]),o=A?Math.max(e.diameterLy*12,22e5):26e4,s=A?Math.max(e.diameterLy*26,6e6):54e4,c=1-Q(Math.max(e.diameterLy*2.4,A?22e5:26e4),Math.max(e.diameterLy*5,A?65e5:54e4),a);O=vn(i,.002,.08,26e4,56e4)*c,k=Q(24e3,78e3,i)*(1-Q(o,s,i))*c}let j=A&&k>.01?E*Math.max(0,1-k):E,N=1-Q(18e8,36e8,c),P=vn(i,6e6,28e6,14e8,6e9)*N,F=vn(i,32e7,16e8,15e10,4e11),I=Q(Math.log10(24e8),Math.log10(11e9),Math.log10(Math.max(1,i))),L=Q(Math.log10(6e9),Math.log10(38e9),Math.log10(Math.max(1,l)))*I;this.cmbMat.uniforms.uOuterMode.value=Q(M*.85,M*1.18,l);let R=l>=465e8?0:1;this.cmbMat.side!==R&&(this.cmbMat.side=R,this.cmbMat.needsUpdate=!0),this.syncTier(this.oortTier,t,n,r,s,f),this.syncTier(this.interstellarTier,t,n,r,s,p);let ee=c>6500&&!y?vn(i,.25,2,2200,12e3)*d:0;if(S<=.004&&ee>.01&&this.mwStarMat){this.syncTier(this.milkyWayTier,t,n,r,s,.005);for(let e=0;e<this.milkyWayTier.materials.length;e++){let t=this.milkyWayTier.materials[e];t.uniforms.uOpacity.value=t===this.mwStarMat?.58*ee:0}}else this.syncTier(this.milkyWayTier,t,n,r,s,S);this.syncTier(this.localGroupTier,t,n,r,s,j),this.syncTier(this.activeClusterTier,t,n,r,s,D);let z=Math.max(O,k);if(this.syncTier(this.foreignGalaxyTier,t,n,r,s,z),z>.004){for(let e=0;e<this.foreignGalaxyTier.materials.length;e++)this.foreignGalaxyTier.materials[e].uniforms.uOpacity.value=this.foreignGalaxyTier.baseOpacities[e]*O;for(let e=0;e<this.foreignDiskMats.length;e++)this.foreignDiskMats[e].uniforms.uOpacity.value=this.foreignDiskBaseOpacities[e]*k}if(this.syncTier(this.laniakeaTier,t,n,r,s,P),this.syncTier(this.universeWebTier,t,n,r,s,F),this.syncTier(this.cmbTier,t,n,r,s,L),this.pinnedProximityStar&&i>.05&&i<9e4){let e=this.pinnedProximityStar.posLy,i=this.pinnedBeaconPosAttr.array;i[0]=(e[0]-t)*s,i[1]=(e[1]-n)*s,i[2]=(e[2]-r)*s,this.pinnedBeaconPosAttr.needsUpdate=!0,this.pinnedBeaconMat.uniforms.uOpacity.value=.96,this.pinnedBeaconPoints.visible=!0}else this.pinnedBeaconPoints.visible=!1;let B=Q(Math.log10(3500),Math.log10(75e3),Math.log10(Math.max(1,i)));return{skyDomeOpacity:y?.14:1-B*.9,glPerLy:s}}findNearestUnlabeledStarOnScreen(e,t,n,r,i,a,o,s,c,l,u=46){if(c<.25||c>12e4)return null;let d=Math.hypot(a,o,s),f=Math.max(.4,c*.06),p=Math.max(c*4.2,60),m=f*f,h=p*p,g=null,_=-1,v=1/0,y=0,b=0,x=u,C=0,w=0,T=0,E=0,D=3,O=(d,f,p)=>{let S=p.length;for(let O=0;O<S;O++){let S=f[O*3],k=f[O*3+1],A=f[O*3+2],j=S-a,M=k-o,N=A-s,P=j*j+M*M+N*N;if(P<m||P>h)continue;let F=Math.sqrt(P);if(Z.set(j*l,M*l,N*l).project(e),Z.z<=-1||Z.z>=1)continue;let I=(Z.x*.5+.5)*r,L=(-Z.y*.5+.5)*i,R=Math.hypot(I-t,L-n);if(R>u)continue;let ee=R+Math.abs(Math.log10(Math.max(.5,F)/Math.max(.5,c)))*14;ee<v&&(v=ee,g=d,_=O,y=I,b=L,x=R,C=F,w=S,T=k,E=A,D=p[O])}};if(this.activeForeignGalaxy&&this.foreignUnlabeledSpec.length>0?O(`foreign`,this.foreignUnlabeledPos,this.foreignUnlabeledSpec):(c<14e3&&d<14e3&&O(`local`,this.localUnlabeledPos,this.localUnlabeledSpec),(c>900||d>5500)&&O(`mw`,this.mwUnlabeledPos,this.mwUnlabeledSpec)),!g||_<0)return null;let k=this.activeForeignGalaxy?.name??`Milky Way`,A=S(g,_,D,g===`foreign`?k:void 0);return{starKey:A.starKey,name:A.name,posLy:[w,T,E],seed:A.seed,spectral:A.spectral,galaxyName:g===`foreign`?k:`Milky Way`,focusDistLy:g===`local`?2.6:16,screenX:y,screenY:b,distPx:x,distLy:C}}findNearestUnlabeledGalaxyOnScreen(e,t,n,r,i,a,o,s,c,l,u=52){if(c<9e4||c>65e7)return null;let d=Math.max(8e4,c*.06),f=Math.max(c*4.5,45e6),p=null,m=1/0,h=0,g=0,_=u,v=0,y=this.activeClusterGalaxies.length>0?[this.unlabeledGalaxies,this.activeClusterGalaxies]:[this.unlabeledGalaxies];for(let b of y)for(let y=0;y<b.length;y++){let x=b[y],S=x.posLy[0]-a,C=x.posLy[1]-o,w=x.posLy[2]-s,T=Math.hypot(S,C,w);if(T<d||T>f||(Z.set(S*l,C*l,w*l).project(e),Z.z<=-1||Z.z>=1))continue;let E=(Z.x*.5+.5)*r,D=(-Z.y*.5+.5)*i,O=Math.hypot(E-t,D-n);if(O>u)continue;let k=O+Math.abs(Math.log10(Math.max(1e5,T)/Math.max(1e5,c)))*14;k<m&&(m=k,p=x,h=E,g=D,_=O,v=T)}if(!p)return null;let b=p,x=E(b.poolTag,b.idx,b.kindIdx);return{galaxyId:x.galaxyId,name:x.name,posLy:b.posLy,diameterLy:b.diameterLy,morphology:x.morphology,tiltRad:b.tiltRad,coreColor:b.coreColor,armColor:b.armColor,focusDistLy:Math.max(b.diameterLy*2,14e4),screenX:h,screenY:g,distPx:_,distLy:v}}findNearestUnlabeledClusterOnScreen(e,t,n,r,i,a,o,s,c,l,u=54){if(c<18e7||c>48e9)return null;let d=this.unlabeledClusterPos.length/3;if(d===0)return null;let f=Math.max(12e7,c*.08),p=Math.max(c*4.2,24e8),m=-1,h=1/0,g=0,_=0,v=u,y=0,x=0,S=0,C=0;for(let b=0;b<d;b++){let d=this.unlabeledClusterPos[b*3],w=this.unlabeledClusterPos[b*3+1],T=this.unlabeledClusterPos[b*3+2],E=d-a,D=w-o,O=T-s,k=Math.hypot(E,D,O);if(k<f||k>p||(Z.set(E*l,D*l,O*l).project(e),Z.z<=-1||Z.z>=1))continue;let A=(Z.x*.5+.5)*r,j=(-Z.y*.5+.5)*i,M=Math.hypot(A-t,j-n);if(M>u)continue;let N=M+Math.abs(Math.log10(Math.max(1e8,k)/Math.max(1e8,c)))*14;N<h&&(h=N,m=b,g=A,_=j,v=M,y=k,x=d,S=w,C=T)}if(m<0)return null;let w=b(m);return{clusterKey:w.clusterKey,name:w.name,posLy:[x,S,C],radiusLy:11e7,seed:w.seed,focusDistLy:115e6,screenX:g,screenY:_,distPx:v,distLy:y}}projectLandmarks(e,t,n,r,i,a,o,s,c,l){if(!e||a<.18){if(this.landmarksWereVisible){for(let e=0;e<this.landmarkBuffer.length;e++)this.landmarkBuffer[e].visible=!1,this.landmarkBuffer[e].opacity=0;this.landmarksWereVisible=!1,this.activeProxStarSlots.length=0,this.activeProxGalSlots.length=0,this.activeProxClusterSlots.length=0}return this.landmarkBuffer}this.landmarksWereVisible=!0;let u=this.landmarks.length;this.landmarkDistSq.length<u&&(this.landmarkDistSq=new Float64Array(u+32),this.landmarkPrio=new Uint8Array(u+32)),this.landmarkOrder.length=u;for(let e=0;e<u;e++){this.landmarkOrder[e]=e;let t=this.landmarks[e];this.landmarkPrio[e]=t.isDynamic?0:t.nativeSystemId||t.kind===`galaxy`||t.kind===`horizon`?1:t.isSecret?2:t.id.startsWith(`cosmic_mw_gen_`)||t.id.startsWith(`cosmic_mwgen_`)?4:3;let a=t.posLy[0]-n,o=t.posLy[1]-r,s=t.posLy[2]-i;this.landmarkDistSq[e]=a*a+o*o+s*s}let d=this.landmarkPrio,f=this.landmarkDistSq;this.landmarkOrder.sort((e,t)=>{let n=d[e]-d[t];return n===0?f[e]-f[t]:n});let p=this.placedScratch;p.length=0;for(let e=0;e<u;e++){let u=this.landmarkOrder[e],d=this.landmarks[u],m=this.landmarkBuffer[u];if(!m)continue;if(d.isProximitySlot||d.nativeSystemId&&d.nativeSystemId===l&&a<1.2){m.visible=!1,m.opacity=0;continue}let h=f[u];if(d.isForeignInterior&&h>676e8){m.visible=!1,m.opacity=0;continue}if(!d.isForeignInterior&&(d.kind===`star`||d.kind===`nebula`)){let e=Math.max(d.maxDistLy*1.4,18e4);if(h>e*e){m.visible=!1,m.opacity=0;continue}}let g=d.isDynamic?vn(a,.15,.4,d.maxDistLy*.85,d.maxDistLy*1.6):vn(a,d.minDistLy*.72,d.minDistLy*1.4,d.maxDistLy*.65,d.maxDistLy*1.25);if(g<.04){m.visible=!1,m.opacity=0;continue}let _=(d.posLy[0]-n)*o,v=(d.posLy[1]-r)*o,y=(d.posLy[2]-i)*o;Z.set(_,v,y).project(t);let b=Z.z>-1&&Z.z<1,x=(Z.x*.5+.5)*s,S=(-Z.y*.5+.5)*c,C=x>28&&x<s-28&&S>56&&S<c-118;if(!b||!C){m.visible=!1,m.opacity=0;continue}let w=!1;for(let e=0;e<p.length;e++)if(Math.abs(p[e].x-x)<115&&Math.abs(p[e].y-S)<26){w=!0;break}w||p.length>=24?(m.visible=!1,m.opacity=0):(p.push({x,y:S}),m.x=x,m.y=S,m.visible=!0,m.opacity=g*.92)}let m=this.activeForeignGalaxy?.id??``,h=this.lastProxRefDistLy>0?Math.max(a/this.lastProxRefDistLy,this.lastProxRefDistLy/Math.max(1e-6,a)):2,g=this.proxTick%8==0||h>1.18||m!==this.lastProxForeignId;return this.proxTick++,g&&(this.lastProxRefDistLy=a,this.lastProxForeignId=m),this.projectProximityStars(t,n,r,i,a,o,s,c,p,g),this.projectProximityGalaxies(t,n,r,i,a,o,s,c,p,g),this.projectProximitySuperclusters(t,n,r,i,a,o,s,c,p,g),this.landmarkBuffer}projectProximityStars(e,t,n,r,i,a,o,s,c,l){if(this.proximitySlotIndices.length===0)return;let u=null;if(this.pinnedProximityStar&&this.pinnedProximitySlotId&&i<95e3){let i=this.pinnedProximityStar;u=i.starKey;let l=this.landmarks.findIndex(e=>e.id===this.pinnedProximitySlotId);if(l>=0){this.applyStarToSlot(this.pinnedProximitySlotId,i);let u=this.landmarkBuffer[l],d=(i.posLy[0]-t)*a,f=(i.posLy[1]-n)*a,p=(i.posLy[2]-r)*a;Z.set(d,f,p).project(e);let m=(Z.x*.5+.5)*o,h=(-Z.y*.5+.5)*s;Z.z>-1&&Z.z<1&&m>28&&m<o-28&&h>56&&h<s-118&&(c.push({x:m,y:h}),u.x=m,u.y=h,u.visible=!0,u.opacity=.96)}}let d=this.activeForeignGalaxy?48e3:42e3;if(i>=d||i<.45){this.activeProxStarSlots.length=0;return}let f=Q(Math.log10(.45),Math.log10(1.2),Math.log10(i))*(1-Q(Math.log10(d*.48),Math.log10(d),Math.log10(i)));if(f<.04){this.activeProxStarSlots.length=0;return}let p=Math.hypot(t,n,r);if(!this.activeForeignGalaxy&&p>12e4){this.activeProxStarSlots.length=0;return}let m=Math.max(.8,i*.12),h=Math.max(i*2.4,24),g=m*m,_=h*h;if(!l&&this.activeProxStarSlots.length>0){for(let i=0;i<this.activeProxStarSlots.length;i++){let l=this.activeProxStarSlots[i],u=this.landmarks[l];if(!u||u.id===this.pinnedProximitySlotId)continue;let d=u.posLy[0]-t,p=u.posLy[1]-n,m=u.posLy[2]-r,v=d*d+p*p+m*m;if(v<g||v>_||(Z.set(d*a,p*a,m*a).project(e),Z.z<=-1||Z.z>=1))continue;let y=(Z.x*.5+.5)*o,b=(-Z.y*.5+.5)*s;if(y<46||y>o-46||b<66||b>s-126)continue;let x=!1;for(let e=0;e<c.length;e++)if(Math.abs(c[e].x-y)<126&&Math.abs(c[e].y-b)<30){x=!0;break}if(x)continue;let S=this.landmarkBuffer[l],C=1-Q(h*.55,h,Math.sqrt(v));c.push({x:y,y:b}),S.x=y,S.y=b,S.visible=!0,S.opacity=Math.max(.28,Math.min(.86,f*(.45+.55*C)*.88))}return}let v=o*.5,y=s*.5,b=Math.hypot(v,y),x=this.proxCandidates;x.length=0;let C=(c,l,u)=>{let d=u.length;for(let f=0;f<d;f++){let d=l[f*3],p=l[f*3+1],m=l[f*3+2],h=d-t,S=p-n,C=m-r,w=h*h+S*S+C*C;if(w<g||w>_||(Z.set(h*a,S*a,C*a).project(e),Z.z<=-1||Z.z>=1))continue;let T=(Z.x*.5+.5)*o,E=(-Z.y*.5+.5)*s;if(T<46||T>o-46||E<66||E>s-126)continue;let D=Math.sqrt(w),O=Math.hypot(T-v,E-y)/Math.max(1,b),k=Math.abs(Math.log10(D/Math.max(1,i))),A=O*1.15+k*.85;x.push({pool:c,idx:f,x:d,y:p,z:m,sx:T,sy:E,distLy:D,score:A,spec:u[f]})}};if(this.activeForeignGalaxy&&this.foreignUnlabeledSpec.length>0?C(`foreign`,this.foreignUnlabeledPos,this.foreignUnlabeledSpec):(i<9500&&p<13e3&&C(`local`,this.localUnlabeledPos,this.localUnlabeledSpec),(i>1200||p>5500)&&C(`mw`,this.mwUnlabeledPos,this.mwUnlabeledSpec)),this.activeProxStarSlots.length=0,x.length===0)return;x.sort((e,t)=>e.score-t.score);let w=this.activeForeignGalaxy?.name??`Milky Way`,T=0,E=Math.min(this.proximitySlotIndices.length,14),D=0;for(let e=0;e<x.length&&D<E;e++){let t=x[e],n=!1;for(let e=0;e<c.length;e++)if(Math.abs(c[e].x-t.sx)<126&&Math.abs(c[e].y-t.sy)<30){n=!0;break}if(n)continue;let r=S(t.pool,t.idx,t.spec,t.pool===`foreign`?w:void 0);if(u&&r.starKey===u)continue;for(;T<this.proximitySlotIndices.length&&this.landmarks[this.proximitySlotIndices[T]].id===this.pinnedProximitySlotId;)T++;if(T>=this.proximitySlotIndices.length)break;let i=this.proximitySlotIndices[T++],a=this.landmarks[i].id;this.applyStarToSlot(a,{starKey:r.starKey,name:r.name,posLy:[t.x,t.y,t.z],seed:r.seed,spectral:r.spectral,galaxyName:t.pool===`foreign`?w:`Milky Way`,focusDistLy:t.pool===`local`?2.6:16});let o=this.landmarkBuffer[i],s=1-Q(h*.55,h,t.distLy);c.push({x:t.sx,y:t.sy}),o.x=t.sx,o.y=t.sy,o.visible=!0,o.opacity=Math.max(.28,Math.min(.86,f*(.45+.55*s)*.88)),this.activeProxStarSlots.push(i),D++}}projectProximityGalaxies(e,t,n,r,i,a,o,s,c,l){if(this.proximityGalaxySlotIndices.length===0)return;let u=null;if(this.pinnedProximityGalaxy&&this.pinnedGalaxySlotId&&i>=65e3&&i<=62e7){let i=this.pinnedProximityGalaxy;u=i.id;let l=this.landmarks.findIndex(e=>e.id===this.pinnedGalaxySlotId);if(l>=0){this.applyGalaxyToSlot(this.pinnedGalaxySlotId,i,Math.max(i.diameterLy*2,14e4));let u=this.landmarkBuffer[l],d=(i.posLy[0]-t)*a,f=(i.posLy[1]-n)*a,p=(i.posLy[2]-r)*a;Z.set(d,f,p).project(e);let m=(Z.x*.5+.5)*o,h=(-Z.y*.5+.5)*s;Z.z>-1&&Z.z<1&&m>28&&m<o-28&&h>56&&h<s-118&&(c.push({x:m,y:h}),u.x=m,u.y=h,u.visible=!0,u.opacity=.96)}}if(i<14e4||i>48e7){this.activeProxGalSlots.length=0;return}let d=Q(Math.log10(14e4),Math.log10(42e4),Math.log10(i))*(1-Q(Math.log10(16e7),Math.log10(48e7),Math.log10(i)));if(d<.04){this.activeProxGalSlots.length=0;return}let f=Math.max(12e4,i*.14),p=Math.max(i*2.8,18e6),m=f*f,h=p*p;if(!l&&this.activeProxGalSlots.length>0){for(let i=0;i<this.activeProxGalSlots.length;i++){let l=this.activeProxGalSlots[i],u=this.landmarks[l];if(!u||u.id===this.pinnedGalaxySlotId)continue;let f=u.posLy[0]-t,g=u.posLy[1]-n,_=u.posLy[2]-r,v=f*f+g*g+_*_;if(v<m||v>h||(Z.set(f*a,g*a,_*a).project(e),Z.z<=-1||Z.z>=1))continue;let y=(Z.x*.5+.5)*o,b=(-Z.y*.5+.5)*s;if(y<48||y>o-48||b<66||b>s-126)continue;let x=!1;for(let e=0;e<c.length;e++)if(Math.abs(c[e].x-y)<130&&Math.abs(c[e].y-b)<30){x=!0;break}if(x)continue;let S=this.landmarkBuffer[l],C=1-Q(p*.55,p,Math.sqrt(v));c.push({x:y,y:b}),S.x=y,S.y=b,S.visible=!0,S.opacity=Math.max(.28,Math.min(.86,d*(.45+.55*C)*.88))}return}let g=o*.5,_=s*.5,v=Math.hypot(g,_),y=this.proxGalCandidates;y.length=0;let b=c=>{for(let l=0;l<c.length;l++){let u=c[l],d=u.posLy[0]-t,f=u.posLy[1]-n,p=u.posLy[2]-r,b=d*d+f*f+p*p;if(b<m||b>h||(Z.set(d*a,f*a,p*a).project(e),Z.z<=-1||Z.z>=1))continue;let x=(Z.x*.5+.5)*o,S=(-Z.y*.5+.5)*s;if(x<48||x>o-48||S<66||S>s-126)continue;let C=Math.sqrt(b),w=Math.hypot(x-g,S-_)/Math.max(1,v),T=Math.abs(Math.log10(C/Math.max(1,i)));y.push({item:u,sx:x,sy:S,distLy:C,score:w*1.15+T*.85})}};if(b(this.unlabeledGalaxies),this.activeClusterGalaxies.length>0&&b(this.activeClusterGalaxies),this.activeProxGalSlots.length=0,y.length===0)return;y.sort((e,t)=>e.score-t.score);let x=0,S=0,C=Math.min(this.proximityGalaxySlotIndices.length,10);for(let e=0;e<y.length&&S<C;e++){let t=y[e],n=!1;for(let e=0;e<c.length;e++)if(Math.abs(c[e].x-t.sx)<130&&Math.abs(c[e].y-t.sy)<30){n=!0;break}if(n)continue;let r=E(t.item.poolTag,t.item.idx,t.item.kindIdx);if(u&&r.galaxyId===u)continue;for(;x<this.proximityGalaxySlotIndices.length&&this.landmarks[this.proximityGalaxySlotIndices[x]].id===this.pinnedGalaxySlotId;)x++;if(x>=this.proximityGalaxySlotIndices.length)break;let i=this.proximityGalaxySlotIndices[x++],a=this.landmarks[i].id,o={id:r.galaxyId,name:r.name,posLy:t.item.posLy,diameterLy:t.item.diameterLy,morphology:r.morphology,tiltRad:t.item.tiltRad,coreColor:t.item.coreColor,armColor:t.item.armColor};this.applyGalaxyToSlot(a,o,Math.max(t.item.diameterLy*2,14e4));let s=this.landmarkBuffer[i],l=1-Q(p*.55,p,t.distLy);c.push({x:t.sx,y:t.sy}),s.x=t.sx,s.y=t.sy,s.visible=!0,s.opacity=Math.max(.28,Math.min(.86,d*(.45+.55*l)*.88)),this.activeProxGalSlots.push(i),S++}}projectProximitySuperclusters(e,t,n,r,i,a,o,s,c,l){if(this.proximityClusterSlotIndices.length===0)return;let u=null;if(this.pinnedProximityCluster&&this.pinnedClusterSlotId&&i>=6e7&&i<=52e9){let i=this.pinnedProximityCluster;u=i.clusterKey;let l=this.landmarks.findIndex(e=>e.id===this.pinnedClusterSlotId);if(l>=0){this.applyClusterToSlot(this.pinnedClusterSlotId,i);let u=this.landmarkBuffer[l],d=(i.posLy[0]-t)*a,f=(i.posLy[1]-n)*a,p=(i.posLy[2]-r)*a;Z.set(d,f,p).project(e);let m=(Z.x*.5+.5)*o,h=(-Z.y*.5+.5)*s;Z.z>-1&&Z.z<1&&m>28&&m<o-28&&h>56&&h<s-118&&(c.push({x:m,y:h}),u.x=m,u.y=h,u.visible=!0,u.opacity=.96)}}if(i<24e7||i>42e9){this.activeProxClusterSlots.length=0;return}let d=Q(Math.log10(24e7),Math.log10(65e7),Math.log10(i))*(1-Q(Math.log10(18e9),Math.log10(42e9),Math.log10(i)));if(d<.04){this.activeProxClusterSlots.length=0;return}let f=this.unlabeledClusterPos.length/3;if(f===0)return;let p=Math.max(18e7,i*.16),m=Math.max(i*2.8,36e8),h=p*p,g=m*m;if(!l&&this.activeProxClusterSlots.length>0){for(let i=0;i<this.activeProxClusterSlots.length;i++){let l=this.activeProxClusterSlots[i],u=this.landmarks[l];if(!u||u.id===this.pinnedClusterSlotId)continue;let f=u.posLy[0]-t,p=u.posLy[1]-n,_=u.posLy[2]-r,v=f*f+p*p+_*_;if(v<h||v>g||(Z.set(f*a,p*a,_*a).project(e),Z.z<=-1||Z.z>=1))continue;let y=(Z.x*.5+.5)*o,b=(-Z.y*.5+.5)*s;if(y<54||y>o-54||b<66||b>s-126)continue;let x=!1;for(let e=0;e<c.length;e++)if(Math.abs(c[e].x-y)<142&&Math.abs(c[e].y-b)<32){x=!0;break}if(x)continue;let S=this.landmarkBuffer[l],C=1-Q(m*.55,m,Math.sqrt(v));c.push({x:y,y:b}),S.x=y,S.y=b,S.visible=!0,S.opacity=Math.max(.28,Math.min(.86,d*(.45+.55*C)*.88))}return}let _=o*.5,v=s*.5,y=Math.hypot(_,v),x=this.proxClusterCandidates;x.length=0;for(let c=0;c<f;c++){let l=this.unlabeledClusterPos[c*3],u=this.unlabeledClusterPos[c*3+1],d=this.unlabeledClusterPos[c*3+2],f=l-t,p=u-n,m=d-r,b=f*f+p*p+m*m;if(b<h||b>g||(Z.set(f*a,p*a,m*a).project(e),Z.z<=-1||Z.z>=1))continue;let S=(Z.x*.5+.5)*o,C=(-Z.y*.5+.5)*s;if(S<54||S>o-54||C<66||C>s-126)continue;let w=Math.sqrt(b),T=Math.hypot(S-_,C-v)/Math.max(1,y),E=Math.abs(Math.log10(w/Math.max(1,i)));x.push({idx:c,x:l,y:u,z:d,sx:S,sy:C,distLy:w,score:T*1.15+E*.85})}if(this.activeProxClusterSlots.length=0,x.length===0)return;x.sort((e,t)=>e.score-t.score);let S=0,C=0,w=Math.min(this.proximityClusterSlotIndices.length,7);for(let e=0;e<x.length&&C<w;e++){let t=x[e],n=!1;for(let e=0;e<c.length;e++)if(Math.abs(c[e].x-t.sx)<142&&Math.abs(c[e].y-t.sy)<32){n=!0;break}if(n)continue;let r=b(t.idx);if(u&&r.clusterKey===u)continue;for(;S<this.proximityClusterSlotIndices.length&&this.landmarks[this.proximityClusterSlotIndices[S]].id===this.pinnedClusterSlotId;)S++;if(S>=this.proximityClusterSlotIndices.length)break;let i=this.proximityClusterSlotIndices[S++],a=this.landmarks[i].id;this.applyClusterToSlot(a,{clusterKey:r.clusterKey,name:r.name,posLy:[t.x,t.y,t.z],radiusLy:11e7,seed:r.seed,focusDistLy:115e6});let o=this.landmarkBuffer[i],s=1-Q(m*.55,m,t.distLy);c.push({x:t.sx,y:t.sy}),o.x=t.sx,o.y=t.sy,o.visible=!0,o.opacity=Math.max(.28,Math.min(.86,d*(.45+.55*s)*.88)),this.activeProxClusterSlots.push(i),C++}}findExactUnlabeledStarOrPlanet(e,t=`all`,n=6){let r=x(e),a=l(e);if(a.compact.length<2)return[];if(!this.unlabeledStarExactIndex||!this.unlabeledStarPrefixIndex){let e=new Map,t=new Map,n=(n,r,a,o)=>{let s=Math.floor(r.length/3);for(let c=0;c<s;c++){let s=S(n,c,a[c]??3),l=x(s.name),u={name:s.name,seed:s.seed,spectral:s.spectral,posLy:[r[c*3],r[c*3+1],r[c*3+2]],galaxyName:o,starKey:s.starKey},d=e.get(l);d||(d=[],e.set(l,d)),d.push(u);let f=i(s.name);if(f.length>=3){let e=f.slice(0,3),n=t.get(e);n||(n=[],t.set(e,n)),n.length<2500&&n.push(u)}}};n(`local`,this.localUnlabeledPos,this.localUnlabeledSpec,`Milky Way · Local Neighborhood`),n(`mw`,this.mwUnlabeledPos,this.mwUnlabeledSpec,`Milky Way`),this.unlabeledStarExactIndex=e,this.unlabeledStarPrefixIndex=t}let o=[],s=new Set,u=e=>{if(e)for(let t of e)s.has(t.starKey)||(s.add(t.starKey),o.push(t))};u(this.unlabeledStarExactIndex.get(r));let d=r.replace(/\s+(?:i|ii|iii|iv|v|vi|vii|viii|ix|x)$/i,``);d!==r&&d.length>=2&&u(this.unlabeledStarExactIndex.get(d));let f=[],p=new Set;for(let e of o){let n=y(e,r,t);for(let e of n)p.has(e.id)||(p.add(e.id),f.push(e))}if(f.length<n&&a.compact.length>=3){let o=i(d),l=(o.length>=3?o:a.compact).slice(0,3),u=this.unlabeledStarPrefixIndex.get(l)??[],m=[];for(let e=0;e<u.length;e++){let t=u[e];if(s.has(t.starKey))continue;let n=c(a,A(t.name));n>=145&&m.push({cand:t,score:n})}if(this.activeForeignGalaxy&&this.foreignUnlabeledPos.length>0){let e=Math.floor(this.foreignUnlabeledPos.length/3),t=this.activeForeignGalaxy.name;for(let n=0;n<e;n++){let e=S(`foreign`,n,this.foreignUnlabeledSpec[n]??3,t);if(s.has(e.starKey))continue;let i=x(e.name),o=i===r||d!==r&&i===d?260:c(a,A(e.name));o>=150&&m.push({cand:{name:e.name,seed:e.seed,spectral:e.spectral,posLy:[this.foreignUnlabeledPos[n*3],this.foreignUnlabeledPos[n*3+1],this.foreignUnlabeledPos[n*3+2]],galaxyName:t,starKey:e.starKey},score:o})}}m.sort((e,t)=>t.score-e.score);let h=Math.min(m.length,6);for(let r=0;r<h&&f.length<n;r++){let i=O(m[r].cand,e,t);for(let e of i)if(!p.has(e.rec.id)&&(p.add(e.rec.id),f.push(e.rec),f.length>=n))break}}return f}injectNasaHostStarCloud(e){if(this.nasaStarCloudInjected||e.length===0)return;this.nasaStarCloudInjected=!0;let t=e.length,n=new Float32Array(t*3),r=new Float32Array(t*3),i=new Float32Array(t*3),a=new Float32Array(t),o=new Float32Array(t);for(let s=0;s<t;s++){let t=e[s],[c,l,u]=t.posLy;n[s*3]=c,n[s*3+1]=l,n[s*3+2]=u,r[s*3]=(c-v)/1e3,r[s*3+1]=l/1e3,r[s*3+2]=u/1e3;let d=1,f=.88,p=.66;if(t.kind===`pulsar`||t.starRank===`neutron`)d=.62,f=.92,p=1;else switch(t.spectralClass){case`O`:case`B`:d=.66,f=.82,p=1;break;case`A`:d=.88,f=.93,p=1;break;case`F`:d=1,f=.96,p=.86;break;case`G`:d=1,f=.89,p=.66;break;case`K`:d=1,f=.72,p=.44;break;case`M`:d=1,f=.54,p=.34}i[s*3]=d,i[s*3+1]=f,i[s*3+2]=p;let m=Math.min(4.5,(t.planets?.length??1)*.9),h=t.starRadiusSolar&&t.starRadiusSolar>5?3.5:0;a[s]=7.5+m+h,o[s]=5.5+m*.6+h*.5}this.interstellarTier&&this.addPoints(this.interstellarTier,n,i,a,16.5,.86),this.milkyWayTier&&this.addPoints(this.milkyWayTier,r,i,o,11.5,.72)}dispose(){for(let e of this.ownedGeometries)e.dispose();for(let e of this.ownedMaterials)e.dispose();for(let e of this.ownedTextures)e.dispose();for(let e of this.foreignOwnedGeos)e.dispose();for(let e of this.foreignOwnedMats)e.dispose();for(let e of this.clusterOwnedGeos)e.dispose();for(let e of this.clusterOwnedMats)e.dispose()}},On={x:0,y:0,z:0},kn=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vNormal;
  varying vec3 vLocalPos;
  varying vec3 vRelPos;

  void main() {
    vNormal = normalize(mat3(modelMatrix) * normal);
    vLocalPos = normalize(position);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vRelPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,An=`
  precision highp float;

  uniform float uTime;
  uniform vec3 uCoreColor;
  uniform vec3 uMidColor;
  uniform vec3 uEdgeColor;
  uniform float uRankMode;

  varying vec3 vNormal;
  varying vec3 vLocalPos;
  varying vec3 vRelPos;

  #include <logdepthbuf_pars_fragment>

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = hash31(i);
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
    return mix(
      mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
      mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
      f.z
    );
  }

  float fbm3(vec3 p) {
    float v = 0.0;
    float a = 0.55;
    for (int i = 0; i < 4; i++) {
      v += a * noise3(p);
      p = p * 2.12 + vec3(4.3, -2.7, 3.1);
      a *= 0.49;
    }
    return v;
  }

  float ridged3(vec3 p) {
    float v = 0.0;
    float a = 0.58;
    for (int i = 0; i < 3; i++) {
      float n = 1.0 - abs(noise3(p) * 2.0 - 1.0);
      v += n * n * a;
      p = p * 2.16 + vec3(6.1, -3.4, 2.8);
      a *= 0.48;
    }
    return v;
  }

  vec3 acesStar(vec3 x) {
    return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(-vRelPos);
    float ndv = clamp(dot(N, V), 0.0, 1.0);

    // Mode 16: Dark Eclipse / Nebula Cradle — ash-dark or deep core with blazing flares
    if (uRankMode > 15.5) {
      vec3 drift = vec3(uTime * 0.14, -uTime * 0.10, uTime * 0.12);
      float base = fbm3(vLocalPos * 4.2 + drift);
      float flare = smoothstep(0.54, 0.92, ridged3(vLocalPos * 9.5 - drift * 1.4));
      vec3 surface = mix(uEdgeColor * 0.85, uMidColor * 1.25, smoothstep(0.28, 0.82, base));
      surface = mix(surface, uCoreColor * 2.1, flare * 0.92);
      vec3 hdr = mix(uEdgeColor * 0.9, surface * 1.18, pow(ndv, 0.36));
      hdr += uMidColor * pow(1.0 - ndv, 2.4) * (0.85 + 0.55 * flare);
      gl_FragColor = vec4(acesStar(hdr), 1.0);
      #include <logdepthbuf_fragment>
      return;
    }

    // Mode 15: Concentric Harmonic Ripple / Tachyon Wave — radiating light rings & metallic sheen
    if (uRankMode > 14.5) {
      vec3 drift = vec3(uTime * 0.18, -uTime * 0.14, uTime * 0.16);
      float wave = 0.5 + 0.5 * sin(ndv * 24.0 - uTime * 4.5 + fbm3(vLocalPos * 4.5 + drift) * 3.5);
      float ridge = ridged3(vLocalPos * 10.0 - drift * 1.2);
      vec3 surface = mix(uEdgeColor * 1.1, uMidColor * 1.35, smoothstep(0.20, 0.78, wave));
      surface = mix(surface, uCoreColor * 2.2, smoothstep(0.60, 0.95, wave * 0.65 + ridge * 0.35));
      vec3 hdr = surface * (1.05 + 0.25 * wave);
      hdr += uMidColor * pow(1.0 - ndv, 2.6) * 1.05;
      gl_FragColor = vec4(acesStar(hdr), 1.0);
      #include <logdepthbuf_fragment>
      return;
    }

    // Mode 14: Crackling Electric Storm / Bioluminescent Star — bright arcs over deep core
    if (uRankMode > 13.5) {
      vec3 drift = vec3(uTime * 0.24, -uTime * 0.19, uTime * 0.21);
      float storm = fbm3(vLocalPos * 5.2 + drift);
      float bolt = smoothstep(0.64, 0.95, ridged3(vLocalPos * 13.5 - drift * 1.6));
      vec3 surface = mix(uEdgeColor * 0.95, uMidColor * 1.25, smoothstep(0.30, 0.80, storm));
      surface = mix(surface, uCoreColor * 2.3, bolt);
      vec3 hdr = mix(uEdgeColor * 1.05, surface * 1.22, pow(ndv, 0.38));
      hdr += uMidColor * pow(1.0 - ndv, 2.7) * (0.75 + 0.65 * bolt);
      gl_FragColor = vec4(acesStar(hdr), 1.0);
      #include <logdepthbuf_fragment>
      return;
    }

    // Mode 13: Prismatic / Iridescent Shifting Spectrum — opalescent rainbow plasma
    if (uRankMode > 12.5) {
      vec3 drift = vec3(uTime * 0.14, -uTime * 0.11, uTime * 0.13);
      float sw = fbm3(vLocalPos * 4.4 + drift);
      float cr = ridged3(vLocalPos * 9.0 - drift * 1.2);
      float phase = sw * 1.6 + cr * 0.8 + uTime * 0.18;
      vec3 prism = 0.52 + 0.48 * cos(6.2831853 * (phase + vec3(0.0, 0.33, 0.67)));
      vec3 surface = mix(mix(uEdgeColor, uMidColor, sw), prism * 1.45, 0.52);
      surface = mix(surface, uCoreColor * 1.85, smoothstep(0.55, 0.92, cr) * (0.4 + 0.6 * ndv));
      vec3 hdr = mix(uEdgeColor * 1.1, surface * 1.15, pow(ndv, 0.40));
      hdr += prism * pow(1.0 - ndv, 2.8) * 0.95;
      gl_FragColor = vec4(acesStar(hdr), 1.0);
      #include <logdepthbuf_fragment>
      return;
    }

    // Mode 12: Swirling Dual-Spiral Plasma Vortex — twin hurricane plasma streams
    if (uRankMode > 11.5) {
      vec3 drift = vec3(uTime * 0.16, -uTime * 0.12, uTime * 0.14);
      float ang = atan(vLocalPos.z, vLocalPos.x) + vLocalPos.y * 5.0 + fbm3(vLocalPos * 3.4 + drift) * 3.2;
      float spiral = 0.5 + 0.5 * sin(ang * 3.0 - uTime * 1.8 + fbm3(vLocalPos * 6.0 - drift) * 3.0);
      float arc = ridged3(vLocalPos * 10.5 + drift);
      vec3 surface = mix(uEdgeColor * 1.1, uMidColor * 1.38, smoothstep(0.18, 0.72, spiral));
      surface = mix(surface, uCoreColor * 2.0, smoothstep(0.58, 0.94, spiral * 0.6 + arc * 0.4));
      vec3 hdr = mix(uEdgeColor * 1.0, surface * 1.18, pow(ndv, 0.38));
      hdr += uMidColor * pow(1.0 - ndv, 2.8) * (0.72 + 0.45 * spiral);
      gl_FragColor = vec4(acesStar(hdr), 1.0);
      #include <logdepthbuf_fragment>
      return;
    }

    // Mode 11: Ultra-Rare Rose-Magenta Pink Star — vibrant sakura-rose plasma granulation, electric magenta prominences & pearl-blush core
    if (uRankMode > 10.5) {
      vec3 drift = vec3(uTime * 0.11, -uTime * 0.08, uTime * 0.09);
      vec3 warp = vec3(
        fbm3(vLocalPos * 4.4 + drift),
        fbm3(vLocalPos * 4.4 - drift + vec3(5.3)),
        fbm3(vLocalPos * 4.4 + drift.yzx)
      );
      float gran = fbm3(vLocalPos * 6.4 + (warp - 0.5) * 0.95 + drift);
      float filaments = ridged3(vLocalPos * 12.0 - drift * 1.35);
      float swirl = clamp(gran * 0.52 + filaments * 0.48, 0.0, 1.0);
      vec3 deepRose = vec3(0.72, 0.05, 0.36);
      vec3 hotPink = vec3(1.18, 0.24, 0.68);
      vec3 sakuraCore = vec3(1.55, 0.72, 0.96);
      vec3 surface = mix(deepRose, hotPink, smoothstep(0.16, 0.62, swirl));
      surface = mix(surface, sakuraCore, smoothstep(0.56, 0.92, swirl) * (0.45 + 0.55 * ndv));
      float limb = pow(ndv, 0.44);
      vec3 hdr = mix(deepRose * 0.92, surface * 1.12, limb);
      hdr += vec3(1.15, 0.28, 0.74) * pow(1.0 - ndv, 3.0) * (0.68 + 0.32 * filaments);
      gl_FragColor = vec4(acesStar(hdr), 1.0);
      #include <logdepthbuf_fragment>
      return;
    }

    // Mode 10: Ultra-Rare Amethyst Purple Star — deep royal violet-ultraviolet plasma currents, orchid flares & luminous lavender core
    if (uRankMode > 9.5) {
      vec3 drift = vec3(uTime * 0.12, -uTime * 0.09, uTime * 0.10);
      vec3 warp = vec3(
        fbm3(vLocalPos * 4.6 + drift),
        fbm3(vLocalPos * 4.6 - drift + vec3(6.7)),
        fbm3(vLocalPos * 4.6 + drift.zxy)
      );
      float gran = fbm3(vLocalPos * 6.8 + (warp - 0.5) * 1.05 + drift);
      float arcs = ridged3(vLocalPos * 13.0 - drift * 1.45);
      float swirl = clamp(gran * 0.50 + arcs * 0.50, 0.0, 1.0);
      vec3 royalIndigo = vec3(0.24, 0.04, 0.58);
      vec3 amethyst = vec3(0.66, 0.20, 1.24);
      vec3 lavenderCore = vec3(1.12, 0.68, 1.62);
      vec3 surface = mix(royalIndigo, amethyst, smoothstep(0.16, 0.62, swirl));
      surface = mix(surface, lavenderCore, smoothstep(0.56, 0.92, swirl) * (0.42 + 0.58 * ndv));
      float limb = pow(ndv, 0.42);
      vec3 hdr = mix(royalIndigo * 0.95, surface * 1.12, limb);
      hdr += vec3(0.68, 0.26, 1.28) * pow(1.0 - ndv, 2.9) * (0.72 + 0.28 * arcs);
      gl_FragColor = vec4(acesStar(hdr), 1.0);
      #include <logdepthbuf_fragment>
      return;
    }

    // Mode 9: Ultra-Rare Strange Quark Star — hyper-dense iridescent violet-magenta-cyan strange-matter crystal plasma
    if (uRankMode > 8.5) {
      vec3 drift = vec3(uTime * 0.42, -uTime * 0.34, uTime * 0.28);
      float lattice = ridged3(vLocalPos * 12.5 + drift);
      float cells = fbm3(vLocalPos * 7.4 - drift * 0.85);
      float pulse = 0.86 + 0.14 * sin(uTime * 6.5 + lattice * 8.0);
      float phase = lattice * 1.45 + cells * 0.95 + uTime * 0.22;
      vec3 prism = 0.52 + 0.48 * cos(6.2831853 * (phase + vec3(0.0, 0.33, 0.67)));
      vec3 surface = mix(uMidColor * 1.15, prism * 1.65, 0.56);
      surface = mix(surface, uCoreColor * 2.15, smoothstep(0.58, 0.92, lattice) * (0.45 + 0.55 * ndv));
      vec3 hdr = mix(uEdgeColor * 1.35, surface * pulse * 1.32, pow(ndv, 0.32));
      hdr += mix(vec3(0.24, 0.94, 1.0), vec3(0.95, 0.32, 1.0), 0.5 + 0.5 * sin(uTime * 3.0)) * pow(1.0 - ndv, 2.8) * 0.95;
      gl_FragColor = vec4(acesStar(hdr), 1.0);
      #include <logdepthbuf_fragment>
      return;
    }

    // Mode 8: Ultra-Rare Radiant White Hole — time-reversed blinding pearlescent-cyan-gold outflow singularity
    if (uRankMode > 7.5) {
      vec3 drift = vec3(uTime * 0.28, -uTime * 0.22, uTime * 0.31);
      float ripple = 0.5 + 0.5 * sin(ndv * 20.0 - uTime * 4.8 + fbm3(vLocalPos * 5.0 + drift) * 3.2);
      float flare = ridged3(vLocalPos * 9.0 - drift * 1.4);
      vec3 surface = mix(uMidColor * 1.65, uCoreColor * 2.85, pow(ndv, 0.28));
      surface += mix(vec3(0.45, 0.96, 1.0), vec3(1.0, 0.88, 0.48), ripple) * (0.38 + 0.62 * flare);
      vec3 hdr = surface * (1.28 + 0.22 * ripple);
      hdr += mix(uEdgeColor, vec3(0.65, 0.98, 1.0), 0.5) * pow(1.0 - ndv, 2.6) * 1.15;
      gl_FragColor = vec4(acesStar(hdr), 1.0);
      #include <logdepthbuf_fragment>
      return;
    }

    // Mode 7: Ultra-Rare Abyssal Black Star — pitch-black obsidian photosphere with eerie dark-violet & crimson eclipse rim
    if (uRankMode > 6.5) {
      vec3 drift = vec3(uTime * 0.042, -uTime * 0.030, uTime * 0.036);
      vec3 warp = vec3(
        fbm3(vLocalPos * 3.2 + drift),
        fbm3(vLocalPos * 3.2 - drift + vec3(6.1)),
        fbm3(vLocalPos * 3.2 + drift.yzx)
      );
      float voidCell = fbm3(vLocalPos * 4.6 + (warp - 0.5) * 1.25 + drift);
      float cracks = ridged3(vLocalPos * 9.8 - drift * 1.45);
      // Pitch-black abyssal core that swallows light, with barely-visible obsidian-indigo shadow ripples
      vec3 abyss = vec3(0.002, 0.001, 0.004) + vec3(0.012, 0.003, 0.020) * smoothstep(0.45, 0.88, voidCell) * (1.0 - ndv * 0.65);
      // Thin smoldering dark-crimson / haunted-violet fracture veins deep inside the black sun
      float vein = smoothstep(0.80, 0.96, cracks) * (0.35 + 0.65 * (1.0 - ndv));
      vec3 veinCol = mix(uMidColor * 0.55, uCoreColor * 0.92, smoothstep(0.86, 0.98, cracks));
      // Razor-crisp inverted eclipse rim halo hugging the extreme silhouette edge
      float rimTight = pow(1.0 - ndv, 5.2);
      float rimOuter = pow(1.0 - ndv, 2.8) * (0.28 + 0.72 * cracks);
      vec3 rimCol = mix(uMidColor * 1.35, uCoreColor * 1.95, rimTight);
      vec3 hdr = abyss + veinCol * vein * 0.52 + rimCol * (rimTight * 1.45 + rimOuter * 0.24);
      gl_FragColor = vec4(acesStar(hdr), 1.0);
      #include <logdepthbuf_fragment>
      return;
    }

    // Mode 6: Carbon Asymptotic Giant (C-Type AGB) — molten ruby-ember super-granules & dark carbon-soot lanes
    if (uRankMode > 5.5) {
      vec3 drift = vec3(uTime * 0.028, -uTime * 0.018, uTime * 0.022);
      vec3 warp = vec3(
        fbm3(vLocalPos * 2.6 + drift),
        fbm3(vLocalPos * 2.6 - drift + vec3(5.2)),
        fbm3(vLocalPos * 2.6 + drift.yzx)
      );
      float soot = fbm3(vLocalPos * 3.0 + (warp - 0.5) * 1.15 + drift);
      float fissures = ridged3(vLocalPos * 7.2 - drift * 1.6);
      float darkDust = smoothstep(0.30, 0.72, soot);
      float emberGlow = smoothstep(0.46, 0.88, fissures * 0.62 + soot * 0.44);
      vec3 surface = mix(uEdgeColor * 0.22, uMidColor * 1.18, darkDust);
      surface = mix(surface, uCoreColor * 1.65, emberGlow * (0.45 + 0.55 * ndv));
      float limb = pow(ndv, 0.62);
      vec3 hdr = mix(uEdgeColor * 0.45, surface * 1.25, limb);
      hdr += uMidColor * pow(1.0 - ndv, 3.6) * 0.32;
      gl_FragColor = vec4(acesStar(hdr), 1.0);
      #include <logdepthbuf_fragment>
      return;
    }

    // Mode 5: Wolf-Rayet Star — ultra-hot wind-stripped blue-violet turbulent plasma streams
    if (uRankMode > 4.5) {
      vec3 drift = vec3(uTime * 0.18, -uTime * 0.12, uTime * 0.15);
      vec3 w = vec3(
        fbm3(vLocalPos * 4.5 + drift),
        fbm3(vLocalPos * 4.5 - drift + vec3(3.7)),
        fbm3(vLocalPos * 4.5 + drift.zxy)
      );
      float turb = fbm3(vLocalPos * 7.8 + (w - 0.5) * 1.35 + drift);
      float veins = ridged3(vLocalPos * 14.0 - drift * 1.5);
      float plasma = clamp(turb * 0.54 + veins * 0.46, 0.0, 1.0);
      vec3 surface = mix(uEdgeColor * 0.78, uMidColor * 1.38, smoothstep(0.18, 0.66, plasma));
      surface = mix(surface, uCoreColor * 1.85, smoothstep(0.50, 0.88, plasma) * (0.45 + 0.55 * ndv));
      float limb = pow(ndv, 0.36);
      vec3 hdr = mix(uEdgeColor * 1.05, surface * 1.25, limb);
      hdr += vec3(0.42, 0.82, 1.0) * pow(1.0 - ndv, 3.2) * 0.45;
      gl_FragColor = vec4(acesStar(hdr), 1.0);
      #include <logdepthbuf_fragment>
      return;
    }

    // Mode 4: Black Hole event horizon shadow + razor-sharp golden Einstein photon ring!
    if (uRankMode > 3.5) {
      float rim = pow(1.0 - ndv, 4.6);
      float razor = pow(1.0 - ndv, 11.0);
      float swirl = fbm3(vLocalPos * 5.0 + vec3(uTime * 0.25, 0.0, -uTime * 0.2));
      vec3 photon = mix(vec3(1.0, 0.56, 0.16), vec3(1.0, 0.96, 0.85), razor) * (rim * 1.45 + razor * 2.4) * (0.78 + swirl * 0.42);
      gl_FragColor = vec4(photon, 1.0);
      #include <logdepthbuf_fragment>
      return;
    }

    // Mode 3: Pulsar / Magnetar — braided magnetic crust, brilliant polar hotspots & crisp limb brilliance
    if (uRankMode > 2.5) {
      float pole = pow(abs(vLocalPos.y), 3.6);
      float veins = ridged3(vLocalPos * 11.0 + vec3(uTime * 0.14, -uTime * 0.28, uTime * 0.12));
      float micro = fbm3(vLocalPos * 18.0 - vec3(0.0, uTime * 0.35, 0.0));
      vec3 crust = mix(uEdgeColor * 0.72, uMidColor * 1.25, smoothstep(0.22, 0.74, micro * 0.6 + veins * 0.4));
      crust += uCoreColor * smoothstep(0.62, 0.92, veins) * 0.75;
      crust = mix(crust, uCoreColor * 2.1, clamp(pole * 0.92 + pow(ndv, 1.7) * 0.42, 0.0, 1.0));
      crust += vec3(0.48, 0.82, 1.0) * pow(1.0 - ndv, 3.0) * 0.55;
      gl_FragColor = vec4(acesStar(crust), 1.0);
      #include <logdepthbuf_fragment>
      return;
    }

    // Mode 2: White Dwarf / Herbig Ae/Be — luminous finely granulated incandescent photosphere
    if (uRankMode > 1.5) {
      vec3 drift = vec3(uTime * 0.09, -uTime * 0.06, uTime * 0.07);
      float fine = fbm3(vLocalPos * 16.0 + drift);
      float faculae = ridged3(vLocalPos * 22.0 - drift * 1.3);
      float limb = pow(ndv, 0.38);
      vec3 base = mix(uEdgeColor * 0.85, uMidColor * 1.35, smoothstep(0.20, 0.72, fine));
      base = mix(base, uCoreColor * 1.85, smoothstep(0.46, 0.88, fine * 0.5 + faculae * 0.5) * (0.45 + 0.55 * ndv));
      vec3 hdr = mix(uEdgeColor * 1.15, base * 1.28, limb);
      gl_FragColor = vec4(acesStar(hdr), 1.0);
      #include <logdepthbuf_fragment>
      return;
    }

    // Mode 1: Hypergiant / Supergiant — colossal boiling convective domes with dark intergranular lanes
    if (uRankMode > 0.5) {
      vec3 drift = vec3(uTime * 0.032, -uTime * 0.022, uTime * 0.026);
      vec3 warp = vec3(
        fbm3(vLocalPos * 2.4 + drift),
        fbm3(vLocalPos * 2.4 - drift + vec3(4.1)),
        fbm3(vLocalPos * 2.4 + drift.yzx)
      );
      float megaCell = fbm3(vLocalPos * 3.1 + (warp - 0.5) * 1.1 + drift);
      float plume = ridged3(vLocalPos * 6.8 - drift * 1.5);
      float darkLanes = smoothstep(0.24, 0.64, megaCell);
      float hotDomes = smoothstep(0.50, 0.88, megaCell * 0.56 + plume * 0.48);
      vec3 surface = mix(uEdgeColor * 0.34, uMidColor * 1.22, darkLanes);
      surface = mix(surface, uCoreColor * 1.72, hotDomes);
      float limb = pow(ndv, 0.58);
      vec3 hdr = mix(uEdgeColor * 0.56, surface * 1.26, limb);
      hdr += uEdgeColor * pow(1.0 - ndv, 3.6) * 0.32;
      gl_FragColor = vec4(acesStar(hdr), 1.0);
      #include <logdepthbuf_fragment>
      return;
    }

    // Mode 0: Main Sequence & Dwarf Stars — subtly animated boiling solar granulation, drifting magnetic loops, sunspots & active faculae
    vec3 drift = vec3(uTime * 0.082, -uTime * 0.052, uTime * 0.068);
    vec3 counterDrift = vec3(-uTime * 0.046, uTime * 0.064, -uTime * 0.055);
    vec3 warp = vec3(
      fbm3(vLocalPos * 4.2 + drift),
      fbm3(vLocalPos * 4.2 + counterDrift + vec3(7.3)),
      fbm3(vLocalPos * 4.2 + drift.yzx)
    );
    float superGran = fbm3(vLocalPos * 5.8 + (warp - 0.5) * 0.82 + drift);
    float fineGran = fbm3(vLocalPos * 20.5 + counterDrift * 1.9);
    float filaments = ridged3(vLocalPos * 12.5 + (warp - 0.5) * 0.92 - drift * 1.15);
    float flarePulse = 0.86 + 0.14 * sin(uTime * 0.95 + superGran * 6.2);
    float cell = clamp(superGran * 0.46 + fineGran * 0.30 + filaments * 0.28, 0.0, 1.0);

    // Subtle realistic magnetic starspots near active equatorial belts
    float eqBelt = exp(-pow(vLocalPos.y * 2.6, 2.0));
    float spotField = fbm3(vLocalPos * 4.6 + vec3(11.4, -3.2, 6.8) + drift * 0.22);
    float umbra = smoothstep(0.22, 0.14, spotField) * eqBelt;
    float penumbra = smoothstep(0.29, 0.20, spotField) * eqBelt * (1.0 - umbra);
    float faculae = smoothstep(0.65, 0.87, filaments * 0.68 + superGran * 0.42) * (0.38 + 0.62 * (1.0 - ndv)) * flarePulse;

    vec3 surface = mix(uEdgeColor * 0.72, uMidColor * 1.24, smoothstep(0.16, 0.62, cell));
    surface = mix(surface, uCoreColor * 1.75, smoothstep(0.46, 0.88, cell) * (0.45 + 0.55 * ndv));
    surface += uCoreColor * faculae * 0.66;
    // Apply sunspot umbra & penumbra cooling
    surface = mix(surface, uEdgeColor * 0.38, penumbra * 0.65);
    surface = mix(surface, uEdgeColor * 0.14, umbra * 0.88);

    // Authentic Eddington solar limb darkening + shimmering chromospheric plasma rim (zero bubble spheres!)
    float limb = pow(ndv, 0.46);
    float rimShimmer = 0.84 + 0.32 * ridged3(vLocalPos * 9.0 + drift * 1.4);
    vec3 hdr = mix(uEdgeColor * 0.62, surface * 1.24, limb);
    hdr += mix(uEdgeColor, uMidColor, 0.42) * pow(1.0 - ndv, 3.9) * 0.46 * rimShimmer;
    gl_FragColor = vec4(acesStar(hdr), 1.0);
    #include <logdepthbuf_fragment>
  }
`,jn=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vRelPos;

  void main() {
    vUv = uv;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vRelPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,Mn=`
  precision highp float;

  uniform float uTime;
  uniform vec3 uBeamColor;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vRelPos;

  #include <logdepthbuf_pars_fragment>

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(-vRelPos);
    float edgeSoft = pow(abs(dot(N, V)), 1.65);
    // vUv.y = 1 at cone apex (near pole), 0 at far outer end — smooth taper at BOTH ends so jets emerge organically!
    float along = pow(clamp(vUv.y, 0.0, 1.0), 1.35)
      * smoothstep(0.0, 0.14, vUv.y)
      * smoothstep(1.0, 0.86, vUv.y);
    float pulse = 0.82 + 0.18 * sin(vUv.y * 28.0 - uTime * 12.0);
    vec3 col = mix(uBeamColor, vec3(0.95, 0.99, 1.0), along * 0.58) * along * edgeSoft * pulse * 1.25;
    float alpha = clamp(along * edgeSoft * 0.76, 0.0, 0.85);
    gl_FragColor = vec4(col, alpha);
    #include <logdepthbuf_fragment>
  }
`,Nn=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 mvOrigin = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float scaleX = length(vec3(modelMatrix[0][0], modelMatrix[0][1], modelMatrix[0][2]));
    float scaleY = length(vec3(modelMatrix[1][0], modelMatrix[1][1], modelMatrix[1][2]));
    mvOrigin.xy += position.xy * vec2(scaleX, scaleY);
    gl_Position = projectionMatrix * mvOrigin;
    #include <logdepthbuf_vertex>
  }
`,Pn=`
  precision highp float;

  uniform vec3 uCoronaColor;
  uniform vec3 uCoreColor;
  uniform float uTime;
  uniform float uCoronaStyle;
  uniform float uFarBoost;
  uniform float uLimbRatio;
  varying vec2 vUv;

  #include <logdepthbuf_pars_fragment>

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x),
      mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    if (r >= 1.0) discard;

    float ang = atan(p.y, p.x);
    // Smooth periodic angular streamers & animated solar aurora curtains (zero seam at -PI/+PI, zero hard spheres!)
    vec2 angDir = vec2(cos(ang), sin(ang));
    float rayA = vnoise(angDir * 3.8 + vec2(uTime * 0.10, -uTime * 0.07));
    float rayB = vnoise(angDir * 8.8 - vec2(uTime * 0.17, uTime * 0.12) + vec2(4.2, 1.7));
    float radialFlow = vnoise(angDir * 5.6 + vec2(r * 3.2 - uTime * 0.24, -uTime * 0.10));
    float fineCurtain = vnoise(angDir * 14.0 + vec2(r * 4.5 - uTime * 0.36, uTime * 0.15));
    float streamers = pow(clamp(rayA * 0.52 + rayB * 0.48, 0.0, 1.0), 1.55);

    // Exact physical radius of the star disc in billboard UV space so coronal aurora resizes 1:1 with the star!
    float limbR = uLimbRatio > 0.0005 ? uLimbRatio : 0.35;
    float closeAuroraFade = (1.0 - uFarBoost) * smoothstep(0.035, 0.15, limbR);
    float rScaled = r / max(0.08, limbR * 2.85);

    // Shimmering aurora-like coronal curtains waving gracefully OUTSIDE the stellar limb
    float wavePhase = sin(ang * 5.0 + rScaled * 7.5 - uTime * 1.15) * 0.5 + 0.5;
    float wavePhase2 = sin(ang * 9.0 - rScaled * 5.8 + uTime * 0.88) * 0.5 + 0.5;
    float wavePhase3 = sin(ang * 14.0 + rScaled * 9.0 - uTime * 1.42) * 0.5 + 0.5;
    float limbEnvelope =
      smoothstep(limbR * 0.72, limbR * 1.15, r) *
      exp(-max(0.0, r - limbR * 1.06) / max(0.04, limbR * 0.95));
    float auroraBand =
      pow(clamp(fineCurtain * 0.54 + radialFlow * 0.46, 0.0, 1.0), 1.25) *
      (0.50 + 0.50 * mix(wavePhase, mix(wavePhase2, wavePhase3, 0.4), 0.5)) *
      limbEnvelope * 1.38 * closeAuroraFade;

    // Chromospheric limb shimmer hugging the exact outside edge of the star disc
    float dChromo = (r - limbR) / max(0.02, limbR * 0.28);
    float chromoLimb = exp(-dChromo * dChromo) * (0.68 + 0.42 * streamers) * closeAuroraFade;

    // Smooth boundary fade so corona & aurora dissolve cleanly to 0.0 before billboard edge
    float edgeFade = smoothstep(1.0, 0.24, r);
    edgeFade *= edgeFade;

    // Inner limb glow hugs the solid star sphere cleanly (center is naturally depth-occluded by the star!)
    float breathe = 0.93 + 0.07 * sin(uTime * 0.85 + rayA * 4.2);
    float innerCorona = exp(-r * 5.2) * 1.24 * breathe;
    float midCorona = exp(-r * 2.85) * (0.36 + streamers * 0.68 + radialFlow * 0.24);
    float outerVeil = exp(-r * 1.85) * (0.14 + streamers * 0.32);

    // Style-specific organic atmospheric radiance + iridescent coronal aurora tint
    vec3 tint = uCoronaColor;
    vec3 auroraTint = mix(uCoronaColor, vec3(0.32, 0.95, 0.82), 0.42 * wavePhase);
    auroraTint = mix(auroraTint, uCoreColor, 0.26 * wavePhase2);
    float spikeH = exp(-abs(p.y) * 32.0) * exp(-abs(p.x) * 3.6) * 0.34 * uFarBoost;
    float spikeV = exp(-abs(p.x) * 32.0) * exp(-abs(p.y) * 3.6) * 0.34 * uFarBoost;
    float farCore = exp(-r * 10.5) * 0.85 * uFarBoost;

    if (uCoronaStyle > 5.5) {
      // Strange Quark Star: iridescent violet-magenta-cyan harmonic aurora
      midCorona *= 1.05;
      auroraBand *= 1.75;
      tint = mix(vec3(0.68, 0.28, 1.0), vec3(0.18, 0.94, 1.0), wavePhase);
      auroraTint = mix(vec3(0.98, 0.28, 0.86), vec3(0.20, 0.96, 1.0), wavePhase2);
    } else if (uCoronaStyle > 4.5) {
      // Radiant White Hole: blinding pearlescent-cyan-gold outflow corona
      innerCorona *= 1.45;
      midCorona *= 1.42;
      outerVeil *= 1.55;
      auroraBand *= 1.50;
      tint = mix(vec3(0.76, 0.96, 1.0), vec3(1.0, 0.90, 0.56), wavePhase);
      auroraTint = mix(vec3(0.96, 1.0, 1.0), vec3(0.42, 0.94, 1.0), wavePhase2);
    } else if (uCoronaStyle > 3.5) {
      // Abyssal Black Star: NO blinding center glare — ONLY an eerie dark-violet & crimson eclipse halo outside the limb!
      float outsideLimb = smoothstep(limbR * 0.92, limbR * 1.12, r);
      innerCorona = 0.0;
      farCore *= 0.14;
      midCorona *= 0.42 * outsideLimb;
      outerVeil *= 0.58 * outsideLimb;
      chromoLimb *= 1.35 * outsideLimb;
      auroraBand *= 1.28 * outsideLimb;
      tint = mix(vec3(0.46, 0.06, 0.24), vec3(0.24, 0.05, 0.44), smoothstep(limbR, 0.85, r));
      auroraTint = mix(vec3(0.72, 0.09, 0.22), vec3(0.38, 0.12, 0.72), wavePhase);
      spikeH *= 0.28;
      spikeV *= 0.28;
    } else if (uCoronaStyle > 2.5) {
      // Magnetar / Pulsar: electric cyan-violet magnetospheric aurora arcs
      midCorona *= 0.92;
      outerVeil *= 0.78;
      auroraBand *= 1.48;
      auroraTint = mix(vec3(0.26, 0.92, 1.0), vec3(0.76, 0.44, 1.0), wavePhase);
    } else if (uCoronaStyle > 1.5) {
      // Carbon Giant: smoky ruby-amber circumstellar dust wisps + ember aurora filaments
      float dustAsym = 0.72 + 0.56 * vnoise(p * 3.2 + vec2(uTime * 0.05, -uTime * 0.04));
      midCorona *= 1.12 * dustAsym;
      outerVeil *= 1.35 * dustAsym;
      tint = mix(uCoronaColor, vec3(0.86, 0.22, 0.08), smoothstep(0.24, 0.78, r));
      auroraTint = mix(vec3(1.0, 0.46, 0.14), vec3(0.98, 0.20, 0.44), wavePhase);
    } else if (uCoronaStyle > 0.5) {
      // Wolf-Rayet: energetic ionized cyan-violet stellar wind streamers
      float windRays = pow(clamp(rayB * 0.65 + radialFlow * 0.35, 0.0, 1.0), 1.35);
      midCorona *= 1.18 + windRays * 0.58;
      outerVeil *= 1.28 + windRays * 0.68;
      auroraBand *= 1.55;
      tint = mix(uCoronaColor, vec3(0.36, 0.82, 1.0), smoothstep(0.22, 0.76, r));
      auroraTint = mix(vec3(0.26, 0.96, 1.0), vec3(0.72, 0.42, 1.0), wavePhase2);
    }

    vec3 col =
      (uCoreColor * (innerCorona * 0.72 + farCore + chromoLimb * 0.55) +
        tint * (innerCorona * 0.42 + midCorona + outerVeil + chromoLimb * 0.65 + spikeH + spikeV) +
        auroraTint * auroraBand * 1.18) *
      edgeFade;
    float alpha = clamp(
      (innerCorona * 0.7 + midCorona + outerVeil + chromoLimb * 0.65 + auroraBand * 0.86 + spikeH + spikeV + farCore) * edgeFade,
      0.0,
      0.94
    );
    gl_FragColor = vec4(col, alpha);
    #include <logdepthbuf_fragment>
  }
`,Fn=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vRelPos;

  void main() {
    vUv = uv;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vRelPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,In=`
  precision highp float;
  uniform float uTime;
  uniform vec3 uAuroraColor;
  uniform float uSeed;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vRelPos;

  #include <logdepthbuf_pars_fragment>

  float aHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float aNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(aHash(i), aHash(i + vec2(1.0, 0.0)), f.x),
      mix(aHash(i + vec2(0.0, 1.0)), aHash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    float ang = vUv.x * 6.2831853;
    vec2 circ = vec2(cos(ang), sin(ang));
    float h = vUv.y; // 0 = base near upper atmosphere, 1 = high wispy fade-out
    float fold1 = aNoise(circ * 3.2 + vec2(uTime * 0.22 + uSeed, -uTime * 0.14));
    float fold2 = aNoise(circ * 7.5 - vec2(uTime * 0.34, uTime * 0.21 + uSeed));
    float rays = pow(clamp(aNoise(circ * 18.0 + vec2(uTime * 0.45, h * 1.4)), 0.0, 1.0), 1.45);
    float curtain = smoothstep(0.18, 0.84, fold1 * 0.62 + fold2 * 0.38) * (0.45 + 0.85 * rays);
    float vertProfile = smoothstep(0.0, 0.24, h) * pow(1.0 - h, 1.65);

    vec3 N = normalize(vNormal);
    vec3 V = normalize(-vRelPos);
    float viewSoft = 0.45 + 0.55 * (1.0 - abs(dot(N, V)) * 0.55);

    vec3 secondary = mix(vec3(0.58, 0.34, 1.0), vec3(0.24, 0.92, 0.82), smoothstep(0.25, 0.85, fold1));
    vec3 col = mix(uAuroraColor, secondary, smoothstep(0.22, 0.88, h));
    float intensity = curtain * vertProfile * viewSoft * 0.92;
    if (intensity < 0.01) discard;
    gl_FragColor = vec4(col * intensity * 1.45, clamp(intensity, 0.0, 0.85));
    #include <logdepthbuf_fragment>
  }
`,Ln=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vNormal;
  varying vec3 vLocalDir;
  varying vec3 vRelPos;

  void main() {
    vNormal = normalize(mat3(modelMatrix) * normal);
    vLocalDir = normalize(position);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vRelPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,Rn=`
  precision highp float;

  uniform float uTime;
  uniform vec3 uGateDir;
  varying vec3 vNormal;
  varying vec3 vLocalDir;
  varying vec3 vRelPos;

  #include <logdepthbuf_pars_fragment>

  // Clean spherical honeycomb hex-grid pattern for Scarif's Planetary Deflector Shield
  float hexEdge(vec2 p) {
    vec2 r = vec2(1.0, 1.7320508);
    vec2 h = r * 0.5;
    vec2 a = mod(p, r) - h;
    vec2 b = mod(p - h, r) - h;
    vec2 gv = dot(a, a) < dot(b, b) ? a : b;
    float d = max(abs(gv.x), dot(abs(gv), normalize(r)));
    return smoothstep(0.41, 0.49, d);
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(-vRelPos);
    float fresnel = pow(clamp(1.0 - abs(dot(N, V)), 0.0, 1.0), 2.2);

    vec3 d = normalize(vLocalDir);
    float lon = atan(d.z, d.x);
    float lat = asin(clamp(d.y, -1.0, 1.0));
    // Exact integer wrap (38 hex columns across 2*PI) eliminates any longitude seam!
    float hex = hexEdge(vec2(lon * (38.0 / 6.28318530718), lat * (38.0 / 6.28318530718)));

    // Energy ripple radiating out from the Shield Gate aperture!
    float gateDot = dot(d, normalize(uGateDir));
    float gateDist = acos(clamp(gateDot, -1.0, 1.0));
    float apertureGlow = exp(-gateDist * 5.4) * 0.92;
    float ripple = pow(0.5 + 0.5 * cos(gateDist * 34.0 - uTime * 2.8), 6.0) * exp(-gateDist * 2.4);

    vec3 shieldCyan = vec3(0.24, 0.84, 1.0);
    vec3 col = shieldCyan * (fresnel * 0.85 + hex * (0.08 + fresnel * 0.72) + apertureGlow * 1.10 + ripple * 0.65);
    float alpha = clamp(fresnel * 0.40 + hex * (0.04 + fresnel * 0.34) + apertureGlow * 0.50 + ripple * 0.24, 0.0, 0.82);
    gl_FragColor = vec4(col, alpha);
    #include <logdepthbuf_fragment>
  }
`,zn=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vNormalW;
  varying vec3 vColor;
  varying vec3 vRelPos;

  void main() {
    #ifdef USE_INSTANCING
      mat4 instM = modelMatrix * instanceMatrix;
      vNormalW = normalize(mat3(instM) * normal);
      #ifdef USE_INSTANCING_COLOR
        vColor = instanceColor;
      #else
        vColor = vec3(0.76, 0.52, 0.34);
      #endif
      vec4 wp = instM * vec4(position, 1.0);
      vRelPos = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    #else
      vNormalW = normalize(mat3(modelMatrix) * normal);
      vColor = vec3(0.76, 0.52, 0.34);
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vRelPos = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    #endif
    #include <logdepthbuf_vertex>
  }
`,Bn=`
  precision highp float;

  uniform vec3 uStarDir;
  uniform vec3 uPlanetCenterRel;
  uniform float uPlanetR;
  varying vec3 vNormalW;
  varying vec3 vColor;
  varying vec3 vRelPos;

  #include <logdepthbuf_pars_fragment>

  void main() {
    vec3 N = normalize(vNormalW);
    vec3 L = normalize(uStarDir);
    // Analytic cylindrical planet eclipse shadow cast onto orbiting rocky boulders
    vec3 toRock = vRelPos - uPlanetCenterRel;
    float proj = dot(toRock, L);
    float shadow = 1.0;
    if (proj < 0.0 && uPlanetR > 0.0001) {
      vec3 perp = toRock - L * proj;
      float d = length(perp);
      shadow = smoothstep(uPlanetR * 0.95, uPlanetR * 1.05, d);
    }
    float ndl = max(0.0, dot(N, L));
    float lit = 0.11 + ndl * 1.15 * shadow;
    vec3 col = vColor * lit;
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    #include <logdepthbuf_fragment>
  }
`,Vn=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vNormalW;

  void main() {
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
    #include <logdepthbuf_vertex>
  }
`,Hn=`
  precision highp float;

  uniform vec3 uStarDir;
  uniform vec3 uBaseColor;
  varying vec3 vNormalW;

  #include <logdepthbuf_pars_fragment>

  void main() {
    vec3 N = normalize(vNormalW);
    vec3 L = normalize(uStarDir);
    float ndl = max(0.0, dot(N, L));
    vec3 col = uBaseColor * (0.24 + ndl * 0.98);
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    #include <logdepthbuf_fragment>
  }
`,Un=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vNormal;
  varying vec3 vLocalDir;
  varying vec3 vRelPos;

  void main() {
    vNormal = normalize(mat3(modelMatrix) * normal);
    vLocalDir = normalize(position);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vRelPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,Wn=`
  precision highp float;

  uniform vec3 uStarDir;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vLocalDir;
  varying vec3 vRelPos;

  #include <logdepthbuf_pars_fragment>

  float dHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 L = normalize(uStarDir);
    vec3 d = normalize(vLocalDir);

    float lon = atan(d.z, d.x);
    float lat = asin(clamp(d.y, -1.0, 1.0));

    // Jagged unfinished construction cutout on the lower-right hemisphere (iconic Return of the Jedi silhouette!)
    float cutNoise = dHash(vec2(floor(lon * 10.0), floor(lat * 10.0))) * 0.26
      + dHash(vec2(floor(lon * 24.0), floor(lat * 24.0))) * 0.14;
    float unfinishedMask = smoothstep(-0.08, 0.18, d.x * 0.65 - d.y * 0.82 + d.z * 0.35 + cutNoise - 0.14);

    // Armored hull plating grid & equatorial trench
    float panelX = floor(lon * 22.0);
    float panelY = floor(lat * 20.0);
    float panelTone = 0.74 + 0.28 * dHash(vec2(panelX, panelY));
    float seam = step(0.92, fract(lon * 22.0)) + step(0.92, fract(lat * 20.0));
    float eqTrench = smoothstep(0.055, 0.025, abs(d.y));

    // Iconic concave circular Superlaser Dish in upper-left hemisphere
    vec3 dishCenter = normalize(vec3(-0.34, 0.46, 0.82));
    float dishDist = length(d - dishCenter);
    float dishMask = smoothstep(0.32, 0.28, dishDist);
    float dishRim = exp(-pow((dishDist - 0.295) * 42.0, 2.0));
    float dishRing = pow(0.5 + 0.5 * cos(dishDist * 88.0), 4.0) * dishMask;
    float dishEye = smoothstep(0.055, 0.015, dishDist);

    // Unfinished skeletal girder ribs & glowing internal reactor/construction lights
    float girder = clamp(
      smoothstep(0.82, 0.94, abs(sin(lon * 32.0))) + smoothstep(0.84, 0.95, abs(sin(lat * 28.0))),
      0.0,
      1.0
    );
    float buildLight = smoothstep(0.76, 0.96, dHash(vec2(floor(lon * 44.0), floor(lat * 44.0)))) * unfinishedMask;
    float hullWin = smoothstep(0.88, 0.98, dHash(vec2(floor(lon * 52.0), floor(lat * 52.0)))) * (1.0 - unfinishedMask);

    // Surface shading
    vec3 hullCol = vec3(0.54, 0.56, 0.60) * panelTone * (1.0 - min(1.0, seam) * 0.24);
    hullCol = mix(hullCol, vec3(0.18, 0.20, 0.24), eqTrench * 0.82);
    hullCol = mix(hullCol, vec3(0.34, 0.37, 0.42) + vec3(0.16) * dishRing, dishMask * 0.85);
    hullCol += vec3(0.24, 0.26, 0.30) * dishRim;

    // Dark recessed interior superstructure in the unfinished zone
    vec3 skelCol = mix(vec3(0.06, 0.07, 0.09), vec3(0.32, 0.34, 0.38), girder * 0.78);
    vec3 albedo = mix(hullCol, skelCol, unfinishedMask);

    float ndl = max(0.0, dot(N, L));
    vec3 lit = albedo * (0.09 + ndl * 1.18);
    // Warm amber & cyan construction arcs in the exposed Death Star II superstructure + faint emerald superlaser core
    float pulse = 0.82 + 0.18 * sin(uTime * 3.0 + lon * 6.0);
    lit += vec3(1.0, 0.68, 0.26) * buildLight * 1.25 * pulse;
    lit += vec3(0.68, 0.84, 1.0) * hullWin * 0.42 * (1.0 - ndl * 0.6);
    lit += vec3(0.24, 0.98, 0.42) * dishEye * 0.75;

    gl_FragColor = vec4(clamp(lit, 0.0, 1.0), 1.0);
    #include <logdepthbuf_fragment>
  }
`,Gn=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vNormal;
  varying vec3 vLocalDir;
  varying vec3 vRelPos;

  void main() {
    vNormal = normalize(mat3(modelMatrix) * normal);
    vLocalDir = normalize(position);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vRelPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
    #include <logdepthbuf_vertex>
  }
`,Kn=`
  precision highp float;

  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vLocalDir;
  varying vec3 vRelPos;

  #include <logdepthbuf_pars_fragment>

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(-vRelPos);
    float rim = pow(clamp(1.0 - abs(dot(N, V)), 0.0, 1.0), 1.9);
    vec3 d = normalize(vLocalDir);
    float swirl = 0.5 + 0.5 * sin(d.x * 5.0 + d.y * 4.0 + uTime * 0.25) * cos(d.z * 6.0 - d.y * 3.0);
    vec3 col = mix(vec3(0.42, 0.04, 0.08), vec3(0.86, 0.14, 0.22), swirl) * rim * 0.62;
    gl_FragColor = vec4(col, clamp(rim * 0.48, 0.0, 0.55));
    #include <logdepthbuf_fragment>
  }
`,qn=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec2 vLocalXY;
  void main() {
    vLocalXY = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    #include <logdepthbuf_vertex>
  }
`,Jn=`
  precision highp float;
  uniform float uInnerR;
  uniform float uOuterR;
  uniform float uTime;
  uniform vec3 uColorInner;
  uniform vec3 uColorOuter;
  varying vec2 vLocalXY;
  #include <logdepthbuf_pars_fragment>

  void main() {
    float r = length(vLocalXY);
    float t = clamp((r - uInnerR) / max(0.001, uOuterR - uInnerR), 0.0, 1.0);
    if (t <= 0.0 || t >= 1.0) discard;
    float ang = atan(vLocalXY.y, vLocalXY.x);
    float spiral = 0.55 + 0.45 * sin(ang * 3.0 - log(max(0.04, t)) * 8.5 - uTime * 0.45);
    float lanes = 0.65 + 0.35 * sin(t * 48.0 + ang * 2.0 - uTime * 0.25);
    float gap = 1.0 - 0.62 * exp(-pow((t - 0.44) * 18.0, 2.0));
    float innerRim = exp(-t * 6.5);
    float edgeFade = smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.72, t);
    vec3 col = mix(uColorInner, uColorOuter, pow(t, 0.62)) * (0.75 + 0.55 * spiral);
    col += vec3(1.0, 0.92, 0.72) * innerRim * 0.85;
    float alpha = clamp((0.34 + 0.32 * innerRim) * spiral * lanes * gap * edgeFade, 0.0, 0.62);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
    #include <logdepthbuf_fragment>
  }
`,Yn=new G;function Xn(e){if(p(e))return w[e].fallback;switch(e){case`lava`:case`mustafar_volcanic`:return[.42,.14,.08];case`gaia`:case`alderaan_alpine`:return[.2,.42,.58];case`naboo_pastoral`:return[.16,.48,.34];case`scarif_atoll`:return[.1,.56,.68];case`desert`:return[.74,.48,.28];case`geonosis_ochre`:return[.78,.4,.2];case`mandalore_glassed`:return[.76,.74,.68];case`kessel_quarry`:return[.58,.46,.28];case`corellia_shipyard`:return[.28,.36,.44];case`ice`:case`hoth_glacial`:case`ilum_starkiller`:return[.8,.9,.98];case`jungle`:return[.16,.46,.38];case`felucia_fungal`:return[.28,.54,.58];case`gas_giant`:return[.76,.56,.38];case`ice_giant`:return[.28,.56,.88];case`tana_silver_giant`:return[.76,.82,.9];case`ecumenopolis`:return[.36,.38,.44];case`ocean_storm`:case`kamino_tempest`:return[.16,.3,.48];case`swamp`:return[.22,.34,.24];case`hot_jupiter`:return[.76,.34,.18];case`cobalt_giant`:return[.1,.34,.86];case`obsidian_giant`:return[.05,.04,.05];case`ocean_world`:return[.09,.36,.62];case`eyeball`:return[.68,.78,.88];case`carbon_diamond`:return[.16,.17,.2];case`venusian`:return[.84,.68,.38];case`bespin_giant`:return[.92,.62,.46];case`crimson_giant`:return[.72,.36,.24];case`salt_crimson`:return[.88,.8,.78];case`crimson_badlands`:return[.62,.24,.16];case`sith_storm`:return[.1,.14,.22];case`shattered_world`:return[.28,.14,.1];case`dyson_megastructure`:return[.32,.34,.36];case`crystal_prism`:return[.68,.74,.78];case`mirror_ocean`:return[.3,.38,.46];case`biolum_abyss`:return[.08,.2,.32];case`magma_ice_world`:return[.54,.62,.68];case`ringed_emerald_giant`:return[.3,.56,.58];case`amethyst_supergiant`:return[.36,.3,.48];case`amber_savanna`:return[.72,.54,.3];case`jade_archipelago`:return[.16,.48,.54];case`kintsugi_gold`:return[.26,.24,.22];case`coral_pink_reef`:return[.66,.52,.48];case`acid_sulfur_ooze`:return[.68,.62,.3];case`cyber_circuit_world`:return[.28,.3,.34];case`red_flora_garden`:return[.54,.24,.22];case`fungal_neon_jungle`:return[.26,.34,.28];case`hex_basalt_titan`:return[.24,.24,.26];case`blood_ocean_world`:return[.48,.2,.18];case`cotton_candy_superpuff`:return[.78,.72,.68];case`striped_tiger_giant`:return[.68,.48,.32];case`frozen_methane_titan`:return[.72,.54,.28];case`hollow_relic_world`:return[.34,.33,.32];case`opal_iridescent_world`:return[.76,.78,.8];case`bone_ash_graveyard`:return[.56,.54,.5];case`plasma_storm_hell`:return[.46,.18,.1];case`terraced_jade_canyons`:return[.62,.66,.6];case`frozen_blood_ice`:return[.74,.72,.7];case`golden_honeycomb_hive`:return[.74,.62,.4];case`alpine_tundra`:return[.54,.58,.56];case`archipelago_tropics`:return[.14,.42,.56];case`red_canyon_mars`:return[.68,.34,.2];case`lichen_steppe`:return[.48,.46,.34];case`glacial_ocean`:return[.34,.5,.64];case`karst_limestone`:return[.66,.64,.58];case`boreal_taiga`:return[.18,.32,.3];case`dune_sea_erg`:return[.8,.64,.42];case`mudflat_delta`:return[.4,.38,.3];case`ferric_ocean`:return[.42,.26,.2];case`paleo_pangaea`:return[.24,.4,.34];case`rift_valley_earth`:return[.44,.42,.32];case`basalt_mare`:return[.34,.34,.35];case`carbonaceous_cratered`:return[.18,.18,.19];case`pluto_nitrogen_glacier`:return[.74,.66,.58];case`enceladus_cryo`:return[.84,.89,.94];case`sub_neptune_haze`:return[.58,.66,.72];case`ammonia_cloud_giant`:return[.82,.76,.64];case`silicate_cloud_giant`:return[.6,.4,.28];case`warm_neptune_azure`:return[.22,.48,.76];case`banded_ochre_giant`:return[.76,.58,.36];case`alkali_hot_saturn`:return[.48,.34,.26];case`water_cloud_jovian`:return[.74,.8,.86];case`brown_dwarf_mottled`:return[.38,.18,.16];case`cinnamon_swirl_jovian`:return[.78,.54,.36];case`storm_cyan_neptune`:return[.2,.56,.8];case`saffron_haze_saturn`:return[.88,.74,.48];case`charcoal_ember_hot_jupiter`:return[.34,.2,.14];case`opal_mint_subneptune`:return[.54,.78,.74];case`garnet_band_superjupiter`:return[.64,.32,.3];case`savanna_river_basin`:return[.52,.58,.42];case`emerald_atoll_lagoon`:return[.16,.54,.68];case`nordic_tundra_sea`:return[.34,.44,.48];case`terracotta_mediterranean`:return[.54,.46,.38];case`jade_highland_continent`:return[.24,.48,.4];case`golden_archipelago_earth`:return[.46,.56,.44];case`glacier_fjord_super_earth`:return[.56,.68,.78];case`amber_canopy_world`:return[.58,.44,.28];case`cinnabar_canyon_mars`:return[.66,.28,.2];case`basalt_shield_volcano`:return[.26,.22,.2];case`sandstone_erg_world`:return[.82,.6,.38];case`mercury_scarred_iron`:return[.42,.42,.44];case`sulfur_caldera_crust`:return[.74,.68,.32];case`gypsum_white_desert`:return[.86,.84,.78];case`sapphire_glacier_world`:return[.42,.64,.86];case`cobalt_methane_pluto`:return[.62,.66,.76];case`fractured_titan_ice`:return[.58,.5,.4];case`frost_basalt_super_earth`:return[.46,.52,.58];case`ammonia_frost_ocean`:return[.58,.72,.76];case`rose_tholin_kuiper`:return[.68,.48,.48];case`psyche_iron_core`:return[.58,.62,.66];case`chrome_mercury_world`:return[.7,.74,.8];case`obsidian_mirror_world`:return[.18,.2,.26];case`porcelain_opal_world`:return[.84,.83,.8];case`amethyst_geode_world`:return[.56,.44,.72];case`pyrite_brass_world`:return[.76,.64,.38];case`vitreous_jade_world`:return[.38,.62,.54];case`alabaster_chalk_world`:return[.88,.86,.8];case`bismuth_terrace_world`:return[.46,.6,.64];case`basalt_column_world`:return[.28,.29,.31];case`gilded_dune_world`:return[.84,.66,.4];case`specular_cryo_mirror`:return[.68,.84,.94];default:return[.48,.46,.44]}}var Zn=class{constructor(e,t,n=!1){this.root=new H,this.heliocentricGroup=new H,this.currentSpec=null,this.ownedGeometries=[],this.ownedMaterials=[],this.ownedTextures=[],this.sharedDiskNoiseTex=null,this.skyMapTex=null,this.starMesh=null,this.starMat=null,this.companionStarPivot=null,this.companionStarMat=null,this.protoDiskMat=null,this.glareMesh=null,this.glareMat=null,this.pulsarBeamGroup=null,this.pulsarBeamMats=[],this.bhVolMat=null,this.bhBloomMesh=null,this.bhBloomMat=null,this.bhRs=0,this.bhPrimaryMesh=null,this.bhSecondaryMesh=null,this.bhSecondaryVolMat=null,this.bhSecondaryBloomMesh=null,this.bhSecondaryBloomMat=null,this.bhSecondaryRs=0,this.binaryBhAngle=.6,this.binaryBhOrbitR1=0,this.binaryBhOrbitR2=0,this.binaryBhPos1={x:0,y:0,z:0},this.binaryBhPos2={x:0,y:0,z:0},this.companionBhMesh=null,this.companionBhVolMat=null,this.companionBhBloomMesh=null,this.companionBhBloomMat=null,this.companionBhRs=0,this.companionBhOrbitDist=0,this.companionBhAngle=.72,this.companionBhPos={x:0,y:0,z:0},this.beltPts=null,this.beltMat=null,this.featureTimeMats=[],this.featureStarDirMats=[],this.featureSpinObjects=[],this.deathStarAimNodes=[],this.ssdOrientNodes=[],this.starkillerSiphonNodes=[],this._upVec=new G(0,1,0),this._aimScratch=new G,this.planetNodes=[],this.planetById=new Map,this.moonById=new Map,this.bakeQueue=[],this.bakeTimer=0,this.disposed=!1,this.isSoftwareGl=!1,this.gpuBaker=null,this.orbitsVisible=!0,this.beltsVisible=!0,this.hdTargetWidth=2048,this.lastFocusedBodyId=``,this.maxAnisotropy=e,this.isSoftwareGl=n,t&&(this.gpuBaker=new Ze(t,n,e)),this.sharedSphereGeo=new K(1,48,36),this.sharedMoonGeo=new K(1,32,24),this.sharedIcoGeo=new ae(1,0);let r=new ae(1,1),i=r.attributes.position;for(let e=0;e<i.count;e++){let t=i.getX(e),n=i.getY(e),r=i.getZ(e),a=1+.22*Math.sin(t*3.7+n*2.9)*Math.cos(r*3.3-t*1.8)+.14*Math.sin(n*5.4-r*4.1)+.09*Math.cos(t*6.2+r*5.1);i.setXYZ(e,t*a,n*a*.82,r*a)}r.computeVertexNormals(),this.sharedRockGeo=r,this.root.visible=!1,this.root.add(this.heliocentricGroup);let a=new Uint8Array([0,0,0,0]);this.fallbackBlackTex=new he(a,1,1,be),this.fallbackBlackTex.needsUpdate=!0}setSkyMap(e){this.skyMapTex=e,this.bhVolMat&&(this.bhVolMat.uniforms.uSkyMap.value=e,this.bhVolMat.uniforms.uHasSkyTex.value=1),this.bhSecondaryVolMat&&(this.bhSecondaryVolMat.uniforms.uSkyMap.value=e,this.bhSecondaryVolMat.uniforms.uHasSkyTex.value=1),this.companionBhVolMat&&(this.companionBhVolMat.uniforms.uSkyMap.value=e,this.companionBhVolMat.uniforms.uHasSkyTex.value=1)}getOverviewDistance(){if(!this.currentSpec)return F*18;if(this.currentSpec.planets.length===0){let e=this.currentSpec.star.sceneRadius;return this.currentSpec.star.starRank===`black_hole`||this.currentSpec.star.starRank===`white_hole`?this.currentSpec.star.binaryBlackHole?e*46:this.currentSpec.star.companionStar?e*Math.max(18,this.currentSpec.star.companionStar.orbitRadii*1.45):e*12.6:this.currentSpec.star.starRank===`neutron`?e*11.5:e*5.2}let e=this.currentSpec.planets[this.currentSpec.planets.length-1].orbitRadius;return Math.max(this.currentSpec.star.sceneRadius*14,e*2.55)}loadSystem(i){this.clearCurrent(),this.currentSpec=i;let a=i.star.starRank??`main_sequence`,s=a===`black_hole`||a===`white_hole`,c=a===`obsidian_eclipse_star`||a===`nebula_nursery_star`||a===`ruby_carbon_pulsar`?16:a===`tachyon_chrono_star`||a===`golden_kintsugi_sun`||a===`crimson_pulsar_jet`?15:a===`void_lightning_star`||a===`ultraviolet_void_star`||a===`biolum_jelly_star`?14:a===`prism_rainbow_star`||a===`celestial_pearl_star`||a===`frozen_cryo_star`?13:a===`emerald_hypernova`||a===`solar_vortex_star`||a===`toxic_plasma_star`?12:a===`pink_star`?11:a===`purple_star`?10:a===`quark_star`?9:a===`black_star`?7:a===`carbon_giant`?6:a===`wolf_rayet`?5:s?4:a===`neutron`||a===`magnetar`?3:a===`white_dwarf`||a===`herbig_star`?2:+(a===`hypergiant`||a===`supergiant`||a===`giant`);if(s){this.sharedDiskNoiseTex||=nn(this.maxAnisotropy);let e=i.star.sceneRadius;this.bhRs=e;let t=Ve.degToRad(i.star.hasJet?11.5:8.5),n=new Je().setFromMatrix4(new Ne().makeRotationZ(t)),o=n.clone().invert(),s=P.find(e=>e.palette===i.star.bhPalette),c=a===`white_hole`||i.star.bhPalette===`white_hole`,l=s?7:c?6:i.star.bhPalette===`rainbow_prism`?5:i.star.bhPalette===`crimson_quasar`?4:i.star.bhPalette===`emerald_magneto`?3:i.star.bhPalette===`xray_blue`?2:+(i.star.bhPalette===`eht_amber`),u=s?new G(...s.haloTint):l>5.5?new G(.86,.96,1):l>4.5?new G(.92,.36,1):l>3.5?new G(1,.22,.3):l>2.5?new G(.18,.96,.56):l>1.5?new G(.32,.72,1):l>.5?new G(1,.52,.16):new G(1,.66,.28),d=s?new G(...s.streakTint):l>5.5?new G(1,.96,.88):l>4.5?new G(.54,.96,1):l>3.5?new G(1,.66,.72):l>2.5?new G(.66,1,.84):l>1.5?new G(.76,.92,1):l>.5?new G(1,.78,.42):new G(1,.84,.56),f=!!i.star.binaryBlackHole,p=f?e*.72:e;this.bhRs=p,this.starMesh=null;let m=new K(p*16.5,56,40),h=new V({vertexShader:B,fragmentShader:ce,side:1,transparent:!0,depthTest:!0,depthWrite:!1,uniforms:{uDiskNoise:{value:this.sharedDiskNoiseTex},uSkyMap:{value:this.skyMapTex??this.fallbackBlackTex},uHasSkyTex:{value:+!!this.skyMapTex},uBhCenterRel:{value:new G},uBhRot:{value:n},uInvBhRot:{value:o},uRs:{value:p},uTime:{value:0},uPaletteMode:{value:l},uHaloTint:{value:u},uStreakTint:{value:d}}});this.ownedGeometries.push(m),this.ownedMaterials.push(h);let g=new q(m,h);g.renderOrder=3,g.frustumCulled=!1,this.bhPrimaryMesh=g,this.bhVolMat=h,this.heliocentricGroup.add(g);let _=new Ge(2,2),v=new V({vertexShader:pe,fragmentShader:Pe,transparent:!0,depthWrite:!1,depthTest:!0,blending:5,blendEquation:100,blendSrc:201,blendDst:201,blendSrcAlpha:200,blendDstAlpha:201,uniforms:{uIntensity:{value:c?.82:.68},uStreakTilt:{value:t*.65},uHaloTint:{value:u},uStreakTint:{value:d},uRainbowMode:{value:+(l>4.5&&l<5.5)},uTime:{value:0}}});this.ownedGeometries.push(_),this.ownedMaterials.push(v);let y=new q(_,v);if(y.renderOrder=2,y.frustumCulled=!1,this.bhBloomMesh=y,this.bhBloomMat=v,this.heliocentricGroup.add(y),f){let t=e*.52;this.bhSecondaryRs=t,this.binaryBhOrbitR1=e*10.5,this.binaryBhOrbitR2=e*15.8,this.binaryBhAngle=.06;let n=Math.cos(this.binaryBhAngle),i=Math.sin(this.binaryBhAngle),a=Math.sin(this.binaryBhAngle)*.08;this.binaryBhPos1.x=n*this.binaryBhOrbitR1,this.binaryBhPos1.y=a*this.binaryBhOrbitR1,this.binaryBhPos1.z=i*this.binaryBhOrbitR1,this.binaryBhPos2.x=-n*this.binaryBhOrbitR2,this.binaryBhPos2.y=-a*this.binaryBhOrbitR2,this.binaryBhPos2.z=-i*this.binaryBhOrbitR2,g.position.set(this.binaryBhPos1.x,this.binaryBhPos1.y,this.binaryBhPos1.z),y.position.set(this.binaryBhPos1.x,this.binaryBhPos1.y,this.binaryBhPos1.z);let o=Ve.degToRad(-18),s=new Je().setFromMatrix4(new Ne().makeRotationZ(o)),f=s.clone().invert(),p=new K(t*16.5,48,36),m=new V({vertexShader:B,fragmentShader:ce,side:1,transparent:!0,depthTest:!0,depthWrite:!1,uniforms:{uDiskNoise:{value:this.sharedDiskNoiseTex},uSkyMap:{value:this.skyMapTex??this.fallbackBlackTex},uHasSkyTex:{value:+!!this.skyMapTex},uBhCenterRel:{value:new G},uBhRot:{value:s},uInvBhRot:{value:f},uRs:{value:t},uTime:{value:0},uPaletteMode:{value:l}}});this.ownedGeometries.push(p),this.ownedMaterials.push(m);let h=new q(p,m);h.renderOrder=3,h.frustumCulled=!1,h.position.set(this.binaryBhPos2.x,this.binaryBhPos2.y,this.binaryBhPos2.z),this.bhSecondaryMesh=h,this.bhSecondaryVolMat=m,this.heliocentricGroup.add(h);let v=new V({vertexShader:pe,fragmentShader:Pe,transparent:!0,depthWrite:!1,depthTest:!0,blending:5,blendEquation:100,blendSrc:201,blendDst:201,blendSrcAlpha:200,blendDstAlpha:201,uniforms:{uIntensity:{value:c?.78:.64},uStreakTilt:{value:o*.65},uHaloTint:{value:u.clone()},uStreakTint:{value:d.clone()},uRainbowMode:{value:+(l>4.5&&l<5.5)},uTime:{value:0}}});this.ownedMaterials.push(v);let b=new q(_,v);b.renderOrder=2,b.frustumCulled=!1,b.position.set(this.binaryBhPos2.x,this.binaryBhPos2.y,this.binaryBhPos2.z),this.bhSecondaryBloomMesh=b,this.bhSecondaryBloomMat=v,this.heliocentricGroup.add(b);for(let e of[this.binaryBhOrbitR1,this.binaryBhOrbitR2]){let t=[];for(let n=0;n<128;n++){let i=r(e,.04,4.5,n/128*Math.PI*2);t.push(new G(i.x,i.y,i.z))}let n=new W().setFromPoints(t);this.ownedGeometries.push(n);let i=new _e({color:new oe(u.x,u.y,u.z),transparent:!0,opacity:.24,depthWrite:!1});this.ownedMaterials.push(i);let a=new ve(n,i);a.frustumCulled=!1,this.heliocentricGroup.add(a)}}if(i.star.hasJet){let e=new H;e.rotation.z=t;let n=p*24,r=p*1.45,i=new fe(r,n,28,1,!0);this.ownedGeometries.push(i);let a=l>5.5?new G(.92,.98,1):l>4.5?new G(.88,.56,1):l>3.5?new G(1,.34,.44):l>2.5?new G(.28,1,.68):l>1.5?new G(.54,.88,1):new G(.46,.76,1);for(let t of[1,-1]){let r=new V({vertexShader:jn,fragmentShader:Mn,transparent:!0,depthWrite:!1,side:2,blending:2,uniforms:{uTime:{value:0},uBeamColor:{value:a.clone()}}});this.ownedMaterials.push(r),this.pulsarBeamMats.push(r);let o=new q(i,r);o.position.y=t*(n*.5+p*2.55),o.rotation.x=t>0?Math.PI:0,o.frustumCulled=!1,o.renderOrder=5,e.add(o)}f?g.add(e):this.heliocentricGroup.add(e)}}else{let e=new K(i.star.sceneRadius,36,24);this.ownedGeometries.push(e);let t=new V({vertexShader:kn,fragmentShader:An,uniforms:{uTime:{value:0},uCoreColor:{value:new G(...i.star.coreColor)},uMidColor:{value:new G(...i.star.midColor)},uEdgeColor:{value:new G(...i.star.edgeColor)},uRankMode:{value:c}}});this.ownedMaterials.push(t),this.starMat=t;let n=new q(e,t);if(this.starMesh=n,this.heliocentricGroup.add(n),a!==`black_star`){let e=a===`neutron`||a===`magnetar`||a===`quark_star`?`magnetar`:a===`carbon_giant`?`carbon`:a===`wolf_rayet`||i.star.spectralClass===`O`||i.star.spectralClass===`B`?`hot`:a===`hypergiant`||a===`supergiant`||a===`giant`?`giant`:`normal`,t=st(n,{radius:i.star.sceneRadius,coreColor:i.star.coreColor,midColor:i.star.midColor,edgeColor:i.star.edgeColor,seed:i.seed,style:e,ownedGeometries:this.ownedGeometries,ownedMaterials:this.ownedMaterials});this.featureTimeMats.push(...t)}if(a===`neutron`||a===`magnetar`||a===`quark_star`){let e=new H;e.rotation.z=a===`quark_star`?.42:a===`magnetar`?.36:.48;let t=i.star.sceneRadius*(a===`quark_star`?17.5:a===`magnetar`?16.5:14.5),n=i.star.sceneRadius*(a===`quark_star`?1.95:a===`magnetar`?2.15:2.35),r=new fe(n,t,32,1,!0);this.ownedGeometries.push(r);for(let n of[1,-1]){let i=new V({vertexShader:jn,fragmentShader:Mn,transparent:!0,depthWrite:!1,side:2,blending:2,uniforms:{uTime:{value:0},uBeamColor:{value:a===`quark_star`?new G(.84,.34,1):a===`magnetar`?new G(.56,.72,1):new G(.45,.88,1)}}});this.ownedMaterials.push(i),this.pulsarBeamMats.push(i);let o=new q(r,i);o.position.y=t*.5*n,o.rotation.x=n>0?Math.PI:0,o.frustumCulled=!1,e.add(o)}if(a===`magnetar`){let t=i.star.sceneRadius*5.2,n=[];for(let e=0;e<6;e++){let r=e/6*Math.PI*2,a=Math.cos(r),o=Math.sin(r),s=e%2==0?1:.72;for(let e=0;e<40;e++){let r=.08+e/40*.84,c=.08+(e+1)/40*.84,l=r*Math.PI,u=c*Math.PI,d=Math.max(i.star.sceneRadius*1.02,t*s*Math.sin(l)*Math.sin(l)),f=Math.max(i.star.sceneRadius*1.02,t*s*Math.sin(u)*Math.sin(u));n.push(d*Math.sin(l)*a,d*Math.cos(l),d*Math.sin(l)*o,f*Math.sin(u)*a,f*Math.cos(u),f*Math.sin(u)*o)}}let r=new W;r.setAttribute(`position`,new ge(n,3)),this.ownedGeometries.push(r);let a=new _e({color:8042751,transparent:!0,opacity:.62,blending:2,depthWrite:!1});this.ownedMaterials.push(a);let o=new de(r,a);o.frustumCulled=!1,e.add(o)}this.pulsarBeamGroup=e,this.heliocentricGroup.add(e)}let r=a===`quark_star`?6:a===`black_star`?4:a===`neutron`||a===`magnetar`?3:a===`carbon_giant`?2:+(a===`wolf_rayet`),o=new Ge(2,2);this.ownedGeometries.push(o);let s=new V({vertexShader:Nn,fragmentShader:Pn,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,uniforms:{uCoronaColor:{value:new G(...i.star.coronaColor)},uCoreColor:{value:new G(...i.star.coreColor)},uTime:{value:0},uCoronaStyle:{value:r},uFarBoost:{value:0},uLimbRatio:{value:.35}}});this.ownedMaterials.push(s),this.glareMat=s;let l=new q(o,s);if(l.renderOrder=4,l.frustumCulled=!1,this.glareMesh=l,this.heliocentricGroup.add(l),i.star.hasProtoDisk){let e=i.star.sceneRadius*2.4,t=i.planets[0]?.orbitRadius??i.star.sceneRadius*18,n=Math.max(i.star.sceneRadius*24,t*1.85),r=new Ce(e,n,128,1);this.ownedGeometries.push(r);let a=new V({vertexShader:qn,fragmentShader:Jn,transparent:!0,depthWrite:!1,blending:2,side:2,uniforms:{uInnerR:{value:e},uOuterR:{value:n},uTime:{value:0},uColorInner:{value:new G(1,.78,.38)},uColorOuter:{value:new G(.46,.3,.62)}}});this.ownedMaterials.push(a),this.protoDiskMat=a;let o=new q(r,a);o.rotation.x=Math.PI*.5,o.frustumCulled=!1,this.heliocentricGroup.add(o)}if(i.star.hasDysonSphere){let e=At(i.star.sceneRadius,i.star.midColor);this.heliocentricGroup.add(e.group),this.ownedGeometries.push(...e.geometries),this.ownedMaterials.push(...e.materials),this.featureTimeMats.push(...e.timeMats);for(let t of e.spinObjects)this.featureSpinObjects.push({obj:t.obj,speed:t.speed,axis:t.axis})}}if(i.star.companionStar){let e=i.star.companionStar,t=i.star.sceneRadius*e.orbitRadii;if(e.isBlackHole){this.sharedDiskNoiseTex||=nn(this.maxAnisotropy);let n=Math.max(36,i.star.sceneRadius*e.radiusRatio);this.companionBhRs=n,this.companionBhOrbitDist=t,this.companionBhAngle=.68;let r=Math.cos(this.companionBhAngle),a=Math.sin(this.companionBhAngle),o=Math.sin(this.companionBhAngle)*.11;this.companionBhPos.x=r*t,this.companionBhPos.y=o*t,this.companionBhPos.z=a*t;let s=e.bhPalette===`white_hole`?6:e.bhPalette===`rainbow_prism`?5:e.bhPalette===`crimson_quasar`?4:e.bhPalette===`emerald_magneto`?3:e.bhPalette===`xray_blue`?2:+(e.bhPalette===`eht_amber`),c=s>5.5?new G(.86,.96,1):s>4.5?new G(.92,.36,1):s>3.5?new G(1,.22,.3):s>2.5?new G(.18,.96,.56):s>1.5?new G(.32,.72,1):new G(1,.64,.26),l=s>5.5?new G(1,.96,.88):s>4.5?new G(.54,.96,1):s>3.5?new G(1,.66,.72):s>2.5?new G(.66,1,.84):s>1.5?new G(.76,.92,1):new G(1,.84,.54),u=[];for(let e=0;e<128;e++){let n=e/128*Math.PI*2;u.push(new G(Math.cos(n)*t,Math.sin(n)*.11*t,Math.sin(n)*t))}let d=new W().setFromPoints(u);this.ownedGeometries.push(d);let f=new _e({color:new oe(c.x,c.y,c.z),transparent:!0,opacity:.3,depthWrite:!1});this.ownedMaterials.push(f);let p=new ve(d,f);p.frustumCulled=!1,this.heliocentricGroup.add(p);let m=Ve.degToRad(14),h=new Je().setFromMatrix4(new Ne().makeRotationZ(m)),g=h.clone().invert(),_=new K(n*16.5,48,36),v=new V({vertexShader:B,fragmentShader:ce,side:1,transparent:!0,depthTest:!0,depthWrite:!1,uniforms:{uDiskNoise:{value:this.sharedDiskNoiseTex},uSkyMap:{value:this.skyMapTex??this.fallbackBlackTex},uHasSkyTex:{value:+!!this.skyMapTex},uBhCenterRel:{value:new G},uBhRot:{value:h},uInvBhRot:{value:g},uRs:{value:n},uTime:{value:0},uPaletteMode:{value:s}}});this.ownedGeometries.push(_),this.ownedMaterials.push(v);let y=new q(_,v);y.renderOrder=4,y.frustumCulled=!1,y.position.set(this.companionBhPos.x,this.companionBhPos.y,this.companionBhPos.z),this.companionBhMesh=y,this.companionBhVolMat=v,this.heliocentricGroup.add(y);let b=new Ge(2,2),x=new V({vertexShader:pe,fragmentShader:Pe,transparent:!0,depthWrite:!1,depthTest:!0,blending:5,blendEquation:100,blendSrc:201,blendDst:201,blendSrcAlpha:200,blendDstAlpha:201,uniforms:{uIntensity:{value:s>5.5?.76:.62},uStreakTilt:{value:m*.65},uHaloTint:{value:c},uStreakTint:{value:l},uRainbowMode:{value:+(s>4.5&&s<5.5)},uTime:{value:0}}});this.ownedGeometries.push(b),this.ownedMaterials.push(x);let S=new q(b,x);if(S.renderOrder=3,S.frustumCulled=!1,S.position.set(this.companionBhPos.x,this.companionBhPos.y,this.companionBhPos.z),this.companionBhBloomMesh=S,this.companionBhBloomMat=x,this.heliocentricGroup.add(S),e.hasJet){let e=new H;e.rotation.z=m;let t=n*26,r=n*2.2,i=new fe(r,t,28,1,!0);this.ownedGeometries.push(i);for(let r of[1,-1]){let a=new V({vertexShader:jn,fragmentShader:Mn,transparent:!0,depthWrite:!1,side:2,blending:2,uniforms:{uTime:{value:0},uBeamColor:{value:c.clone()}}});this.ownedMaterials.push(a),this.pulsarBeamMats.push(a);let o=new q(i,a);o.position.y=r*(t*.5+n*1.15),o.rotation.x=r>0?Math.PI:0,o.frustumCulled=!1,o.renderOrder=5,e.add(o)}y.add(e)}}else{let n=Math.max(1.2,i.star.sceneRadius*e.radiusRatio),r=!s&&e.orbitRadii<=1+e.radiusRatio+.18,a=new H;if(a.rotation.x=s?.14:r?.12:.06,a.rotation.z=s?-.09:r?-.08:.04,!r){let e=[];for(let n=0;n<96;n++){let r=n/96*Math.PI*2;e.push(new G(Math.cos(r)*t,0,Math.sin(r)*t))}let n=new W().setFromPoints(e);this.ownedGeometries.push(n);let r=new _e({color:s?9226495:0xffd79e,transparent:!0,opacity:s?.34:.22,depthWrite:!1});this.ownedMaterials.push(r);let i=new ve(n,r);i.frustumCulled=!1,a.add(i)}let o=new K(n,36,24);this.ownedGeometries.push(o);let c=new V({vertexShader:kn,fragmentShader:An,uniforms:{uTime:{value:0},uCoreColor:{value:new G(...e.coreColor)},uMidColor:{value:new G(...e.midColor)},uEdgeColor:{value:new G(...e.edgeColor)},uRankMode:{value:0}}});this.ownedMaterials.push(c),this.companionStarMat=c;let l=new q(o,c);if(l.position.set(t,0,0),a.add(l),r){let r=Math.min(i.star.sceneRadius,n)*.64,o=Math.max(r*.6,t*.62),s=new z(r*.92,r*.92,o,28,12,!0),l=s.attributes.position;for(let e=0;e<l.count;e++){let t=l.getY(e)/(o*.5),n=.72+t*t*.34;l.setX(e,l.getX(e)*n),l.setZ(e,l.getZ(e)*n)}s.computeVertexNormals(),this.ownedGeometries.push(s);let u=new q(s,c);u.rotation.z=Math.PI*.5,u.position.set(t*.5,0,0),a.add(u);let d=new Ge(2,2);this.ownedGeometries.push(d);let f=new V({vertexShader:Nn,fragmentShader:Pn,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,uniforms:{uCoronaColor:{value:new G(...e.midColor)},uCoreColor:{value:new G(...e.coreColor)},uTime:{value:0},uCoronaStyle:{value:0},uFarBoost:{value:.48},uLimbRatio:{value:.3}}});this.ownedMaterials.push(f);let p=new q(d,f);p.position.set(t*.5,0,0);let m=r*3.1;p.scale.set(m,m,1),p.renderOrder=4,p.frustumCulled=!1,a.add(p)}let u=new Ge(2,2);this.ownedGeometries.push(u);let d=new V({vertexShader:Nn,fragmentShader:Pn,transparent:!0,depthWrite:!1,depthTest:!0,blending:2,uniforms:{uCoronaColor:{value:new G(...e.midColor)},uCoreColor:{value:new G(...e.coreColor)},uTime:{value:0},uCoronaStyle:{value:0},uFarBoost:{value:.35},uLimbRatio:{value:.35}}});this.ownedMaterials.push(d);let f=new q(u,d);f.position.set(t,0,0);let p=n*2.9;f.scale.set(p,p,1),f.renderOrder=4,f.frustumCulled=!1,a.add(f),this.companionStarPivot=a,this.heliocentricGroup.add(a)}}let l=new G(.55+i.star.midColor[0]*.55,.55+i.star.midColor[1]*.55,.55+i.star.midColor[2]*.55),m=this.sharedSphereGeo,g=this.sharedMoonGeo;for(let a of i.planets){let s=new Float32Array(288);for(let e=0;e<96;e++){let t=r(a.orbitRadius,a.eccentricity,a.inclinationDeg,e/96*Math.PI*2);s[e*3]=t.x,s[e*3+1]=t.y,s[e*3+2]=t.z}let c=new W;c.setAttribute(`position`,new U(s,3)),this.ownedGeometries.push(c);let _=o(a.biome),v=new _e({color:_?1580076:6063288,transparent:!0,opacity:_?.045:.28,depthWrite:!1});this.ownedMaterials.push(v);let y=new ve(c,v);y.frustumCulled=!1,this.heliocentricGroup.add(y);let b=new H,x=new H,S=Ve.degToRad(a.axialTiltDeg);x.rotation.z=S,b.add(x),this.root.add(b);let C=p(a.biome)?w[a.biome]:void 0,T=d(a.seed,a.biome)===`lava`,E=I(a.seed,a.biome,!!a.orbitalFeature),D=f(a.atmosphereColor,E.hueTurns*.55,1,1),O=T?[D[0]*.58+.3696,D[1]*.58+.1932,D[2]*.58+.0924]:D,k=f(a.cloudTint??[.96,.98,1],E.hueTurns*.3,1,1),A=new V({vertexShader:Me,fragmentShader:qe,uniforms:{uAlbedoMap:{value:null},uOverlayMap:{value:null},uHasTex:{value:0},uHasClouds:{value:+!!a.hasClouds},uHasNightGlow:{value:T?2:a.hasNightGlow?a.biome===`lava`||a.biome===`mustafar_volcanic`||a.biome===`ilum_starkiller`||a.biome===`felucia_fungal`||a.biome===`hot_jupiter`||a.biome===`obsidian_giant`||a.biome===`sith_storm`||a.biome===`shattered_world`||a.biome===`plasma_storm_hell`||a.biome===`brown_dwarf_mottled`||a.biome===`alkali_hot_saturn`||a.biome===`magma_ice_world`||C?.template===`hot_jupiter_ember`||C?.template===`volcanic_caldera`||C?.template===`cratered_impact_basin`||C?.template===`tidally_locked_eyeball`||C?.template===`layered_canyon_chasma`||C?.template===`crystal_geode_facets`||C?.template===`hex_basalt_tessellation`||C?.template===`aurora_storm_marble_giant`||C?.template===`cryo_geyser_plume_world`||C?.template===`pixel_magma`||C?.template===`pixel_synthwave_giant`||C?.template===`pixel_glitch_anomaly`?2:1:0},uHasOceanSpec:{value:!T&&(a.hasOceanSpec||C?.ocean||a.biome===`mirror_ocean`||a.biome===`glacial_ocean`||a.biome===`archipelago_tropics`||a.biome===`ferric_ocean`||a.biome===`mudflat_delta`)?1:0},uIsGasGiant:{value:+!!Be(a.biome)},uCloudOffset:{value:0},uTexelSize:{value:new se(1/512,1/256)},uStarDir:{value:new G(1,0,0)},uStarTint:{value:l.clone()},uAtmoColor:{value:new G(...O)},uAtmoStrength:{value:a.atmosphereStrength},uFallbackColor:{value:new G(...Xn(a.biome))},uCloudTint:{value:new G(...k)},uSurfaceMaterial:{value:Be(a.biome)?0:h(a.surfaceMaterial??t(a.biome,a.seed))},uMaterialStrength:{value:Be(a.biome)?0:a.materialStrength??.88},uColorVariant:{value:new G(E.hueTurns,E.satScale,E.valScale)},uPixelated:{value:+!!n(a.biome)},uVoidBlack:{value:+!!o(a.biome)}}});this.ownedMaterials.push(A);let j=new q(m,A),M=a.oblateness??1,N=a.tidalStretch??1;if(j.scale.set(a.sceneRadius*N,a.sceneRadius*M,a.sceneRadius),x.add(j),a.auroraColor){let e=a.sceneRadius*.42,t=a.sceneRadius*.19,n=new z(e*1.18,e*.88,t,40,1,!0);this.ownedGeometries.push(n);let r=new V({vertexShader:Fn,fragmentShader:In,transparent:!0,depthWrite:!1,side:2,blending:2,uniforms:{uTime:{value:0},uAuroraColor:{value:new G(...a.auroraColor)},uSeed:{value:a.seed%100*.17}}});this.ownedMaterials.push(r),this.featureTimeMats.push(r);let i=a.sceneRadius*M*.945,o=new q(n,r);o.position.y=i,o.renderOrder=3,x.add(o);let s=new q(n,r);s.position.y=-i,s.rotation.x=Math.PI,s.renderOrder=3,x.add(s)}let P=null,F=null;if(a.rings){let e=a.sceneRadius*a.rings.innerRadii,t=a.sceneRadius*a.rings.outerRadii,n=a.rings.ringStyle===`pixel_ring`?4:a.rings.ringStyle===`rocky_rubble`?3:a.rings.ringStyle===`shipyard_ring`?2:+(a.rings.ringStyle===`asteroid_debris`),r=new H;r.rotation.order=`YXZ`,r.rotation.y=Ve.degToRad(a.rings.yawDeg??0),r.rotation.x=Ve.degToRad(a.rings.tiltDeg??0),r.rotation.z=Ve.degToRad(a.rings.rollDeg??0),x.add(r);let i=new Ce(e,t,128,1);this.ownedGeometries.push(i),P=new V({vertexShader:He,fragmentShader:xe,transparent:!0,depthWrite:!1,blending:1,side:2,uniforms:{uInnerR:{value:e},uOuterR:{value:t},uPlanetR:{value:a.sceneRadius},uColorInner:{value:new G(...a.rings.colorInner)},uColorOuter:{value:new G(...a.rings.colorOuter)},uOpacity:{value:a.rings.opacity},uStarDir:{value:new G(1,0,0)},uPlanetCenterRel:{value:new G},uRingStyle:{value:n},uPatternSeed:{value:a.rings.patternSeed??a.seed%997+1.37}}}),this.ownedMaterials.push(P);let o=new q(i,P);if(o.rotation.x=Math.PI*.5,r.add(o),a.rings.ringStyle===`asteroid_debris`||a.rings.ringStyle===`rocky_rubble`){let n=a.rings.ringStyle===`asteroid_debris`,i=Math.min(420,Math.max(120,a.rings.rockCount??(n?360:240))),o=this.sharedRockGeo;F=new V({vertexShader:zn,fragmentShader:Bn,uniforms:{uStarDir:{value:new G(1,0,0)},uPlanetCenterRel:{value:new G},uPlanetR:{value:a.sceneRadius}}}),this.ownedMaterials.push(F);let s=new Ke(o,F,i),c=new Te,l=new oe,u=(a.seed^0x9e3779b9)>>>0,d=()=>{u=u+0x6d2b79f5|0;let e=Math.imul(u^u>>>15,1|u);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296},f=a.sceneRadius*(a.rings.rockThickness??.085),p=a.rings.rockScale??1,m=t-e;for(let t=0;t<i;t++){let r=d(),o=Math.min(.985,Math.max(.015,r+Math.sin(r*Math.PI*5)*.035)),u=e+o*m,h=d()*Math.PI*2,g=(d()+d()-1)*f*.65,_=t<Math.max(8,Math.floor(i*.045)),v=a.sceneRadius*p*(_?.024+d()*.028:.0065+d()**2.2*.026);c.position.set(Math.cos(h)*u,g,Math.sin(h)*u),c.rotation.set(d()*Math.PI,d()*Math.PI,d()*Math.PI),c.scale.set(v*(.68+d()*.92),v*(.48+d()*.72),v*(.68+d()*.92)),c.updateMatrix(),s.setMatrixAt(t,c.matrix);let y=.42+d()*.56,b=a.rings.colorInner[0]*(1-o)+a.rings.colorOuter[0]*o,x=a.rings.colorInner[1]*(1-o)+a.rings.colorOuter[1]*o,S=a.rings.colorInner[2]*(1-o)+a.rings.colorOuter[2]*o;l.setRGB(Math.min(1,b*y*(n?1.08:1.12)),Math.min(1,x*y*(n?.9:1.04)),Math.min(1,S*y*(n?.8:.98))),s.setColorAt(t,l)}s.instanceMatrix.needsUpdate=!0,s.instanceColor&&(s.instanceColor.needsUpdate=!0),r.add(s),this.featureSpinObjects.push({obj:s,speed:a.rings.spinSpeed??.045})}}let L=r(a.orbitRadius,a.eccentricity,a.inclinationDeg,a.initialAngle),R=Math.atan2(-L.z,-L.x)+(a.rings?.68:.76);if(a.biome===`ilum_starkiller`){let e=Math.atan2(-L.z,-L.x);j.rotation.y=-(e+Math.PI-.96)}let ee=!!a.isRingworld;if(ee&&(j.visible=!1),a.isRingworld){let e=Lt(a.sceneRadius,a.seed);x.add(e.group),this.ownedGeometries.push(...e.geometries),this.ownedMaterials.push(...e.materials),this.featureTimeMats.push(...e.timeMats);for(let t of e.starDirMats)this.featureStarDirMats.push({mat:t,bodyId:a.id});for(let t of e.spinObjects)this.featureSpinObjects.push({obj:t.obj,speed:t.speed,axis:t.axis})}a.orbitalFeature&&this.attachOrbitalFeature(a.orbitalFeature,a.sceneRadius,x,a.id,R,j);let B={id:a.id,biome:a.biome,seed:a.seed,hueShift:a.hueShift,needsOverlay:a.hasClouds||a.hasNightGlow||T,spec:a,rootGroup:b,tiltGroup:x,mesh:j,material:A,ringMaterial:P,ringRockMaterial:F,orbitLine:y,orbitLineMat:v,moons:[],maxMoonOrbit:a.moons.reduce((e,t)=>Math.max(e,t.orbitSceneUnits),a.sceneRadius*3.5),angle:a.initialAngle,angularSpeed:e(a.orbitalPeriodDays)*(a.biome===`ilum_starkiller`?.14:1),spinSpeed:ee?0:Math.PI*2/Math.max(4,a.rotationHours)*(a.biome===`ilum_starkiller`?.012:.14),tiltRad:S,tidalStretch:a.tidalStretch??1,world64:{x:0,y:0,z:0},bakedWidth:ee?4096:0,pendingWidth:ee?4096:0,activeBaker:null,activeGpuJob:null,activeCacheKey:null};if(this.planetNodes.push(B),this.planetById.set(a.id,B),a.orbitalFeature===`starkiller_weapon`){let e=i.star.sceneRadius,t=Math.max(a.sceneRadius*5,a.orbitRadius-e*.8),n=Ct(a.sceneRadius,e,t);b.add(n.group),this.ownedGeometries.push(...n.geometries),this.ownedMaterials.push(...n.materials),this.featureTimeMats.push(...n.timeMats);for(let e of n.spinObjects)this.featureSpinObjects.push({obj:e.obj,speed:e.speed});this.starkillerSiphonNodes.push({group:n.group,planetNode:B,starRadius:e,baseSpan:t})}for(let e of a.moons){let i=new Float32Array(144);for(let t=0;t<48;t++){let n=r(e.orbitSceneUnits,e.eccentricity,e.inclinationDeg,t/48*Math.PI*2);i[t*3]=n.x,i[t*3+1]=n.y,i[t*3+2]=n.z}let o=new W;o.setAttribute(`position`,new U(i,3)),this.ownedGeometries.push(o);let s=new _e({color:8103128,transparent:!0,opacity:.34,depthWrite:!1});this.ownedMaterials.push(s);let c=new ve(o,s);c.visible=!1,x.add(c);let m=p(e.biome)?w[e.biome]:void 0,_=!!m?.clouds||e.biome===`gaia`||e.biome===`jungle`||e.biome===`ocean_storm`||e.biome===`kamino_tempest`||e.biome===`swamp`||e.biome===`ocean_world`||e.biome===`naboo_pastoral`||e.biome===`alderaan_alpine`||e.biome===`moon_amber_haze`,v=!!m?.ocean||e.biome===`gaia`||e.biome===`ocean_storm`||e.biome===`kamino_tempest`||e.biome===`ocean_world`||e.biome===`naboo_pastoral`||e.biome===`alderaan_alpine`,y=!!m?.nightGlow||e.biome===`lava`||e.biome===`mustafar_volcanic`||e.biome===`ocean_storm`||e.biome===`kamino_tempest`||e.biome===`acid_sulfur_ooze`||e.biome===`hex_basalt_titan`||e.biome===`frozen_blood_ice`||e.biome===`opal_iridescent_world`||e.biome===`moon_sulfur_plume`,b=m?m.atmo:e.biome===`moon_amber_haze`?[.9,.68,.36]:e.biome===`moon_sulfur_plume`?[.9,.8,.42]:e.biome===`moon_cryo_geyser`?[.68,.86,.98]:e.biome===`moon_rust_lineae`?[.78,.76,.82]:e.biome===`moon_regolith_rays`?[.68,.68,.7]:e.biome===`jungle`||e.biome===`swamp`?[.38,.78,.62]:e.biome===`gaia`||e.biome===`alderaan_alpine`||e.biome===`naboo_pastoral`?[.38,.72,1]:e.biome===`ocean_storm`||e.biome===`kamino_tempest`||e.biome===`ocean_world`?[.32,.7,.98]:e.biome===`lava`||e.biome===`mustafar_volcanic`?[1,.42,.16]:[.55,.72,.95],S=m?m.atmoStr:e.biome===`moon_amber_haze`?.68:e.biome===`moon_regolith_rays`?.06:e.biome===`moon_sulfur_plume`?.3:e.biome===`moon_cryo_geyser`?.24:e.biome===`moon_rust_lineae`?.2:e.biome===`jungle`||e.biome===`gaia`||e.biome===`swamp`?.58:e.biome===`ocean_storm`||e.biome===`kamino_tempest`||e.biome===`ocean_world`?.72:e.biome===`lava`||e.biome===`mustafar_volcanic`?.42:.18,C=d(e.seed,e.biome)===`lava`,T=I(e.seed,e.biome,!!e.orbitalFeature),E=f(b,T.hueTurns*.55,1,1),D=C?[E[0]*.58+.3696,E[1]*.58+.1932,E[2]*.58+.0924]:E,O=f(e.cloudTint??[.96,.98,1],T.hueTurns*.3,1,1),k=new V({vertexShader:Me,fragmentShader:qe,uniforms:{uAlbedoMap:{value:null},uOverlayMap:{value:null},uHasTex:{value:0},uHasClouds:{value:+!!_},uHasNightGlow:{value:C?2:y?e.biome===`lava`||e.biome===`mustafar_volcanic`||e.biome===`moon_sulfur_plume`||m?.template===`volcanic_caldera`?2:1:0},uHasOceanSpec:{value:!C&&v?1:0},uIsGasGiant:{value:0},uCloudOffset:{value:0},uTexelSize:{value:new se(1/256,1/128)},uStarDir:{value:new G(1,0,0)},uStarTint:{value:l.clone()},uAtmoColor:{value:new G(...D)},uAtmoStrength:{value:S},uFallbackColor:{value:new G(...Xn(e.biome))},uCloudTint:{value:new G(...O)},uSurfaceMaterial:{value:h(e.surfaceMaterial??t(e.biome,e.seed))},uMaterialStrength:{value:.82},uColorVariant:{value:new G(T.hueTurns,T.satScale,T.valScale)},uPixelated:{value:+!!n(e.biome)},uVoidBlack:{value:0}}});this.ownedMaterials.push(k);let A=new H,j=new q(g,k);j.scale.setScalar(e.sceneRadius),A.add(j),this.root.add(A);let M=e.orbitalFeature===`death_star_1`,N=e.orbitalFeature===`executor_ssd`,P=M||N;P&&(j.visible=!1,s.color.setHex(5401477));let F=null;if(e.orbitalFeature){let t=Math.atan2(-L.z,-L.x)+.74,n=M?Math.max(e.sceneRadius*3.2,e.orbitSceneUnits-a.sceneRadius*.985-e.sceneRadius*1.16):void 0;F=this.attachOrbitalFeature(e.orbitalFeature,e.sceneRadius,A,e.id,t,j,n)}if(e.hasRareMonolith){let t=new H,n=e.sceneRadius*.045,r=new J(+n,n*9,n*4),i=new Xe({color:329224,metalness:.92,roughness:.08,emissive:461330,emissiveIntensity:.25});this.ownedGeometries.push(r),this.ownedMaterials.push(i);let a=new q(r,i);a.position.set(e.sceneRadius*1.68,e.sceneRadius*.34,0),a.rotation.set(.14,.42,-.08),t.add(a),A.add(t),this.featureSpinObjects.push({obj:t,speed:.06})}let R={id:e.id,biome:e.biome,seed:e.seed,hueShift:e.hueShift,needsOverlay:_||y||C,spec:e,parentNode:B,rootGroup:A,mesh:j,material:k,orbitLine:c,orbitLineMat:s,angle:e.initialAngle,angularSpeed:u(e.periodDays)*(e.retrograde?-1:1)*(P?.24:1),spinSpeed:P?0:.14,world64:{x:0,y:0,z:0},bakedWidth:P?4096:0,pendingWidth:P?4096:0,activeBaker:null,activeGpuJob:null,activeCacheKey:null};M&&F?(F.rotation.order=`YXZ`,this.deathStarAimNodes.push({obj:F,moonNode:R})):N&&F&&(F.rotation.order=`YXZ`,this.ssdOrientNodes.push({obj:F,moonNode:R})),B.moons.push(R),this.moonById.set(e.id,R)}}for(let e of this.planetNodes)e.bakedWidth<4096&&this.enqueueBake(e,256,!1)}attachOrbitalFeature(e,t,n,r,i=.76,a,o){if(e===`death_star_1`){let e=xt(t,o??t*4.8);n.add(e.group),this.ownedGeometries.push(...e.geometries),this.ownedMaterials.push(...e.materials),this.featureTimeMats.push(...e.timeMats);for(let t of e.starDirMats)this.featureStarDirMats.push({mat:t,bodyId:r});for(let t of e.spinObjects)this.featureSpinObjects.push({obj:t.obj,speed:t.speed,axis:t.axis});return e.group}if(e===`executor_ssd`){let e=Ut(t);n.add(e.group),this.ownedGeometries.push(...e.geometries),this.ownedMaterials.push(...e.materials),this.featureTimeMats.push(...e.timeMats);for(let t of e.starDirMats)this.featureStarDirMats.push({mat:t,bodyId:r});for(let t of e.spinObjects)this.featureSpinObjects.push({obj:t.obj,speed:t.speed,axis:t.axis});return e.group}if(e===`starkiller_weapon`){let e=a??n,i=St(a?1:t);e.add(i.group),this.ownedGeometries.push(...i.geometries),this.ownedMaterials.push(...i.materials),this.featureTimeMats.push(...i.timeMats);for(let e of i.starDirMats)this.featureStarDirMats.push({mat:e,bodyId:r});return i.group}if(e===`scarif_shield_gate`){let e=i-.44,a=new G(Math.cos(e)*.93,.34,Math.sin(e)*.93).normalize(),o=new K(t*1.045,64,48),s=new V({vertexShader:Ln,fragmentShader:Rn,transparent:!0,depthWrite:!1,blending:2,uniforms:{uTime:{value:0},uGateDir:{value:a.clone()}}});this.ownedGeometries.push(o),this.ownedMaterials.push(s),this.featureTimeMats.push(s);let c=new q(o,s);c.renderOrder=4,n.add(c);let l=new H,u=a.clone().multiplyScalar(t*1.092);l.position.copy(u),l.lookAt(0,0,0);let d=new V({vertexShader:Vn,fragmentShader:Hn,uniforms:{uStarDir:{value:new G(1,0,0)},uBaseColor:{value:new G(.76,.81,.88)}}}),f=new V({vertexShader:Vn,fragmentShader:Hn,uniforms:{uStarDir:{value:new G(1,0,0)},uBaseColor:{value:new G(.32,.37,.44)}}}),p=new Ue({color:6221567,transparent:!0,opacity:.96}),m=new Ue({color:0xffc864});this.ownedMaterials.push(d,f,p,m),this.featureStarDirMats.push({mat:d,bodyId:r},{mat:f,bodyId:r});let h=t*.165,g=new Fe(h,h*.15,14,40),_=new Fe(h*.82,h*.055,8,40),v=new J(h*1.95,h*.24,h*.16),y=new J(h*.22,h*1.38,h*.14),b=new J(h*.36,h*.18,h*.44),x=new K(h*.064,8,8);this.ownedGeometries.push(g,_,v,y,b,x),l.add(new q(g,d)),l.add(new q(_,p));for(let e of[-1,1]){let t=new q(v,f);t.position.set(e*h*1.68,0,0),l.add(t);let n=new q(x,m);n.position.set(e*h*2.66,0,0),l.add(n)}for(let e of[-1,1]){let t=new q(y,d);t.position.set(0,e*h*1.3,0),l.add(t)}let S=new q(b,d);S.position.set(0,h*1.06,-h*.2),l.add(S),n.add(l)}else if(e===`death_star_2`){let e=new H,a=t*.3,o=new K(a,48,36),s=new V({vertexShader:Un,fragmentShader:Wn,uniforms:{uStarDir:{value:new G(1,0,0)},uTime:{value:0}}});this.ownedGeometries.push(o),this.ownedMaterials.push(s),this.featureTimeMats.push(s),this.featureStarDirMats.push({mat:s,bodyId:r});let c=new q(o,s),l=new G(Math.cos(i),.24,Math.sin(i)).normalize(),u=new G(Math.sin(i),0,-Math.cos(i)).normalize().clone().multiplyScalar(t*1.62).add(new G(0,t*.68,0));c.position.copy(u),c.lookAt(u.clone().add(l.clone().multiplyScalar(10))),e.add(c);let d=c.position.clone(),f=d.length()-t*.96-a*.85;if(f>.01){let n=new z(a*.065,t*.025,f,12,1,!0),r=new Ue({color:4126860,transparent:!0,opacity:.44,depthWrite:!1,blending:2,side:2});this.ownedGeometries.push(n),this.ownedMaterials.push(r);let i=new q(n,r),o=d.clone().normalize();i.position.copy(o.clone().multiplyScalar(t*.96+f*.5)),i.quaternion.setFromUnitVectors(new G(0,1,0),o),e.add(i)}n.add(e),this.featureSpinObjects.push({obj:e,speed:.012})}else if(e===`exegol_red_veil`){let e=new K(t*1.55,40,28),r=new V({vertexShader:Gn,fragmentShader:Kn,side:1,transparent:!0,depthWrite:!1,blending:2,uniforms:{uTime:{value:0}}});this.ownedGeometries.push(e),this.ownedMaterials.push(r),this.featureTimeMats.push(r);let i=new q(e,r);return i.renderOrder=3,n.add(i),i}return null}setOrbitsVisible(e){this.orbitsVisible=e}hideOrbitsForSnapshot(){let e=[];for(let t of this.planetNodes){t.orbitLine.visible&&(t.orbitLine.visible=!1,e.push(t.orbitLine));for(let n of t.moons)n.orbitLine.visible&&(n.orbitLine.visible=!1,e.push(n.orbitLine))}return()=>{for(let t of e)t.visible=!0}}setBeltsVisible(e){this.beltsVisible=e,this.beltPts&&(this.beltPts.visible=e)}setHdTargetWidth(e){let t=e>=2048?2048:1024;this.hdTargetWidth!==t&&(this.hdTargetWidth=t,this.lastFocusedBodyId&&this.upgradeBodyToHd(this.lastFocusedBodyId))}upgradeBodyToHd(e){this.lastFocusedBodyId=e;let t=this.isSoftwareGl?Math.min(this.hdTargetWidth,1024):this.hdTargetWidth,n=this.planetById.get(e);if(n){this.enqueueBake(n,t,!0);for(let e of n.moons)e.bakedWidth<128&&this.enqueueBake(e,128,!1);return}let r=this.moonById.get(e);r&&this.enqueueBake(r,t>>1,!0)}syncPinnedGpuKeys(){if(!this.gpuBaker)return;let e=[];for(let t of this.planetNodes){t.activeCacheKey&&e.push(t.activeCacheKey);for(let n of t.moons)n.activeCacheKey&&e.push(n.activeCacheKey)}this.gpuBaker.setPinnedKeys(e)}applyGpuBakedEntry(e,t){e.activeGpuJob=null,e.activeCacheKey=t.key,e.material.uniforms.uAlbedoMap.value=t.albedoRT.texture,t.overlayRT&&(e.material.uniforms.uOverlayMap.value=t.overlayRT.texture),e.material.uniforms.uHasTex.value=1,e.material.uniforms.uTexelSize.value.set(1/t.width,1/t.height),e.bakedWidth=t.width,this.syncPinnedGpuKeys()}enqueueBake(e,t,n){if(this.disposed||e.bakedWidth>=t)return;if(this.gpuBaker){let n=this.gpuBaker.makeKey(e.biome,e.seed,e.hueShift,e.needsOverlay,t),r=this.gpuBaker.getCached(n);if(r){e.pendingWidth=Math.max(e.pendingWidth,t),e.activeGpuJob?.cancel(),this.applyGpuBakedEntry(e,r);let n=this.bakeQueue.indexOf(e);n>=0&&e.bakedWidth>=e.pendingWidth&&this.bakeQueue.splice(n,1);return}}t>e.pendingWidth&&(e.pendingWidth=t,e.activeBaker=null,e.activeGpuJob&&e.activeGpuJob.width<t&&(e.activeGpuJob.cancel(),e.activeGpuJob=null));let r=this.bakeQueue.indexOf(e);if(r>=0&&this.bakeQueue.splice(r,1),n){if(this.gpuBaker)for(let t of this.bakeQueue)t!==e&&t.activeGpuJob&&(t.activeGpuJob.cancel(),t.activeGpuJob=null);this.bakeQueue.unshift(e)}else this.bakeQueue.push(e);this.gpuBaker||this.pumpBakeQueue()}stepGpuBakeFrame(e=!1){if(!this.disposed&&this.gpuBaker&&this.bakeQueue.length!==0&&!e)for(;this.bakeQueue.length>0;){let e=this.bakeQueue[0];if(!e||e.bakedWidth>=e.pendingWidth){this.bakeQueue.shift();continue}let t=e.id===this.lastFocusedBodyId?512:256,n=e.bakedWidth===0&&e.pendingWidth>t?t:e.pendingWidth;e.activeGpuJob||=this.gpuBaker.createJob(e.biome,e.seed,e.hueShift,e.needsOverlay,n,n>>1);let r=e.activeGpuJob.step();r&&(this.applyGpuBakedEntry(e,r),e.bakedWidth>=e.pendingWidth&&this.bakeQueue.shift());return}}bakeCompareAlbedoTexture(e,t,n=0){if(!this.gpuBaker)return null;let r=this.gpuBaker.makeKey(e,t,n,!1,512),i=this.gpuBaker.getCached(r);if(i)return i.albedoTex;let a=this.gpuBaker.createJob(e,t,n,!1,512,256);for(let e=0;e<64;e++){let e=a.step();if(e)return e.albedoTex}return null}pumpBakeQueue(){this.disposed||this.gpuBaker||this.bakeTimer!==0||this.bakeQueue.length===0||(this.bakeTimer=window.setTimeout(()=>{if(this.bakeTimer=0,this.disposed||this.bakeQueue.length===0)return;let e=this.bakeQueue[0];if(!e||e.bakedWidth>=e.pendingWidth)this.bakeQueue.shift();else{if(!e.activeBaker){let t=e.bakedWidth===0&&e.pendingWidth>512?512:e.pendingWidth;e.activeBaker=Ye(e.biome,e.seed,e.hueShift,e.needsOverlay,this.maxAnisotropy,t,t>>1)}let t=e.pendingWidth>=2048&&e.bakedWidth>=512?22:14,n=e.activeBaker.step(t);n&&(e.activeBaker=null,this.ownedTextures.push(n.albedoTex),e.material.uniforms.uAlbedoMap.value=n.albedoTex,n.overlayTex&&(this.ownedTextures.push(n.overlayTex),e.material.uniforms.uOverlayMap.value=n.overlayTex),e.material.uniforms.uHasTex.value=1,e.material.uniforms.uTexelSize.value.set(1/n.width,1/n.height),e.bakedWidth=n.width,e.bakedWidth>=e.pendingWidth&&this.bakeQueue.shift())}this.bakeQueue.length>0&&this.pumpBakeQueue()},12))}stepOrbits(e,t){if(this.currentSpec){if(this.starMesh&&this.currentSpec.star.starRank!==`black_hole`&&this.currentSpec.star.starRank!==`white_hole`&&(this.starMesh.rotation.y+=e*.032),this.starMat&&(this.starMat.uniforms.uTime.value=t),this.glareMat&&(this.glareMat.uniforms.uTime.value=t),this.companionStarMat&&(this.companionStarMat.uniforms.uTime.value=t),this.companionStarPivot&&(this.companionStarPivot.rotation.y+=e*.085),this.protoDiskMat&&(this.protoDiskMat.uniforms.uTime.value=t),this.bhVolMat&&(this.bhVolMat.uniforms.uTime.value=t),this.bhBloomMat&&(this.bhBloomMat.uniforms.uTime.value=t),this.bhSecondaryBloomMat&&(this.bhSecondaryBloomMat.uniforms.uTime.value=t),this.companionBhVolMat){this.companionBhVolMat.uniforms.uTime.value=t,this.companionBhBloomMat&&(this.companionBhBloomMat.uniforms.uTime.value=t),this.companionBhAngle+=e*.095;let n=Math.cos(this.companionBhAngle),r=Math.sin(this.companionBhAngle),i=Math.sin(this.companionBhAngle)*.11;this.companionBhPos.x=n*this.companionBhOrbitDist,this.companionBhPos.y=i*this.companionBhOrbitDist,this.companionBhPos.z=r*this.companionBhOrbitDist,this.companionBhMesh&&this.companionBhMesh.position.set(this.companionBhPos.x,this.companionBhPos.y,this.companionBhPos.z),this.companionBhBloomMesh&&this.companionBhBloomMesh.position.set(this.companionBhPos.x,this.companionBhPos.y,this.companionBhPos.z)}if(this.bhSecondaryVolMat){this.bhSecondaryVolMat.uniforms.uTime.value=t,this.binaryBhAngle+=e*.14;let n=Math.cos(this.binaryBhAngle),r=Math.sin(this.binaryBhAngle),i=Math.sin(this.binaryBhAngle)*.08;this.binaryBhPos1.x=n*this.binaryBhOrbitR1,this.binaryBhPos1.y=i*this.binaryBhOrbitR1,this.binaryBhPos1.z=r*this.binaryBhOrbitR1,this.binaryBhPos2.x=-n*this.binaryBhOrbitR2,this.binaryBhPos2.y=-i*this.binaryBhOrbitR2,this.binaryBhPos2.z=-r*this.binaryBhOrbitR2,this.bhPrimaryMesh&&this.bhPrimaryMesh.position.set(this.binaryBhPos1.x,this.binaryBhPos1.y,this.binaryBhPos1.z),this.bhBloomMesh&&this.bhBloomMesh.position.set(this.binaryBhPos1.x,this.binaryBhPos1.y,this.binaryBhPos1.z),this.bhSecondaryMesh&&this.bhSecondaryMesh.position.set(this.binaryBhPos2.x,this.binaryBhPos2.y,this.binaryBhPos2.z),this.bhSecondaryBloomMesh&&this.bhSecondaryBloomMesh.position.set(this.binaryBhPos2.x,this.binaryBhPos2.y,this.binaryBhPos2.z)}this.pulsarBeamGroup&&(this.pulsarBeamGroup.rotation.y+=e*3.8);for(let e of this.pulsarBeamMats)e.uniforms.uTime.value=t;for(let e of this.featureTimeMats)e.uniforms.uTime.value=t;for(let t of this.featureSpinObjects)t.axis===`x`?t.obj.rotation.x+=t.speed*e:t.axis===`z`?t.obj.rotation.z+=t.speed*e:t.obj.rotation.y+=t.speed*e;for(let n of this.planetNodes){n.angle+=n.angularSpeed*e;let i=r(n.spec.orbitRadius,n.spec.eccentricity,n.spec.inclinationDeg,n.angle,On);if(n.world64.x=i.x,n.world64.y=i.y,n.world64.z=i.z,n.tidalStretch<=1.001&&(n.mesh.rotation.y+=n.spinSpeed*e),n.material.uniforms.uCloudOffset.value=t*.0024%1,n.moons.length>0){let t=Math.cos(n.tiltRad),i=Math.sin(n.tiltRad);for(let a of n.moons){a.angle+=a.angularSpeed*e;let o=r(a.spec.orbitSceneUnits,a.spec.eccentricity,a.spec.inclinationDeg,a.angle,On);a.world64.x=n.world64.x+(o.x*t-o.y*i),a.world64.y=n.world64.y+(o.x*i+o.y*t),a.world64.z=n.world64.z+o.z,a.mesh.rotation.y+=a.spinSpeed*e}}}}}syncFloatingOrigin(e,t,n,r,i,a=1){if(!this.currentSpec)return;let s=a>.005;if(this.root.visible=s,!s)return;this.heliocentricGroup.position.set(-e,-t,-n),this.beltPts&&(this.beltPts.visible=this.beltsVisible&&a>.01),this.beltMat&&(this.beltMat.opacity=.42*a);let c=Math.hypot(e,t,n);if(this.bhVolMat){if(this.bhSecondaryVolMat){let r=this.binaryBhPos1.x-e,i=this.binaryBhPos1.y-t,a=this.binaryBhPos1.z-n,o=this.binaryBhPos2.x-e,s=this.binaryBhPos2.y-t,c=this.binaryBhPos2.z-n;this.bhVolMat.uniforms.uBhCenterRel.value.set(r,i,a),this.bhSecondaryVolMat.uniforms.uBhCenterRel.value.set(o,s,c);let l=r*r+i*i+a*a,u=o*o+s*s+c*c;this.bhPrimaryMesh&&this.bhSecondaryMesh&&(this.bhPrimaryMesh.renderOrder=l<=u?4:3,this.bhSecondaryMesh.renderOrder=u<l?4:3)}else this.bhVolMat.uniforms.uBhCenterRel.value.set(-e,-t,-n)}if(this.bhBloomMesh&&this.bhBloomMat){let e=Math.max(this.bhRs*19.5,Math.min(c*.24,this.bhRs*44));this.bhBloomMesh.scale.set(e,e,1),this.bhBloomMat.uniforms.uIntensity.value=.68*a}if(this.bhSecondaryBloomMesh&&this.bhSecondaryBloomMat){let e=Math.max(this.bhSecondaryRs*19.5,Math.min(c*.18,this.bhSecondaryRs*40));this.bhSecondaryBloomMesh.scale.set(e,e,1),this.bhSecondaryBloomMat.uniforms.uIntensity.value=.58*a}if(this.companionBhVolMat){let r=this.companionBhPos.x-e,i=this.companionBhPos.y-t,o=this.companionBhPos.z-n;if(this.companionBhVolMat.uniforms.uBhCenterRel.value.set(r,i,o),this.companionBhBloomMesh&&this.companionBhBloomMat){let e=Math.hypot(r,i,o),t=Math.max(this.companionBhRs*19.5,Math.min(e*.22,this.companionBhRs*42));this.companionBhBloomMesh.scale.set(t,t,1),this.companionBhBloomMat.uniforms.uIntensity.value=.6*a}}let l=this.currentSpec.star.starRank,u=l===`hypergiant`?1.38:l===`wolf_rayet`?1.44:l===`carbon_giant`?1.34:l===`supergiant`?1.24:1;if(this.glareMesh&&this.glareMat){if(a<.01)this.glareMesh.visible=!1;else{this.glareMesh.visible=!0;let e=this.currentSpec.star.sceneRadius,t=e*(l===`wolf_rayet`?3.5:l===`carbon_giant`?3.2:2.85)*u,n=Math.max(t,Math.min(c*.115,19e4)*u),r=Math.max(0,Math.min(1,(c/Math.max(.01,e)-10)/32)),i=r*r*(3-2*r),o=(t+(n-t)*i)*a;this.glareMesh.scale.set(o,o,1);let s=Math.max(0,Math.min(1,(c/Math.max(.01,e)-8)/26));this.glareMat.uniforms.uFarBoost.value=s*s*(3-2*s),this.glareMat.uniforms.uLimbRatio.value=Math.max(.001,Math.min(.45,e*2/Math.max(.001,o)))}}let d=this.planetById.has(r)?r:this.moonById.get(r)?.parentNode.id??null,f=this.orbitsVisible&&(r===`system`||r===this.currentSpec.star.id||i);for(let i of this.planetNodes){let s=i.world64.x-e,c=i.world64.y-t,l=i.world64.z-n;i.rootGroup.position.set(s,c,l);let u=Math.hypot(i.world64.x,i.world64.y,i.world64.z)||1,p=-i.world64.x/u,m=-i.world64.y/u,h=-i.world64.z/u;if(i.material.uniforms.uStarDir.value.set(p,m,h),i.tidalStretch>1.001&&(i.mesh.rotation.y=Math.atan2(-h,p)),i.ringMaterial&&(i.ringMaterial.uniforms.uStarDir.value.set(p,m,h),i.ringMaterial.uniforms.uPlanetCenterRel.value.set(s,c,l)),i.ringRockMaterial&&(i.ringRockMaterial.uniforms.uStarDir.value.set(p,m,h),i.ringRockMaterial.uniforms.uPlanetCenterRel.value.set(s,c,l)),i.orbitLine.visible=f&&d!==i.id&&a>.01,i.orbitLineMat.opacity=(o(i.spec.biome)?.045:.28)*a,i.moons.length>0){let o=Math.hypot(s,c,l),u=i.maxMoonOrbit;if(d===i.id||o<u*68){let s=Math.max(0,Math.min(1,1-(o-u*10)/(u*22))),c=this.orbitsVisible&&(d===i.id||s>.04),l=d===i.id?.38:.32*s,f=i.material.uniforms.uCloudOffset.value;for(let o of i.moons){o.rootGroup.visible||(o.rootGroup.visible=!0),o.rootGroup.position.set(o.world64.x-e,o.world64.y-t,o.world64.z-n);let i=Math.hypot(o.world64.x,o.world64.y,o.world64.z)||1;o.material.uniforms.uStarDir.value.set(-o.world64.x/i,-o.world64.y/i,-o.world64.z/i),o.material.uniforms.uCloudOffset.value=f,o.orbitLine.visible=c&&r!==o.id&&a>.01,o.orbitLineMat.opacity=l*(o.spec.orbitalFeature===`death_star_1`||o.spec.orbitalFeature===`executor_ssd`?.22:1)*a}}else for(let e of i.moons)e.rootGroup.visible&&(e.rootGroup.visible=!1),e.orbitLine.visible&&(e.orbitLine.visible=!1)}}for(let e of this.featureStarDirMats){let t=this.planetById.get(e.bodyId),n=t?null:this.moonById.get(e.bodyId),r=t?.world64??n?.world64;if(r){let t=Math.hypot(r.x,r.y,r.z)||1;e.mat.uniforms.uStarDir.value.set(-r.x/t,-r.y/t,-r.z/t)}}if(this.deathStarAimNodes.length>0){let e=Math.asin(Math.max(-1,Math.min(1,bt.y)));for(let t of this.deathStarAimNodes){let n=t.moonNode,r=n.parentNode,i=r.world64.x-n.world64.x,a=r.world64.y-n.world64.y,o=r.world64.z-n.world64.z,s=Math.hypot(i,a,o)||1,c=i/s,l=a/s,u=o/s,d=Math.atan2(c,u),f=Math.asin(Math.max(-1,Math.min(1,l)));t.obj.rotation.set(e-f,d,0,`YXZ`)}}for(let e of this.ssdOrientNodes){let t=e.moonNode,n=t.parentNode,r=t.world64.x-n.world64.x,i=-(t.world64.z-n.world64.z),a=Math.atan2(i,r);e.obj.rotation.set(.04,a,.14,`YXZ`)}for(let e of this.starkillerSiphonNodes){let t=e.planetNode.world64,n=Math.hypot(t.x,t.y,t.z)||1;this._aimScratch.set(-t.x/n,-t.y/n,-t.z/n),e.group.quaternion.setFromUnitVectors(this._upVec,this._aimScratch);let r=Math.max(e.planetNode.spec.sceneRadius*3,n-e.starRadius*.8);e.group.scale.set(1,r/Math.max(.01,e.baseSpan),1)}}getBodyWorld64(e,t){if(!this.currentSpec)return!1;if(e===`system`||e===this.currentSpec.star.id)return t.x=0,t.y=0,t.z=0,!0;let n=this.planetById.get(e);if(n)return t.x=n.world64.x,t.y=n.world64.y,t.z=n.world64.z,!0;let r=this.moonById.get(e);return r?(t.x=r.world64.x,t.y=r.world64.y,t.z=r.world64.z,!0):!1}getBodyRadius(e){if(!this.currentSpec)return 0;if(e===this.currentSpec.star.id)return this.currentSpec.star.sceneRadius;let t=this.planetById.get(e);if(t)return t.spec.sceneRadius;let n=this.moonById.get(e);return n?n.spec.sceneRadius:0}getBodyPhysicalRadiusUnit(e){if(!this.currentSpec)return 0;if(e===this.currentSpec.star.id){let e=this.currentSpec.star.starRank;return(e===`black_hole`||e===`white_hole`)&&this.bhRs>0?this.bhRs:this.currentSpec.star.sceneRadius}return this.getBodyRadius(e)}getBodyRingOuterRatio(e){if(!this.currentSpec)return 0;if(e===this.currentSpec.star.id){let e=this.currentSpec.star;return e.starRank===`black_hole`||e.starRank===`white_hole`?e.binaryBlackHole?24:e.companionStar?Math.max(15.5,e.companionStar.orbitRadii+e.companionStar.radiusRatio*1.5):14.5:e.hasProtoDisk?6.2:e.companionStar?e.companionStar.orbitRadii+e.companionStar.radiusRatio*1.45:0}let t=this.planetById.get(e);return t&&t.spec.rings?t.spec.rings.outerRadii:0}getBodyFocusConfig(e){if(!this.currentSpec)return null;if(e===`system`){let e=this.getOverviewDistance();return{minDist:40,maxDist:e*5,targetDist:e,polar:.96,az:.68}}if(e===this.currentSpec.star.id){let e=this.currentSpec.star.sceneRadius,t=this.currentSpec.star.starRank===`black_hole`||this.currentSpec.star.starRank===`white_hole`,n=!!(t&&this.currentSpec.star.binaryBlackHole),r=!!(t&&this.currentSpec.star.companionStar),i=this.currentSpec.star.starRank===`neutron`,a=!!this.currentSpec.star.hasDysonSphere;return{minDist:e*(n?8.5:t?3.8:a?2.15:1.65),maxDist:e*220,targetDist:e*(n?44:r?22:t?12.2:i?11:a?5.65:4.4),polar:n?1.12:t?1.4:a?1.08:1.24,az:n?.14:t?.45:a?.84:.62}}let t=this.planetById.get(e);if(t){let e=t.spec.sceneRadius;if(t.spec.isRingworld)return{minDist:e*2.55,maxDist:Math.max(e*160,180),targetDist:e*5.65,polar:1.04,az:Math.atan2(-t.world64.z,-t.world64.x)+.74};if(t.spec.biome===`ilum_starkiller`){let n=Math.atan2(-t.world64.z,-t.world64.x);return{minDist:e*1.95,maxDist:Math.max(e*450,500),targetDist:e*5.2,polar:1.24,az:n+Math.PI-.68}}let n=!!t.spec.rings,r=t.spec.rings?.outerRadii??0,i=Math.max(2.78,Math.min(4.42,3.56-Math.log10(Math.max(.28,e))*.64)),a=n?Math.max(1.32,Math.min(2.15,.56*r+.12)):1,o=n?Math.max(i*1.24,r*1.92):i,s=e*(n?Math.max(2.45,Math.min(3.15,2+a*.48)):2.3);return{minDist:s,maxDist:Math.max(e*120,120),targetDist:Math.max(e*o,s*1.18),polar:n?1.14:1.24,az:Math.atan2(-t.world64.z,-t.world64.x)+(n?.68:.76)}}let n=this.moonById.get(e);if(n){let e=n.spec.sceneRadius;if(n.spec.orbitalFeature===`executor_ssd`){let t=Math.atan2(n.parentNode.world64.z-n.world64.z,n.parentNode.world64.x-n.world64.x);return{minDist:e*1.95,maxDist:Math.max(e*180,n.parentNode.spec.sceneRadius*48),targetDist:e*4.15,polar:1.16,az:t+Math.PI+.62}}if(n.spec.orbitalFeature===`death_star_1`){let t=Math.atan2(n.parentNode.world64.z-n.world64.z,n.parentNode.world64.x-n.world64.x);return{minDist:e*1.55,maxDist:Math.max(e*180,n.parentNode.spec.sceneRadius*48),targetDist:e*4,polar:1.22,az:t+Math.PI+.62}}let t=n.spec.orbitalFeature===`death_star_2`,r=e*2.45;return{minDist:r,maxDist:Math.max(e*160,n.parentNode.spec.sceneRadius*48),targetDist:Math.max(e*(t?5.1:3.8),r*1.18),polar:t?1.24:1.26,az:Math.atan2(-n.world64.z,-n.world64.x)+.74}}return null}isStar(e){return!!(this.currentSpec&&e===this.currentSpec.star.id)}getPlanets(){return this.planetNodes}findBodyUnderCursor(e,t,n,r,i,a,o,s,c=54){if(!this.currentSpec)return null;let l=null,u=c,d=(c,d,f)=>{let p=d.x-r,m=d.y-i,h=d.z-a;if(Yn.set(p,m,h).project(n),Yn.z<=-1||Yn.z>=1)return;let g=(Yn.x*.5+.5)*o,_=(-Yn.y*.5+.5)*s,v=Math.hypot(e-g,t-_);v<u&&(u=v,l={id:c,world64:d,radius:f,camDist:Math.hypot(p,m,h)})};for(let e of this.planetNodes){d(e.id,e.world64,e.spec.sceneRadius);for(let t of e.moons)d(t.id,t.world64,t.spec.sceneRadius)}return l}projectMarkers(e,t,n,r,i,a,o){if(!this.currentSpec)return[];let c=[],l=[{x:-t,y:-n,z:-r,r:this.currentSpec.star.sceneRadius,id:this.currentSpec.star.id}];for(let e of this.planetNodes)l.push({x:e.world64.x-t,y:e.world64.y-n,z:e.world64.z-r,r:e.spec.sceneRadius,id:e.id});let u=[],d=(d,f,p,m,h,g,_,v,y)=>{let b=m-t,x=h-n,S=g-r;if(i===d&&Math.hypot(b,x,S)<_*16)return;Yn.set(b,x,S).project(e);let C=Yn.z>-1&&Yn.z<1,w=(Yn.x*.5+.5)*a,T=(-Yn.y*.5+.5)*o,E=w>28&&w<a-28&&T>56&&T<o-88;if(!C||!E)return;for(let e of l)if(e.id!==d&&s(b,x,S,e.x,e.y,e.z,e.r*.985))return;let D=p===`moon`?68:96;for(let e=0;e<u.length;e++)if(Math.abs(u[e].x-w)<D&&Math.abs(u[e].y-T)<24)return;u.push({x:w,y:T}),c.push({id:d,name:f,kind:p,starTint:v,moonCount:y?.moonCount,radiusEarth:y?.radiusEarth,hasRings:y?.hasRings,x:w,y:T,visible:!0,opacity:.92})};d(this.currentSpec.star.id,this.currentSpec.star.name,`star`,0,0,0,this.currentSpec.star.sceneRadius,this.currentSpec.star.starTint);let f=this.planetById.has(i)?i:this.moonById.get(i)?.parentNode.id??null;for(let e=this.planetNodes.length-1;e>=0;e--){let i=this.planetNodes[e];d(i.id,i.spec.name,`planet`,i.world64.x,i.world64.y,i.world64.z,i.spec.sceneRadius,void 0,{moonCount:i.moons.length,radiusEarth:i.spec.sceneRadius,hasRings:!!i.spec.rings});let a=Math.hypot(i.world64.x-t,i.world64.y-n,i.world64.z-r);if(i.moons.length>0&&(f===i.id||a<i.maxMoonOrbit*14))for(let e of i.moons)d(e.id,e.spec.name,`moon`,e.world64.x,e.world64.y,e.world64.z,e.spec.sceneRadius)}return c}getSaveableBodySummary(e){if(!this.currentSpec)return null;if(e===this.currentSpec.star.id)return{bodyId:this.currentSpec.star.id,bodyName:this.currentSpec.star.name,isMoon:!1,isStar:!0};let t=this.planetById.get(e);if(t)return{bodyId:t.spec.id,bodyName:t.spec.name,isMoon:!1,planet:t.spec};let n=this.moonById.get(e);return n?{bodyId:n.spec.id,bodyName:n.spec.name,isMoon:!0,moon:n.spec,parentPlanet:n.parentNode.spec}:null}clearCurrent(){this.bakeTimer&&=(clearTimeout(this.bakeTimer),0);for(let e of this.bakeQueue)e.activeGpuJob?.cancel(),e.activeGpuJob=null;for(this.bakeQueue.length=0,this.gpuBaker?.setPinnedKeys([]),this.planetNodes.length=0,this.planetById.clear(),this.moonById.clear(),this.starMesh=null,this.starMat=null,this.companionStarPivot=null,this.companionStarMat=null,this.protoDiskMat=null,this.glareMesh=null,this.glareMat=null,this.pulsarBeamGroup=null,this.pulsarBeamMats.length=0,this.bhVolMat=null,this.bhBloomMesh=null,this.bhBloomMat=null,this.bhRs=0,this.bhPrimaryMesh=null,this.bhSecondaryMesh=null,this.bhSecondaryVolMat=null,this.bhSecondaryBloomMesh=null,this.bhSecondaryBloomMat=null,this.bhSecondaryRs=0,this.binaryBhOrbitR1=0,this.binaryBhOrbitR2=0,this.binaryBhPos1={x:0,y:0,z:0},this.binaryBhPos2={x:0,y:0,z:0},this.companionBhMesh=null,this.companionBhVolMat=null,this.companionBhBloomMesh=null,this.companionBhBloomMat=null,this.companionBhRs=0,this.companionBhOrbitDist=0,this.companionBhAngle=.72,this.companionBhPos={x:0,y:0,z:0},this.beltPts=null,this.beltMat=null,this.featureTimeMats.length=0,this.featureStarDirMats.length=0,this.featureSpinObjects.length=0,this.deathStarAimNodes.length=0,this.ssdOrientNodes.length=0,this.starkillerSiphonNodes.length=0,this.lastFocusedBodyId=``;this.heliocentricGroup.children.length>0;)this.heliocentricGroup.remove(this.heliocentricGroup.children[0]);for(;this.root.children.length>0;)this.root.remove(this.root.children[0]);this.root.add(this.heliocentricGroup);for(let e of this.ownedGeometries)e.dispose();for(let e of this.ownedMaterials)e.dispose();for(let e of this.ownedTextures)e.dispose();this.ownedGeometries.length=0,this.ownedMaterials.length=0,this.ownedTextures.length=0,this.currentSpec=null}dispose(){this.disposed=!0,this.clearCurrent(),this.gpuBaker?.dispose(),this.gpuBaker=null,this.sharedSphereGeo.dispose(),this.sharedMoonGeo.dispose(),this.sharedIcoGeo.dispose(),this.sharedRockGeo.dispose(),this.sharedDiskNoiseTex?.dispose(),this.sharedDiskNoiseTex=null,this.fallbackBlackTex.dispose()}};export{hn as a,wt as c,st as d,$ as i,Xt as l,Dn as n,nn as o,xn as r,un as s,Zn as t,Jt as u};