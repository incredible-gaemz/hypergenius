import { buildEarthMap } from './earthData.js';
import { buildJupiterMap } from './jupiterData.js';
import { buildMarsMap } from './marsData.js';
import { buildMercuryMap } from './mercuryData.js';
import { buildNeptuneMap } from './neptuneData.js';
import { getPaletteForBody, PALETTES, PALETTE_BY_ID } from './palettes.js';
import { buildPlutoMap } from './plutoData.js';
import { EarthRenderer } from './renderer.js';
import { buildSaturnMap } from './saturnData.js';
import { SolarSystemView } from './solarSystem.js';
import { buildSunMap } from './sunData.js';
import { ALL_BODY_DEFS, STAR_SYSTEMS, SYSTEM_BY_ID } from './systemsData.js';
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

const STORAGE_KEY = 'pixelearth_settings_v2';

const DEFAULT_SETTINGS = {
  palette: 'earth',
  pixelSize: 4,
  zoom: 1.0,
  spinSpeed: 0.35,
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
};

function loadSettings() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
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
  time: 0,
};
window.pixelEarth.state = state;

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
    btn.style.backgroundColor = themed.swatch;

    const dot = document.createElement('span');
    dot.className = 'swatch-dot';
    dot.style.backgroundColor = themed.swatchAccent;
    btn.appendChild(dot);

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

function selectSystemTab(systemId) {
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
  btn.textContent = sys.label;
  btn.addEventListener('click', () => {
    selectSystemTab(sys.id);
  });
  systemTabsEl.appendChild(btn);
  sysTabButtons.set(sys.id, btn);
}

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
  const isStar = isSun || isT1Star;

  const displayName = (def && def.name) || BODY_LABELS[state.body] || 'Planet';
  tabEarth.textContent = displayName.length > 9 && def && def.label ? def.label : displayName;
  tabSky.hidden = !(isEarth || isT1e);
  tabRow.classList.toggle('two-tabs', !(isEarth || isT1e));

  seaRow.hidden = !(isEarth || isT1e);
  venusWindRow.hidden = !(isVenus || isJupiter || isSaturn || isUranus || isNeptune || isStar);
  const windLabel = venusWindRow.querySelector('label');
  if (windLabel) windLabel.textContent = isStar ? 'Flare' : (isJupiter || isSaturn || isUranus || isNeptune) ? 'Shear' : 'Wind';
  marsDustRow.hidden = !(isMars || isT1c);
  iceBtn.hidden = !(isEarth || isMars || isT1d || isT1e || isT1f || isT1h);
  mercuryRaysBtn.textContent = isT1c ? 'Sulfur' : 'Rays';
  mercuryRaysBtn.hidden = !(isMercury || isT1c);
  venusCloudsBtn.hidden = !isVenus;
  jupiterStormsBtn.hidden = !isJupiter;
  neptuneStormsBtn.hidden = !isNeptune;
  saturnRingsBtn.hidden = !isSaturn;
  uranusRingsBtn.hidden = !isUranus;
  plutoFrostBtn.textContent = isT1g ? 'Cracks' : 'Frost';
  plutoFrostBtn.hidden = !(isPluto || isT1g);
  sunSpotsBtn.hidden = !isStar;
  t1MagmaBtn.hidden = !isT1b;
  t1CloudsBtn.hidden = !(isT1d || isT1e || isT1f);
  planetAtmosBtn.textContent = isStar ? 'Corona' : 'Atmos';
  planetAtmosBtn.hidden = !(isVenus || isMars || isJupiter || isSaturn || isUranus || isNeptune || isPluto || isStar || isT1b || isT1c || isT1d || isT1e || isT1f || isT1g);
  earthToggles.classList.toggle('three-toggle', isVenus || isMars || isJupiter || isSaturn || isUranus || isNeptune || isPluto || isStar || isT1b || isT1c || isT1d || isT1f || isT1g);

  lightBtn.hidden = isStar;
  cityBtn.hidden = !isEarth;
  moonBtn.hidden = !(isEarth || isJupiter || isSaturn || isUranus || isNeptune || isPluto);
  moonBtn.textContent = (isJupiter || isSaturn || isUranus || isNeptune || isPluto) ? 'Moons' : 'Moon';
  sunAngleRow.hidden = isStar;
  bandsRow.hidden = isStar;
  orbitRow.hidden = !(isEarth || isJupiter || isSaturn || isUranus || isNeptune || isPluto);

  if (!(isEarth || isT1e) && tabSky.getAttribute('aria-selected') === 'true') {
    tabs[0].btn.click();
  }
  document.title = state.body === 'earth' ? 'PixelEarth' : `PixelEarth - ${displayName}`;
  renderPaletteGrid();
  applyPaletteUI();
  solarView.setState(state.body, settings.palette, (def && def.systemId) || activeSystemId);
}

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
  }

  renderer.setExoProfile(exo);
  state.body = bodyId;
  activeSystemId = (def && def.systemId) || 'sol';
  state.velYaw = 0;
  state.velPitch = 0;
  state.earthSpin = 0;
  applyBodyPreset(bodyId);
  syncAllControls();
  syncBodyUI();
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
  Object.assign(settings, DEFAULT_SETTINGS);
  applyBodyPreset(state.body);
  state.earthSpin = 0;
  state.velYaw = 0;
  state.velPitch = 0;
  state.cloudDrift = 0;
  state.moonAngle = 0.15;
  paused = false;
  saveSettings(settings);
  applyPaletteUI();
  syncAllControls();
  syncBodyUI();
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

// Canvas Drag Camera Orbit + Inertia + Wheel Zoom
let isDragging = false;
let lastX = 0;
let lastY = 0;

canvas.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  isDragging = true;
  lastX = e.clientX;
  lastY = e.clientY;
  state.velYaw = 0;
  state.velPitch = 0;
  canvas.classList.add('dragging');
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  if (!isDragging) return;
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
  isDragging = false;
  canvas.classList.remove('dragging');
  try {
    canvas.releasePointerCapture(e.pointerId);
  } catch {
    // Ignore if already released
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
  } else if (e.code === 'Escape' && panelOpen) {
    setPanelOpen(false);
  }
});

function renderNow() {
  renderer.render(state, settings, window.innerWidth, window.innerHeight);
}

window.addEventListener('resize', renderNow);

// Main Animation Loop
let lastFrame = performance.now();
function loop(now) {
  const dt = Math.min((now - lastFrame) / 1000, 0.05);
  lastFrame = now;

  if (!isDragging) {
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
