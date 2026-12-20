import { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { CLIENT_ICON_URL } from '../data/catalog';
import { BATCH_LABELS } from '../data/modules260';
import {
  BatchWave,
  ClickGuiModule,
  HudElementConfig,
  PortModule,
  ThemeConfig,
} from '../types/lawliet';
import {
  generateFabricModSnippet,
  generateGitHubWorkflowYaml,
  generateHudConfigJson,
  generateLawlietGuiThemeJava,
  generateLtwGuardHelperJava,
  generateModuleRegistryJava,
  generateModulesCsv,
  generatePortingRoadmapMarkdown,
} from '../utils/generators';

interface CodeExportViewProps {
  theme: ThemeConfig;
  hudElements: HudElementConfig[];
  guiModules: ClickGuiModule[];
  portCatalog: PortModule[];
  onNotify: (msg: string) => void;
}

type FileTabId =
  | 'workflow'
  | 'registry'
  | 'csv'
  | 'roadmap'
  | 'theme'
  | 'guard'
  | 'hud'
  | 'fabric';

export function CodeExportView({
  theme,
  hudElements,
  guiModules,
  portCatalog,
  onNotify,
}: CodeExportViewProps) {
  const [activeTab, setActiveTab] = useState<FileTabId>('registry');
  const [batchFilter, setBatchFilter] = useState<'all' | BatchWave>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const enabledNames = useMemo(
    () => guiModules.filter((m) => m.enabled).map((m) => m.name),
    [guiModules]
  );

  const files = useMemo(
    () => ({
      workflow: {
        filename: 'build.yml',
        path: '.github/workflows/build.yml',
        mime: 'text/yaml',
        content: generateGitHubWorkflowYaml('main'),
        summary:
          'GitHub Actions workflow that compiles Meteor 26.2 (1.26.2) with Temurin JDK 25 and publishes the runnable .jar straight to GitHub Releases.',
      },
      registry: {
        filename: 'LawlietModuleRegistry.java',
        path: 'src/main/java/meteordevelopment/meteorclient/systems/modules/lawliet/LawlietModuleRegistry.java',
        mime: 'text/x-java-source',
        content: generateModuleRegistryJava(portCatalog, batchFilter),
        summary:
          'Batched Java module stub & safe registration list with LawlietRenderGuard checks on optional shader modules.',
      },
      csv: {
        filename:
          batchFilter === 'all'
            ? 'lawliet-modules-260.csv'
            : `lawliet-modules-batch-${batchFilter}.csv`,
        path: 'exports/lawliet-modules-260.csv',
        mime: 'text/csv',
        content: generateModulesCsv(portCatalog, batchFilter),
        summary:
          'UTF-8 spreadsheet containing every merged module, folded duplicates, batch wave, LTW safety rating, and target Meteor package.',
      },
      roadmap: {
        filename:
          batchFilter === 'all'
            ? 'PORTING_ROADMAP.md'
            : `PORTING_ROADMAP_BATCH_${batchFilter}.md`,
        path: '~/LawlietClient/PORTING_ROADMAP.md',
        mime: 'text/markdown',
        content: generatePortingRoadmapMarkdown(portCatalog, batchFilter),
        summary:
          'Deduplicated batched porting checklist generated directly from your 260-module catalog.',
      },
      theme: {
        filename: 'LawlietGuiTheme.java',
        path: 'src/main/java/meteordevelopment/meteorclient/gui/themes/lawliet/LawlietGuiTheme.java',
        mime: 'text/x-java-source',
        content: generateLawlietGuiThemeJava(theme),
        summary:
          'Meteor 26.2 (1.26.2) GuiTheme subclass using your exact monochrome colors, opacity, border width, radius, and LTW blur guard.',
      },
      guard: {
        filename: 'LawlietRenderGuard.java',
        path: 'src/main/java/meteordevelopment/meteorclient/utils/render/LawlietRenderGuard.java',
        mime: 'text/x-java-source',
        content: generateLtwGuardHelperJava(theme),
        summary:
          'Static helper so optional Batch 5 shader modules respect LTW Safe Mode on PojavLauncher / FCL.',
      },
      hud: {
        filename: 'lawliet-hud.json',
        path: '.minecraft/lawliet-client/lawliet-hud.json',
        mime: 'application/json',
        content: generateHudConfigJson(theme, hudElements, enabledNames),
        summary:
          'Snapshot of your dragged HUD coordinates, visibility toggles, scale, and active preview modules.',
      },
      fabric: {
        filename: 'fabric.mod.json',
        path: 'src/main/resources/fabric.mod.json',
        mime: 'application/json',
        content: generateFabricModSnippet(theme.watermarkText),
        summary:
          'Minimal Fabric metadata reference for Minecraft 26.2 (1.26.2) and JDK 25.',
      },
    }),
    [theme, hudElements, enabledNames, portCatalog, batchFilter]
  );

  const current = files[activeTab];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.content);
      setCopiedId(activeTab);
      onNotify(`Copied ${current.filename}`);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      onNotify('Clipboard blocked by browser; use Download instead.');
    }
  };

  const handleDownload = () => {
    const blob = new Blob([current.content], {
      type: `${current.mime};charset=utf-8`,
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = current.filename;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Downloaded ${current.filename}`);
  };

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#222222] pb-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl tracking-wide text-white">
            Theme, Stubs &amp; Export Package
          </h1>
          <p className="text-sm text-[#9a9a9a] mt-1">
            Meteor 26.2 (1.26.2) · JDK 25 — batched Java stubs, CSV spreadsheet, roadmap Markdown, and auto-Release workflow.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={batchFilter}
            onChange={(e) =>
              setBatchFilter(
                e.target.value === 'all'
                  ? 'all'
                  : (Number(e.target.value) as BatchWave)
              )
            }
            aria-label="Filter export batch wave"
            className="px-3 py-2 bg-[#121212] border border-[#303030] text-xs text-white"
          >
            <option value="all">All 260 Modules</option>
            {([0, 1, 2, 3, 4, 5] as BatchWave[]).map((b) => (
              <option key={b} value={b}>
                {BATCH_LABELS[b]}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#303030] bg-[#121212] text-white hover:border-white whitespace-nowrap shrink-0 transition-colors"
          >
            {copiedId === activeTab ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copiedId === activeTab ? 'Copied' : 'Copy File'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white text-black hover:bg-[#e5e5e5] whitespace-nowrap shrink-0 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>
        </div>
      </div>

      {/* Main Split: File Selector + Code Output */}
      <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] gap-6 items-start">
        <div className="flex flex-col gap-4">
          <div className="bg-[#121212] border border-[#262626] divide-y divide-[#222222]">
            {(
              [
                { id: 'registry', label: 'LawlietModuleRegistry.java', meta: 'Java · Batched Stubs' },
                { id: 'csv', label: 'lawliet-modules-260.csv', meta: 'CSV · 260-Row Sheet' },
                { id: 'roadmap', label: 'PORTING_ROADMAP.md', meta: 'Markdown · Waves 0–5' },
                { id: 'workflow', label: 'build.yml', meta: 'GitHub Actions · JDK 25' },
                { id: 'theme', label: 'LawlietGuiTheme.java', meta: 'Java · Monochrome GUI' },
                { id: 'guard', label: 'LawlietRenderGuard.java', meta: 'Java · LTW Safety' },
                { id: 'hud', label: 'lawliet-hud.json', meta: 'JSON · HUD Layout' },
                { id: 'fabric', label: 'fabric.mod.json', meta: 'JSON · 26.2 Metadata' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full text-left px-3.5 py-2.5 transition-colors ${
                  activeTab === tab.id
                    ? 'bg-white text-black'
                    : 'bg-transparent text-white hover:bg-[#1a1a1a]'
                }`}
              >
                <div className="font-mono text-xs font-medium truncate">
                  {tab.label}
                </div>
                <div
                  className={`text-[11px] mt-0.5 ${
                    activeTab === tab.id ? 'text-[#444444]' : 'text-[#8c8c8c]'
                  }`}
                >
                  {tab.meta}
                </div>
              </button>
            ))}
          </div>

          <div className="bg-[#121212] border border-[#262626] p-4 flex flex-col gap-3">
            <div className="text-xs font-medium text-white">Client Icon Reference</div>
            <div className="aspect-square w-full bg-black border border-[#262626] overflow-hidden">
              <img
                src={CLIENT_ICON_URL}
                alt="[ L ] Lawliet monochrome client icon"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-xs text-[#9a9a9a] leading-relaxed">
              Target path:{' '}
              <span className="font-mono text-[11px] text-[#d4d4d4]">
                assets/lawliet/icon.png
              </span>
            </div>
          </div>
        </div>

        <div className="bg-[#0b0b0b] border border-[#262626] flex flex-col min-w-0">
          <div className="px-4 py-3 border-b border-[#222222] bg-[#121212] flex flex-col gap-1">
            <div className="font-mono text-xs text-white truncate">
              {current.path}
            </div>
            <div className="text-xs text-[#9a9a9a]">{current.summary}</div>
          </div>
          <pre className="p-4 overflow-x-auto text-xs font-mono leading-relaxed text-[#e8e8e8] max-h-[620px]">
            <code>{current.content}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
