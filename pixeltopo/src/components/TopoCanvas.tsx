import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import {
  computeLayerParallaxVector,
  createNoiseTables,
  createRenderScratch,
  renderTopographyFrame,
  type NoiseTables,
  type RenderScratch,
  type TopoSettings,
} from '../topo/engine';
import { PALETTE_BY_ID } from '../topo/palettes';

export interface TopoCanvasHandle {
  exportPng: () => void;
}

interface TopoCanvasProps {
  settings: TopoSettings;
  paused: boolean;
}

export const TopoCanvas = forwardRef<TopoCanvasHandle, TopoCanvasProps>(
  function TopoCanvas({ settings, paused }, ref) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    const settingsRef = useRef<TopoSettings>(settings);
    const pausedRef = useRef<boolean>(paused);
    const tablesRef = useRef<NoiseTables>(createNoiseTables(settings.seed));
    const timeRef = useRef<number>(0);

    // Decaying mouse wake points in CSS pixel coordinates
    const wakeRef = useRef<
      Array<{ x: number; y: number; energy: number; radiusScale: number }>
    >([]);
    const pointerRef = useRef<{
      active: boolean;
      down: boolean;
      x: number;
      y: number;
      lastStampX: number;
      lastStampY: number;
      presence: number;
    }>({
      active: false,
      down: false,
      x: -9999,
      y: -9999,
      lastStampX: -9999,
      lastStampY: -9999,
      presence: 0,
    });
    const parallaxRef = useRef<{
      targetX: number;
      targetY: number;
      smoothX: number;
      smoothY: number;
    }>({
      targetX: 0,
      targetY: 0,
      smoothX: 0,
      smoothY: 0,
    });

    const bufferRef = useRef<{
      width: number;
      height: number;
      imageData: ImageData | null;
      u32: Uint32Array | null;
      scratch: RenderScratch | null;
    }>({
      width: 0,
      height: 0,
      imageData: null,
      u32: null,
      scratch: null,
    });

    const viewportRef = useRef<{ w: number; h: number }>({
      w: typeof window !== 'undefined' ? window.innerWidth : 1440,
      h: typeof window !== 'undefined' ? window.innerHeight : 900,
    });

    const drawFrameRef = useRef<() => void>(() => {});

    // Keep refs synced without tearing down the rAF loop
    useEffect(() => {
      settingsRef.current = settings;
      if (tablesRef.current.seed !== settings.seed) {
        tablesRef.current = createNoiseTables(settings.seed);
      }
      if (!settings.disturb) {
        wakeRef.current = [];
        pointerRef.current.presence = 0;
      }
      drawFrameRef.current();
    }, [settings]);

    useEffect(() => {
      pausedRef.current = paused;
    }, [paused]);

    useImperativeHandle(ref, () => ({
      exportPng() {
        const srcCanvas = canvasRef.current;
        if (!srcCanvas) return;
        const px = settingsRef.current.pixelSize;
        const exportCanvas = document.createElement('canvas');
        exportCanvas.width = srcCanvas.width * px;
        exportCanvas.height = srcCanvas.height * px;
        const ctx = exportCanvas.getContext('2d');
        if (!ctx) return;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(srcCanvas, 0, 0, exportCanvas.width, exportCanvas.height);

        const link = document.createElement('a');
        link.download = `topo-${settingsRef.current.palette}-${settingsRef.current.seed}.png`;
        link.href = exportCanvas.toDataURL('image/png');
        link.click();
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      const ensureBuffer = () => {
        const curSettings = settingsRef.current;
        const px = curSettings.pixelSize;
        const cols = Math.max(16, Math.ceil(viewportRef.current.w / px));
        const rows = Math.max(16, Math.ceil(viewportRef.current.h / px));

        if (
          bufferRef.current.width !== cols ||
          bufferRef.current.height !== rows ||
          !bufferRef.current.imageData
        ) {
          canvas.width = cols;
          canvas.height = rows;
          canvas.style.width = `${cols * px}px`;
          canvas.style.height = `${rows * px}px`;

          const imageData = ctx.createImageData(cols, rows);
          const u32 = new Uint32Array(imageData.data.buffer);
          const scratch = createRenderScratch(cols, rows);

          bufferRef.current = {
            width: cols,
            height: rows,
            imageData,
            u32,
            scratch,
          };
        } else {
          const cssW = `${cols * px}px`;
          const cssH = `${rows * px}px`;
          if (canvas.style.width !== cssW) canvas.style.width = cssW;
          if (canvas.style.height !== cssH) canvas.style.height = cssH;
        }
      };

      const renderNow = () => {
        ensureBuffer();
        const { width, height, imageData, u32, scratch } = bufferRef.current;
        if (!imageData || !u32 || !scratch) return;

        const cur = settingsRef.current;
        const px = cur.pixelSize;
        const parallaxInput = {
          x: parallaxRef.current.smoothX,
          y: parallaxRef.current.smoothY,
        };
        const disturbPoints: Array<{
          x: number;
          y: number;
          strength: number;
          radius: number;
        }> = [];

        if (cur.disturb) {
          const baseRadiusCells = cur.disturbRadius / px;
          const forceScale = cur.disturbForce * 0.34;
          const ptr = pointerRef.current;
          let xParallaxOffset = 0;
          let yParallaxOffset = 0;
          if (cur.mode3d) {
            const midZ = (cur.levels - 1) * 0.5;
            const { vecX, vecY } = computeLayerParallaxVector(cur, parallaxInput);
            xParallaxOffset = -midZ * vecX;
            yParallaxOffset = -midZ * vecY;
          }

          if (ptr.presence > 0.01) {
            disturbPoints.push({
              x: ptr.x / px + xParallaxOffset,
              y: ptr.y / px + yParallaxOffset,
              strength: forceScale * ptr.presence * (ptr.down ? 1.45 : 1.0),
              radius: baseRadiusCells,
            });
          }

          const wake = wakeRef.current;
          for (let i = 0; i < wake.length; i++) {
            const w = wake[i];
            if (w.energy > 0.015) {
              disturbPoints.push({
                x: w.x / px + xParallaxOffset,
                y: w.y / px + yParallaxOffset,
                strength: forceScale * 0.72 * w.energy,
                radius: baseRadiusCells * w.radiusScale,
              });
            }
          }
        }

        renderTopographyFrame(
          u32,
          width,
          height,
          timeRef.current,
          cur,
          tablesRef.current,
          scratch,
          disturbPoints,
          parallaxInput,
        );
        ctx.imageSmoothingEnabled = false;
        ctx.putImageData(imageData, 0, 0);
      };

      drawFrameRef.current = renderNow;

      const updateViewport = () => {
        const rect = container.getBoundingClientRect();
        viewportRef.current = {
          w: Math.max(1, Math.round(rect.width)),
          h: Math.max(1, Math.round(rect.height)),
        };
        renderNow();
      };

      updateViewport();

      const observer = new ResizeObserver(() => {
        updateViewport();
      });
      observer.observe(container);

      const handlePointerMove = (e: PointerEvent) => {
        const cur = settingsRef.current;
        const target = e.target as HTMLElement | null;
        const overSidebar = Boolean(
          target && target.closest('[data-testid="settings-sidebar"]'),
        );

        const rect = container.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        if (!overSidebar && rect.width > 0 && rect.height > 0) {
          parallaxRef.current.targetX = (x / rect.width - 0.5) * 2;
          parallaxRef.current.targetY = (y / rect.height - 0.5) * 2;
        }

        if (!cur.disturb) return;
        if (overSidebar) {
          pointerRef.current.active = false;
          return;
        }

        const ptr = pointerRef.current;
        const dx = x - ptr.lastStampX;
        const dy = y - ptr.lastStampY;
        const dist = Math.hypot(dx, dy);

        ptr.x = x;
        ptr.y = y;
        ptr.active = true;
        ptr.presence = Math.min(1, ptr.presence + 0.35);

        if (dist >= 18) {
          ptr.lastStampX = x;
          ptr.lastStampY = y;
          const speedBoost = Math.min(1.25, 0.55 + dist / 90);
          wakeRef.current.push({
            x,
            y,
            energy: speedBoost,
            radiusScale: 0.92,
          });
          if (wakeRef.current.length > 10) {
            wakeRef.current.shift();
          }
        }
      };

      const handlePointerDown = (e: PointerEvent) => {
        if (!settingsRef.current.disturb) return;
        const target = e.target as HTMLElement | null;
        if (target && target.closest('[data-testid="settings-sidebar"]')) return;
        const rect = container.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        pointerRef.current.x = x;
        pointerRef.current.y = y;
        pointerRef.current.active = true;
        pointerRef.current.down = true;
        pointerRef.current.presence = 1;
        wakeRef.current.push({ x, y, energy: 1.35, radiusScale: 1.15 });
        if (wakeRef.current.length > 10) {
          wakeRef.current.shift();
        }
      };

      const handlePointerUp = () => {
        pointerRef.current.down = false;
      };

      const handlePointerLeave = () => {
        pointerRef.current.active = false;
        pointerRef.current.down = false;
        parallaxRef.current.targetX = 0;
        parallaxRef.current.targetY = 0;
      };

      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('pointerdown', handlePointerDown, { passive: true });
      window.addEventListener('pointerup', handlePointerUp, { passive: true });
      document.addEventListener('pointerleave', handlePointerLeave);

      let rafId = 0;
      let lastTs = performance.now();

      const tick = (now: number) => {
        const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
        lastTs = now;

        const cur = settingsRef.current;
        let needsRender = false;

        if (!pausedRef.current && cur.speed > 0) {
          timeRef.current += dt * cur.speed;
          needsRender = true;
        }

        if (cur.mode3d) {
          const p = parallaxRef.current;
          const targetX = cur.parallax > 0 ? p.targetX : 0;
          const targetY = cur.parallax > 0 ? p.targetY : 0;
          const ease = 1 - Math.exp(-dt * 7.5);
          const nextX = p.smoothX + (targetX - p.smoothX) * ease;
          const nextY = p.smoothY + (targetY - p.smoothY) * ease;
          if (
            Math.abs(nextX - p.smoothX) > 0.0005 ||
            Math.abs(nextY - p.smoothY) > 0.0005
          ) {
            p.smoothX = nextX;
            p.smoothY = nextY;
            needsRender = true;
          }
        }

        if (!pausedRef.current && cur.disturb) {
          const ptr = pointerRef.current;
          if (ptr.active) {
            const nextPresence = Math.min(1, ptr.presence + dt * 5.0);
            if (Math.abs(nextPresence - ptr.presence) > 0.001 || ptr.presence > 0) {
              ptr.presence = nextPresence;
              needsRender = true;
            }
          } else if (ptr.presence > 0.005) {
            ptr.presence *= Math.exp(-dt * 4.5);
            if (ptr.presence < 0.005) ptr.presence = 0;
            needsRender = true;
          }

          const wake = wakeRef.current;
          if (wake.length > 0) {
            const decay = Math.exp(-dt * 2.6);
            let writeIdx = 0;
            for (let i = 0; i < wake.length; i++) {
              const w = wake[i];
              w.energy *= decay;
              w.radiusScale += dt * 0.25;
              if (w.energy > 0.015) {
                wake[writeIdx++] = w;
              }
            }
            wake.length = writeIdx;
            needsRender = true;
          }
        }

        if (needsRender) {
          renderNow();
        }
        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);

      return () => {
        window.cancelAnimationFrame(rafId);
        observer.disconnect();
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerdown', handlePointerDown);
        window.removeEventListener('pointerup', handlePointerUp);
        document.removeEventListener('pointerleave', handlePointerLeave);
      };
    }, []);

    const activePalette = PALETTE_BY_ID[settings.palette];

    return (
      <div
        ref={containerRef}
        className="fixed inset-0 overflow-hidden select-none"
        style={{ backgroundColor: activePalette.background }}
      >
        <canvas
          ref={canvasRef}
          data-testid="topo-canvas"
          data-palette={settings.palette}
          data-pixel-size={String(settings.pixelSize)}
          data-levels={String(settings.levels)}
          data-scale={String(settings.scale)}
          data-speed={String(settings.speed)}
          data-fill={String(settings.fill)}
          data-drift={String(settings.drift)}
          data-disturb={String(settings.disturb)}
          data-disturb-force={String(settings.disturbForce)}
          data-disturb-radius={String(settings.disturbRadius)}
          data-mode3d={String(settings.mode3d)}
          data-depth={String(settings.depth)}
          data-tilt={String(settings.tilt)}
          data-angle={String(settings.angle)}
          data-parallax={String(settings.parallax)}
          data-paused={String(paused)}
          data-seed={String(settings.seed)}
          aria-label="Animated pixel topography map"
          className="pixel-canvas block"
        />
      </div>
    );
  },
);
