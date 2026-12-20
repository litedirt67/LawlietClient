import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { BATCH_LABELS, computeCatalogMetrics } from '../data/modules260';
import {
  BatchWave,
  LtwCompatibility,
  ModuleCategory,
  PortDifficulty,
  PortModule,
  PortStatus,
  SourceClient,
} from '../types/lawliet';
import {
  generateModulesCsv,
  generatePortingRoadmapMarkdown,
} from '../utils/generators';

interface PortingMatrixViewProps {
  modules: PortModule[];
  onUpdateStatus: (id: string, status: PortStatus) => void;
  onBulkUpdateStatus: (ids: string[], status: PortStatus) => void;
  onAddModule: (mod: PortModule) => void;
  onDeleteModule: (id: string) => void;
  onNotify: (msg: string) => void;
}

const CATEGORY_TABS: ('Search' | ModuleCategory)[] = [
  'Search',
  'Combat',
  'Movement',
  'Render',
  'Player',
  'World',
  'Misc',
];

const SOURCES: ('All' | SourceClient)[] = [
  'All',
  'Meteor Base',
  'Wurst',
  'Anubis',
  'ThunderHack',
];

const STATUSES: PortStatus[] = [
  'Unique',
  'Planned',
  'Ported',
  'Duplicate',
  'Skipped',
];

const LTW_LABELS: Record<LtwCompatibility, string> = {
  Safe: 'Safe',
  Adjust: 'Needs tweak',
  Caution: 'LTW risk',
};

export function PortingMatrixView({
  modules,
  onUpdateStatus,
  onBulkUpdateStatus,
  onAddModule,
  onDeleteModule,
  onNotify,
}: PortingMatrixViewProps) {
  const [activeTab, setActiveTab] = useState<'Search' | ModuleCategory>('Search');
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'All' | SourceClient>('All');
  const [batchFilter, setBatchFilter] = useState<'All' | BatchWave>('All');
  const [ltwFilter, setLtwFilter] = useState<'All' | LtwCompatibility>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | PortStatus>('All');
  const [pageSize, setPageSize] = useState<50 | 100 | 300>(50);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Add module form state
  const [draftName, setDraftName] = useState('');
  const [draftSource, setDraftSource] = useState<SourceClient>('ThunderHack');
  const [draftCategory, setDraftCategory] = useState<ModuleCategory>('Render');
  const [draftStatus, setDraftStatus] = useState<PortStatus>('Unique');
  const [draftBatch, setDraftBatch] = useState<BatchWave>(1);
  const [draftLtw, setDraftLtw] = useState<LtwCompatibility>('Safe');
  const [draftDiff, setDraftDiff] = useState<PortDifficulty>('Low');
  const [draftShader, setDraftShader] = useState(false);
  const [draftMerged, setDraftMerged] = useState('');
  const [draftSummary, setDraftSummary] = useState('');
  const [draftNote, setDraftNote] = useState('');

  const metrics = useMemo(() => computeCatalogMetrics(modules), [modules]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return modules.filter((m) => {
      if (activeTab !== 'Search' && m.category !== activeTab) return false;
      if (sourceFilter !== 'All' && m.source !== sourceFilter) return false;
      if (batchFilter !== 'All' && m.batchWave !== batchFilter) return false;
      if (ltwFilter !== 'All' && m.ltwCompatibility !== ltwFilter) return false;
      if (statusFilter !== 'All' && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.source.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.summary.toLowerCase().includes(q) ||
        m.portingNote.toLowerCase().includes(q) ||
        m.mergedDuplicates.some((d) => d.toLowerCase().includes(q))
      );
    });
  }, [modules, activeTab, search, sourceFilter, batchFilter, ltwFilter, statusFilter]);

  const visibleRows = useMemo(
    () => filtered.slice(0, pageSize),
    [filtered, pageSize]
  );

  const handleTabSelect = (tab: 'Search' | ModuleCategory) => {
    setActiveTab(tab);
    if (tab === 'Search') {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  };

  const handleResetFilters = () => {
    setActiveTab('Search');
    setSearch('');
    setSourceFilter('All');
    setBatchFilter('All');
    setLtwFilter('All');
    setStatusFilter('All');
  };

  const handleDownloadRoadmap = () => {
    const md = generatePortingRoadmapMarkdown(
      modules,
      batchFilter === 'All' ? 'all' : batchFilter
    );
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download =
      batchFilter === 'All'
        ? 'PORTING_ROADMAP.md'
        : `PORTING_ROADMAP_BATCH_${batchFilter}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Downloaded batched roadmap');
  };

  const handleDownloadCsv = () => {
    const csv = generateModulesCsv(
      modules,
      batchFilter === 'All' ? 'all' : batchFilter
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download =
      batchFilter === 'All'
        ? 'lawliet-modules-260.csv'
        : `lawliet-modules-batch-${batchFilter}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Downloaded CSV spreadsheet');
  };

  const handleSubmitNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftName.trim()) return;
    const pkgCat = draftCategory.toLowerCase();
    const mergedList = draftMerged
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newMod: PortModule = {
      id: `custom-${Date.now()}`,
      name: draftName.trim(),
      source: draftSource,
      category: draftCategory,
      status: draftStatus,
      meteorEquivalent: draftSource === 'Meteor Base' ? 'Built-in' : null,
      mergedDuplicates: mergedList,
      batchWave: draftShader ? 5 : draftBatch,
      isShaderOptional: draftShader,
      summary:
        draftSummary.trim() ||
        'Custom module tracked for Lawliet 26.2 (1.26.2) porting.',
      targetPackage: `meteordevelopment.meteorclient.systems.modules.${pkgCat}`,
      ltwCompatibility: draftShader ? 'Caution' : draftLtw,
      ltwNote:
        draftShader || draftLtw === 'Caution'
          ? 'Optional shader pass; guard with LawlietRenderGuard.canUsePostProcessShaders().'
          : draftLtw === 'Adjust'
          ? 'Limit render vertices or entity count on mobile LTW.'
          : 'Standard Meteor rendering compatible with LTW.',
      difficulty: draftDiff,
      portingNote:
        draftNote.trim() ||
        'Verify no duplicate ID exists in LawlietModuleRegistry.java before compiling.',
      isCustom: true,
    };
    onAddModule(newMod);
    setDraftName('');
    setDraftMerged('');
    setDraftSummary('');
    setDraftNote('');
    setDraftShader(false);
    setShowAddModal(false);
    onNotify(`Added ${newMod.name} to catalog`);
  };

  return (
    <section className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#222222] pb-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl tracking-wide text-white">
            260-Module Deduplication Matrix
          </h1>
          <p className="text-sm text-[#9a9a9a] mt-1">
            Meteor Client 26.2 (1.26.2) · JDK 25 · Commit 2e4536008 — 6 categories plus global Search across merged Wurst, Anubis, and ThunderHack modules.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#303030] bg-[#121212] text-white hover:border-white whitespace-nowrap shrink-0 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadRoadmap}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#303030] bg-[#121212] text-white hover:border-white whitespace-nowrap shrink-0 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Roadmap MD</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white text-black hover:bg-[#e5e5e5] whitespace-nowrap shrink-0 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Module</span>
          </button>
        </div>
      </div>

      {/* Reconciliation Strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 border border-[#242424] bg-[#0b0b0b] divide-y md:divide-y-0 md:divide-x divide-[#242424]">
        {[
          { label: 'Raw Source Total', value: metrics.rawTotal },
          { label: 'Merged Modules', value: metrics.mergedTotal },
          { label: 'Duplicates Folded', value: metrics.foldedDuplicates },
          { label: 'Base / Ported Ready', value: metrics.ported },
          { label: 'Optional Shaders (LTW)', value: metrics.shaderCount },
        ].map((item) => (
          <div key={item.label} className="px-4 py-3">
            <div className="text-xs text-[#8f8f8f]">{item.label}</div>
            <div className="font-mono text-2xl tabular-nums text-white mt-0.5">
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* 6 Category Tabs + 1 Search Category Tab */}
      <div className="flex items-center gap-1 p-1 bg-[#121212] border border-[#262626] overflow-x-auto">
        {CATEGORY_TABS.map((tab) => {
          const count =
            tab === 'Search' ? metrics.mergedTotal : metrics.byCategory[tab];
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => handleTabSelect(tab)}
              className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 ${
                isActive
                  ? 'bg-white text-black'
                  : 'text-[#a3a3a3] hover:text-white'
              }`}
            >
              {tab === 'Search' && <Search className="w-3.5 h-3.5" />}
              <span>{tab}</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  isActive ? 'text-[#444444]' : 'text-[#6e6e6e]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Secondary Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1 min-w-[210px] max-w-[340px]">
            <Search className="w-3.5 h-3.5 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, duplicate alias, source, or note..."
              className="w-full pl-8 pr-3 py-2 bg-[#121212] border border-[#262626] text-xs text-white placeholder:text-[#707070]"
            />
          </div>

          <select
            value={sourceFilter}
            onChange={(e) =>
              setSourceFilter(e.target.value as 'All' | SourceClient)
            }
            className="px-2.5 py-2 bg-[#121212] border border-[#262626] text-xs text-white"
            aria-label="Filter by source client"
          >
            {SOURCES.map((src) => (
              <option key={src} value={src}>
                {src === 'All' ? 'All Sources' : src}
              </option>
            ))}
          </select>

          <select
            value={batchFilter}
            onChange={(e) =>
              setBatchFilter(
                e.target.value === 'All'
                  ? 'All'
                  : (Number(e.target.value) as BatchWave)
              )
            }
            className="px-2.5 py-2 bg-[#121212] border border-[#262626] text-xs text-white"
            aria-label="Filter by porting batch wave"
          >
            <option value="All">All Batch Waves</option>
            {([0, 1, 2, 3, 4, 5] as BatchWave[]).map((b) => (
              <option key={b} value={b}>
                {BATCH_LABELS[b]} ({metrics.byBatch[b]})
              </option>
            ))}
          </select>

          <select
            value={ltwFilter}
            onChange={(e) =>
              setLtwFilter(e.target.value as 'All' | LtwCompatibility)
            }
            className="px-2.5 py-2 bg-[#121212] border border-[#262626] text-xs text-white"
            aria-label="Filter by LTW safety"
          >
            <option value="All">All LTW Ratings</option>
            <option value="Safe">Safe</option>
            <option value="Adjust">Needs tweak</option>
            <option value="Caution">LTW risk (Shaders)</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'All' | PortStatus)
            }
            className="px-2.5 py-2 bg-[#121212] border border-[#262626] text-xs text-white"
            aria-label="Filter by status"
          >
            <option value="All">All Statuses</option>
            {STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 text-xs">
          {filtered.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onBulkUpdateStatus(
                  filtered.map((m) => m.id),
                  'Planned'
                );
                onNotify(`Marked ${filtered.length} modules Planned`);
              }}
              className="px-2.5 py-2 border border-[#2c2c2c] bg-[#121212] text-[#cfcfcf] hover:text-white hover:border-white whitespace-nowrap shrink-0 transition-colors"
            >
              Plan Filtered ({filtered.length})
            </button>
          )}
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-2.5 py-2 text-[#8f8f8f] hover:text-white whitespace-nowrap shrink-0"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* High-Density Data Grid */}
      <div className="border border-[#242424] bg-[#0a0a0a] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[900px]">
          <thead>
            <tr className="border-b border-[#262626] bg-[#121212] text-xs font-medium text-[#9a9a9a]">
              <th className="py-2.5 px-4 w-[240px]">Merged Module</th>
              <th className="py-2.5 px-3 w-[120px]">Primary Source</th>
              <th className="py-2.5 px-3 w-[100px]">Category</th>
              <th className="py-2.5 px-3 w-[90px]">Wave</th>
              <th className="py-2.5 px-3 w-[140px]">Folded Duplicates</th>
              <th className="py-2.5 px-3 w-[115px]">LTW Status</th>
              <th className="py-2.5 px-3 w-[130px]">Port Status</th>
              <th className="py-2.5 px-3 w-[60px] text-right">More</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1f1f1f] text-xs">
            {visibleRows.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 px-4 text-center text-[#8f8f8f]">
                  No modules match the active filters. Click Reset Filters to view all 260 modules.
                </td>
              </tr>
            ) : (
              visibleRows.map((mod) => {
                const isExpanded = expandedId === mod.id;
                return (
                  <React.Fragment key={mod.id}>
                    <tr className="hover:bg-[#141414] transition-colors">
                      <td className="py-2.5 px-4">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(isExpanded ? null : mod.id)
                          }
                          className="text-left w-full group"
                        >
                          <div className="font-medium text-white group-hover:underline underline-offset-2">
                            {mod.name}
                          </div>
                          <div className="text-[11px] text-[#888888] truncate max-w-[230px]">
                            {mod.summary}
                          </div>
                        </button>
                      </td>
                      <td className="py-2.5 px-3 text-[#d0d0d0] whitespace-nowrap">
                        {mod.source}
                      </td>
                      <td className="py-2.5 px-3 text-[#a8a8a8] whitespace-nowrap">
                        {mod.category}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] tabular-nums text-[#b5b5b5] whitespace-nowrap">
                        Batch {mod.batchWave}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] tabular-nums text-[#9a9a9a]">
                        {mod.mergedDuplicates.length > 0
                          ? `${mod.mergedDuplicates.length} merged`
                          : 'Unique'}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] ${
                            mod.ltwCompatibility === 'Caution'
                              ? 'text-[#f87171]'
                              : mod.ltwCompatibility === 'Adjust'
                              ? 'text-[#e5c07b]'
                              : 'text-[#cfcfcf]'
                          }`}
                        >
                          {mod.ltwCompatibility === 'Caution' && (
                            <AlertTriangle className="w-3 h-3 shrink-0" />
                          )}
                          {mod.ltwCompatibility === 'Safe' && (
                            <Check className="w-3 h-3 shrink-0 text-[#888888]" />
                          )}
                          <span>{LTW_LABELS[mod.ltwCompatibility]}</span>
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <select
                          value={mod.status}
                          onChange={(e) =>
                            onUpdateStatus(mod.id, e.target.value as PortStatus)
                          }
                          aria-label={`Port status for ${mod.name}`}
                          className={`w-full px-2 py-1 text-[11px] font-mono border bg-black transition-colors ${
                            mod.status === 'Ported'
                              ? 'border-white text-white'
                              : mod.status === 'Planned'
                              ? 'border-[#777777] text-white'
                              : mod.status === 'Duplicate' || mod.status === 'Skipped'
                              ? 'border-[#242424] text-[#777777]'
                              : 'border-[#3a3a3a] text-[#d4d4d4]'
                          }`}
                        >
                          {STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(isExpanded ? null : mod.id)
                          }
                          className="p-1 text-[#8c8c8c] hover:text-white inline-flex"
                          aria-label={`Toggle details for ${mod.name}`}
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-[#111111]">
                        <td
                          colSpan={8}
                          className="px-4 py-4 border-t border-[#222222]"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                            <div>
                              <div className="text-[#888888] mb-1">
                                Target Meteor Package
                              </div>
                              <code className="font-mono text-[11px] text-white break-all">
                                {mod.targetPackage}
                              </code>
                              <div className="text-[#888888] mt-3 mb-1">
                                Merged Duplicates Removed
                              </div>
                              <div className="text-[#d4d4d4] font-mono text-[11px]">
                                {mod.mergedDuplicates.length > 0
                                  ? mod.mergedDuplicates.join(' · ')
                                  : 'None (standalone unique module)'}
                              </div>
                            </div>

                            <div>
                              <div className="text-[#888888] mb-1">
                                Porting Strategy ({BATCH_LABELS[mod.batchWave]})
                              </div>
                              <p className="text-[#d4d4d4] leading-relaxed">
                                {mod.portingNote}
                              </p>
                              <div className="text-[#888888] mt-3 mb-1">
                                Difficulty
                              </div>
                              <div className="text-[#d4d4d4]">{mod.difficulty}</div>
                            </div>

                            <div className="flex flex-col justify-between gap-3">
                              <div>
                                <div className="text-[#888888] mb-1">
                                  PojavLauncher / FCL LTW Note
                                </div>
                                <p className="text-[#d4d4d4] leading-relaxed">
                                  {mod.ltwNote}
                                </p>
                              </div>
                              {mod.isCustom && (
                                <button
                                  type="button"
                                  onClick={() => onDeleteModule(mod.id)}
                                  className="self-start flex items-center gap-1.5 text-[11px] text-[#9a9a9a] hover:text-white"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>Remove custom entry</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#8f8f8f]">
        <span className="font-mono tabular-nums">
          Showing {visibleRows.length} of {filtered.length} matching modules ({metrics.mergedTotal} total merged)
        </span>
        <div className="flex items-center gap-1 p-1 bg-[#121212] border border-[#262626]">
          {([50, 100, 300] as const).map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => setPageSize(size)}
              className={`px-2.5 py-1 text-[11px] font-mono transition-colors ${
                pageSize === size
                  ? 'bg-white text-black'
                  : 'text-[#9a9a9a] hover:text-white'
              }`}
            >
              {size === 300 ? 'All' : size}
            </button>
          ))}
        </div>
      </div>

      {/* Add Module Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#121212] border border-[#333333] p-5">
            <div className="flex items-center justify-between border-b border-[#262626] pb-3 mb-4">
              <h2 className="font-display text-lg text-white">
                Add Module to Catalog
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 text-[#8f8f8f] hover:text-white"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitNew} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[#a8a8a8] mb-1">Module Name</label>
                <input
                  type="text"
                  required
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="e.g. ShulkerPeek"
                  className="w-full px-3 py-2 bg-black border border-[#303030] text-white"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#a8a8a8] mb-1">Source</label>
                  <select
                    value={draftSource}
                    onChange={(e) =>
                      setDraftSource(e.target.value as SourceClient)
                    }
                    className="w-full px-2.5 py-2 bg-black border border-[#303030] text-white"
                  >
                    <option value="Wurst">Wurst</option>
                    <option value="Anubis">Anubis</option>
                    <option value="ThunderHack">ThunderHack</option>
                    <option value="Meteor Base">Meteor Base</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#a8a8a8] mb-1">Category</label>
                  <select
                    value={draftCategory}
                    onChange={(e) =>
                      setDraftCategory(e.target.value as ModuleCategory)
                    }
                    className="w-full px-2.5 py-2 bg-black border border-[#303030] text-white"
                  >
                    {CATEGORY_TABS.filter((c) => c !== 'Search').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[#a8a8a8] mb-1">Batch Wave</label>
                  <select
                    value={draftBatch}
                    onChange={(e) =>
                      setDraftBatch(Number(e.target.value) as BatchWave)
                    }
                    className="w-full px-2.5 py-2 bg-black border border-[#303030] text-white"
                  >
                    {([0, 1, 2, 3, 4, 5] as BatchWave[]).map((b) => (
                      <option key={b} value={b}>
                        Batch {b}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#a8a8a8] mb-1">Status</label>
                  <select
                    value={draftStatus}
                    onChange={(e) =>
                      setDraftStatus(e.target.value as PortStatus)
                    }
                    className="w-full px-2.5 py-2 bg-black border border-[#303030] text-white"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[#a8a8a8] mb-1">
                    LTW Rating
                  </label>
                  <select
                    value={draftLtw}
                    onChange={(e) =>
                      setDraftLtw(e.target.value as LtwCompatibility)
                    }
                    className="w-full px-2.5 py-2 bg-black border border-[#303030] text-white"
                  >
                    <option value="Safe">Safe</option>
                    <option value="Adjust">Needs tweak</option>
                    <option value="Caution">LTW risk</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#a8a8a8] mb-1">Difficulty</label>
                  <select
                    value={draftDiff}
                    onChange={(e) =>
                      setDraftDiff(e.target.value as PortDifficulty)
                    }
                    className="w-full px-2.5 py-2 bg-black border border-[#303030] text-white"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#a8a8a8] mb-1">
                  Merged Duplicates (comma-separated)
                </label>
                <input
                  type="text"
                  value={draftMerged}
                  onChange={(e) => setDraftMerged(e.target.value)}
                  placeholder="e.g. Wurst:OldName, ThunderHack:DupName"
                  className="w-full px-3 py-2 bg-black border border-[#303030] text-white"
                />
              </div>

              <div>
                <label className="block text-[#a8a8a8] mb-1">
                  Short Summary
                </label>
                <input
                  type="text"
                  value={draftSummary}
                  onChange={(e) => setDraftSummary(e.target.value)}
                  placeholder="What does this module do?"
                  className="w-full px-3 py-2 bg-black border border-[#303030] text-white"
                />
              </div>

              <div>
                <label className="block text-[#a8a8a8] mb-1">
                  Porting Note
                </label>
                <textarea
                  rows={2}
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  placeholder="Mixin hooks, event classes, or dedupe reminder..."
                  className="w-full px-3 py-2 bg-black border border-[#303030] text-white"
                />
              </div>

              <label className="flex items-center gap-2 text-[#cfcfcf] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draftShader}
                  onChange={(e) => setDraftShader(e.target.checked)}
                />
                <span>Optional shader / post-FX module (flag LTW risk, Batch 5)</span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-[#333333] text-[#b5b5b5] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-white text-black font-medium hover:bg-[#e5e5e5]"
                >
                  Save Module
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
