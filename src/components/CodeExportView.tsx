import React, { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { CLIENT_ICON_URL } from '../data/catalog';
import {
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
  generatePortingRoadmapMarkdown,
} from '../utils/generators';

interface CodeExportViewProps {
  theme: ThemeConfig;
  hudElements: HudElementConfig[];
  guiModules: ClickGuiModule[];
  portCatalog: PortModule[];
  onNotify: (msg: string) => void;
}

type FileTabId = 'workflow' | 'theme' | 'guard' | 'hud' | 'roadmap' | 'fabric';

export function CodeExportView({
  theme,
  hudElements,
  guiModules,
  portCatalog,
  onNotify,
}: CodeExportViewProps) {
  const [activeTab, setActiveTab] = useState<FileTabId>('workflow');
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
        summary: 'GitHub Actions workflow that builds your Meteor 1.26.2 fork with OpenJDK 21, filters out dev/sources jars, and publishes the runnable .jar straight to GitHub Releases.',
      },
      theme: {
        filename: 'LawlietGuiTheme.java',
        path: 'src/main/java/meteordevelopment/meteorclient/gui/themes/lawliet/LawlietGuiTheme.java',
        mime: 'text/x-java-source',
        content: generateLawlietGuiThemeJava(theme),
        summary: 'Meteor GuiTheme subclass using your exact monochrome colors, opacity, border width, radius, and LTW blur guard.',
      },
      guard: {
        filename: 'LawlietRenderGuard.java',
        path: 'src/main/java/meteordevelopment/meteorclient/utils/render/LawlietRenderGuard.java',
        mime: 'text/x-java-source',
        content: generateLtwGuardHelperJava(theme),
        summary: 'Small static helper so ported modules respect LTW Safe Mode before invoking post-processing shaders.',
      },
      hud: {
        filename: 'lawliet-hud.json',
        path: '.minecraft/lawliet-client/lawliet-hud.json',
        mime: 'application/json',
        content: generateHudConfigJson(theme, hudElements, enabledNames),
        summary: 'Snapshot of your dragged HUD coordinates, visibility toggles, scale, and active preview modules.',
      },
      roadmap: {
        filename: 'PORTING_ROADMAP.md',
        path: '~/LawlietClient/PORTING_ROADMAP.md',
        mime: 'text/markdown',
        content: generatePortingRoadmapMarkdown(portCatalog),
        summary: 'Deduplicated porting checklist generated directly from your Porting Matrix statuses.',
      },
      fabric: {
        filename: 'fabric.mod.json',
        path: 'src/main/resources/fabric.mod.json',
        mime: 'application/json',
        content: generateFabricModSnippet(theme.watermarkText),
        summary: 'Minimal Fabric metadata reference with your [ L ] Lawliet display name and Java 21 requirement.',
      },
    }),
    [theme, hudElements, enabledNames, portCatalog]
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
            Theme &amp; Code Exporter
          </h1>
          <p className="text-sm text-[#9a9a9a] mt-1">
            Generated Java, JSON, and Markdown files updated live from your Studio layout and Porting Matrix.
          </p>
        </div>

        <div className="flex items-center gap-2">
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

      {/* Main Split: Branding Preview Card + Code Pane */}
      <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] gap-6 items-start">
        <div className="flex flex-col gap-4">
          {/* File Selector Tabs */}
          <div className="bg-[#121212] border border-[#262626] divide-y divide-[#222222]">
            {(
              [
                { id: 'workflow', label: 'build.yml', meta: 'GitHub Actions · Auto JAR' },
                { id: 'theme', label: 'LawlietGuiTheme.java', meta: 'Java · Meteor Theme' },
                { id: 'guard', label: 'LawlietRenderGuard.java', meta: 'Java · LTW Safety' },
                { id: 'hud', label: 'lawliet-hud.json', meta: 'JSON · HUD Layout' },
                { id: 'roadmap', label: 'PORTING_ROADMAP.md', meta: 'Markdown · Checklist' },
                { id: 'fabric', label: 'fabric.mod.json', meta: 'JSON · Mod Metadata' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full text-left px-3.5 py-3 transition-colors ${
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

          {/* Client Emblem Preview */}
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

        {/* Code Output Viewer */}
        <div className="bg-[#0b0b0b] border border-[#262626] flex flex-col min-w-0">
          <div className="px-4 py-3 border-b border-[#222222] bg-[#121212] flex flex-col gap-1">
            <div className="font-mono text-xs text-white truncate">
              {current.path}
            </div>
            <div className="text-xs text-[#9a9a9a]">{current.summary}</div>
          </div>
          <pre className="p-4 overflow-x-auto text-xs font-mono leading-relaxed text-[#e8e8e8] max-h-[600px]">
            <code>{current.content}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
