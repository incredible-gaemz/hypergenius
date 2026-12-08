import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  Download,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import { SETTING_LIMITS, type TopoSettings } from '../topo/engine';
import { PALETTE_BY_ID, PALETTES, type PaletteId } from '../topo/palettes';

interface SettingsSidebarProps {
  settings: TopoSettings;
  paused: boolean;
  isFullscreen: boolean;
  onChange: (patch: Partial<TopoSettings>) => void;
  onTogglePause: () => void;
  onShuffleSeed: () => void;
  onReset: () => void;
  onExportPng: () => void;
  onToggleFullscreen: () => void;
}

export function SettingsSidebar({
  settings,
  paused,
  isFullscreen,
  onChange,
  onTogglePause,
  onShuffleSeed,
  onReset,
  onExportPng,
  onToggleFullscreen,
}: SettingsSidebarProps) {
  const [hovered, setHovered] = useState(false);
  const [toggled, setToggled] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);

  const isDraggingRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const isOpen = hovered || toggled || focusWithin;

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handlePointerEnter = () => {
    clearCloseTimer();
    setHovered(true);
  };

  const handleEdgePointerMove = () => {
    clearCloseTimer();
    setHovered(true);
  };

  const handlePointerLeave = () => {
    clearCloseTimer();
    if (isDraggingRef.current) return;
    closeTimerRef.current = window.setTimeout(() => {
      setHovered(false);
      setFocusWithin(false);
      if (
        rootRef.current &&
        document.activeElement instanceof HTMLElement &&
        rootRef.current.contains(document.activeElement) &&
        !document.activeElement.matches(':focus-visible')
      ) {
        document.activeElement.blur();
      }
    }, 120);
  };

  useEffect(() => {
    const handlePointerUp = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      // If pointer is no longer over sidebar after finishing drag, close smoothly
      if (rootRef.current && !rootRef.current.matches(':hover')) {
        setHovered(false);
        setFocusWithin(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setToggled(false);
        setHovered(false);
        setFocusWithin(false);
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
      }
    };

    const handleDocPointerDown = (e: PointerEvent) => {
      if (
        toggled &&
        rootRef.current &&
        !rootRef.current.contains(e.target as Node)
      ) {
        setToggled(false);
      }
    };

    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handleDocPointerDown);

    return () => {
      clearCloseTimer();
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handleDocPointerDown);
    };
  }, [toggled]);

  const palette = PALETTE_BY_ID[settings.palette];
  const { ui } = palette;

  const themeVars = {
    '--ui-accent': ui.accent,
    '--ui-track': ui.track,
  } as CSSProperties;

  return (
    <div
      ref={rootRef}
      style={themeVars}
      onMouseLeave={handlePointerLeave}
      onFocus={(e) => {
        if (e.target instanceof HTMLElement && e.target.matches(':focus-visible')) {
          setFocusWithin(true);
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocusWithin(false);
        }
      }}
      className="fixed inset-y-0 left-0 z-20 flex items-center pointer-events-none"
    >
      {/* Slim edge hover rail (opens on deliberate mouse movement into the left edge) */}
      <div
        data-testid="sidebar-hover-zone"
        className="fixed inset-y-0 left-0 w-5 pointer-events-auto"
        onMouseMove={handleEdgePointerMove}
      />

      {/* Minimal edge tab handle (visible when collapsed; tappable on mobile/keyboard) */}
      <button
        type="button"
        data-testid="sidebar-trigger"
        aria-label={isOpen ? 'Close settings' : 'Open settings'}
        aria-expanded={isOpen}
        onMouseMove={handleEdgePointerMove}
        onClick={() => setToggled((prev) => !prev)}
        style={{
          backgroundColor: ui.handleBg,
          borderColor: ui.panelBorder,
          transform: isOpen ? 'translateX(-100%)' : 'translateX(0)',
          opacity: isOpen ? 0 : 1,
        }}
        className="sidebar-transition pointer-events-auto fixed left-0 top-1/2 -translate-y-1/2 flex h-12 w-5 flex-col items-center justify-center gap-1 border-y border-r transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <span
          className="block h-[2px] w-2"
          style={{ backgroundColor: ui.handleBar }}
        />
        <span
          className="block h-[2px] w-2"
          style={{ backgroundColor: ui.handleBar }}
        />
        <span
          className="block h-[2px] w-2"
          style={{ backgroundColor: ui.handleBar }}
        />
      </button>

      {/* Hover-open clean settings sidebar */}
      <aside
        aria-label="Settings"
        data-testid="settings-sidebar"
        data-open={String(isOpen)}
        onMouseEnter={handlePointerEnter}
        style={{
          backgroundColor: ui.panelBg,
          borderColor: ui.panelBorder,
          color: ui.textPrimary,
          transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
        }}
        className="sidebar-transition pointer-events-auto fixed inset-y-0 left-0 flex w-[232px] flex-col justify-between gap-3 border-r px-4 py-4 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-y-auto"
      >
        <div className="flex flex-col gap-3.5">
          {/* Palette Swatches */}
          <fieldset className="flex flex-col gap-2 border-0 p-0 m-0">
            <legend
              className="text-xs font-medium tracking-wide"
              style={{ color: ui.textMuted }}
            >
              Palette
            </legend>
            <div className="grid grid-cols-5 gap-1.5">
              {PALETTES.map((p) => {
                const active = settings.palette === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-label={p.name}
                    aria-pressed={active}
                    title={p.name}
                    onClick={() => onChange({ palette: p.id as PaletteId })}
                    style={{
                      backgroundColor: p.swatch,
                      borderColor: active ? ui.accent : ui.panelBorder,
                      boxShadow: active ? `inset 0 0 0 1px ${ui.accent}` : 'none',
                    }}
                    className="relative flex h-7 w-full cursor-pointer items-center justify-center border transition-transform duration-150 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    <span
                      className="block h-2 w-2"
                      style={{ backgroundColor: p.swatchAccent }}
                    />
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Sliders */}
          <div className="flex flex-col gap-2.5">
            <SliderRow
              id="topo-pixel-size"
              label="Pixel"
              valueDisplay={`${settings.pixelSize}px`}
              min={SETTING_LIMITS.pixelSize.min}
              max={SETTING_LIMITS.pixelSize.max}
              step={SETTING_LIMITS.pixelSize.step}
              value={settings.pixelSize}
              mutedColor={ui.textMuted}
              onDragStart={() => {
                isDraggingRef.current = true;
              }}
              onChange={(v) => onChange({ pixelSize: v })}
            />

            <SliderRow
              id="topo-levels"
              label="Contours"
              valueDisplay={String(settings.levels)}
              min={SETTING_LIMITS.levels.min}
              max={SETTING_LIMITS.levels.max}
              step={SETTING_LIMITS.levels.step}
              value={settings.levels}
              mutedColor={ui.textMuted}
              onDragStart={() => {
                isDraggingRef.current = true;
              }}
              onChange={(v) => onChange({ levels: v })}
            />

            <SliderRow
              id="topo-scale"
              label="Scale"
              valueDisplay={settings.scale.toFixed(1)}
              min={SETTING_LIMITS.scale.min}
              max={SETTING_LIMITS.scale.max}
              step={SETTING_LIMITS.scale.step}
              value={settings.scale}
              mutedColor={ui.textMuted}
              onDragStart={() => {
                isDraggingRef.current = true;
              }}
              onChange={(v) => onChange({ scale: v })}
            />

            <SliderRow
              id="topo-speed"
              label="Speed"
              valueDisplay={settings.speed.toFixed(1)}
              min={SETTING_LIMITS.speed.min}
              max={SETTING_LIMITS.speed.max}
              step={SETTING_LIMITS.speed.step}
              value={settings.speed}
              mutedColor={ui.textMuted}
              onDragStart={() => {
                isDraggingRef.current = true;
              }}
              onChange={(v) => onChange({ speed: v })}
            />
          </div>

          {/* Toggles */}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              aria-pressed={settings.mode3d}
              onClick={() => onChange({ mode3d: !settings.mode3d })}
              style={{
                backgroundColor: settings.mode3d ? ui.accent : ui.controlBg,
                color: settings.mode3d ? ui.accentText : ui.textPrimary,
                borderColor: settings.mode3d ? ui.accent : ui.panelBorder,
              }}
              className="h-8 cursor-pointer border text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              3D
            </button>

            <button
              type="button"
              aria-pressed={settings.fill}
              onClick={() => onChange({ fill: !settings.fill })}
              style={{
                backgroundColor: settings.fill ? ui.accent : ui.controlBg,
                color: settings.fill ? ui.accentText : ui.textPrimary,
                borderColor: settings.fill ? ui.accent : ui.panelBorder,
              }}
              className="h-8 cursor-pointer border text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              Fill
            </button>

            <button
              type="button"
              aria-pressed={settings.drift}
              onClick={() => onChange({ drift: !settings.drift })}
              style={{
                backgroundColor: settings.drift ? ui.accent : ui.controlBg,
                color: settings.drift ? ui.accentText : ui.textPrimary,
                borderColor: settings.drift ? ui.accent : ui.panelBorder,
              }}
              className="h-8 cursor-pointer border text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              Drift
            </button>

            <button
              type="button"
              aria-pressed={settings.disturb}
              onClick={() => onChange({ disturb: !settings.disturb })}
              style={{
                backgroundColor: settings.disturb ? ui.accent : ui.controlBg,
                color: settings.disturb ? ui.accentText : ui.textPrimary,
                borderColor: settings.disturb ? ui.accent : ui.panelBorder,
              }}
              className="h-8 cursor-pointer border text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              Mouse
            </button>
          </div>

          {/* 3D Layer Controls */}
          {settings.mode3d && (
            <div
              className="flex flex-col gap-2.5 border-t pt-3"
              style={{ borderColor: ui.panelBorder }}
            >
              <SliderRow
                id="topo-depth"
                label="Depth"
                valueDisplay={`${settings.depth}px`}
                min={SETTING_LIMITS.depth.min}
                max={SETTING_LIMITS.depth.max}
                step={SETTING_LIMITS.depth.step}
                value={settings.depth}
                mutedColor={ui.textMuted}
                onDragStart={() => {
                  isDraggingRef.current = true;
                }}
                onChange={(v) => onChange({ depth: v })}
              />

              <SliderRow
                id="topo-tilt"
                label="Tilt"
                valueDisplay={`${settings.tilt}°`}
                min={SETTING_LIMITS.tilt.min}
                max={SETTING_LIMITS.tilt.max}
                step={SETTING_LIMITS.tilt.step}
                value={settings.tilt}
                mutedColor={ui.textMuted}
                onDragStart={() => {
                  isDraggingRef.current = true;
                }}
                onChange={(v) => onChange({ tilt: v })}
              />

              <SliderRow
                id="topo-angle"
                label="Angle"
                valueDisplay={`${settings.angle}°`}
                min={SETTING_LIMITS.angle.min}
                max={SETTING_LIMITS.angle.max}
                step={SETTING_LIMITS.angle.step}
                value={settings.angle}
                mutedColor={ui.textMuted}
                onDragStart={() => {
                  isDraggingRef.current = true;
                }}
                onChange={(v) => onChange({ angle: v })}
              />

              <SliderRow
                id="topo-parallax"
                label="Parallax"
                valueDisplay={settings.parallax.toFixed(1)}
                min={SETTING_LIMITS.parallax.min}
                max={SETTING_LIMITS.parallax.max}
                step={SETTING_LIMITS.parallax.step}
                value={settings.parallax}
                mutedColor={ui.textMuted}
                onDragStart={() => {
                  isDraggingRef.current = true;
                }}
                onChange={(v) => onChange({ parallax: v })}
              />
            </div>
          )}

          {/* Mouse Disturbance Controls */}
          {settings.disturb && (
            <div
              className="flex flex-col gap-2.5 border-t pt-3"
              style={{ borderColor: ui.panelBorder }}
            >
              <SliderRow
                id="topo-disturb-force"
                label="Force"
                valueDisplay={settings.disturbForce.toFixed(1)}
                min={SETTING_LIMITS.disturbForce.min}
                max={SETTING_LIMITS.disturbForce.max}
                step={SETTING_LIMITS.disturbForce.step}
                value={settings.disturbForce}
                mutedColor={ui.textMuted}
                onDragStart={() => {
                  isDraggingRef.current = true;
                }}
                onChange={(v) => onChange({ disturbForce: v })}
              />

              <SliderRow
                id="topo-disturb-radius"
                label="Radius"
                valueDisplay={`${settings.disturbRadius}px`}
                min={SETTING_LIMITS.disturbRadius.min}
                max={SETTING_LIMITS.disturbRadius.max}
                step={SETTING_LIMITS.disturbRadius.step}
                value={settings.disturbRadius}
                mutedColor={ui.textMuted}
                onDragStart={() => {
                  isDraggingRef.current = true;
                }}
                onChange={(v) => onChange({ disturbRadius: v })}
              />
            </div>
          )}
        </div>

        {/* Bottom Actions */}
        <div
          className="grid grid-cols-2 gap-1.5 border-t pt-3"
          style={{ borderColor: ui.panelBorder }}
        >
          <ActionButton
            label={paused ? 'Play' : 'Pause'}
            onClick={onTogglePause}
            ui={ui}
            icon={paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          />
          <ActionButton
            label="Seed"
            onClick={onShuffleSeed}
            ui={ui}
            icon={<Shuffle className="h-3.5 w-3.5" />}
          />
          <ActionButton
            label="Reset"
            onClick={onReset}
            ui={ui}
            icon={<RotateCcw className="h-3.5 w-3.5" />}
          />
          <ActionButton
            label="Save"
            onClick={onExportPng}
            ui={ui}
            icon={<Download className="h-3.5 w-3.5" />}
          />
          <ActionButton
            label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            onClick={onToggleFullscreen}
            ui={ui}
            pressed={isFullscreen}
            className="col-span-2"
            icon={
              isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )
            }
          />
        </div>
      </aside>
    </div>
  );
}

interface SliderRowProps {
  id: string;
  label: string;
  valueDisplay: string;
  min: number;
  max: number;
  step: number;
  value: number;
  mutedColor: string;
  onDragStart: () => void;
  onChange: (value: number) => void;
}

function SliderRow({
  id,
  label,
  valueDisplay,
  min,
  max,
  step,
  value,
  mutedColor,
  onDragStart,
  onChange,
}: SliderRowProps) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-xs leading-none">
        <label htmlFor={id} className="font-medium" style={{ color: mutedColor }}>
          {label}
        </label>
        <span className="font-mono-tabular text-xs">{valueDisplay}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onPointerDown={onDragStart}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="topo-slider"
      />
    </div>
  );
}

interface ActionButtonProps {
  label: string;
  onClick: () => void;
  icon: React.ReactNode;
  ui: (typeof PALETTES)[number]['ui'];
  pressed?: boolean;
  className?: string;
}

function ActionButton({
  label,
  onClick,
  icon,
  ui,
  pressed,
  className = '',
}: ActionButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      style={{
        backgroundColor: ui.controlBg,
        borderColor: ui.panelBorder,
        color: ui.textPrimary,
      }}
      className={`flex h-8 cursor-pointer items-center justify-center gap-1.5 border text-xs font-medium whitespace-nowrap transition-opacity duration-150 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 ${className}`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
