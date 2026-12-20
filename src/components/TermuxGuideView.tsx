import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronRight, Copy, Download, RotateCcw } from 'lucide-react';
import { TERMUX_TROUBLESHOOTING } from '../data/catalog';
import { TermuxChecklistItem } from '../types/lawliet';
import {
  generateGitHubWorkflowYaml,
  generateTermuxPushScript,
} from '../utils/generators';

interface TermuxGuideViewProps {
  checklist: TermuxChecklistItem[];
  onToggleItem: (id: string) => void;
  onResetChecklist: () => void;
  onNotify: (msg: string) => void;
}

export function TermuxGuideView({
  checklist,
  onToggleItem,
  onResetChecklist,
  onNotify,
}: TermuxGuideViewProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [githubUser, setGithubUser] = useState('litedirt67');
  const [repoName, setRepoName] = useState('LawlietClient');
  const [branchName, setBranchName] = useState('main');

  const pushScript = useMemo(
    () => generateTermuxPushScript(githubUser, repoName, branchName),
    [githubUser, repoName, branchName]
  );

  const workflowYaml = useMemo(
    () => generateGitHubWorkflowYaml(branchName),
    [branchName]
  );

  const downloadWorkflow = () => {
    const blob = new Blob([workflowYaml], { type: 'text/yaml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'build.yml';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Downloaded build.yml');
  };

  const completed = checklist.filter((i) => i.done).length;
  const pct =
    checklist.length === 0 ? 0 : Math.round((completed / checklist.length) * 100);

  const copyCommand = async (id: string, cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedId(id);
      onNotify('Copied command');
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      onNotify('Clipboard unavailable');
    }
  };

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#222222] pb-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl tracking-wide text-white">
            Termux Build &amp; LTW Checklist
          </h1>
          <p className="text-sm text-[#9a9a9a] mt-1">
            Meteor 26.2 (1.26.2) · JDK 25 (commit 2e4536008) push script and PojavLauncher / FCL LTW recovery notes for ~/LawlietClient.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetChecklist}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#303030] bg-[#121212] text-[#b5b5b5] hover:text-white hover:border-white whitespace-nowrap shrink-0 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Checks</span>
        </button>
      </div>

      {/* GitHub Actions JAR Auto-Build Setup */}
      <div className="bg-[#0e0e0e] border border-[#2a2a2a] p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Push to GitHub &amp; Build JAR Automatically
            </h2>
            <p className="text-xs text-[#9a9a9a] mt-1">
              Push your ~/LawlietClient Java source to a separate repo from TESTLAWLIET-1 so GitHub compiles the .jar with Temurin JDK 25 and avoids Termux memory limits.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={downloadWorkflow}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white text-black hover:bg-[#e5e5e5] whitespace-nowrap shrink-0 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download build.yml</span>
            </button>
            <button
              type="button"
              onClick={() => copyCommand('push-script', pushScript)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#303030] bg-[#121212] text-white hover:border-white whitespace-nowrap shrink-0 transition-colors"
            >
              {copiedId === 'push-script' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedId === 'push-script' ? 'Copied' : 'Copy Push Commands'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block text-[#8f8f8f] mb-1">GitHub Username</label>
            <input
              type="text"
              value={githubUser}
              onChange={(e) => setGithubUser(e.target.value)}
              className="w-full px-3 py-2 bg-black border border-[#2c2c2c] font-mono text-white"
            />
          </div>
          <div>
            <label className="block text-[#8f8f8f] mb-1">New Java Repo Name</label>
            <input
              type="text"
              value={repoName}
              onChange={(e) => setRepoName(e.target.value)}
              className="w-full px-3 py-2 bg-black border border-[#2c2c2c] font-mono text-white"
            />
          </div>
          <div>
            <label className="block text-[#8f8f8f] mb-1">Branch</label>
            <input
              type="text"
              value={branchName}
              onChange={(e) => setBranchName(e.target.value)}
              className="w-full px-3 py-2 bg-black border border-[#2c2c2c] font-mono text-white"
            />
          </div>
        </div>

        <pre className="p-3 bg-black border border-[#242424] font-mono text-[11px] leading-relaxed text-[#e5e5e5] overflow-x-auto max-h-[340px]">
          <code>{pushScript}</code>
        </pre>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#9a9a9a]">
          <span>
            Once the workflow finishes, your runnable <span className="font-mono text-white">.jar</span> publishes straight to Releases (skipping <span className="font-mono">-sources</span> and <span className="font-mono">-dev</span> jars).
          </span>
          <button
            type="button"
            onClick={() =>
              copyCommand(
                'release-url',
                `https://github.com/${githubUser.trim() || 'litedirt67'}/${repoName.trim() || 'LawlietClient'}/releases/latest`
              )
            }
            className="font-mono text-[11px] text-white hover:underline underline-offset-2 whitespace-nowrap shrink-0"
          >
            {copiedId === 'release-url'
              ? 'Copied Release URL'
              : `github.com/${githubUser.trim() || 'litedirt67'}/${repoName.trim() || 'LawlietClient'}/releases/latest`}
          </button>
        </div>
      </div>

      {/* Build Progress Bar */}
      <div className="bg-[#121212] border border-[#262626] p-4 flex flex-col gap-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#b5b5b5]">Build Workflow Progress</span>
          <span className="font-mono tabular-nums text-white">
            {completed} / {checklist.length} steps · {pct}%
          </span>
        </div>
        <div className="w-full h-1.5 bg-[#242424] overflow-hidden">
          <div
            className="h-full bg-white transition-[width] duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Split Layout: Checklist + Troubleshooting */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)] gap-6 items-start">
        {/* Interactive Checklist */}
        <div className="border border-[#262626] bg-[#0b0b0b] divide-y divide-[#1f1f1f]">
          {checklist.map((item, idx) => (
            <div key={item.id} className="p-4 flex flex-col gap-2.5">
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => onToggleItem(item.id)}
                  aria-label={`Mark ${item.title} ${item.done ? 'incomplete' : 'complete'}`}
                  className={`mt-0.5 w-5 h-5 shrink-0 border flex items-center justify-center transition-colors ${
                    item.done
                      ? 'bg-white border-white text-black'
                      : 'bg-black border-[#444444] text-transparent hover:border-white'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
                <div className="flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => onToggleItem(item.id)}
                    className="text-left"
                  >
                    <div
                      className={`text-sm font-medium ${
                        item.done ? 'text-[#888888] line-through' : 'text-white'
                      }`}
                    >
                      {idx + 1}. {item.title}
                    </div>
                  </button>
                  <p className="text-xs text-[#9a9a9a] mt-1 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </div>

              {item.command && (
                <div className="ml-8 flex items-center justify-between gap-2 bg-[#121212] border border-[#242424] px-3 py-2">
                  <code className="font-mono text-[11px] text-[#e5e5e5] overflow-x-auto whitespace-nowrap">
                    {item.command}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyCommand(item.id, item.command!)}
                    className="shrink-0 p-1 text-[#9a9a9a] hover:text-white transition-colors"
                    aria-label="Copy command"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-3.5 h-3.5 text-white" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Recovery & Troubleshooting Accordion */}
        <div className="flex flex-col gap-4">
          <div className="bg-[#121212] border border-[#262626] p-4">
            <h2 className="text-sm font-semibold text-white">
              Error Recovery Quick Reference
            </h2>
            <p className="text-xs text-[#9a9a9a] mt-1 leading-relaxed">
              When a build or launch fails, isolate the error on a clean branch, check the cause below, and re-run without Gradle daemon.
            </p>
          </div>

          <div className="border border-[#262626] bg-[#0b0b0b] divide-y divide-[#1f1f1f]">
            {TERMUX_TROUBLESHOOTING.map((entry, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={entry.title}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#141414] transition-colors"
                  >
                    <span className="text-xs font-medium text-white">
                      {entry.title}
                    </span>
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 text-[#9a9a9a] shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[#9a9a9a] shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 space-y-2 text-xs leading-relaxed">
                      <div>
                        <span className="text-[#888888]">Cause: </span>
                        <span className="text-[#d4d4d4]">{entry.cause}</span>
                      </div>
                      <div>
                        <span className="text-[#888888]">Fix: </span>
                        <span className="text-white">{entry.fix}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
