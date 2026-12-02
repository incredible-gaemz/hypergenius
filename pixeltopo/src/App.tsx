import { useCallback, useEffect, useRef, useState } from 'react';
import { SettingsSidebar } from './components/SettingsSidebar';
import { TopoCanvas, type TopoCanvasHandle } from './components/TopoCanvas';
import { clampSettings, DEFAULT_SETTINGS, type TopoSettings } from './topo/engine';

const STORAGE_KEY = 'topo_pixel_settings_v1';

function loadInitialSettings(): TopoSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return clampSettings(JSON.parse(raw) as Partial<TopoSettings>);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export default function App() {
  const [settings, setSettings] = useState<TopoSettings>(loadInitialSettings);
  const [paused, setPaused] = useState<boolean>(prefersReducedMotion);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const canvasHandleRef = useRef<TopoCanvasHandle | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota or sandbox errors
    }
  }, [settings]);

  useEffect(() => {
    const syncFullscreen = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    syncFullscreen();
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
    };
  }, []);

  const handleChange = useCallback((patch: Partial<TopoSettings>) => {
    setSettings((prev) => clampSettings({ ...prev, ...patch }));
  }, []);

  const handleTogglePause = useCallback(() => {
    setPaused((prev) => !prev);
  }, []);

  const handleShuffleSeed = useCallback(() => {
    setSettings((prev) => {
      const nextSeed = ((prev.seed * 1664525 + 1013904223) >>> 0) % 99991;
      return { ...prev, seed: nextSeed === prev.seed ? prev.seed + 7 : nextSeed };
    });
  }, []);

  const handleReset = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    setPaused(false);
  }, []);

  const handleExportPng = useCallback(() => {
    canvasHandleRef.current?.exportPng();
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    try {
      if (document.fullscreenElement) {
        void document.exitFullscreen?.().catch(() => {});
      } else {
        void document.documentElement.requestFullscreen?.().catch(() => {});
      }
    } catch {
      // Ignore fullscreen API restrictions in embedded frames
    }
  }, []);

  return (
    <main className="relative h-full w-full overflow-hidden">
      <TopoCanvas ref={canvasHandleRef} settings={settings} paused={paused} />
      <SettingsSidebar
        settings={settings}
        paused={paused}
        isFullscreen={isFullscreen}
        onChange={handleChange}
        onTogglePause={handleTogglePause}
        onShuffleSeed={handleShuffleSeed}
        onReset={handleReset}
        onExportPng={handleExportPng}
        onToggleFullscreen={handleToggleFullscreen}
      />
    </main>
  );
}
