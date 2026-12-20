import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Grid,
  Monitor,
  Move,
  RotateCcw,
  Search,
  Shield,
  Smartphone,
} from 'lucide-react';
import { BACKDROP_IMAGE_URL, CLIENT_ICON_URL } from '../data/catalog';
import {
  AccentMode,
  ClickGuiCategoryTab,
  ClickGuiModule,
  GuiSurfaceHex,
  HudElementConfig,
  HudElementId,
  PortModule,
  ThemeConfig,
} from '../types/lawliet';

interface StudioViewProps {
  theme: ThemeConfig;
  onThemeChange: (next: ThemeConfig) => void;
  hudElements: HudElementConfig[];
  onHudChange: (next: HudElementConfig[]) => void;
  modules: ClickGuiModule[];
  portCatalog: PortModule[];
  onToggleModule: (id: string) => void;
  onExpandModule: (id: string) => void;
  onUpdateModuleSetting: (
    moduleId: string,
    settingId: string,
    value: boolean | number | string
  ) => void;
  onResetLayout: () => void;
}

const CLICKGUI_TABS: ClickGuiCategoryTab[] = [
  'Search',
  'Combat',
  'Movement',
  'Render',
  'Player',
  'World',
  'Misc',
];

const SURFACE_OPTIONS: { hex: GuiSurfaceHex; label: string }[] = [
  { hex: '#000000', label: 'Pure Black' },
  { hex: '#0a0a0a', label: 'Ink Black' },
  { hex: '#121212', label: 'Dark Gray' },
  { hex: '#181818', label: 'Slate Gray' },
];

const ACCENT_OPTIONS: AccentMode[] = [
  'Pure White',
  'Silver Hairline',
  'Inverted Fill',
];

function hexToRgba(hex: string, opacityPercent: number): string {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${(opacityPercent / 100).toFixed(2)})`;
}

export function StudioView({
  theme,
  onThemeChange,
  hudElements,
  onHudChange,
  modules,
  portCatalog,
  onToggleModule,
  onExpandModule,
  onUpdateModuleSetting,
  onResetLayout,
}: StudioViewProps) {
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>('desktop');
  const [overlayMode, setOverlayMode] = useState<'both' | 'hud' | 'gui'>('both');
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [activeCategory, setActiveCategory] = useState<ClickGuiCategoryTab>('Render');
  const [guiSearch, setGuiSearch] = useState('');
  const [draggingId, setDraggingId] = useState<HudElementId | null>(null);
  const [dragOrigin, setDragOrigin] = useState<{
    id: HudElementId;
    xPercent: number;
    yPercent: number;
    width: number;
    height: number;
  } | null>(null);
  const [imgError, setImgError] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);
  const dragOffsetRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });

  const optionalShaderCount = useMemo(
    () => portCatalog.filter((m) => m.isShaderOptional).length,
    [portCatalog]
  );

  const activeModules = useMemo(() => {
    return modules
      .filter((m) => m.enabled && !(theme.ltwSafeMode && m.isShaderOptional))
      .sort((a, b) => {
        const lenA = a.name.length + (theme.showModuleSource ? a.source.length + 3 : 0);
        const lenB = b.name.length + (theme.showModuleSource ? b.source.length + 3 : 0);
        return lenB - lenA;
      });
  }, [modules, theme.showModuleSource, theme.ltwSafeMode]);

  const categoryModules = useMemo(
    () =>
      activeCategory === 'Search'
        ? []
        : modules.filter((m) => m.category === activeCategory),
    [modules, activeCategory]
  );

  const searchCatalogMatches = useMemo(() => {
    const q = guiSearch.trim().toLowerCase();
    const list = q
      ? portCatalog.filter(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            m.category.toLowerCase().includes(q) ||
            m.source.toLowerCase().includes(q) ||
            m.mergedDuplicates.some((d) => d.toLowerCase().includes(q))
        )
      : portCatalog;
    return list.slice(0, 40);
  }, [portCatalog, guiSearch]);

  const surfaceBg = hexToRgba(theme.surfaceHex, theme.surfaceOpacity);
  const borderColor = `rgba(255, 255, 255, ${(theme.borderOpacity / 100).toFixed(2)})`;
  const panelStyle: React.CSSProperties = {
    backgroundColor: surfaceBg,
    border: `${theme.borderWidth}px solid ${borderColor}`,
    borderRadius: `${theme.cornerRadius}px`,
    backdropFilter: theme.ltwSafeMode ? 'none' : 'blur(8px)',
  };

  const accentColor =
    theme.accentMode === 'Silver Hairline' ? '#d4d4d4' : '#ffffff';

  const handlePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    el: HudElementConfig
  ) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const elX = (el.xPercent / 100) * rect.width;
    const elY = (el.yPercent / 100) * rect.height;
    dragOffsetRef.current = {
      dx: e.clientX - rect.left - elX,
      dy: e.clientY - rect.top - elY,
    };
    const itemRect = e.currentTarget.getBoundingClientRect();
    setDragOrigin({
      id: el.id,
      xPercent: el.xPercent,
      yPercent: el.yPercent,
      width: itemRect.width,
      height: itemRect.height,
    });
    setDraggingId(el.id);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingId || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    let xPct = ((e.clientX - rect.left - dragOffsetRef.current.dx) / rect.width) * 100;
    let yPct = ((e.clientY - rect.top - dragOffsetRef.current.dy) / rect.height) * 100;

    if (snapToGrid) {
      xPct = Math.round(xPct / 1.5) * 1.5;
      yPct = Math.round(yPct / 1.5) * 1.5;
    }

    xPct = Math.max(1, Math.min(88, xPct));
    yPct = Math.max(2, Math.min(90, yPct));

    onHudChange(
      hudElements.map((item) =>
        item.id === draggingId ? { ...item, xPercent: xPct, yPercent: yPct } : item
      )
    );
  };

  const handlePointerUp = () => {
    setDraggingId(null);
    setDragOrigin(null);
  };

  const toggleHudVisibility = (id: HudElementId) => {
    onHudChange(
      hudElements.map((item) =>
        item.id === id ? { ...item, visible: !item.visible } : item
      )
    );
  };

  const renderHudContent = (el: HudElementConfig) => {
    const scaleStyle: React.CSSProperties = {
      transform: `scale(${theme.hudScale})`,
      transformOrigin:
        el.id === 'arraylist' && theme.arrayListAlign === 'right'
          ? 'top right'
          : 'top left',
    };

    switch (el.id) {
      case 'watermark':
        return (
          <div
            style={{ ...panelStyle, ...scaleStyle }}
            className="flex items-center gap-2.5 px-3 py-1.5 select-none"
          >
            {theme.watermarkStyle === 'bracket' && (
              <span
                className="font-mono text-xs tracking-wider font-semibold"
                style={{ color: accentColor }}
              >
                {theme.watermarkText}
              </span>
            )}
            {theme.watermarkStyle === 'minimal' && (
              <div className="flex items-center gap-2">
                <img
                  src={CLIENT_ICON_URL}
                  alt="Lawliet emblem"
                  referrerPolicy="no-referrer"
                  className="w-4 h-4 object-cover"
                />
                <span className="font-display text-xs tracking-[0.14em] text-white">
                  Lawliet
                </span>
              </div>
            )}
            {theme.watermarkStyle === 'detailed' && (
              <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                <span className="text-white font-semibold">{theme.watermarkText}</span>
                <span className="text-[#666666]">·</span>
                <span className="text-[#b5b5b5]">26.2 (1.26.2)</span>
                <span className="text-[#666666]">·</span>
                <span className="text-[#b5b5b5]">
                  {theme.ltwSafeMode ? 'LTW' : 'GL'}
                </span>
              </div>
            )}
          </div>
        );

      case 'stats':
        return (
          <div
            style={{ ...panelStyle, ...scaleStyle }}
            className="px-2.5 py-1 font-mono text-[11px] tabular-nums text-[#cfcfcf] select-none whitespace-nowrap"
          >
            <span>FPS </span>
            <span className="text-white">118</span>
            <span className="text-[#555555] mx-1.5">·</span>
            <span>Ping </span>
            <span className="text-white">34ms</span>
            <span className="text-[#555555] mx-1.5">·</span>
            <span>TPS </span>
            <span className="text-white">20.0</span>
          </div>
        );

      case 'arraylist':
        return (
          <div
            style={scaleStyle}
            className={`flex flex-col gap-px select-none min-w-[128px] ${
              theme.arrayListAlign === 'right' ? 'items-end' : 'items-start'
            }`}
          >
            {activeModules.length === 0 ? (
              <div
                style={panelStyle}
                className="px-2 py-1 font-mono text-[11px] text-[#888888]"
              >
                No active modules
              </div>
            ) : (
              activeModules.map((mod) => (
                <div
                  key={mod.id}
                  style={{
                    backgroundColor: surfaceBg,
                    border: `${theme.borderWidth}px solid ${borderColor}`,
                    borderRadius: `${theme.cornerRadius}px`,
                  }}
                  className="lawliet-module-enter px-2 py-0.5 font-mono text-[11px] leading-tight text-white whitespace-nowrap flex items-center gap-1.5"
                >
                  <span>{mod.name}</span>
                  {theme.showModuleSource && (
                    <span className="text-[10px] text-[#8c8c8c]">{mod.source}</span>
                  )}
                </div>
              ))
            )}
          </div>
        );

      case 'coords':
        return (
          <div
            style={{ ...panelStyle, ...scaleStyle }}
            className="px-2.5 py-1.5 font-mono text-[11px] tabular-nums leading-snug select-none"
          >
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="text-[#888888]">XYZ</span>
              <span className="text-white">1,248 / 72 / -842</span>
            </div>
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="text-[#888888]">Nether</span>
              <span className="text-[#cfcfcf]">156 / 72 / -105</span>
            </div>
          </div>
        );

      case 'armor':
        return (
          <div
            style={{ ...panelStyle, ...scaleStyle }}
            className="flex items-center gap-2 px-2.5 py-1.5 font-mono text-[10px] tabular-nums select-none"
          >
            {[
              { piece: 'H', pct: '94%' },
              { piece: 'C', pct: '81%' },
              { piece: 'L', pct: '88%' },
              { piece: 'B', pct: '97%' },
            ].map((slot) => (
              <div key={slot.piece} className="flex flex-col items-center">
                <span className="text-white font-medium">{slot.piece}</span>
                <span className="text-[#a3a3a3]">{slot.pct}</span>
              </div>
            ))}
          </div>
        );

      case 'target':
        return (
          <div
            style={{ ...panelStyle, ...scaleStyle }}
            className="w-[172px] p-2.5 font-mono text-[11px] select-none"
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-white font-medium truncate">ObsidianScout</span>
              <span className="text-[#9a9a9a] tabular-nums text-[10px]">4.1m</span>
            </div>
            <div className="w-full h-1.5 bg-[#262626] overflow-hidden mb-1.5">
              <div
                className="h-full"
                style={{ width: '74%', backgroundColor: accentColor }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-[#9a9a9a] tabular-nums">
              <span>HP 14.8 / 20</span>
              <span>Pop 1</span>
            </div>
          </div>
        );

      case 'keystrokes':
        return (
          <div
            style={scaleStyle}
            className="flex flex-col gap-1 font-mono text-[10px] select-none w-[108px]"
          >
            <div className="flex justify-center">
              <div
                style={panelStyle}
                className="w-8 h-7 flex items-center justify-center text-white"
              >
                W
              </div>
            </div>
            <div className="flex justify-center gap-1">
              {['A', 'S', 'D'].map((k) => (
                <div
                  key={k}
                  style={panelStyle}
                  className="w-8 h-7 flex items-center justify-center text-white"
                >
                  {k}
                </div>
              ))}
            </div>
            <div className="flex gap-1">
              <div
                style={panelStyle}
                className="flex-1 h-6 flex items-center justify-center text-[#cfcfcf]"
              >
                LMB
              </div>
              <div
                style={panelStyle}
                className="flex-1 h-6 flex items-center justify-center text-[#cfcfcf]"
              >
                RMB
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <section className="flex flex-col gap-5">
      {/* Workspace Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#222222] pb-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl tracking-wide text-white">
            HUD &amp; ClickGUI Studio
          </h1>
          <p className="text-sm text-[#9a9a9a] mt-1">
            Drag HUD overlays directly on the canvas and toggle modules to preview the monochrome theme.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Overlay Mode Segmented Control */}
          <div className="flex items-center p-1 bg-[#121212] border border-[#262626]">
            {(
              [
                { id: 'both', label: 'Both' },
                { id: 'hud', label: 'HUD Only' },
                { id: 'gui', label: 'ClickGUI' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setOverlayMode(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  overlayMode === opt.id
                    ? 'bg-white text-black'
                    : 'text-[#a3a3a3] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Viewport Switcher */}
          <div className="flex items-center p-1 bg-[#121212] border border-[#262626]">
            <button
              type="button"
              onClick={() => setViewportMode('desktop')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                viewportMode === 'desktop'
                  ? 'bg-white text-black'
                  : 'text-[#a3a3a3] hover:text-white'
              }`}
              title="Desktop 16:9 preview"
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>16:9</span>
            </button>
            <button
              type="button"
              onClick={() => setViewportMode('mobile')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                viewportMode === 'mobile'
                  ? 'bg-white text-black'
                  : 'text-[#a3a3a3] hover:text-white'
              }`}
              title="PojavLauncher / FCL mobile viewport"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>FCL</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSnapToGrid((prev) => !prev)}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border whitespace-nowrap shrink-0 transition-colors ${
              snapToGrid
                ? 'border-white bg-[#1a1a1a] text-white'
                : 'border-[#262626] bg-[#121212] text-[#9a9a9a] hover:text-white'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Snap Grid</span>
          </button>

          <button
            type="button"
            onClick={onResetLayout}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#262626] bg-[#121212] text-[#b5b5b5] hover:text-white hover:border-[#444444] whitespace-nowrap shrink-0 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Studio Split: Interactive Canvas + Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_310px] gap-6 items-start">
        {/* Preview Canvas Container */}
        <div className="flex flex-col gap-3 min-w-0">
          <div className="w-full flex justify-center bg-[#080808] border border-[#242424] p-2 sm:p-4 overflow-hidden">
            <div
              ref={canvasRef}
              key={viewportMode}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`lawliet-canvas-enter relative overflow-hidden border border-[#2e2e2e] bg-[#050505] select-none transition-[border-color] duration-200 ${
                viewportMode === 'desktop'
                  ? 'w-full aspect-[16/9] min-h-[380px] sm:min-h-[470px]'
                  : 'w-full max-w-[430px] aspect-[9/16] max-h-[680px]'
              }`}
            >
              {/* Atmospheric Monochrome Game Backdrop */}
              {!imgError ? (
                <img
                  src={BACKDROP_IMAGE_URL}
                  alt="Monochrome night-time voxel landscape preview backdrop"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-b from-[#161616] via-[#090909] to-[#000000] pointer-events-none" />
              )}

              {/* Measured Scrim for Guaranteed Contrast */}
              <div className="absolute inset-0 bg-black/35 pointer-events-none" />

              {/* Subtle Alignment Grid When Snap Active (brightens slightly while dragging) */}
              {snapToGrid && (
                <div
                  className={`absolute inset-0 pointer-events-none transition-opacity duration-150 ${
                    draggingId ? 'opacity-35' : 'opacity-20'
                  }`}
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.16) 1px, transparent 1px)',
                    backgroundSize: '48px 48px',
                  }}
                />
              )}

              {/* Minimal Crosshair Center */}
              {overlayMode !== 'gui' && (
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-70">
                  <div className="relative w-4 h-4">
                    <div className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-white" />
                    <div className="absolute top-1/2 left-0 right-0 h-px -translate-y-1/2 bg-white" />
                  </div>
                </div>
              )}

              {/* Drag Origin Ghost Placeholder */}
              {overlayMode !== 'gui' && dragOrigin && draggingId === dragOrigin.id && (
                <div
                  aria-hidden="true"
                  className="lawliet-hud-enter absolute pointer-events-none z-0 border border-dashed border-white/40 bg-white/[0.04]"
                  style={{
                    left: `${dragOrigin.xPercent}%`,
                    top: `${dragOrigin.yPercent}%`,
                    width: `${dragOrigin.width}px`,
                    height: `${dragOrigin.height}px`,
                    borderRadius: `${theme.cornerRadius}px`,
                  }}
                />
              )}

              {/* Draggable HUD Layer */}
              {overlayMode !== 'gui' &&
                hudElements
                  .filter((el) => el.visible)
                  .map((el) => {
                    const isDragging = draggingId === el.id;
                    return (
                      <div
                        key={el.id}
                        onPointerDown={(e) => handlePointerDown(e, el)}
                        style={{
                          left: `${el.xPercent}%`,
                          top: `${el.yPercent}%`,
                          transform: isDragging
                            ? 'scale(1.035) translateZ(0)'
                            : 'scale(1) translateZ(0)',
                          opacity: isDragging ? 0.92 : draggingId ? 0.72 : 1,
                        }}
                        className={`lawliet-drag-item absolute touch-none cursor-grab active:cursor-grabbing ${
                          isDragging
                            ? 'ring-1 ring-white/85 z-30 shadow-[0_12px_28px_rgba(0,0,0,0.65)]'
                            : 'z-10 hover:ring-1 hover:ring-white/45'
                        }`}
                      >
                        {isDragging && (
                          <div className="lawliet-hud-enter pointer-events-none absolute -top-5 left-0 px-1.5 py-0.5 bg-white text-black font-mono text-[9px] font-medium tabular-nums whitespace-nowrap">
                            {el.xPercent.toFixed(0)}% · {el.yPercent.toFixed(0)}%
                          </div>
                        )}
                        <div className="lawliet-hud-enter">{renderHudContent(el)}</div>
                      </div>
                    );
                  })}

              {/* Interactive ClickGUI Layer */}
              {overlayMode !== 'hud' && (
                <div
                  key={`gui-${overlayMode}`}
                  className={`lawliet-hud-enter absolute z-20 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[92%] ${
                    viewportMode === 'desktop' ? 'max-w-[420px]' : 'max-w-[340px]'
                  }`}
                >
                  <div
                    style={{
                      ...panelStyle,
                      boxShadow: theme.ltwSafeMode
                        ? 'none'
                        : '0 20px 50px rgba(0, 0, 0, 0.75)',
                    }}
                    className="overflow-hidden"
                  >
                    {/* ClickGUI Window Header */}
                    <div
                      className="flex items-center justify-between px-3.5 py-2.5 border-b"
                      style={{ borderColor }}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-display text-xs tracking-[0.12em] text-white">
                          {theme.watermarkText}
                        </span>
                        <span className="text-[#666666] text-xs">·</span>
                        <span className="text-xs text-[#a3a3a3]">ClickGUI</span>
                      </div>
                      <span className="font-mono text-[11px] tabular-nums text-[#8f8f8f]">
                        {portCatalog.length} merged · {activeModules.length} on
                      </span>
                    </div>

                    {/* 6 Category Tabs + 1 Search Category Tab */}
                    <div
                      className="flex items-center overflow-x-auto border-b"
                      style={{ borderColor }}
                    >
                      {CLICKGUI_TABS.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setActiveCategory(cat)}
                          className={`px-2.5 py-2 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors flex items-center gap-1 ${
                            activeCategory === cat
                              ? theme.accentMode === 'Inverted Fill'
                                ? 'bg-white text-black'
                                : 'text-white bg-white/10'
                              : 'text-[#9a9a9a] hover:text-white'
                          }`}
                        >
                          {cat === 'Search' && <Search className="w-3 h-3" />}
                          <span>{cat}</span>
                        </button>
                      ))}
                    </div>

                    {/* Search Category Input */}
                    {activeCategory === 'Search' && (
                      <div
                        className="p-2 border-b bg-black/50"
                        style={{ borderColor }}
                      >
                        <div className="relative">
                          <Search className="w-3.5 h-3.5 text-[#777777] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="text"
                            value={guiSearch}
                            onChange={(e) => setGuiSearch(e.target.value)}
                            placeholder={`Search all ${portCatalog.length} modules or merged names...`}
                            autoFocus
                            className="w-full pl-8 pr-2.5 py-1.5 bg-black border border-[#303030] text-[11px] font-mono text-white placeholder:text-[#707070]"
                          />
                        </div>
                      </div>
                    )}

                    {/* Category Module Rows or Cross-Catalog Search Results */}
                    <div className="max-h-[250px] overflow-y-auto divide-y divide-white/10">
                      {activeCategory === 'Search' ? (
                        searchCatalogMatches.length === 0 ? (
                          <div className="px-3 py-6 text-center text-[11px] text-[#8f8f8f]">
                            No modules match &ldquo;{guiSearch}&rdquo;.
                          </div>
                        ) : (
                          searchCatalogMatches.map((item) => {
                            const matchedPreview = modules.find(
                              (m) => m.name.toLowerCase() === item.name.toLowerCase()
                            );
                            const isGuarded =
                              theme.ltwSafeMode && Boolean(item.isShaderOptional);
                            return (
                              <div
                                key={item.id}
                                className="flex items-center justify-between gap-2 px-3 py-2 hover:bg-white/5 transition-colors"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="text-xs font-medium text-white truncate">
                                      {item.name}
                                    </span>
                                    {item.isShaderOptional && (
                                      <AlertTriangle className="w-3 h-3 text-[#f87171] shrink-0" />
                                    )}
                                  </div>
                                  <div className="text-[10px] text-[#888888] truncate">
                                    {item.category} · {item.source} · B{item.batchWave}
                                    {isGuarded ? ' · LTW Guarded' : ''}
                                  </div>
                                </div>
                                {matchedPreview ? (
                                  <button
                                    type="button"
                                    onClick={() => onToggleModule(matchedPreview.id)}
                                    className={`font-mono text-[10px] px-1.5 py-0.5 shrink-0 ${
                                      matchedPreview.enabled && !isGuarded
                                        ? 'text-white'
                                        : 'text-[#666666]'
                                    }`}
                                  >
                                    {isGuarded
                                      ? 'GUARDED'
                                      : matchedPreview.enabled
                                      ? 'ON'
                                      : 'OFF'}
                                  </button>
                                ) : (
                                  <span className="font-mono text-[10px] text-[#777777] shrink-0">
                                    {item.status}
                                  </span>
                                )}
                              </div>
                            );
                          })
                        )
                      ) : (
                        categoryModules.map((mod) => (
                        <div key={mod.id}>
                          <div className="flex items-center justify-between gap-2 px-3 py-2 hover:bg-white/5 transition-colors">
                            <button
                              type="button"
                              onClick={() => onToggleModule(mod.id)}
                              className="flex-1 flex items-center justify-between text-left min-w-0"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  className={`text-xs font-medium truncate ${
                                    mod.enabled ? 'text-white' : 'text-[#8c8c8c]'
                                  }`}
                                >
                                  {mod.name}
                                </span>
                                <span className="text-[10px] text-[#707070] whitespace-nowrap shrink-0">
                                  {mod.source}
                                </span>
                              </div>
                              <span
                                className={`font-mono text-[10px] px-1.5 py-0.5 whitespace-nowrap shrink-0 ${
                                  mod.enabled
                                    ? theme.accentMode === 'Inverted Fill'
                                      ? 'bg-white text-black font-semibold'
                                      : 'text-white'
                                    : 'text-[#666666]'
                                }`}
                              >
                                {mod.enabled ? 'ON' : 'OFF'}
                              </span>
                            </button>
                            {mod.settings.length > 0 && (
                              <button
                                type="button"
                                onClick={() => onExpandModule(mod.id)}
                                className="p-1 text-[#888888] hover:text-white shrink-0"
                                aria-label={`Toggle ${mod.name} settings`}
                              >
                                {mod.expanded ? (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronRight className="w-3.5 h-3.5" />
                                )}
                              </button>
                            )}
                          </div>

                          {/* Expanded Module Settings */}
                          {mod.expanded && (
                            <div className="px-3.5 pb-3 pt-1 bg-black/40 space-y-2.5">
                              {mod.settings.map((setting) => (
                                <div
                                  key={setting.id}
                                  className="flex flex-col gap-1 text-[11px]"
                                >
                                  <div className="flex items-center justify-between text-[#b5b5b5]">
                                    <span>{setting.label}</span>
                                    {setting.type === 'slider' && (
                                      <span className="font-mono tabular-nums text-white">
                                        {setting.value}
                                        {setting.unit ?? ''}
                                      </span>
                                    )}
                                  </div>
                                  {setting.type === 'toggle' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onUpdateModuleSetting(
                                          mod.id,
                                          setting.id,
                                          !setting.value
                                        )
                                      }
                                      className={`self-start px-2 py-0.5 border text-[10px] font-mono transition-colors ${
                                        setting.value
                                          ? 'border-white bg-white text-black'
                                          : 'border-[#444444] text-[#9a9a9a]'
                                      }`}
                                    >
                                      {setting.value ? 'Enabled' : 'Disabled'}
                                    </button>
                                  )}
                                  {setting.type === 'slider' && (
                                    <input
                                      type="range"
                                      className="lawliet-range"
                                      min={setting.min}
                                      max={setting.max}
                                      step={setting.step}
                                      value={Number(setting.value)}
                                      onChange={(e) =>
                                        onUpdateModuleSetting(
                                          mod.id,
                                          setting.id,
                                          Number(e.target.value)
                                        )
                                      }
                                    />
                                  )}
                                  {setting.type === 'mode' && setting.options && (
                                    <div className="flex flex-wrap gap-1">
                                      {setting.options.map((opt) => (
                                        <button
                                          key={opt}
                                          type="button"
                                          onClick={() =>
                                            onUpdateModuleSetting(mod.id, setting.id, opt)
                                          }
                                          className={`px-2 py-0.5 text-[10px] border transition-colors ${
                                            setting.value === opt
                                              ? 'border-white bg-white text-black'
                                              : 'border-[#333333] text-[#9a9a9a] hover:text-white'
                                          }`}
                                        >
                                          {opt}
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#8f8f8f]">
            <div className="flex items-center gap-2">
              <Move className="w-3.5 h-3.5" />
              <span>Drag any HUD widget to reposition. Positions save automatically.</span>
            </div>
            <span className="font-mono tabular-nums">
              {theme.ltwSafeMode ? 'LTW Safe Rendering' : 'Standard GL Blur'} · Scale{' '}
              {theme.hudScale.toFixed(2)}x
            </span>
          </div>
        </div>

        {/* Right Theme & HUD Inspector Panel */}
        <aside className="bg-[#121212] border border-[#262626] p-4 flex flex-col gap-5">
          <div>
            <h2 className="text-sm font-semibold text-white">Theme Controls</h2>
            <p className="text-xs text-[#9a9a9a] mt-0.5">
              Changes sync live to LawlietGuiTheme.java
            </p>
          </div>

          {/* Watermark Text */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="watermark-input" className="text-xs text-[#b5b5b5]">
              Watermark Label
            </label>
            <input
              id="watermark-input"
              type="text"
              value={theme.watermarkText}
              onChange={(e) =>
                onThemeChange({ ...theme, watermarkText: e.target.value })
              }
              className="w-full px-3 py-2 bg-black border border-[#303030] text-xs font-mono text-white"
            />
            <div className="grid grid-cols-3 gap-1 pt-1">
              {(
                [
                  { id: 'bracket', label: 'Bracket' },
                  { id: 'minimal', label: 'Icon' },
                  { id: 'detailed', label: 'Detailed' },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() =>
                    onThemeChange({ ...theme, watermarkStyle: st.id })
                  }
                  className={`py-1.5 text-[11px] border whitespace-nowrap transition-colors ${
                    theme.watermarkStyle === st.id
                      ? 'border-white bg-white text-black font-medium'
                      : 'border-[#2c2c2c] bg-black text-[#9a9a9a] hover:text-white'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Surface Base Color */}
          <div className="flex flex-col gap-2">
            <span className="text-xs text-[#b5b5b5]">Surface Base</span>
            <div className="grid grid-cols-4 gap-1.5">
              {SURFACE_OPTIONS.map((opt) => (
                <button
                  key={opt.hex}
                  type="button"
                  onClick={() => onThemeChange({ ...theme, surfaceHex: opt.hex })}
                  className={`flex flex-col items-center gap-1 p-1.5 border transition-colors ${
                    theme.surfaceHex === opt.hex
                      ? 'border-white'
                      : 'border-[#2a2a2a] hover:border-[#555555]'
                  }`}
                  title={opt.label}
                >
                  <span
                    className="w-full h-5 border border-[#333333]"
                    style={{ backgroundColor: opt.hex }}
                  />
                  <span className="font-mono text-[9px] text-[#9a9a9a]">
                    {opt.hex}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Sliders */}
          <div className="space-y-3.5">
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#b5b5b5]">Surface Opacity</span>
                <span className="font-mono tabular-nums text-white">
                  {theme.surfaceOpacity}%
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={100}
                step={2}
                value={theme.surfaceOpacity}
                onChange={(e) =>
                  onThemeChange({
                    ...theme,
                    surfaceOpacity: Number(e.target.value),
                  })
                }
                className="lawliet-range"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#b5b5b5]">Border Opacity</span>
                <span className="font-mono tabular-nums text-white">
                  {theme.borderOpacity}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={4}
                value={theme.borderOpacity}
                onChange={(e) =>
                  onThemeChange({
                    ...theme,
                    borderOpacity: Number(e.target.value),
                  })
                }
                className="lawliet-range"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#b5b5b5]">HUD Scale</span>
                <span className="font-mono tabular-nums text-white">
                  {theme.hudScale.toFixed(2)}x
                </span>
              </div>
              <input
                type="range"
                min={0.75}
                max={1.35}
                step={0.05}
                value={theme.hudScale}
                onChange={(e) =>
                  onThemeChange({
                    ...theme,
                    hudScale: Number(e.target.value),
                  })
                }
                className="lawliet-range"
              />
            </div>
          </div>

          {/* Border & Radius */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs text-[#b5b5b5]">Border</span>
              <div className="grid grid-cols-3 gap-1">
                {([0, 1, 2] as const).map((bw) => (
                  <button
                    key={bw}
                    type="button"
                    onClick={() => onThemeChange({ ...theme, borderWidth: bw })}
                    className={`py-1 font-mono text-[11px] border ${
                      theme.borderWidth === bw
                        ? 'border-white bg-white text-black'
                        : 'border-[#2c2c2c] bg-black text-[#9a9a9a] hover:text-white'
                    }`}
                  >
                    {bw}px
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs text-[#b5b5b5]">Radius</span>
              <div className="grid grid-cols-4 gap-1">
                {([0, 2, 4, 6] as const).map((cr) => (
                  <button
                    key={cr}
                    type="button"
                    onClick={() => onThemeChange({ ...theme, cornerRadius: cr })}
                    className={`py-1 font-mono text-[11px] border ${
                      theme.cornerRadius === cr
                        ? 'border-white bg-white text-black'
                        : 'border-[#2c2c2c] bg-black text-[#9a9a9a] hover:text-white'
                    }`}
                  >
                    {cr}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Accent Style */}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs text-[#b5b5b5]">Highlight Contrast</span>
            <div className="grid grid-cols-3 gap-1">
              {ACCENT_OPTIONS.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onThemeChange({ ...theme, accentMode: mode })}
                  className={`py-1.5 px-1 text-[10px] border whitespace-nowrap truncate ${
                    theme.accentMode === mode
                      ? 'border-white bg-white text-black font-medium'
                      : 'border-[#2c2c2c] bg-black text-[#9a9a9a] hover:text-white'
                  }`}
                >
                  {mode === 'Silver Hairline'
                    ? 'Silver'
                    : mode === 'Inverted Fill'
                    ? 'Inverted'
                    : 'White'}
                </button>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-2 border-t border-[#262626] pt-4">
            <button
              type="button"
              onClick={() =>
                onThemeChange({ ...theme, ltwSafeMode: !theme.ltwSafeMode })
              }
              className="w-full flex items-center justify-between py-2 px-2.5 bg-black border border-[#2a2a2a] hover:border-[#444444] transition-colors text-left"
            >
              <div className="flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-[#b5b5b5]" />
                <div>
                  <div className="text-xs text-white font-medium">LTW Safe Mode</div>
                  <div className="text-[10px] text-[#8c8c8c]">
                    Guards {optionalShaderCount} optional shaders for mobile
                  </div>
                </div>
              </div>
              <span
                className={`font-mono text-[10px] ${
                  theme.ltwSafeMode ? 'text-white' : 'text-[#666666]'
                }`}
              >
                {theme.ltwSafeMode ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onThemeChange({
                  ...theme,
                  showModuleSource: !theme.showModuleSource,
                })
              }
              className="w-full flex items-center justify-between py-2 px-2.5 bg-black border border-[#2a2a2a] hover:border-[#444444] transition-colors text-left"
            >
              <span className="text-xs text-[#cfcfcf]">Show Source in ArrayList</span>
              <span
                className={`font-mono text-[10px] ${
                  theme.showModuleSource ? 'text-white' : 'text-[#666666]'
                }`}
              >
                {theme.showModuleSource ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>

          {/* HUD Visibility List */}
          <div className="border-t border-[#262626] pt-4">
            <div className="text-xs font-medium text-[#b5b5b5] mb-2.5">
              HUD Elements
            </div>
            <div className="space-y-1">
              {hudElements.map((el) => (
                <button
                  key={el.id}
                  type="button"
                  onClick={() => toggleHudVisibility(el.id)}
                  className="w-full flex items-center justify-between px-2 py-1.5 text-xs hover:bg-[#1a1a1a] transition-colors"
                >
                  <span className={el.visible ? 'text-white' : 'text-[#777777]'}>
                    {el.label}
                  </span>
                  {el.visible ? (
                    <Eye className="w-3.5 h-3.5 text-white" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5 text-[#555555]" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
