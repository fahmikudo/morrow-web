import { useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  Check,
  Flame,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  Repeat,
  Search,
  Sparkles,
  SquareCheck,
  Sun,
} from 'lucide-react';
import { cn } from '@/lib/cn';

type PreviewTab = 'today' | 'tasks' | 'calendar' | 'ai';

const TABS: Array<{ id: PreviewTab; label: string }> = [
  { id: 'today', label: 'Today & Inbox' },
  { id: 'tasks', label: 'Tasks & Inspector' },
  { id: 'calendar', label: 'Timebox Calendar' },
  { id: 'ai', label: 'Morrow AI & MCP' },
];

const SIDEBAR_ROWS = [
  { id: 'today', label: 'Today', icon: Sun, color: 'text-amber-300' },
  { id: 'inbox', label: 'Inbox', icon: Inbox, color: 'text-rose-400', badge: '4' },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays, color: 'text-orange-300' },
  { id: 'tasks', label: 'Tasks', icon: SquareCheck, color: 'text-sky-400' },
  { id: 'habits', label: 'Habits', icon: Repeat, color: 'text-emerald-400' },
  { id: 'notes', label: 'Notes', icon: BookOpen, color: 'text-amber-200' },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, color: 'text-teal-300' },
];

export function HeroPreview() {
  const [activeTab, setActiveTab] = useState<PreviewTab>('today');

  return (
    <div className="mt-10">
      {/* Interactive preview mode pills */}
      <div
        role="tablist"
        aria-label="Workspace preview modes"
        className="mb-4 flex flex-wrap items-center justify-center gap-1.5"
      >
        {TABS.map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                selected
                  ? 'bg-[#111318] text-white'
                  : 'bg-[#f4f5f8] text-[#646b78] hover:bg-[#e8ebf0] hover:text-[#111318]',
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Dual-surface obsidian window frame */}
      <div className="overflow-hidden rounded-[22px] bg-[#111318] p-2 text-left text-white shadow-[0_32px_90px_-32px_rgba(11,15,25,0.65)] ring-1 ring-black/10">
        {/* Window omnibar */}
        <div className="flex h-10 items-center justify-between gap-3 px-2.5 pb-1.5">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5" aria-hidden>
              <span className="size-2.5 rounded-full bg-[#ff5f57]" />
              <span className="size-2.5 rounded-full bg-[#febc2e]" />
              <span className="size-2.5 rounded-full bg-[#28c840]" />
            </div>
            <div className="ml-2 flex items-center gap-1.5">
              <img src="/brand/morrow-mark.svg" alt="" className="size-4" />
              <span className="text-xs font-semibold text-white/90">Morrow</span>
            </div>
          </div>

          <div className="hidden max-w-xs flex-1 items-center gap-2 rounded-full border border-white/10 bg-[#1c1f27] px-3 py-1 text-[11px] text-[#939aa8] sm:flex">
            <Search className="size-3 shrink-0" aria-hidden />
            <span className="truncate">Search, jump, or capture anything…</span>
            <span className="ml-auto rounded bg-white/10 px-1 text-[9px]">⌘K</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="rounded-full bg-sky-600 px-2.5 py-0.5 text-[10px] font-semibold text-white">
              + Capture
            </span>
            <span className="flex size-6 items-center justify-center rounded-full bg-[#252934] text-amber-300">
              <Sparkles className="size-3" aria-hidden />
            </span>
          </div>
        </div>

        {/* 3-pane body: dark sidebar + floating paper canvas + floating right companion */}
        <div className="grid gap-2 md:grid-cols-[164px_1fr] lg:grid-cols-[168px_1fr_268px]">
          {/* Left obsidian sidebar */}
          <div className="hidden flex-col justify-between px-1.5 py-2 md:flex">
            <div className="flex flex-col gap-0.5">
              {SIDEBAR_ROWS.map((row) => {
                const Icon = row.icon;
                const active =
                  (activeTab === 'today' && row.id === 'today') ||
                  (activeTab === 'tasks' && row.id === 'tasks') ||
                  (activeTab === 'calendar' && row.id === 'calendar') ||
                  (activeTab === 'ai' && row.id === 'notes');
                return (
                  <div
                    key={row.id}
                    className={cn(
                      'flex h-7 items-center gap-2 rounded-lg px-2 text-xs font-medium',
                      active ? 'bg-[#282d39] text-white' : 'text-[#939aa8]',
                    )}
                  >
                    <Icon className={cn('size-3.5 shrink-0', active ? row.color : 'text-[#939aa8]')} />
                    <span>{row.label}</span>
                    {row.badge ? (
                      <span className="ml-auto rounded-full bg-white/10 px-1.5 text-[10px] text-white/80">
                        {row.badge}
                      </span>
                    ) : null}
                  </div>
                );
              })}

              <div className="mt-3 px-2 pt-2 text-[10px] font-medium text-[#939aa8]">Spaces</div>
              <div className="flex h-6.5 items-center gap-2 px-2 text-xs text-white/80">
                <span className="size-2 rounded-full bg-sky-400" />
                <span className="truncate">Engineering</span>
              </div>
              <div className="flex h-6.5 items-center gap-2 px-2 text-xs text-white/80">
                <span className="size-2 rounded-full bg-emerald-400" />
                <span className="truncate">Health & Run</span>
              </div>
              <div className="flex h-6.5 items-center gap-2 px-2 text-xs text-white/80">
                <span className="size-2 rounded-full bg-amber-300" />
                <span className="truncate">Personal</span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 border-t border-white/10 px-2 pt-2.5">
              <span className="flex size-5 items-center justify-center rounded-full bg-sky-600 text-[9px] font-bold">
                RP
              </span>
              <span className="truncate text-[11px] text-white/80">Raka Pratama</span>
            </div>
          </div>

          {/* Center floating crisp paper card */}
          <div className="min-h-[320px] rounded-2xl bg-white p-4 text-[#111318] sm:p-5">
            {activeTab === 'today' ? <TodayCanvasMock /> : null}
            {activeTab === 'tasks' ? <TasksCanvasMock /> : null}
            {activeTab === 'calendar' ? <CalendarCanvasMock /> : null}
            {activeTab === 'ai' ? <NoteCanvasMock /> : null}
          </div>

          {/* Right floating companion card */}
          <div className="hidden rounded-2xl bg-white p-4 text-[#111318] lg:flex lg:flex-col">
            {activeTab === 'today' || activeTab === 'calendar' ? <InboxCompanionMock /> : null}
            {activeTab === 'tasks' ? <InspectorCompanionMock /> : null}
            {activeTab === 'ai' ? <AiCompanionMock /> : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function TodayCanvasMock() {
  const days = [
    { d: '8', w: 'Tue' },
    { d: '9', w: 'Wed' },
    { d: '10', w: 'Thu', active: true },
    { d: '11', w: 'Fri' },
    { d: '12', w: 'Sat' },
    { d: '13', w: 'Sun' },
    { d: '14', w: 'Mon' },
  ];

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <div>
          <p className="text-lg font-bold tracking-tight">Today</p>
          <p className="text-[11px] text-[#646b78]">Thursday, December 10</p>
        </div>
        <span className="rounded-full bg-[#f4f5f8] px-2.5 py-1 text-[11px] font-medium text-[#111318]">
          Today
        </span>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1">
        {days.map((item) => (
          <div
            key={item.d}
            className={cn(
              'flex flex-col items-center rounded-xl py-1.5 text-center',
              item.active ? 'bg-sky-600 text-white' : 'bg-[#f4f5f8]/70 text-[#646b78]',
            )}
          >
            <span className="text-[10px] font-medium">{item.w}</span>
            <span className="text-xs font-bold tabular-nums">{item.d}</span>
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5 rounded-xl bg-[#f4f5f8] px-3 py-2 text-[11px]">
        <span className="font-medium">Good morning, Raka —</span>
        <span className="rounded-full bg-sky-100 px-2 py-0.5 font-semibold text-sky-800">
          2 events
        </span>
        <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">
          2 habits
        </span>
        <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
          3 due tasks
        </span>
      </div>

      <div className="mt-3.5 flex flex-col gap-1.5">
        <div className="flex items-center gap-2.5 rounded-xl bg-[#f4f5f8] px-3 py-2 text-xs">
          <span className="size-2 rounded-full bg-amber-500" />
          <span className="font-medium">Design sync · Google Calendar</span>
          <span className="ml-auto font-mono text-[11px] text-[#646b78]">10:00–10:45</span>
        </div>
        <div className="flex items-center gap-2.5 rounded-xl bg-[#f4f5f8] px-3 py-2 text-xs">
          <span className="flex size-4 items-center justify-center rounded-full bg-[#111318] text-white">
            <Check className="size-2.5 stroke-[3]" />
          </span>
          <span className="text-[#646b78] line-through">Zone-2 morning run (5 km)</span>
          <span className="ml-auto inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
            <Flame className="size-2.5" /> 9 in a row
          </span>
        </div>
        <div className="flex items-center gap-2.5 rounded-xl bg-[#f4f5f8] px-3 py-2 text-xs">
          <span className="size-4 rounded-full border-[1.5px] border-red-500 bg-red-50" />
          <span className="font-mono text-[10px] text-[#646b78]">DWP-18</span>
          <span className="truncate font-medium">Ship R2 presigned attachment flow</span>
          <span className="ml-auto font-mono text-[11px] text-sky-700">13:30–15:30</span>
        </div>
      </div>
    </div>
  );
}

function TasksCanvasMock() {
  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-lg font-bold tracking-tight">Tasks</p>
          <p className="text-[11px] text-[#646b78]">Jira-lite keys, subtasks & timeboxes</p>
        </div>
        <span className="rounded-full bg-[#111318] px-3 py-1 text-[11px] font-semibold text-white">
          + New task
        </span>
      </div>

      <div className="mt-3.5 flex flex-col gap-2">
        <div className="flex items-start gap-2.5 rounded-xl bg-white p-3 ring-[1.5px] ring-[#111318]">
          <span className="mt-0.5 size-4 shrink-0 rounded-full border-[1.5px] border-red-500 bg-red-50" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="font-mono text-[10px] text-[#646b78]">DWP-18</span>
              <span className="truncate font-semibold">Ship R2 presigned attachment flow</span>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1">
              <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                High
              </span>
              <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-800">
                Data Platform
              </span>
              <span className="rounded-full bg-[#f4f5f8] px-2 py-0.5 text-[10px] text-[#646b78]">
                13:30–15:30
              </span>
            </div>
          </div>
        </div>

        <div className="ml-5 flex items-center gap-2.5 rounded-xl bg-[#f4f5f8] px-3 py-2 text-xs">
          <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-[#111318] text-white">
            <Check className="size-2.5 stroke-[3]" />
          </span>
          <span className="font-mono text-[10px] text-[#646b78]">DWP-19</span>
          <span className="truncate text-[#646b78] line-through">Verify magic-byte MIME check</span>
        </div>

        <div className="flex items-center gap-2.5 rounded-xl bg-[#f4f5f8] px-3 py-2.5 text-xs">
          <span className="size-4 shrink-0 rounded-full border-[1.5px] border-amber-500 bg-amber-50" />
          <span className="font-mono text-[10px] text-[#646b78]">MRW-07</span>
          <span className="truncate font-medium">Publish MCP server package docs</span>
          <span className="ml-auto rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
            Tomorrow
          </span>
        </div>
      </div>
    </div>
  );
}

function CalendarCanvasMock() {
  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-lg font-bold tracking-tight">Dec 10 – 12</p>
          <p className="text-[11px] text-[#646b78]">Events, habits & timeboxed tasks together</p>
        </div>
        <span className="rounded-full bg-[#f4f5f8] px-2.5 py-1 text-[11px] font-medium">
          Week view
        </span>
      </div>

      <div className="mt-3.5 grid grid-cols-3 gap-2 text-xs">
        {[
          {
            day: 'Thu 10',
            active: true,
            blocks: [
              { title: 'Morning run', time: '06:30', tone: 'bg-emerald-50 text-emerald-900' },
              { title: 'Design sync', time: '10:00', tone: 'bg-amber-50 text-amber-900' },
              { title: 'DWP-18 R2 flow', time: '13:30', tone: 'bg-sky-50 text-sky-900' },
            ],
          },
          {
            day: 'Fri 11',
            active: false,
            blocks: [
              { title: 'Architecture RFC', time: '09:30', tone: 'bg-[#f4f5f8] text-[#111318]' },
              { title: '1:1 Product review', time: '14:00', tone: 'bg-amber-50 text-amber-900' },
            ],
          },
          {
            day: 'Sat 12',
            active: false,
            blocks: [
              { title: 'Long trail run', time: '07:00', tone: 'bg-emerald-50 text-emerald-900' },
              { title: 'Weekly reflection', time: '16:00', tone: 'bg-[#f4f5f8] text-[#111318]' },
            ],
          },
        ].map((col) => (
          <div key={col.day} className="rounded-xl border border-[#eaecf0] p-2.5">
            <p className={cn('text-[11px] font-bold', col.active ? 'text-sky-700' : 'text-[#646b78]')}>
              {col.day}
            </p>
            <div className="mt-2 flex flex-col gap-1.5">
              {col.blocks.map((block) => (
                <div key={block.title} className={cn('rounded-lg p-2', block.tone)}>
                  <p className="truncate text-[11px] font-semibold">{block.title}</p>
                  <p className="font-mono text-[10px] opacity-75">{block.time}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NoteCanvasMock() {
  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold text-amber-900">
          Knowledge · Markdown & Tables
        </span>
        <span className="font-mono text-[10px] text-emerald-700">● Saved</span>
      </div>
      <h3 className="mt-2.5 text-lg font-bold tracking-tight">Q1 Data Platform Architecture</h3>
      <div className="mt-2 flex flex-wrap gap-1">
        <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-800">
          DWP · Data Platform
        </span>
        <span className="rounded-full bg-[#f4f5f8] px-2 py-0.5 text-[10px] text-[#646b78]">
          architecture
        </span>
        <span className="rounded-full bg-[#f4f5f8] px-2 py-0.5 text-[10px] text-[#646b78]">
          mcp-synced
        </span>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-[#646b78]">
        Coding agents read project context via <code className="rounded bg-[#f4f5f8] px-1 text-[#111318]">get_project_context</code> and append architectural decisions directly to this note.
      </p>
      <div className="mt-3 overflow-hidden rounded-xl border border-[#eaecf0] text-[11px]">
        <div className="grid grid-cols-3 bg-[#f4f5f8] px-3 py-1.5 font-semibold">
          <span>Service</span>
          <span>Storage</span>
          <span>Status</span>
        </div>
        <div className="grid grid-cols-3 border-t border-[#eaecf0] px-3 py-1.5">
          <span>morrow-api</span>
          <span>PostgreSQL 16</span>
          <span className="text-emerald-700">Healthy</span>
        </div>
        <div className="grid grid-cols-3 border-t border-[#eaecf0] px-3 py-1.5">
          <span>Attachments</span>
          <span>Cloudflare R2</span>
          <span className="text-emerald-700">Presigned</span>
        </div>
      </div>
    </div>
  );
}

function InboxCompanionMock() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center justify-between border-b border-[#eaecf0] pb-2">
        <span className="text-xs font-bold">Inbox Companion</span>
        <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-800">
          4 items
        </span>
      </div>
      <div className="mt-2.5 rounded-xl bg-[#f4f5f8] px-2.5 py-2 text-[11px] text-[#646b78]">
        + Quick capture…
      </div>
      <div className="mt-2.5 flex flex-col gap-1.5 text-xs">
        <div className="rounded-xl bg-[#f4f5f8] p-2.5">
          <p className="font-medium">Benchmark pgx pool size on staging</p>
          <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#646b78]">
            <span>12m ago</span>
            <span className="font-semibold text-sky-700">→ Task</span>
          </div>
        </div>
        <div className="rounded-xl bg-[#f4f5f8] p-2.5">
          <p className="font-medium">Book flights for Bali trail race</p>
          <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#646b78]">
            <span>2h ago</span>
            <span className="font-semibold text-sky-700">→ Task</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function InspectorCompanionMock() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center justify-between border-b border-[#eaecf0] pb-2">
        <span className="font-mono text-[11px] text-[#646b78]">DWP-18</span>
        <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-800">
          In progress
        </span>
      </div>
      <p className="mt-2.5 text-sm font-bold">Ship R2 presigned attachment flow</p>
      <div className="mt-2 flex flex-wrap gap-1">
        <span className="inline-flex items-center gap-1 rounded-full bg-[#f4f5f8] px-2 py-0.5 text-[10px]">
          <FolderKanban className="size-2.5" /> Data Platform
        </span>
        <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700">
          Today · 13:30
        </span>
      </div>
      <div className="mt-3 rounded-xl bg-[#f4f5f8] p-2.5 text-[11px] leading-relaxed text-[#646b78]">
        Direct browser PUT to Cloudflare R2 with server-side size and magic-byte verification.
      </div>
      <p className="mt-3 text-[10px] font-semibold text-[#646b78] uppercase">Subtasks · 1/2</p>
      <div className="mt-1.5 rounded-lg bg-[#f4f5f8] px-2.5 py-1.5 text-[11px] text-[#646b78] line-through">
        Verify magic-byte MIME check
      </div>
      <div className="mt-1 rounded-lg bg-[#f4f5f8] px-2.5 py-1.5 text-[11px] font-medium">
        Wire PDF inline preview URL
      </div>
    </div>
  );
}

function AiCompanionMock() {
  return (
    <div className="flex flex-1 flex-col justify-between">
      <div>
        <div className="flex items-center gap-1.5 border-b border-[#eaecf0] pb-2">
          <img src="/brand/morrow-mark.svg" alt="" className="size-4" />
          <span className="text-xs font-bold">Morrow AI</span>
          <span className="ml-auto rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-800">
            DeepSeek
          </span>
        </div>
        <div className="mt-3 rounded-2xl rounded-br-sm bg-sky-600 px-3 py-2 text-[11px] text-white">
          What should I focus on before my 14:00 review?
        </div>
        <div className="mt-2 rounded-2xl rounded-bl-sm bg-[#f4f5f8] px-3 py-2.5 text-[11px] leading-relaxed text-[#111318]">
          Finish <strong>DWP-18</strong> during your 13:30 timebox. Your morning run habit is already checked in.
        </div>
      </div>
      <div className="mt-3 rounded-xl border border-[#eaecf0] bg-[#f4f5f8] px-2.5 py-2 text-[11px] text-[#646b78]">
        Ask, plan, or create tasks…
      </div>
    </div>
  );
}
