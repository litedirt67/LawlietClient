import { useEffect, useState } from 'react';
import { CodeExportView } from './components/CodeExportView';
import { PortingMatrixView } from './components/PortingMatrixView';
import { StudioView } from './components/StudioView';
import { TermuxGuideView } from './components/TermuxGuideView';
import {
  DEFAULT_HUD_ELEMENTS,
  DEFAULT_TERMUX_CHECKLIST,
  DEFAULT_THEME,
  INITIAL_CLICKGUI_MODULES,
  INITIAL_PORT_CATALOG,
} from './data/catalog';
import {
  AppView,
  ClickGuiModule,
  HudElementConfig,
  PortModule,
  PortStatus,
  TermuxChecklistItem,
  ThemeConfig,
} from './types/lawliet';
import {
  generateFabricModSnippet,
  generateGitHubWorkflowYaml,
  generateHudConfigJson,
  generateLawlietGuiThemeJava,
  generateLtwGuardHelperJava,
  generateModuleRegistryJava,
  generateModulesCsv,
  generatePortingRoadmapMarkdown,
} from './utils/generators';

const STORAGE_KEYS = {
  theme: 'lawliet_studio_theme_v1',
  hud: 'lawliet_studio_hud_v1',
  guiModules: 'lawliet_studio_gui_modules_v2',
  portCatalog: 'lawliet_studio_port_catalog_v2',
  checklist: 'lawliet_studio_termux_checklist_v2',
};

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'studio', label: 'Studio' },
  { id: 'matrix', label: 'Porting Matrix' },
  { id: 'export', label: 'Theme & Code' },
  { id: 'termux', label: 'Termux Build' },
];

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('studio');
  const [theme, setTheme] = useState<ThemeConfig>(() =>
    loadStored(STORAGE_KEYS.theme, DEFAULT_THEME)
  );
  const [hudElements, setHudElements] = useState<HudElementConfig[]>(() =>
    loadStored(STORAGE_KEYS.hud, DEFAULT_HUD_ELEMENTS)
  );
  const [guiModules, setGuiModules] = useState<ClickGuiModule[]>(() =>
    loadStored(STORAGE_KEYS.guiModules, INITIAL_CLICKGUI_MODULES)
  );
  const [portCatalog, setPortCatalog] = useState<PortModule[]>(() =>
    loadStored(STORAGE_KEYS.portCatalog, INITIAL_PORT_CATALOG)
  );
  const [checklist, setChecklist] = useState<TermuxChecklistItem[]>(() =>
    loadStored(STORAGE_KEYS.checklist, DEFAULT_TERMUX_CHECKLIST)
  );
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
    } catch {
      // Ignore quota errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.hud, JSON.stringify(hudElements));
    } catch {
      // Ignore quota errors
    }
  }, [hudElements]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.guiModules,
        JSON.stringify(guiModules)
      );
    } catch {
      // Ignore quota errors
    }
  }, [guiModules]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.portCatalog,
        JSON.stringify(portCatalog)
      );
    } catch {
      // Ignore quota errors
    }
  }, [portCatalog]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.checklist,
        JSON.stringify(checklist)
      );
    } catch {
      // Ignore quota errors
    }
  }, [checklist]);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const handleToggleGuiModule = (id: string) => {
    setGuiModules((prev) =>
      prev.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m))
    );
  };

  const handleExpandGuiModule = (id: string) => {
    setGuiModules((prev) =>
      prev.map((m) => (m.id === id ? { ...m, expanded: !m.expanded } : m))
    );
  };

  const handleUpdateModuleSetting = (
    moduleId: string,
    settingId: string,
    value: boolean | number | string
  ) => {
    setGuiModules((prev) =>
      prev.map((m) => {
        if (m.id !== moduleId) return m;
        return {
          ...m,
          settings: m.settings.map((s) =>
            s.id === settingId ? { ...s, value } : s
          ),
        };
      })
    );
  };

  const handleResetLayout = () => {
    setTheme(DEFAULT_THEME);
    setHudElements(DEFAULT_HUD_ELEMENTS);
    setGuiModules(INITIAL_CLICKGUI_MODULES);
    notify('Reset HUD layout and monochrome theme');
  };

  const handleUpdatePortStatus = (id: string, status: PortStatus) => {
    setPortCatalog((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status } : m))
    );
  };

  const handleBulkUpdatePortStatus = (ids: string[], status: PortStatus) => {
    const idSet = new Set(ids);
    setPortCatalog((prev) =>
      prev.map((m) => (idSet.has(m.id) ? { ...m, status } : m))
    );
  };

  const handleAddPortModule = (mod: PortModule) => {
    setPortCatalog((prev) => [mod, ...prev]);
  };

  const handleDeletePortModule = (id: string) => {
    setPortCatalog((prev) => prev.filter((m) => m.id !== id));
    notify('Removed custom entry');
  };

  const handleToggleChecklist = (id: string) => {
    setChecklist((prev) =>
      prev.map((i) => (i.id === id ? { ...i, done: !i.done } : i))
    );
  };

  const handleResetChecklist = () => {
    setChecklist(DEFAULT_TERMUX_CHECKLIST);
    notify('Reset Termux checklist');
  };

  const handleExportBundle = () => {
    const enabledNames = guiModules.filter((m) => m.enabled).map((m) => m.name);
    const bundle = {
      exportedAt: new Date().toISOString(),
      client: theme.watermarkText,
      base: 'Meteor Client 26.2 (1.26.2) · JDK 25 · Commit 2e4536008',
      files: {
        '.github/workflows/build.yml': generateGitHubWorkflowYaml('main'),
        'LawlietModuleRegistry.java': generateModuleRegistryJava(portCatalog, 'all'),
        'lawliet-modules-260.csv': generateModulesCsv(portCatalog, 'all'),
        'PORTING_ROADMAP.md': generatePortingRoadmapMarkdown(portCatalog, 'all'),
        'LawlietGuiTheme.java': generateLawlietGuiThemeJava(theme),
        'LawlietRenderGuard.java': generateLtwGuardHelperJava(theme),
        'lawliet-hud.json': JSON.parse(
          generateHudConfigJson(theme, hudElements, enabledNames)
        ),
        'fabric.mod.json': JSON.parse(
          generateFabricModSnippet(theme.watermarkText)
        ),
      },
    };

    const blob = new Blob([JSON.stringify(bundle, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lawliet-client-bundle.json';
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported lawliet-client-bundle.json');
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-black/95 border-b border-[#222222] backdrop-blur-sm">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single Wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('studio')}
            className="font-display text-base sm:text-lg font-bold tracking-[0.1em] text-white whitespace-nowrap shrink-0"
          >
            [ L ] Lawliet
          </button>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 border-b transition-colors ${
                    isActive
                      ? 'text-white border-white font-medium'
                      : 'text-[#9a9a9a] border-transparent hover:text-white hover:border-[#444444]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <button
            type="button"
            onClick={handleExportBundle}
            className="px-4 py-2 text-xs font-medium bg-white text-black hover:bg-[#e5e5e5] transition-colors whitespace-nowrap shrink-0"
          >
            Export Bundle
          </button>
        </div>

        {/* Mobile Secondary Switcher (single row, compact) */}
        <nav
          aria-label="Mobile navigation"
          className="flex md:hidden items-center overflow-x-auto border-t border-[#1e1e1e] px-2"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                className={`flex-1 py-2.5 px-3 text-xs whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  isActive
                    ? 'text-white border-white font-medium'
                    : 'text-[#8f8f8f] border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeView === 'studio' && (
          <StudioView
            theme={theme}
            onThemeChange={setTheme}
            hudElements={hudElements}
            onHudChange={setHudElements}
            modules={guiModules}
            portCatalog={portCatalog}
            onToggleModule={handleToggleGuiModule}
            onExpandModule={handleExpandGuiModule}
            onUpdateModuleSetting={handleUpdateModuleSetting}
            onResetLayout={handleResetLayout}
          />
        )}

        {activeView === 'matrix' && (
          <PortingMatrixView
            modules={portCatalog}
            onUpdateStatus={handleUpdatePortStatus}
            onBulkUpdateStatus={handleBulkUpdatePortStatus}
            onAddModule={handleAddPortModule}
            onDeleteModule={handleDeletePortModule}
            onNotify={notify}
          />
        )}

        {activeView === 'export' && (
          <CodeExportView
            theme={theme}
            hudElements={hudElements}
            guiModules={guiModules}
            portCatalog={portCatalog}
            onNotify={notify}
          />
        )}

        {activeView === 'termux' && (
          <TermuxGuideView
            checklist={checklist}
            onToggleItem={handleToggleChecklist}
            onResetChecklist={handleResetChecklist}
            onNotify={notify}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#1c1c1c] bg-black">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#7c7c7c]">
          <span>[ L ] Lawliet · Meteor Client 26.2 (1.26.2) · JDK 25 · 2e4536008</span>
          <span>260 merged modules · Saved locally in your browser</span>
        </div>
      </footer>

      {/* Subtle Action Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 bg-white text-black text-xs font-medium border border-[#333333] shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
