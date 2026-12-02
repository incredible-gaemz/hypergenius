import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampSettings,
  createNoiseTables,
  createRenderScratch,
  DEFAULT_SETTINGS,
  packPaletteColors,
  renderTopographyFrame,
  sampleElevation,
} from './engine';
import { PALETTES } from './palettes';

test('clampSettings enforces safe bounds and falls back cleanly on invalid input', () => {
  const clamped = clampSettings({
    palette: 'invalid' as never,
    pixelSize: 999,
    levels: 1,
    scale: -5,
    speed: 100,
    seed: -42.9,
  });

  assert.equal(clamped.palette, DEFAULT_SETTINGS.palette);
  assert.equal(clamped.pixelSize, 10);
  assert.equal(clamped.levels, 4);
  assert.equal(clamped.scale, 0.5);
  assert.equal(clamped.speed, 2.5);
  assert.equal(clamped.seed, 42);
});

test('sampleElevation stays strictly inside [0, 1) and is deterministic for a given seed', () => {
  const t1 = createNoiseTables(1042);
  const t2 = createNoiseTables(1042);

  for (let i = 0; i < 40; i++) {
    const e1 = sampleElevation(t1, i * 0.13, i * 0.09, 0.5);
    const e2 = sampleElevation(t2, i * 0.13, i * 0.09, 0.5);
    assert.equal(e1, e2);
    assert.ok(e1 >= 0 && e1 < 1, `elevation out of range: ${e1}`);
  }
});

test('renderTopographyFrame produces strictly discrete palette colors with zero anti-aliasing', () => {
  const width = 96;
  const height = 64;
  const pixels = new Uint32Array(width * height);
  const tables = createNoiseTables(DEFAULT_SETTINGS.seed);
  const scratch = createRenderScratch(width, height);

  for (const palette of PALETTES) {
    const packed = packPaletteColors(palette.id);
    const allowedNoFill = new Set([
      packed.background,
      packed.minorContour,
      packed.majorContour,
    ]);

    renderTopographyFrame(
      pixels,
      width,
      height,
      0.5,
      { ...DEFAULT_SETTINGS, palette: palette.id, fill: false },
      tables,
      scratch,
    );

    let contourPixels = 0;
    for (let i = 0; i < pixels.length; i++) {
      assert.ok(
        allowedNoFill.has(pixels[i]),
        `unexpected blended color in ${palette.id} (no fill)`,
      );
      if (pixels[i] !== packed.background) {
        contourPixels++;
      }
    }
    assert.ok(contourPixels > 50, `expected crisp contour pixels in ${palette.id}`);

    const allowedWithFill = new Set([
      packed.background,
      packed.minorContour,
      packed.majorContour,
      ...packed.bands,
    ]);

    renderTopographyFrame(
      pixels,
      width,
      height,
      0.5,
      { ...DEFAULT_SETTINGS, palette: palette.id, fill: true },
      tables,
      scratch,
    );

    for (let i = 0; i < pixels.length; i++) {
      assert.ok(
        allowedWithFill.has(pixels[i]),
        `unexpected blended color in ${palette.id} (with fill)`,
      );
    }
  }
});

test('advancing time animates the contour pixels smoothly and deterministically', () => {
  const width = 80;
  const height = 60;
  const frameA = new Uint32Array(width * height);
  const frameB = new Uint32Array(width * height);
  const frameARepeat = new Uint32Array(width * height);
  const tables = createNoiseTables(DEFAULT_SETTINGS.seed);

  renderTopographyFrame(frameA, width, height, 0, DEFAULT_SETTINGS, tables);
  renderTopographyFrame(frameB, width, height, 1.5, DEFAULT_SETTINGS, tables);
  renderTopographyFrame(frameARepeat, width, height, 0, DEFAULT_SETTINGS, tables);

  assert.deepEqual(frameA, frameARepeat);

  let diffCount = 0;
  for (let i = 0; i < frameA.length; i++) {
    if (frameA[i] !== frameB[i]) diffCount++;
  }
  assert.ok(diffCount > 100, `expected animation to move contours, diffCount=${diffCount}`);
});

test('increasing contour levels increases contour line pixel density', () => {
  const width = 96;
  const height = 64;
  const lowBuf = new Uint32Array(width * height);
  const highBuf = new Uint32Array(width * height);
  const tables = createNoiseTables(2025);
  const packed = packPaletteColors('obsidian');

  renderTopographyFrame(
    lowBuf,
    width,
    height,
    0.2,
    { ...DEFAULT_SETTINGS, levels: 5, fill: false },
    tables,
  );
  renderTopographyFrame(
    highBuf,
    width,
    height,
    0.2,
    { ...DEFAULT_SETTINGS, levels: 16, fill: false },
    tables,
  );

  let lowContours = 0;
  let highContours = 0;
  for (let i = 0; i < lowBuf.length; i++) {
    if (lowBuf[i] !== packed.background) lowContours++;
    if (highBuf[i] !== packed.background) highContours++;
  }

  assert.ok(
    highContours > lowContours * 2,
    `expected more contours at level 16 (${highContours}) vs level 5 (${lowContours})`,
  );
});

test('disturbPoints warp contours locally while preserving strictly discrete colors', () => {
  const width = 96;
  const height = 64;
  const baseline = new Uint32Array(width * height);
  const disturbed = new Uint32Array(width * height);
  const tables = createNoiseTables(DEFAULT_SETTINGS.seed);
  const packed = packPaletteColors('obsidian');
  const allowed = new Set([
    packed.background,
    packed.minorContour,
    packed.majorContour,
  ]);

  renderTopographyFrame(baseline, width, height, 0.4, DEFAULT_SETTINGS, tables);
  renderTopographyFrame(
    disturbed,
    width,
    height,
    0.4,
    DEFAULT_SETTINGS,
    tables,
    undefined,
    [{ x: 48, y: 32, strength: 0.35, radius: 18 }],
  );

  let changedNear = 0;
  let changedFar = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      assert.ok(allowed.has(disturbed[idx]), 'disturbed pixel must stay discrete');
      if (baseline[idx] !== disturbed[idx]) {
        const dist = Math.hypot(x - 48, y - 32);
        if (dist <= 20) changedNear++;
        else changedFar++;
      }
    }
  }

  assert.ok(changedNear > 25, `expected visible contour shift near cursor, got ${changedNear}`);
  assert.equal(changedFar, 0, `expected zero changes outside disturbance radius, got ${changedFar}`);
});
