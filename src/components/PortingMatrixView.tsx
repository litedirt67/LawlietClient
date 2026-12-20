import React, { useMemo, useState } from 'react';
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
import {
  LtwCompatibility,
  ModuleCategory,
  PortDifficulty,
  PortModule,
  PortStatus,
  SourceClient,
} from '../types/lawliet';
import { generatePortingRoadmapMarkdown } from '../utils/generators';

interface PortingMatrixViewProps {
  modules: PortModule[];
  onUpdateStatus: (id: string, status: PortStatus) => void;
  onAddModule: (mod: PortModule) => void;
  onDeleteModule: (id: string) => void;
  onNotify: (msg: string) => void;
}

const SOURCES: ('All' | SourceClient)[] = [
  'All',
  'Wurst',
  'Anubis',
  'ThunderHack',
  'Meteor Base',
];

const CATEGORIES: ('All' | ModuleCategory)[] = [
  'All',
  'Combat',
  'Movement',
  'Render',
  'Player',
  'World',
  'Misc',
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
  onAddModule,
  onDeleteModule,
  onNotify,
}: PortingMatrixViewProps) {
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'All' | SourceClient>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ModuleCategory>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | PortStatus>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Add module form state
  const [draftName, setDraftName] = useState('');
  const [draftSource, setDraftSource] = useState<SourceClient>('ThunderHack');
  const [draftCategory, setDraftCategory] = useState<ModuleCategory>('Render');
  const [draftStatus, setDraftStatus] = useState<PortStatus>('Unique');
  const [draftLtw, setDraftLtw] = useState<LtwCompatibility>('Safe');
  const [draftDiff, setDraftDiff] = useState<PortDifficulty>('Low');
  const [draftOverlap, setDraftOverlap] = useState('');
  const [draftSummary, setDraftSummary] = useState('');
  const [draftNote, setDraftNote] = useState('');

  const stats = useMemo(() => {
    const uniqueLeft = modules.filter(
      (m) => m.status === 'Unique' || m.status === 'Planned'
    ).length;
    const ported = modules.filter((m) => m.status === 'Ported').length;
    const duplicates = modules.filter((m) => m.status === 'Duplicate').length;
    const ltwFlags = modules.filter(
      (m) => m.ltwCompatibility === 'Caution' || m.ltwCompatibility === 'Adjust'
    ).length;
    return { total: modules.length, uniqueLeft, ported, duplicates, ltwFlags };
  }, [modules]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return modules.filter((m) => {
      if (sourceFilter !== 'All' && m.source !== sourceFilter) return false;
      if (categoryFilter !== 'All' && m.category !== categoryFilter) return false;
      if (statusFilter !== 'All' && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.source.toLowerCase().includes(q) ||
        m.summary.toLowerCase().includes(q) ||
        m.portingNote.toLowerCase().includes(q) ||
        (m.meteorEquivalent ?? '').toLowerCase().includes(q)
      );
    });
  }, [modules, search, sourceFilter, categoryFilter, statusFilter]);

  const handleDownloadRoadmap = () => {
    const md = generatePortingRoadmapMarkdown(modules);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'PORTING_ROADMAP.md';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Downloaded PORTING_ROADMAP.md');
  };

  const handleSubmitNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftName.trim()) return;
    const pkgCat = draftCategory.toLowerCase();
    const newMod: PortModule = {
      id: `custom-${Date.now()}`,
      name: draftName.trim(),
      source: draftSource,
      category: draftCategory,
      status: draftStatus,
      meteorEquivalent: draftOverlap.trim() || null,
      summary:
        draftSummary.trim() ||
        'Custom module tracked for Lawliet Client porting.',
      targetPackage: `meteordevelopment.meteorclient.systems.modules.${pkgCat}`,
      ltwCompatibility: draftLtw,
      ltwNote:
        draftLtw === 'Caution'
          ? 'Review GLSL shaders before enabling on PojavLauncher/FCL LTW.'
          : draftLtw === 'Adjust'
          ? 'Throttle render calls or disable blur passes for mobile performance.'
          : 'Standard Meteor rendering compatible with LTW.',
      difficulty: draftDiff,
      portingNote:
        draftNote.trim() ||
        'Verify no duplicate ID exists in Modules.init() before compiling.',
      isCustom: true,
    };
    onAddModule(newMod);
    setDraftName('');
    setDraftOverlap('');
    setDraftSummary('');
    setDraftNote('');
    setShowAddModal(false);
    onNotify(`Added ${newMod.name} to matrix`);
  };

  return (
    <section className="flex flex-col gap-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#222222] pb-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl tracking-wide text-white">
            Feature Porting &amp; Deduplication Matrix
          </h1>
          <p className="text-sm text-[#9a9a9a] mt-1">
            Compare Wurst, Anubis, and ThunderHack against Meteor 1.26.2 so you only port unique modules.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadRoadmap}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#303030] bg-[#121212] text-white hover:border-white whitespace-nowrap shrink-0 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Checklist</span>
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

      {/* Summary Strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 border border-[#242424] bg-[#0b0b0b] divide-y md:divide-y-0 md:divide-x divide-[#242424]">
        {[
          { label: 'Cataloged Modules', value: stats.total },
          { label: 'Unique to Port', value: stats.uniqueLeft },
          { label: 'Ported to Lawliet', value: stats.ported },
          { label: 'Duplicates Skipped', value: stats.duplicates },
          { label: 'LTW Review Flags', value: stats.ltwFlags },
        ].map((item) => (
          <div key={item.label} className="px-4 py-3.5">
            <div className="text-xs text-[#8f8f8f]">{item.label}</div>
            <div className="font-mono text-2xl tabular-nums text-white mt-1">
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#121212] border border-[#262626] overflow-x-auto">
          {SOURCES.map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => setSourceFilter(src)}
              className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                sourceFilter === src
                  ? 'bg-white text-black'
                  : 'text-[#9a9a9a] hover:text-white'
              }`}
            >
              {src}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px] sm:flex-initial sm:w-[220px]">
            <Search className="w-3.5 h-3.5 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search modules or notes..."
              className="w-full pl-8 pr-3 py-2 bg-[#121212] border border-[#262626] text-xs text-white placeholder:text-[#707070]"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as 'All' | ModuleCategory)
            }
            className="px-3 py-2 bg-[#121212] border border-[#262626] text-xs text-white"
            aria-label="Filter by category"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'All' | PortStatus)
            }
            className="px-3 py-2 bg-[#121212] border border-[#262626] text-xs text-white"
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
      </div>

      {/* High-Density Data Grid */}
      <div className="border border-[#242424] bg-[#0a0a0a] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead>
            <tr className="border-b border-[#262626] bg-[#121212] text-xs font-medium text-[#9a9a9a]">
              <th className="py-2.5 px-4 w-[240px]">Module</th>
              <th className="py-2.5 px-3 w-[130px]">Source</th>
              <th className="py-2.5 px-3 w-[110px]">Category</th>
              <th className="py-2.5 px-3 w-[160px]">Meteor Base Overlap</th>
              <th className="py-2.5 px-3 w-[125px]">LTW Status</th>
              <th className="py-2.5 px-3 w-[140px]">Port Status</th>
              <th className="py-2.5 px-3 w-[70px] text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1f1f1f] text-xs">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 px-4 text-center text-[#8f8f8f]">
                  No modules match the active filters. Clear search or switch tabs to view more entries.
                </td>
              </tr>
            ) : (
              filtered.map((mod) => {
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
                      <td className="py-2.5 px-3 text-[#a8a8a8] font-mono text-[11px]">
                        {mod.meteorEquivalent ?? 'None (unique)'}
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
                        <td colSpan={7} className="px-4 py-4 border-t border-[#222222]">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                            <div>
                              <div className="text-[#888888] mb-1">
                                Target Meteor Package
                              </div>
                              <code className="font-mono text-[11px] text-white break-all">
                                {mod.targetPackage}
                              </code>
                              <div className="text-[#888888] mt-3 mb-1">
                                Difficulty
                              </div>
                              <div className="text-[#d4d4d4]">{mod.difficulty}</div>
                            </div>

                            <div>
                              <div className="text-[#888888] mb-1">
                                Porting Strategy
                              </div>
                              <p className="text-[#d4d4d4] leading-relaxed">
                                {mod.portingNote}
                              </p>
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

      {/* Add Module Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#121212] border border-[#333333] p-5">
            <div className="flex items-center justify-between border-b border-[#262626] pb-3 mb-4">
              <h2 className="font-display text-lg text-white">
                Add Module to Matrix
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
                    {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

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
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#a8a8a8] mb-1">
                    LTW Compatibility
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

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[#a8a8a8] mb-1">
                    Meteor Overlap
                  </label>
                  <input
                    type="text"
                    value={draftOverlap}
                    onChange={(e) => setDraftOverlap(e.target.value)}
                    placeholder="None"
                    className="w-full px-2.5 py-2 bg-black border border-[#303030] text-white"
                  />
                </div>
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
