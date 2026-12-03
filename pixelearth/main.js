import { buildEarthMap } from './earthData.js';
import {
  buildAdrStarMap,
  buildBrittleHollowMap,
  buildDarkBrambleMap,
  buildEdmundsMap,
  buildEmberTwinMap,
  buildGhostMap,
  buildGiantsDeepMap,
  buildIgnisMap,
  buildK186bMap,
  buildK186cMap,
  buildK186dMap,
  buildK186eMap,
  buildK186fMap,
  buildK186StarMap,
  buildMachinaMap,
  buildMannMap,
  buildMillerMap,
  buildNyxMap,
  buildOwSunMap,
  buildPerchtaMap,
  buildPersephoneMap,
  buildTimberHearthMap,
} from './extraSystemsData.js?v=ow2';
import { buildJupiterMap } from './jupiterData.js';
import { buildMarsMap } from './marsData.js';
import { buildMercuryMap } from './mercuryData.js';
import { buildNeptuneMap } from './neptuneData.js';
import { PALETTES, PALETTE_BY_ID, getPaletteForBody } from './palettes.js?v=ow2';
import { buildPlutoMap } from './plutoData.js';
import { EarthRenderer, getMoonsForBody, getMoonWorldPos } from './renderer.js?v=ow2';
import { buildSaturnMap } from './saturnData.js';
import { SolarSystemView } from './solarSystem.js?v=ow2';
import { buildSunMap } from './sunData.js';
import { ALL_BODY_DEFS, STAR_SYSTEMS, SYSTEM_BY_ID } from './systemsData.js?v=ow2';
import {
  buildTrappist1bMap,
  buildTrappist1cMap,
  buildTrappist1dMap,
  buildTrappist1eMap,
  buildTrappist1fMap,
  buildTrappist1gMap,
  buildTrappist1hMap,
  buildTrappistStarMap,
} from './trappistData.js';
import { buildUranusMap } from './uranusData.js';
import { buildVenusMap } from './venusData.js';
import { WEAPONS, WeaponsEngine } from './weapons.js?v=ow2';

const STORAGE_KEY = 'pixelearth_settings_v2';

const DEFAULT_SETTINGS = {
  palette: 'normal',
  pixelSize: 4,
  zoom: 1.0,
  spinSpeed: 0.25,
  tilt: 23.4,
  clouds: true,
  cloudShadows: true,
  atmos: true,
  iceCaps: true,
  cloudCover: 38,
  cloudWind: 0.9,
  cloudDetail: 3,
  mercuryRays: true,
  venusClouds: true,
  marsDust: 24,
  jupiterStorms: true,
  saturnRings: true,
  uranusRings: true,
  neptuneStorms: true,
  plutoFrost: true,
  sunSpots: true,
  t1Magma: true,
  lighting: true,
  dither: true,
  cityLights: true,
  grid: false,
  sunAngle: 245,
  shadingBands: 5,
  seaLevel: 0,
  stars: true,
  moon: true,
  twinkle: true,
  starCount: 300,
  moonSpeed: 0.65,
  weaponSize: 1.0,
  weaponStrength: 1.0,
  weaponSpeed: 1.0,
  parallaxDamage: false,
  exoticUnlocked: false,
};

function loadSettings() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    if (parsed.palette === 'retro16') parsed.palette = 'vivid';
    else if (!PALETTE_BY_ID[parsed.palette]) parsed.palette = 'normal';
    return parsed;
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(settings) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage restriction
  }
}

const settings = loadSettings();
let paused = false;

const canvas = document.getElementById('earth-canvas');
const earthMap = buildEarthMap();
const renderer = new EarthRenderer(canvas, earthMap);

// Expose for debugging/testing
window.pixelEarth = { renderer, settings, state: null };

// Camera orbits planet/Moon/Stars in World Space; active planet spins independently
const state = {
  body: 'earth',
  viewYaw: -1.25,
  viewPitch: 0.28,
  earthSpin: 0,
  velYaw: 0,
  velPitch: 0,
  cloudDrift: 0,
  moonAngle: 0.15,
  focusedMoon: null,
  moonFocus: 0,
  moonFocusTarget: 0,
  yawTween: null,
  time: 0,
};
window.pixelEarth.state = state;

const moonPill = document.getElementById('moonPill');
const moonPillName = document.getElementById('moonPillName');
const btnMoonBack = document.getElementById('btnMoonBack');

function syncMoonPill() {
  const pal = PALETTE_BY_ID[settings.palette] || PALETTES[0];
  const moons = getMoonsForBody(getEffectiveBody(state.body), pal);
  if (state.focusedMoon !== null && state.moonFocusTarget > 0 && moons && moons[state.focusedMoon]) {
    moonPillName.textContent = moons[state.focusedMoon].name;
    moonPill.hidden = false;
  } else {
    moonPill.hidden = true;
  }
}

function wrapAngleDelta(delta) {
  let d = (delta + Math.PI) % (Math.PI * 2);
  if (d < 0) d += Math.PI * 2;
  return d - Math.PI;
}

function focusMoon(moonIdx, instant = false) {
  const pal = PALETTE_BY_ID[settings.palette] || PALETTES[0];
  const body = getEffectiveBody(state.body);
  const moons = getMoonsForBody(body, pal);
  if (!settings.moon || !moons || moonIdx < 0 || moonIdx >= moons.length) return;

  const m = moons[moonIdx];
  const tiltRad = (settings.tilt * Math.PI) / 180;
  const [mxW, , mzW] = getMoonWorldPos(m, state.moonAngle * m.speed + m.phase, Math.cos(tiltRad), Math.sin(tiltRad));
  const curSin = Math.sin(state.viewYaw);
  const curCos = Math.cos(state.viewYaw);
  const mvx = mxW * curCos - mzW * curSin;
  const mvz = mxW * curSin + mzW * curCos;

  // If the clicked moon is behind or near the planet limb, sweep cleanly into a clear planet-in-backdrop view
  if (mvz < 0.35 * m.dist) {
    const radialYaw = Math.atan2(mxW, mzW) + (mvx >= 0 ? -0.38 : 0.38);
    const delta = wrapAngleDelta(radialYaw - state.viewYaw);
    if (instant) {
      state.viewYaw += delta;
      state.yawTween = null;
    } else {
      state.yawTween = { from: state.viewYaw, to: state.viewYaw + delta, t: 0, dur: 0.42 };
    }
  } else {
    state.yawTween = null;
  }

  state.velYaw = 0;
  state.velPitch = 0;
  state.focusedMoon = moonIdx;
  state.moonFocusTarget = 1;
  if (instant) state.moonFocus = 1;
  syncMoonPill();
  renderNow();
}

function clearMoonFocus(instant = false) {
  state.yawTween = null;
  state.moonFocusTarget = 0;
  if (instant || state.moonFocus <= 0.005) {
    state.moonFocus = 0;
    state.focusedMoon = null;
  }
  syncMoonPill();
  renderNow();
}

btnMoonBack.addEventListener('click', () => {
  clearMoonFocus(false);
});

window.pixelEarth.focusMoon = focusMoon;
window.pixelEarth.clearMoonFocus = clearMoonFocus;

// Left Weapons Banner & Solar Smash Arsenals
const weapons = new WeaponsEngine();
const btnWeapons = document.getElementById('btnWeapons');
const weaponsDrawer = document.getElementById('weaponsDrawer');
const weaponsList = document.getElementById('weaponsList');
const integrityPctEl = document.getElementById('integrityPct');
const integrityFillEl = document.getElementById('integrityFill');
const unlockToast = document.getElementById('unlockToast');
const btnRepair = document.getElementById('btnRepair');
const btnSfx = document.getElementById('btnSfx');

let weaponsOpen = false;
let activeWeapon = 'orbit';
let unlockToastTimer = 0;

function showUnlockToast() {
  if (!unlockToast) return;
  unlockToast.hidden = false;
  clearTimeout(unlockToastTimer);
  unlockToastTimer = window.setTimeout(() => {
    unlockToast.hidden = true;
  }, 4200);
}

function unlockExoticSystem() {
  if (settings.exoticUnlocked) return;
  settings.exoticUnlocked = true;
  saveSettings(settings);
  syncExoticLockUI();
  showUnlockToast();
}

function syncIntegrityUI(pct = weapons.getIntactPct(state.body), sourceKey = state.body) {
  if (sourceKey && sourceKey !== state.body) return;
  integrityPctEl.textContent = `${pct}%`;
  integrityFillEl.style.width = `${pct}%`;
  integrityFillEl.style.background = pct < 35 ? '#ef4444' : pct < 70 ? '#f59e0b' : 'var(--ui-accent)';
  if (pct <= 0 && !settings.exoticUnlocked) {
    unlockExoticSystem();
  }
}
weapons.onIntegrityChange = syncIntegrityUI;

function setWeaponsOpen(open) {
  weaponsOpen = open;
  weaponsDrawer.hidden = !open;
  btnWeapons.setAttribute('aria-expanded', String(open));
}

function selectWeapon(id) {
  activeWeapon = WEAPONS.some((w) => w.id === id) ? id : 'orbit';
  canvas.classList.toggle('armed', activeWeapon !== 'orbit');
  for (const btn of weaponsList.querySelectorAll('.weapon-btn')) {
    const selected = btn.dataset.weapon === activeWeapon;
    btn.setAttribute('aria-pressed', String(selected));
  }
}

for (const w of WEAPONS) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'weapon-btn';
  btn.dataset.weapon = w.id;
  btn.title = w.hint;
  btn.setAttribute('aria-pressed', String(w.id === activeWeapon));
  btn.textContent = w.name;
  btn.addEventListener('click', () => {
    selectWeapon(w.id);
  });
  weaponsList.appendChild(btn);
}

btnWeapons.addEventListener('click', () => {
  setWeaponsOpen(!weaponsOpen);
});

btnRepair.addEventListener('click', () => {
  weapons.repairBody(state.body);
  syncIntegrityUI(100);
  renderNow();
});

btnSfx.addEventListener('click', () => {
  weapons.audio.muted = !weapons.audio.muted;
  btnSfx.setAttribute('aria-pressed', String(!weapons.audio.muted));
  btnSfx.textContent = weapons.audio.muted ? 'Muted' : 'Sound';
});

window.pixelEarth.weapons = weapons;
window.pixelEarth.selectWeapon = selectWeapon;

// Dock & Tabbed Inspector UI
const btnSystem = document.getElementById('btnSystem');
const btnControls = document.getElementById('btnControls');
const inspectorCard = document.getElementById('inspectorCard');
const tabRow = document.getElementById('tabRow');
const tabEarth = document.getElementById('tabEarth');
const tabSky = document.getElementById('tabSky');
const btnPlayPause = document.getElementById('btnPlayPause');
const btnReset = document.getElementById('btnReset');
const btnSave = document.getElementById('btnSave');
const btnFullscreen = document.getElementById('btnFullscreen');

let panelOpen = false;
function setPanelOpen(open) {
  panelOpen = open;
  inspectorCard.hidden = !open;
  btnControls.setAttribute('aria-expanded', String(open));
}

btnControls.addEventListener('click', () => {
  setPanelOpen(!panelOpen);
});

document.addEventListener('pointerdown', (e) => {
  const dockRoot = document.getElementById('dockRoot');
  if (panelOpen && !dockRoot.contains(e.target)) {
    setPanelOpen(false);
  }
});

// Category Tabs
const tabs = [
  { btn: document.getElementById('tabEarth'), pane: document.getElementById('paneEarth') },
  { btn: document.getElementById('tabSky'), pane: document.getElementById('paneSky') },
  { btn: document.getElementById('tabCosmos'), pane: document.getElementById('paneCosmos') },
];

for (const t of tabs) {
  t.btn.addEventListener('click', () => {
    for (const item of tabs) {
      const selected = item === t;
      item.btn.setAttribute('aria-selected', String(selected));
      item.pane.hidden = !selected;
    }
  });
}

function applyPaletteUI() {
  const pal = PALETTE_BY_ID[settings.palette] || PALETTES[0];
  const def = ALL_BODY_DEFS[state.body];
  const baseBody = (def && def.exo) ? def.exo.base : state.body;
  const themed = getPaletteForBody(pal, baseBody);
  const root = document.documentElement;
  root.style.setProperty('--ui-bg', themed.ui.bg);
  root.style.setProperty('--ui-border', themed.ui.border);
  root.style.setProperty('--ui-text', themed.ui.text);
  root.style.setProperty('--ui-muted', themed.ui.muted);
  root.style.setProperty('--ui-accent', themed.ui.accent);
  root.style.setProperty('--ui-accent-text', themed.ui.accentText);
  root.style.setProperty('--ui-track', themed.ui.track);
  root.style.setProperty('--ui-btn-bg', themed.ui.btnBg);
  document.body.style.backgroundColor = `rgb(${pal.spaceBg[0]}, ${pal.spaceBg[1]}, ${pal.spaceBg[2]})`;
}

// Palette Swatches (per-planet themed!)
const paletteGrid = document.getElementById('paletteGrid');
const swatchButtons = new Map();

function renderPaletteGrid() {
  paletteGrid.innerHTML = '';
  swatchButtons.clear();
  const def = ALL_BODY_DEFS[state.body];
  const baseBody = (def && def.exo) ? def.exo.base : state.body;
  for (const p of PALETTES) {
    const themed = getPaletteForBody(p, baseBody);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn';
    btn.title = themed.name;
    btn.setAttribute('aria-label', themed.name);
    btn.setAttribute('aria-pressed', String(settings.palette === p.id));
    btn.style.backgroundColor = p.ui.btnBg;
    btn.style.color = p.ui.text;

    const dot = document.createElement('span');
    dot.className = 'swatch-dot';
    dot.style.backgroundColor = themed.swatchAccent;
    dot.style.borderColor = themed.swatch;
    btn.appendChild(dot);

    const lbl = document.createElement('span');
    lbl.className = 'swatch-label';
    lbl.textContent = p.name;
    btn.appendChild(lbl);

    btn.addEventListener('click', () => {
      settings.palette = p.id;
      saveSettings(settings);
      applyPaletteUI();
      syncAllControls();
      renderNow();
    });

    paletteGrid.appendChild(btn);
    swatchButtons.set(p.id, btn);
  }
}

const controlSyncs = [];

function createSlider(container, config) {
  const row = document.createElement('div');
  row.className = 'slider-row';

  const meta = document.createElement('div');
  meta.className = 'slider-meta';

  const label = document.createElement('label');
  label.htmlFor = `ctrl-${config.key}`;
  label.textContent = config.label;

  const valEl = document.createElement('span');
  valEl.className = 'slider-val';

  meta.append(label, valEl);

  const input = document.createElement('input');
  input.type = 'range';
  input.id = `ctrl-${config.key}`;
  input.className = 'px-slider';
  input.min = String(config.min);
  input.max = String(config.max);
  input.step = String(config.step);

  const sync = () => {
    const v = settings[config.key];
    input.value = String(v);
    input.style.setProperty('--attr-min', String(config.min));
    input.style.setProperty('--attr-max', String(config.max));
    input.style.setProperty('--control-value', String(v));
    const txt = config.format(v);
    valEl.textContent = txt;
    input.setAttribute('aria-valuetext', txt);
  };

  input.addEventListener('input', () => {
    settings[config.key] = parseFloat(input.value);
    saveSettings(settings);
    sync();
    renderNow();
  });

  row.append(meta, input);
  container.appendChild(row);
  controlSyncs.push(sync);
  return row;
}

function createToggle(container, key, labelText) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'toggle-btn';
  btn.textContent = labelText;

  const sync = () => {
    btn.setAttribute('aria-pressed', String(Boolean(settings[key])));
  };

  btn.addEventListener('click', () => {
    settings[key] = !settings[key];
    saveSettings(settings);
    sync();
    renderNow();
  });

  container.appendChild(btn);
  controlSyncs.push(sync);
  return btn;
}

renderPaletteGrid();

const weaponsSliders = document.getElementById('weaponsSliders');
if (weaponsSliders) {
  createSlider(weaponsSliders, { key: 'weaponSize', label: 'Size', min: 0.5, max: 2.5, step: 0.1, format: (v) => `${v.toFixed(1)}x` });
  createSlider(weaponsSliders, { key: 'weaponStrength', label: 'Power', min: 0.5, max: 3.0, step: 0.1, format: (v) => `${v.toFixed(1)}x` });
  createSlider(weaponsSliders, { key: 'weaponSpeed', label: 'Speed', min: 0.5, max: 2.5, step: 0.1, format: (v) => `${v.toFixed(1)}x` });
  createToggle(weaponsSliders, 'parallaxDamage', 'Parallax');
}

// Tab 1: Body
const earthSliders = document.getElementById('earthSliders');
createSlider(earthSliders, { key: 'pixelSize', label: 'Pixel', min: 2, max: 10, step: 1, format: (v) => `${v}px` });
createSlider(earthSliders, { key: 'zoom', label: 'Zoom', min: 0.6, max: 2.2, step: 0.05, format: (v) => `${v.toFixed(2)}x` });
createSlider(earthSliders, { key: 'spinSpeed', label: 'Spin', min: -2.0, max: 2.0, step: 0.05, format: (v) => v.toFixed(2) });
createSlider(earthSliders, { key: 'tilt', label: 'Tilt', min: 0, max: 105, step: 0.5, format: (v) => `${v.toFixed(1)}°` });
const seaRow = createSlider(earthSliders, { key: 'seaLevel', label: 'Sea', min: -20, max: 20, step: 1, format: (v) => (v > 0 ? `+${v}` : String(v)) });
const venusWindRow = createSlider(earthSliders, { key: 'cloudWind', label: 'Wind', min: 0, max: 3.0, step: 0.1, format: (v) => v.toFixed(1) });
const marsDustRow = createSlider(earthSliders, { key: 'marsDust', label: 'Dust', min: 0, max: 100, step: 2, format: (v) => `${v}%` });

const earthToggles = document.getElementById('earthToggles');
const iceBtn = createToggle(earthToggles, 'iceCaps', 'Ice');
const mercuryRaysBtn = createToggle(earthToggles, 'mercuryRays', 'Rays');
const venusCloudsBtn = createToggle(earthToggles, 'venusClouds', 'Clouds');
const jupiterStormsBtn = createToggle(earthToggles, 'jupiterStorms', 'Storms');
const neptuneStormsBtn = createToggle(earthToggles, 'neptuneStorms', 'Storms');
const saturnRingsBtn = createToggle(earthToggles, 'saturnRings', 'Rings');
const uranusRingsBtn = createToggle(earthToggles, 'uranusRings', 'Rings');
const plutoFrostBtn = createToggle(earthToggles, 'plutoFrost', 'Frost');
const sunSpotsBtn = createToggle(earthToggles, 'sunSpots', 'Spots');
const t1MagmaBtn = createToggle(earthToggles, 't1Magma', 'Magma');
const t1CloudsBtn = createToggle(earthToggles, 'clouds', 'Clouds');
const planetAtmosBtn = createToggle(earthToggles, 'atmos', 'Atmos');
createToggle(earthToggles, 'grid', 'Grid');

// Tab 2: Clouds & Atmosphere
const skyToggles = document.getElementById('skyToggles');
createToggle(skyToggles, 'clouds', 'Clouds');
createToggle(skyToggles, 'cloudShadows', 'Shadow');
createToggle(skyToggles, 'atmos', 'Atmos');

const skySliders = document.getElementById('skySliders');
createSlider(skySliders, { key: 'cloudCover', label: 'Cover', min: 0, max: 100, step: 2, format: (v) => `${v}%` });
createSlider(skySliders, { key: 'cloudWind', label: 'Wind', min: 0, max: 3.0, step: 0.1, format: (v) => v.toFixed(1) });
createSlider(skySliders, { key: 'cloudDetail', label: 'Detail', min: 1, max: 3, step: 1, format: (v) => String(v) });

// Tab 3: Cosmos & Lighting
const cosmosToggles = document.getElementById('cosmosToggles');
const lightBtn = createToggle(cosmosToggles, 'lighting', 'Light');
createToggle(cosmosToggles, 'dither', 'Dither');
const cityBtn = createToggle(cosmosToggles, 'cityLights', 'Cities');
createToggle(cosmosToggles, 'stars', 'Stars');
const moonBtn = createToggle(cosmosToggles, 'moon', 'Moon');
createToggle(cosmosToggles, 'twinkle', 'Twinkle');

const cosmosSliders = document.getElementById('cosmosSliders');
const sunAngleRow = createSlider(cosmosSliders, { key: 'sunAngle', label: 'Sun', min: 0, max: 360, step: 2, format: (v) => `${v}°` });
const bandsRow = createSlider(cosmosSliders, { key: 'shadingBands', label: 'Bands', min: 2, max: 8, step: 1, format: (v) => String(v) });
createSlider(cosmosSliders, { key: 'starCount', label: 'Stars', min: 0, max: 520, step: 20, format: (v) => String(v) });
const orbitRow = createSlider(cosmosSliders, { key: 'moonSpeed', label: 'Orbit', min: 0, max: 3.0, step: 0.05, format: (v) => v.toFixed(2) });

function syncAllControls() {
  for (const p of PALETTES) {
    const b = swatchButtons.get(p.id);
    if (b) b.setAttribute('aria-pressed', String(settings.palette === p.id));
  }
  for (const fn of controlSyncs) fn();
}

function syncPlayLabel() {
  btnPlayPause.textContent = paused ? 'Play' : 'Pause';
  btnPlayPause.setAttribute('aria-pressed', String(paused));
}

btnPlayPause.addEventListener('click', () => {
  paused = !paused;
  syncPlayLabel();
});

const systemDialog = document.getElementById('systemDialog');
const systemTitle = document.getElementById('systemTitle');
const systemTabsEl = document.getElementById('systemTabs');
const systemCanvas = document.getElementById('systemCanvas');
const systemStatus = document.getElementById('systemStatus');
const btnCloseSystem = document.getElementById('btnCloseSystem');

const BODY_LABELS = {
  earth: 'Earth',
  mercury: 'Mercury',
  venus: 'Venus',
  mars: 'Mars',
  jupiter: 'Jupiter',
  saturn: 'Saturn',
  uranus: 'Uranus',
  neptune: 'Neptune',
  pluto: 'Pluto',
  sun: 'Sun',
};

let activeSystemId = 'sol';
const sysTabButtons = new Map();

function syncExoticLockUI() {
  const btn = sysTabButtons.get('exotic');
  if (!btn) return;
  const locked = !settings.exoticUnlocked;
  btn.classList.toggle('locked', locked);
  btn.setAttribute('aria-disabled', String(locked));
  btn.title = locked ? 'Destroy a planet (0%) to unlock' : 'Exotic Worlds';
  const lockIcon = btn.querySelector('.sys-lock-icon');
  if (lockIcon) lockIcon.style.display = locked ? '' : 'none';
}

function selectSystemTab(systemId) {
  if (systemId === 'exotic' && !settings.exoticUnlocked) {
    systemStatus.textContent = 'Exotic - Destroy a planet (0%) to unlock';
    systemStatus.classList.remove('ready');
    return;
  }
  const sys = SYSTEM_BY_ID[systemId] || STAR_SYSTEMS[0];
  activeSystemId = sys.id;
  systemTitle.textContent = sys.title;
  for (const [id, btn] of sysTabButtons) {
    btn.setAttribute('aria-selected', String(id === sys.id));
  }
  solarView.setSystem(sys.id);
  updateSystemStatus(null);
}

for (const sys of STAR_SYSTEMS) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'sys-tab-btn';
  btn.setAttribute('role', 'tab');
  btn.setAttribute('aria-selected', String(sys.id === 'sol'));
  if (sys.id === 'exotic') {
    const svgNS = 'http://www.w3.org/2000/svg';
    const icon = document.createElementNS(svgNS, 'svg');
    icon.setAttribute('viewBox', '0 0 10 10');
    icon.setAttribute('aria-hidden', 'true');
    icon.setAttribute('class', 'sys-lock-icon');
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('fill', 'currentColor');
    path.setAttribute('d', 'M3 4V3a2 2 0 0 1 4 0v1h1v5H2V4h1zm1 0h2V3a1 1 0 0 0-2 0v1z');
    icon.appendChild(path);
    btn.appendChild(icon);
    btn.appendChild(document.createTextNode(sys.label));
  } else {
    btn.textContent = sys.label;
  }
  btn.addEventListener('click', () => {
    selectSystemTab(sys.id);
  });
  systemTabsEl.appendChild(btn);
  sysTabButtons.set(sys.id, btn);
}
syncExoticLockUI();

function getEffectiveBody(bodyId) {
  const def = ALL_BODY_DEFS[bodyId];
  return (def && def.exo) ? def.exo.base : bodyId;
}

function syncBodyUI() {
  const def = ALL_BODY_DEFS[state.body];
  const body = getEffectiveBody(state.body);
  const isEarth = body === 'earth';
  const isMercury = body === 'mercury';
  const isVenus = body === 'venus';
  const isMars = body === 'mars';
  const isJupiter = body === 'jupiter';
  const isSaturn = body === 'saturn';
  const isUranus = body === 'uranus';
  const isNeptune = body === 'neptune';
  const isPluto = body === 'pluto';
  const isSun = body === 'sun';
  const isT1Star = body === 't1_star';
  const isT1b = body === 't1_b';
  const isT1c = body === 't1_c';
  const isT1d = body === 't1_d';
  const isT1e = body === 't1_e';
  const isT1f = body === 't1_f';
  const isT1g = body === 't1_g';
  const isT1h = body === 't1_h';
  const isBlackHole = body === 'bh_gargantua';
  const isCooper = body === 'garg_cooper';
  const isDyson = body === 'acen_dyson';
  const isAdranos = body === 'acen_adranos';
  const isPersephone = body === 'acen_persephone';
  const isMachine = body === 'acen_machine';
  const isPerchta = body === 'acen_perchta';
  const isRingworld = body === 'acen_ringworld';
  const isStarworld = body === 'acen_starworld';
  const isRigel = body === 'ex_rigel';
  const isCube = body === 'ex_cube';
  const isTorus = body === 'ex_torus';
  const isNyx = body === 'adr_nyx';
  const isGhost = body === 'ex_ghost';
  const isOwSun = body === 'ow_sun';
  const isOwEmber = body === 'ow_ember';
  const isOwHearth = body === 'ow_hearth';
  const isOwBrittle = body === 'ow_brittle';
  const isOwGiants = body === 'ow_giants';
  const isOwBramble = body === 'ow_bramble';
  const isStar = isSun || isT1Star || isDyson || body === 'k186_star' || isRigel || isOwSun;
  const isBandEx = body === 'k186_c' || isPerchta || isOwGiants;
  const isTerraEx = body === 'k186_f' || body === 'garg_edmunds';
  const moonsForBody = getMoonsForBody(body);
  const hasMoons = Boolean(moonsForBody);

  const displayName = (def && def.name) || BODY_LABELS[state.body] || 'Planet';
  const shortLabel = isPersephone ? 'Perseph' : isStarworld ? 'Starworld' : isRingworld ? 'Ringworld' : isOwHearth ? 'Hearth' : isOwBrittle ? 'Brittle' : displayName.length > 9 && def && def.label ? def.label : displayName;
  tabEarth.textContent = shortLabel;
  tabSky.hidden = !(isEarth || isT1e || isTerraEx || isPersephone || isCube || isTorus || body === 'garg_mann' || isOwHearth);
  tabRow.classList.toggle('two-tabs', tabSky.hidden);

  seaRow.hidden = !(isEarth || isT1e || isTerraEx || isPersephone || isCube || isTorus || isOwHearth);
  venusWindRow.hidden = !(isVenus || isJupiter || isSaturn || isUranus || isNeptune || isBandEx || isStar || isBlackHole || body === 'garg_miller');
  const windLabel = venusWindRow.querySelector('label');
  if (windLabel) {
    windLabel.textContent = isBlackHole ? 'Disk' : isStar ? 'Flare' : (isJupiter || isSaturn || isUranus || isNeptune || isBandEx) ? 'Shear' : 'Wind';
  }
  marsDustRow.hidden = !(isMars || isT1c);
  iceBtn.hidden = !(isEarth || isMars || isT1d || isT1e || isT1f || isT1h || isTerraEx || isCube || isTorus || isOwHearth || isOwBrittle);
  mercuryRaysBtn.textContent = isT1c ? 'Sulfur' : 'Rays';
  mercuryRaysBtn.hidden = !(isMercury || isT1c || body === 'k186_b' || body === 'k186_e');
  venusCloudsBtn.hidden = !isVenus;
  jupiterStormsBtn.hidden = !(isJupiter || isBandEx);
  neptuneStormsBtn.hidden = !isNeptune;
  saturnRingsBtn.hidden = !(isSaturn || isNyx);
  uranusRingsBtn.hidden = !isUranus;
  plutoFrostBtn.textContent = isT1g ? 'Cracks' : 'Frost';
  plutoFrostBtn.hidden = !(isPluto || isT1g);
  sunSpotsBtn.hidden = !isStar;
  t1MagmaBtn.hidden = !(isT1b || isAdranos);
  t1CloudsBtn.hidden = !(isT1d || isT1e || isT1f || isTerraEx || isPersephone || isRingworld || body === 'garg_mann' || isOwHearth);
  planetAtmosBtn.textContent = isStar ? 'Corona' : isMachine ? 'Shield' : 'Atmos';
  planetAtmosBtn.hidden = !(
    isVenus || isMars || isJupiter || isSaturn || isUranus || isNeptune || isPluto ||
    isStar || isT1b || isT1c || isT1d || isT1e || isT1f || isT1g || isBandEx ||
    isTerraEx || body === 'k186_d' || isAdranos || isMachine || isPersephone || isNyx || isGhost || body === 'garg_miller' || body === 'garg_mann' ||
    isOwEmber || isOwHearth || isOwBrittle || isOwGiants || isOwBramble
  );
  const visibleEarthToggles = Array.from(earthToggles.children).filter((b) => !b.hidden).length;
  earthToggles.classList.toggle('three-toggle', visibleEarthToggles === 3);

  lightBtn.hidden = isStar || isBlackHole || isGhost;
  cityBtn.hidden = !(isEarth || isCube || isOwHearth);
  moonBtn.hidden = !hasMoons;
  moonBtn.textContent = moonsForBody && moonsForBody.length > 1 ? 'Moons' : 'Moon';
  sunAngleRow.hidden = isStar || isBlackHole || isGhost;
  bandsRow.hidden = isStar || isBlackHole || isGhost;
  orbitRow.hidden = !hasMoons;

  if (tabSky.hidden && tabSky.getAttribute('aria-selected') === 'true') {
    tabs[0].btn.click();
  }
  document.title = state.body === 'earth' ? 'PixelEarth' : `PixelEarth - ${displayName}`;
  renderPaletteGrid();
  applyPaletteUI();
  solarView.setState(state.body, settings.palette, (def && def.systemId) || activeSystemId);
}

const EXTRA_BODY_PRESETS = {
  acen_dyson: { yaw: 0.28, pitch: 0.22, tilt: 8.0, spin: 0.36, zoom: 0.72 },
  acen_adranos: { yaw: -0.35, pitch: 0.20, tilt: 8.0, spin: 0.24, zoom: 0.98, sunAngle: 315 },
  acen_persephone: { yaw: -0.42, pitch: 0.20, tilt: 12.0, spin: 0.30, zoom: 0.98, sunAngle: 308 },
  acen_machine: { yaw: 0.34, pitch: 0.20, tilt: 8.0, spin: 0.32, zoom: 0.96, sunAngle: 42 },
  acen_perchta: { yaw: 0.38, pitch: 0.18, tilt: 14.0, spin: 0.62, zoom: 0.88, sunAngle: 42 },
  acen_ringworld: { yaw: 0.48, pitch: 0.42, tilt: 18.0, spin: 0.42, zoom: 0.88 },
  acen_starworld: { yaw: 0.24, pitch: 0.30, tilt: 10.0, spin: 0.34, zoom: 0.92, sunAngle: 35 },
  k186_star: { yaw: 0.20, pitch: 0.14, tilt: 5.0, spin: 0.42, zoom: 0.78 },
  k186_b: { yaw: 0.30, pitch: 0.16, tilt: 1.5, spin: 0.24, zoom: 1.0, sunAngle: 38 },
  k186_c: { yaw: -0.40, pitch: 0.18, tilt: 3.0, spin: 0.50, zoom: 0.92, sunAngle: 320 },
  k186_d: { yaw: 0.65, pitch: 0.20, tilt: 4.5, spin: 0.30, zoom: 0.96, sunAngle: 52 },
  k186_e: { yaw: -0.25, pitch: 0.18, tilt: 3.8, spin: 0.28, zoom: 0.98, sunAngle: 325 },
  k186_f: { yaw: 0.55, pitch: 0.22, tilt: 12.0, spin: 0.32, zoom: 0.96, sunAngle: 45 },
  ex_rigel: { yaw: 0.25, pitch: 0.15, tilt: 6.0, spin: 0.40, zoom: 0.80 },
  ex_cube: { yaw: 0.55, pitch: 0.42, tilt: 12.0, spin: 0.32, zoom: 0.88, sunAngle: 44 },
  ex_torus: { yaw: 0.42, pitch: 0.52, tilt: 18.0, spin: 0.36, zoom: 0.92, sunAngle: 40 },
  adr_nyx: { yaw: 0.48, pitch: 0.26, tilt: 20.0, spin: 0.28, zoom: 0.86, sunAngle: 46 },
  ex_ghost: { yaw: -0.35, pitch: 0.18, tilt: 10.0, spin: 0.28, zoom: 0.96 },
  bh_gargantua: { yaw: 0.18, pitch: 0.26, tilt: 8.0, spin: 0.50, zoom: 0.82 },
  garg_miller: { yaw: -0.35, pitch: 0.20, tilt: 4.0, spin: 0.36, zoom: 0.98, sunAngle: 325 },
  garg_mann: { yaw: 0.42, pitch: 0.22, tilt: 10.5, spin: 0.26, zoom: 0.98, sunAngle: 40 },
  garg_edmunds: { yaw: -0.50, pitch: 0.22, tilt: 18.0, spin: 0.34, zoom: 0.96, sunAngle: 310 },
  garg_cooper: { yaw: 0.58, pitch: 0.34, tilt: 16.0, spin: 0.40, zoom: 1.0, sunAngle: 245 },
  ow_sun: { yaw: 0.22, pitch: 0.14, tilt: 6.0, spin: 0.36, zoom: 0.80 },
  ow_ember: { yaw: -0.35, pitch: 0.18, tilt: 4.5, spin: 0.28, zoom: 0.94, sunAngle: 318 },
  ow_hearth: { yaw: -0.60, pitch: 0.24, tilt: 14.0, spin: 0.30, zoom: 0.98, sunAngle: 292 },
  ow_brittle: { yaw: 0.44, pitch: 0.22, tilt: 10.0, spin: 0.26, zoom: 0.96, sunAngle: 38 },
  ow_giants: { yaw: 0.32, pitch: 0.18, tilt: 12.0, spin: 0.52, zoom: 0.90, sunAngle: 44 },
  ow_bramble: { yaw: -0.28, pitch: 0.20, tilt: 8.0, spin: 0.20, zoom: 0.96, sunAngle: 332 },
};

const EXTRA_MAP_BUILDERS = {
  acen_dyson: buildAdrStarMap,
  acen_adranos: buildIgnisMap,
  acen_persephone: buildPersephoneMap,
  acen_machine: buildMachinaMap,
  acen_perchta: buildPerchtaMap,
  k186_star: buildK186StarMap,
  k186_b: buildK186bMap,
  k186_c: buildK186cMap,
  k186_d: buildK186dMap,
  k186_e: buildK186eMap,
  k186_f: buildK186fMap,
  ex_rigel: buildAdrStarMap,
  adr_nyx: buildNyxMap,
  ex_ghost: buildGhostMap,
  garg_miller: buildMillerMap,
  garg_mann: buildMannMap,
  garg_edmunds: buildEdmundsMap,
  ow_sun: buildOwSunMap,
  ow_ember: buildEmberTwinMap,
  ow_hearth: buildTimberHearthMap,
  ow_brittle: buildBrittleHollowMap,
  ow_giants: buildGiantsDeepMap,
  ow_bramble: buildDarkBrambleMap,
};

function applyBodyPreset(bodyId) {
  const def = ALL_BODY_DEFS[bodyId];
  const exo = def && def.exo ? def.exo : null;
  const baseId = exo ? exo.base : bodyId;

  if (baseId === 'mercury') {
    state.viewYaw = 0.25;
    state.viewPitch = 0.18;
    settings.tilt = 0;
    settings.spinSpeed = 0.35;
    settings.zoom = 1.0;
  } else if (baseId === 'venus') {
    state.viewYaw = 0.35;
    state.viewPitch = 0.20;
    settings.tilt = 2.6;
    settings.spinSpeed = -0.25;
    settings.zoom = 1.0;
  } else if (baseId === 'mars') {
    state.viewYaw = 1.05;
    state.viewPitch = 0.22;
    settings.tilt = 25.2;
    settings.spinSpeed = 0.34;
    settings.zoom = 1.0;
  } else if (baseId === 'jupiter') {
    state.viewYaw = -0.55;
    state.viewPitch = 0.16;
    settings.tilt = 3.1;
    settings.spinSpeed = 0.75;
    settings.zoom = 0.78;
  } else if (baseId === 'saturn') {
    state.viewYaw = 0.32;
    state.viewPitch = 0.32;
    settings.tilt = 26.7;
    settings.spinSpeed = 0.68;
    settings.zoom = 0.65;
  } else if (baseId === 'uranus') {
    state.viewYaw = 0.65;
    state.viewPitch = 0.20;
    settings.tilt = 97.8;
    settings.spinSpeed = -0.45;
    settings.zoom = 0.68;
  } else if (baseId === 'neptune') {
    state.viewYaw = -0.42;
    state.viewPitch = 0.22;
    settings.tilt = 28.3;
    settings.spinSpeed = 0.62;
    settings.zoom = 0.85;
  } else if (baseId === 'pluto') {
    state.viewYaw = -0.25;
    state.viewPitch = 0.22;
    settings.tilt = 24.5;
    settings.spinSpeed = -0.32;
    settings.zoom = 0.90;
  } else if (baseId === 'sun') {
    state.viewYaw = 0.25;
    state.viewPitch = 0.15;
    settings.tilt = 7.2;
    settings.spinSpeed = 0.38;
    settings.zoom = 0.80;
  } else if (baseId === 't1_star') {
    state.viewYaw = 0.18;
    state.viewPitch = 0.12;
    settings.tilt = 4.0;
    settings.spinSpeed = 0.45;
    settings.zoom = 0.78;
  } else if (baseId === 't1_b') {
    state.viewYaw = -0.52;
    state.viewPitch = 0.14;
    settings.tilt = 1.2;
    settings.spinSpeed = 0.16;
    settings.zoom = 1.0;
    settings.sunAngle = 295;
  } else if (baseId === 't1_c') {
    state.viewYaw = 0.42;
    state.viewPitch = 0.18;
    settings.tilt = 2.0;
    settings.spinSpeed = 0.20;
    settings.zoom = 1.0;
    settings.sunAngle = 285;
  } else if (baseId === 't1_d') {
    state.viewYaw = -0.82;
    state.viewPitch = 0.14;
    settings.tilt = 1.5;
    settings.spinSpeed = 0.16;
    settings.zoom = 1.0;
    settings.sunAngle = 288;
  } else if (baseId === 't1_e') {
    state.viewYaw = 0.42;
    state.viewPitch = 0.16;
    settings.tilt = 1.8;
    settings.spinSpeed = 0.18;
    settings.zoom = 1.0;
    settings.sunAngle = 312;
  } else if (baseId === 't1_f') {
    state.viewYaw = 0.35;
    state.viewPitch = 0.16;
    settings.tilt = 2.0;
    settings.spinSpeed = 0.16;
    settings.zoom = 1.0;
    settings.sunAngle = 308;
  } else if (baseId === 't1_g') {
    state.viewYaw = 0.25;
    state.viewPitch = 0.18;
    settings.tilt = 2.4;
    settings.spinSpeed = 0.24;
    settings.zoom = 1.0;
    settings.sunAngle = 265;
  } else if (baseId === 't1_h') {
    state.viewYaw = -0.35;
    state.viewPitch = 0.20;
    settings.tilt = 3.2;
    settings.spinSpeed = 0.28;
    settings.zoom = 0.95;
    settings.sunAngle = 250;
  } else if (EXTRA_BODY_PRESETS[baseId]) {
    const p = EXTRA_BODY_PRESETS[baseId];
    state.viewYaw = p.yaw;
    state.viewPitch = p.pitch;
    settings.tilt = p.tilt;
    settings.spinSpeed = p.spin;
    settings.zoom = p.zoom;
    if (p.sunAngle !== undefined) settings.sunAngle = p.sunAngle;
  } else {
    state.viewYaw = -1.25;
    state.viewPitch = 0.28;
    settings.tilt = 23.4;
    settings.spinSpeed = 0.35;
    settings.zoom = 1.0;
  }

  if (exo) {
    if (exo.zoom !== undefined) settings.zoom = exo.zoom;
    if (exo.spin !== undefined) settings.spinSpeed = exo.spin;
    if (exo.venusClouds !== undefined) settings.venusClouds = exo.venusClouds;
    if (exo.marsDust !== undefined) settings.marsDust = exo.marsDust;
    if (exo.jupiterStorms !== undefined) settings.jupiterStorms = exo.jupiterStorms;
    if (exo.saturnRings !== undefined) settings.saturnRings = exo.saturnRings;
    if (exo.plutoFrost !== undefined) settings.plutoFrost = exo.plutoFrost;
    if (exo.mercuryRays !== undefined) settings.mercuryRays = exo.mercuryRays;
    if (exo.seaLevel !== undefined) settings.seaLevel = exo.seaLevel;
    if (exo.clouds !== undefined) settings.clouds = exo.clouds;
    if (exo.iceCaps !== undefined) settings.iceCaps = exo.iceCaps;
    if (baseId === 'earth') settings.cityLights = false;
  }
}

function switchBody(bodyId) {
  const def = ALL_BODY_DEFS[bodyId];
  if (def && def.systemId === 'exotic' && !settings.exoticUnlocked) return;
  const exo = def && def.exo ? def.exo : null;
  const baseId = exo ? exo.base : bodyId;

  if (baseId === 'mercury' && !renderer.mercuryMap) {
    renderer.setMercuryMap(buildMercuryMap());
  } else if (baseId === 'venus' && !renderer.venusMap) {
    renderer.setVenusMap(buildVenusMap());
  } else if (baseId === 'mars' && !renderer.marsMap) {
    renderer.setMarsMap(buildMarsMap());
  } else if (baseId === 'jupiter' && !renderer.jupiterMap) {
    renderer.setJupiterMap(buildJupiterMap());
  } else if (baseId === 'saturn' && !renderer.saturnMap) {
    renderer.setSaturnMap(buildSaturnMap());
  } else if (baseId === 'uranus' && !renderer.uranusMap) {
    renderer.setUranusMap(buildUranusMap());
  } else if (baseId === 'neptune' && !renderer.neptuneMap) {
    renderer.setNeptuneMap(buildNeptuneMap());
  } else if (baseId === 'pluto' && !renderer.plutoMap) {
    renderer.setPlutoMap(buildPlutoMap());
  } else if (baseId === 'sun' && !renderer.sunMap) {
    renderer.setSunMap(buildSunMap());
  } else if (baseId === 't1_star' && !renderer.t1StarMap) {
    renderer.setTrappistMap('t1StarMap', buildTrappistStarMap());
  } else if (baseId === 't1_b' && !renderer.t1bMap) {
    renderer.setTrappistMap('t1bMap', buildTrappist1bMap());
  } else if (baseId === 't1_c' && !renderer.t1cMap) {
    renderer.setTrappistMap('t1cMap', buildTrappist1cMap());
  } else if (baseId === 't1_d' && !renderer.t1dMap) {
    renderer.setTrappistMap('t1dMap', buildTrappist1dMap());
  } else if (baseId === 't1_e' && !renderer.t1eMap) {
    renderer.setTrappistMap('t1eMap', buildTrappist1eMap());
  } else if (baseId === 't1_f' && !renderer.t1fMap) {
    renderer.setTrappistMap('t1fMap', buildTrappist1fMap());
  } else if (baseId === 't1_g' && !renderer.t1gMap) {
    renderer.setTrappistMap('t1gMap', buildTrappist1gMap());
  } else if (baseId === 't1_h' && !renderer.t1hMap) {
    renderer.setTrappistMap('t1hMap', buildTrappist1hMap());
  } else if (EXTRA_MAP_BUILDERS[baseId] && !renderer.extraMaps[baseId]) {
    renderer.setExtraMap(baseId, EXTRA_MAP_BUILDERS[baseId]());
  }

  renderer.setExoProfile(exo);
  state.body = bodyId;
  state.focusedMoon = null;
  state.moonFocus = 0;
  state.moonFocusTarget = 0;
  state.yawTween = null;
  activeSystemId = (def && def.systemId) || 'sol';
  state.velYaw = 0;
  state.velPitch = 0;
  state.earthSpin = 0;
  applyBodyPreset(bodyId);
  syncAllControls();
  syncBodyUI();
  syncMoonPill();
  weapons.clearTransients();
  syncIntegrityUI();
  if (systemDialog.open) systemDialog.close();
  renderNow();
}
window.pixelEarth.switchBody = switchBody;

function updateSystemStatus(body, clickedLocked = false) {
  if (!body) {
    systemStatus.textContent = 'Click planet';
    systemStatus.classList.remove('ready');
    return;
  }
  if (body.unlocked) {
    systemStatus.textContent = body.tag ? `${body.name} - ${body.tag}` : `${body.name} - Open`;
    systemStatus.classList.add('ready');
  } else {
    systemStatus.textContent = clickedLocked ? `${body.name} - Not built yet` : `${body.name} - Locked`;
    systemStatus.classList.remove('ready');
  }
}

const solarView = new SolarSystemView(systemCanvas, switchBody, updateSystemStatus);
window.pixelEarth.solarView = solarView;

btnSystem.addEventListener('click', () => {
  if (panelOpen) setPanelOpen(false);
  const def = ALL_BODY_DEFS[state.body];
  const sysId = (def && def.systemId) || activeSystemId || 'sol';
  selectSystemTab(sysId);
  solarView.setState(state.body, settings.palette, sysId);
  systemDialog.showModal();
  solarView.start();
});

btnCloseSystem.addEventListener('click', () => {
  systemDialog.close();
});

systemDialog.addEventListener('close', () => {
  solarView.stop();
  renderNow();
});

// Fallback light-dismiss when browser lacks <dialog closedby>
if (!('closedBy' in HTMLDialogElement.prototype)) {
  let pressedOutside = false;
  const isOutside = (e) => {
    const r = systemDialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  systemDialog.addEventListener('pointerdown', (e) => {
    pressedOutside = isOutside(e);
  });
  systemDialog.addEventListener('pointerup', (e) => {
    if (pressedOutside && isOutside(e)) systemDialog.close();
  });
}

btnReset.addEventListener('click', () => {
  const wasUnlocked = settings.exoticUnlocked;
  Object.assign(settings, DEFAULT_SETTINGS, { exoticUnlocked: wasUnlocked });
  applyBodyPreset(state.body);
  state.earthSpin = 0;
  state.velYaw = 0;
  state.velPitch = 0;
  state.cloudDrift = 0;
  state.moonAngle = 0.15;
  state.focusedMoon = null;
  state.moonFocus = 0;
  state.moonFocusTarget = 0;
  state.yawTween = null;
  paused = false;
  saveSettings(settings);
  applyPaletteUI();
  syncAllControls();
  syncBodyUI();
  syncMoonPill();
  syncIntegrityUI();
  syncPlayLabel();
  renderNow();
});

btnSave.addEventListener('click', () => {
  const px = settings.pixelSize;
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = canvas.width * px;
  exportCanvas.height = canvas.height * px;
  const ctx = exportCanvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(canvas, 0, 0, exportCanvas.width, exportCanvas.height);

  const a = document.createElement('a');
  a.download = `pixel${state.body}-${settings.palette}.png`;
  a.href = exportCanvas.toDataURL('image/png');
  a.click();
});

btnFullscreen.addEventListener('click', () => {
  if (document.fullscreenElement) {
    void document.exitFullscreen?.().catch(() => {});
  } else {
    void document.documentElement.requestFullscreen?.().catch(() => {});
  }
});

document.addEventListener('fullscreenchange', () => {
  const fs = Boolean(document.fullscreenElement);
  btnFullscreen.setAttribute('aria-pressed', String(fs));
  btnFullscreen.textContent = fs ? 'Exit' : 'Full';
});

// Canvas Drag Camera Orbit + Clickable Moons + Armed Solar Smash Weapons
let isDragging = false;
let dragMode = 'orbit'; // 'orbit' | 'beam'
let beamPointerX = 0;
let beamPointerY = 0;
let lastX = 0;
let lastY = 0;
let downX = 0;
let downY = 0;

function getCanvasHitAt(clientX, clientY) {
  if (!renderer.bw || !renderer.bh) return { moon: null, planet: false };
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return { moon: null, planet: false };
  const bx = ((clientX - rect.left) / rect.width) * renderer.bw;
  const by = ((clientY - rect.top) / rect.height) * renderer.bh;

  for (const hit of renderer.lastMoonHits) {
    const padR = Math.max(hit.r + 5, 11);
    if (Math.hypot(bx - hit.sx, by - hit.sy) <= padR) {
      return { moon: hit, planet: false };
    }
  }
  if (state.focusedMoon !== null && renderer.lastPlanetHit) {
    const p = renderer.lastPlanetHit;
    if (Math.hypot(bx - p.cx, by - p.cy) <= p.r + 4) {
      return { moon: null, planet: true };
    }
  }
  return { moon: null, planet: false };
}

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

canvas.addEventListener('pointerdown', (e) => {
  const isRightDrag = e.button === 2 || e.shiftKey;
  if (e.button !== 0 && !isRightDrag && e.pointerType === 'mouse') return;

  downX = e.clientX;
  downY = e.clientY;
  lastX = e.clientX;
  lastY = e.clientY;
  beamPointerX = e.clientX;
  beamPointerY = e.clientY;

  if (!isRightDrag && activeWeapon !== 'orbit') {
    const wDef = WEAPONS.find((w) => w.id === activeWeapon);
    if (wDef && wDef.continuous) {
      isDragging = true;
      dragMode = 'beam';
      weapons.fireWeapon(activeWeapon, e.clientX, e.clientY, renderer, state, settings, false);
      canvas.setPointerCapture(e.pointerId);
      renderNow();
      return;
    }
    if (weapons.fireWeapon(activeWeapon, e.clientX, e.clientY, renderer, state, settings, false)) {
      renderNow();
      return;
    }
  }

  isDragging = true;
  dragMode = 'orbit';
  state.velYaw = 0;
  state.velPitch = 0;
  state.yawTween = null;
  canvas.classList.add('dragging');
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  beamPointerX = e.clientX;
  beamPointerY = e.clientY;
  if (!isDragging) {
    if (activeWeapon === 'orbit') {
      const hit = getCanvasHitAt(e.clientX, e.clientY);
      canvas.style.cursor = (hit.moon || hit.planet) ? 'pointer' : '';
    } else {
      canvas.style.cursor = 'crosshair';
    }
    return;
  }
  if (dragMode === 'beam') {
    const dxB = e.clientX - lastX;
    const dyB = e.clientY - lastY;
    const distB = Math.hypot(dxB, dyB);
    const steps = Math.max(1, Math.min(24, Math.ceil(distB / 6)));
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      weapons.fireWeapon(activeWeapon, lastX + dxB * t, lastY + dyB * t, renderer, state, settings, s < steps);
    }
    lastX = e.clientX;
    lastY = e.clientY;
    renderNow();
    return;
  }
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  lastX = e.clientX;
  lastY = e.clientY;

  const sens = 0.0055 / Math.max(0.5, settings.zoom * 0.75);
  state.viewYaw -= dx * sens;
  state.viewPitch = Math.max(-1.42, Math.min(1.42, state.viewPitch + dy * sens));
  state.velYaw = -dx * sens * 24;
  state.velPitch = dy * sens * 24;
  renderNow();
});

function stopDrag(e) {
  if (!isDragging) return;
  const wasOrbit = dragMode === 'orbit';
  isDragging = false;
  dragMode = 'orbit';
  weapons.stopBeam();
  canvas.classList.remove('dragging');
  try {
    canvas.releasePointerCapture(e.pointerId);
  } catch {
    // Ignore if already released
  }
  if (wasOrbit && e.type === 'pointerup' && Math.hypot(e.clientX - downX, e.clientY - downY) < 6) {
    const hit = getCanvasHitAt(e.clientX, e.clientY);
    if (hit.moon) {
      if (hit.moon.index === state.focusedMoon) {
        clearMoonFocus(false);
      } else {
        focusMoon(hit.moon.index, false);
      }
    } else if (hit.planet && state.focusedMoon !== null) {
      clearMoonFocus(false);
    }
  }
}

canvas.addEventListener('pointerup', stopDrag);
canvas.addEventListener('pointercancel', stopDrag);

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  const delta = -Math.sign(e.deltaY) * 0.08;
  settings.zoom = Math.max(0.6, Math.min(2.2, Math.round((settings.zoom + delta) * 20) / 20));
  saveSettings(settings);
  syncAllControls();
  renderNow();
}, { passive: false });

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  if (e.code === 'Space') {
    e.preventDefault();
    paused = !paused;
    syncPlayLabel();
  } else if (e.code === 'KeyR') {
    btnReset.click();
  } else if (e.code === 'Escape') {
    if (panelOpen) setPanelOpen(false);
    else if (weaponsOpen) setWeaponsOpen(false);
    else if (state.focusedMoon !== null && state.moonFocusTarget > 0) clearMoonFocus(false);
  }
});

function renderNow() {
  renderer.render(state, settings, window.innerWidth, window.innerHeight, weapons);
}

window.addEventListener('resize', renderNow);

// Main Animation Loop
let lastFrame = performance.now();
function loop(now) {
  const dt = Math.min((now - lastFrame) / 1000, 0.05);
  lastFrame = now;

  if (!settings.moon && state.focusedMoon !== null) {
    clearMoonFocus(true);
  }

  if (isDragging && dragMode === 'beam') {
    weapons.fireWeapon(activeWeapon, beamPointerX, beamPointerY, renderer, state, settings);
  }
  weapons.step(dt, state.body);

  if (state.yawTween) {
    state.yawTween.t += dt;
    const u = Math.min(1, state.yawTween.t / state.yawTween.dur);
    const smooth = u * u * (3 - 2 * u);
    state.viewYaw = state.yawTween.from + (state.yawTween.to - state.yawTween.from) * smooth;
    if (u >= 1) state.yawTween = null;
  }

  if (state.moonFocus !== state.moonFocusTarget) {
    const step = 1 - Math.exp(-8.5 * dt);
    state.moonFocus += (state.moonFocusTarget - state.moonFocus) * step;
    if (Math.abs(state.moonFocusTarget - state.moonFocus) < 0.005) {
      state.moonFocus = state.moonFocusTarget;
      if (state.moonFocusTarget === 0) {
        state.focusedMoon = null;
        syncMoonPill();
      }
    }
  }

  if (!isDragging || dragMode !== 'orbit') {
    if (Math.abs(state.velYaw) > 0.001 || Math.abs(state.velPitch) > 0.001) {
      state.viewYaw += state.velYaw * dt;
      state.viewPitch = Math.max(-1.42, Math.min(1.42, state.viewPitch + state.velPitch * dt));
      const damping = Math.pow(0.06, dt);
      state.velYaw *= damping;
      state.velPitch *= damping;
    }
    if (!paused) {
      state.earthSpin -= settings.spinSpeed * dt * 0.45;
    }
  }

  if (!paused) {
    state.time += dt;
    state.cloudDrift -= settings.cloudWind * dt * 0.14;
    state.moonAngle += settings.moonSpeed * dt * 0.35;
  }

  if (!systemDialog.open) {
    renderNow();
  }
  requestAnimationFrame(loop);
}

applyPaletteUI();
syncAllControls();
syncBodyUI();
syncPlayLabel();
renderNow();
requestAnimationFrame(loop);
