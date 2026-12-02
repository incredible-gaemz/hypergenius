import { buildEarthMap } from './earthData.js';
import { PALETTES, PALETTE_BY_ID } from './palettes.js';
import { EarthRenderer } from './renderer.js';

const STORAGE_KEY = 'pixelearth_settings_v1';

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
  lighting: true,
  dither: true,
  cityLights: true,
  grid: false,
  sunAngle: 312,
  shadingBands: 5,
  seaLevel: 0,
  stars: true,
  moon: true,
  twinkle: true,
  starCount: 280,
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

// Expose for inspection & testing
window.pixelEarth = { renderer, settings, state: null };

// Start facing Americas / Atlantic nicely
const state = {
  yaw: -0.95,
  pitch: 0.32,
  velYaw: 0,
  velPitch: 0,
  cloudDrift: 0,
  moonAngle: 0.75,
  time: 0,
};
window.pixelEarth.state = state;

// Sidebar UI State (hover-open + optional pin + click toggle)
const sidebarRoot = document.getElementById('sidebarRoot');
const edgeRail = document.getElementById('edgeRail');
const edgeTab = document.getElementById('edgeTab');
const sidebarPanel = document.getElementById('sidebarPanel');
const pinBtn = document.getElementById('pinBtn');

let hovered = false;
let toggled = false;
let pinned = false;
let isDraggingSlider = false;
let closeTimer = null;

function syncSidebarOpen() {
  const open = hovered || toggled || pinned;
  sidebarPanel.classList.toggle('open', open);
  edgeTab.classList.toggle('hidden', open);
  edgeTab.setAttribute('aria-expanded', String(open));
}

function scheduleClose() {
  clearTimeout(closeTimer);
  if (isDraggingSlider || pinned) return;
  closeTimer = window.setTimeout(() => {
    hovered = false;
    syncSidebarOpen();
  }, 150);
}

edgeRail.addEventListener('pointerenter', () => {
  clearTimeout(closeTimer);
  hovered = true;
  syncSidebarOpen();
});

edgeTab.addEventListener('pointerenter', () => {
  clearTimeout(closeTimer);
  hovered = true;
  syncSidebarOpen();
});

sidebarPanel.addEventListener('pointerenter', () => {
  clearTimeout(closeTimer);
  hovered = true;
  syncSidebarOpen();
});

sidebarRoot.addEventListener('pointerleave', scheduleClose);

edgeTab.addEventListener('click', () => {
  toggled = !toggled;
  syncSidebarOpen();
});

pinBtn.addEventListener('click', () => {
  pinned = !pinned;
  pinBtn.setAttribute('aria-pressed', String(pinned));
  syncSidebarOpen();
});

document.addEventListener('pointerdown', (e) => {
  if (toggled && !pinned && !sidebarRoot.contains(e.target)) {
    toggled = false;
    hovered = false;
    syncSidebarOpen();
  }
});

// Apply UI palette tokens cleanly
function applyPaletteUI() {
  const pal = PALETTE_BY_ID[settings.palette] || PALETTES[0];
  const root = document.documentElement;
  root.style.setProperty('--ui-bg', pal.ui.bg);
  root.style.setProperty('--ui-border', pal.ui.border);
  root.style.setProperty('--ui-text', pal.ui.text);
  root.style.setProperty('--ui-muted', pal.ui.muted);
  root.style.setProperty('--ui-accent', pal.ui.accent);
  root.style.setProperty('--ui-accent-text', pal.ui.accentText);
  root.style.setProperty('--ui-track', pal.ui.track);
  root.style.setProperty('--ui-btn-bg', pal.ui.btnBg);
  document.body.style.backgroundColor = `rgb(${pal.spaceBg[0]}, ${pal.spaceBg[1]}, ${pal.spaceBg[2]})`;
}

// Build Palette Swatches
const paletteGrid = document.getElementById('paletteGrid');
const swatchButtons = new Map();

function renderPaletteGrid() {
  paletteGrid.innerHTML = '';
  for (const p of PALETTES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn';
    btn.title = p.name;
    btn.setAttribute('aria-label', p.name);
    btn.setAttribute('aria-pressed', String(settings.palette === p.id));
    btn.style.backgroundColor = p.swatch;

    const dot = document.createElement('span');
    dot.className = 'swatch-dot';
    dot.style.backgroundColor = p.swatchAccent;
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

// Control builders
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

  input.addEventListener('pointerdown', () => {
    isDraggingSlider = true;
  });

  input.addEventListener('input', () => {
    settings[config.key] = parseFloat(input.value);
    saveSettings(settings);
    sync();
    renderNow();
  });

  row.append(meta, input);
  container.appendChild(row);
  controlSyncs.push(sync);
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
}

window.addEventListener('pointerup', () => {
  if (!isDraggingSlider) return;
  isDraggingSlider = false;
  if (!sidebarRoot.matches(':hover') && !pinned) {
    hovered = false;
    syncSidebarOpen();
  }
});

// Mount Controls
renderPaletteGrid();

const globeSliders = document.getElementById('globeSliders');
createSlider(globeSliders, { key: 'pixelSize', label: 'Pixel', min: 2, max: 10, step: 1, format: (v) => `${v}px` });
createSlider(globeSliders, { key: 'zoom', label: 'Zoom', min: 0.6, max: 2.2, step: 0.05, format: (v) => `${v.toFixed(2)}x` });
createSlider(globeSliders, { key: 'spinSpeed', label: 'Spin', min: -2.0, max: 2.0, step: 0.05, format: (v) => v.toFixed(2) });
createSlider(globeSliders, { key: 'tilt', label: 'Tilt', min: 0, max: 45, step: 0.5, format: (v) => `${v.toFixed(1)}°` });

const cloudToggles = document.getElementById('cloudToggles');
createToggle(cloudToggles, 'clouds', 'Clouds');
createToggle(cloudToggles, 'cloudShadows', 'Shadow');
createToggle(cloudToggles, 'atmos', 'Atmos');
createToggle(cloudToggles, 'iceCaps', 'Ice');

const cloudSliders = document.getElementById('cloudSliders');
createSlider(cloudSliders, { key: 'cloudCover', label: 'Cover', min: 0, max: 100, step: 2, format: (v) => `${v}%` });
createSlider(cloudSliders, { key: 'cloudWind', label: 'Wind', min: 0, max: 3.0, step: 0.1, format: (v) => v.toFixed(1) });
createSlider(cloudSliders, { key: 'cloudDetail', label: 'Detail', min: 1, max: 3, step: 1, format: (v) => String(v) });

const surfaceToggles = document.getElementById('surfaceToggles');
createToggle(surfaceToggles, 'lighting', 'Light');
createToggle(surfaceToggles, 'dither', 'Dither');
createToggle(surfaceToggles, 'cityLights', 'Cities');
createToggle(surfaceToggles, 'grid', 'Grid');

const surfaceSliders = document.getElementById('surfaceSliders');
createSlider(surfaceSliders, { key: 'sunAngle', label: 'Sun', min: 0, max: 360, step: 2, format: (v) => `${v}°` });
createSlider(surfaceSliders, { key: 'shadingBands', label: 'Bands', min: 2, max: 8, step: 1, format: (v) => String(v) });
createSlider(surfaceSliders, { key: 'seaLevel', label: 'Sea', min: -20, max: 20, step: 1, format: (v) => (v > 0 ? `+${v}` : String(v)) });

const spaceToggles = document.getElementById('spaceToggles');
createToggle(spaceToggles, 'stars', 'Stars');
createToggle(spaceToggles, 'moon', 'Moon');
createToggle(spaceToggles, 'twinkle', 'Twinkle');

const spaceSliders = document.getElementById('spaceSliders');
createSlider(spaceSliders, { key: 'starCount', label: 'Stars', min: 0, max: 520, step: 20, format: (v) => String(v) });
createSlider(spaceSliders, { key: 'moonSpeed', label: 'Orbit', min: 0, max: 3.0, step: 0.05, format: (v) => v.toFixed(2) });

function syncAllControls() {
  for (const p of PALETTES) {
    const b = swatchButtons.get(p.id);
    if (b) b.setAttribute('aria-pressed', String(settings.palette === p.id));
  }
  for (const fn of controlSyncs) fn();
}

// Actions
const btnPlayPause = document.getElementById('btnPlayPause');
const btnReset = document.getElementById('btnReset');
const btnSave = document.getElementById('btnSave');
const btnFullscreen = document.getElementById('btnFullscreen');

function syncPlayLabel() {
  btnPlayPause.textContent = paused ? 'Play' : 'Pause';
}

btnPlayPause.addEventListener('click', () => {
  paused = !paused;
  syncPlayLabel();
});

btnReset.addEventListener('click', () => {
  Object.assign(settings, DEFAULT_SETTINGS);
  state.yaw = -0.95;
  state.pitch = 0.32;
  state.velYaw = 0;
  state.velPitch = 0;
  state.cloudDrift = 0;
  state.moonAngle = 0.75;
  paused = false;
  saveSettings(settings);
  applyPaletteUI();
  syncAllControls();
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
  a.download = `pixelearth-${settings.palette}.png`;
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
  btnFullscreen.textContent = fs ? 'Exit Full' : 'Fullscreen';
});

// Canvas Drag Rotation + Inertia + Wheel Zoom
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
  state.yaw -= dx * sens;
  state.pitch = Math.max(-1.42, Math.min(1.42, state.pitch + dy * sens));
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
  } else if (e.code === 'Escape' && toggled && !pinned) {
    toggled = false;
    hovered = false;
    syncSidebarOpen();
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
      state.yaw += state.velYaw * dt;
      state.pitch = Math.max(-1.42, Math.min(1.42, state.pitch + state.velPitch * dt));
      const damping = Math.pow(0.06, dt);
      state.velYaw *= damping;
      state.velPitch *= damping;
    }
    if (!paused) {
      state.yaw -= settings.spinSpeed * dt * 0.45;
    }
  }

  if (!paused) {
    state.time += dt;
    state.cloudDrift -= settings.cloudWind * dt * 0.14;
    state.moonAngle += settings.moonSpeed * dt * 0.35;
  }

  renderNow();
  requestAnimationFrame(loop);
}

applyPaletteUI();
syncAllControls();
syncPlayLabel();
renderNow();
requestAnimationFrame(loop);
