import {
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  Command,
  Flame,
  FolderKanban,
  HardDrive,
  Lock,
  Sparkles,
  Terminal,
  WifiOff,
} from 'lucide-react';

const ECOSYSTEM_BADGES = [
  { name: 'Google Calendar', note: '2-way OAuth sync' },
  { name: 'Claude Code', note: 'MCP stdio' },
  { name: 'Cursor', note: 'MCP stdio' },
  { name: 'Codex', note: 'MCP stdio' },
  { name: 'DeepSeek AI', note: 'BYOK assistant' },
  { name: 'Cloudflare R2', note: 'Private attachments' },
  { name: 'Web Push', note: 'VAPID reminders' },
  { name: 'Pepy Sync', note: 'Timebox bridge' },
];

export function FeatureBentoSection() {
  return (
    <div id="features" className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6">
      {/* Ecosystem connections strip */}
      <section className="rounded-[32px] border border-white/10 bg-[#0D1016] px-6 py-8 sm:px-10">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-[-0.025em] text-white sm:text-3xl">
              Connected to your calendar, storage, and coding agents.
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-white/60">
              Morrow keeps one clean PostgreSQL source of truth and bridges straight into the tools you already run every day.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {ECOSYSTEM_BADGES.map((item) => (
            <div
              key={item.name}
              className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3"
            >
              <p className="text-sm font-semibold text-white">{item.name}</p>
              <p className="mt-0.5 text-xs text-white/50">{item.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Slab 1: Daily Planner & Unified Calendar */}
      <section className="grid gap-8 rounded-[36px] bg-white p-6 text-[#111318] sm:p-10 lg:grid-cols-[1fr_1.08fr] lg:items-center">
        <div>
          <div className="flex flex-wrap gap-1.5">
            {['14-day ribbon', 'Month & week grid', '2-way Google Calendar', 'Timeboxes'].map(
              (pill) => (
                <span
                  key={pill}
                  className="rounded-full bg-[#f4f5f8] px-3 py-1 text-xs font-medium text-[#646b78]"
                >
                  {pill}
                </span>
              ),
            )}
          </div>
          <h2 className="mt-5 text-3xl leading-[1.12] font-bold tracking-[-0.03em] sm:text-4xl">
            More than a calendar. Your whole day in one stream.
          </h2>
          <p className="mt-3.5 text-base leading-relaxed text-[#646b78]">
            Start with a plain-English morning briefing instead of noisy charts. Imported Google Calendar meetings, timed habits, and time-boxed tasks sit side by side so overbooked afternoons stand out immediately.
          </p>
        </div>

        <div className="rounded-3xl bg-[#f4f5f8] p-5 sm:p-6">
          <div className="rounded-2xl bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#111318]">Thursday · Morning Plan</span>
              <span className="rounded-full bg-sky-100 px-2.5 py-0.5 font-semibold text-sky-800">
                Google synced
              </span>
            </div>
            <div className="mt-3 flex flex-col gap-2">
              <div className="flex items-center gap-3 rounded-xl bg-emerald-50/80 px-3.5 py-2.5 text-xs">
                <Flame className="size-4 shrink-0 text-emerald-700" aria-hidden />
                <span className="font-semibold text-emerald-950">Mobility & 5 km run</span>
                <span className="ml-auto font-mono text-[11px] text-emerald-800">06:30 – 07:15</span>
              </div>
              <div className="flex items-center gap-3 rounded-xl bg-amber-50/80 px-3.5 py-2.5 text-xs">
                <CalendarDays className="size-4 shrink-0 text-amber-700" aria-hidden />
                <span className="font-semibold text-amber-950">Weekly product review</span>
                <span className="ml-auto font-mono text-[11px] text-amber-800">10:00 – 11:00</span>
              </div>
              <div className="flex items-center gap-3 rounded-xl bg-sky-50/80 px-3.5 py-2.5 text-xs">
                <FolderKanban className="size-4 shrink-0 text-sky-700" aria-hidden />
                <span className="font-semibold text-sky-950">DWP-18 · Presigned R2 uploads</span>
                <span className="ml-auto font-mono text-[11px] text-sky-800">13:30 – 15:30</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2-Column Bento: Jira-lite Tasks + Honest Habits & Markdown Knowledge */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="flex flex-col justify-between rounded-[36px] bg-white p-6 text-[#111318] sm:p-10">
          <div>
            <div className="flex flex-wrap gap-1.5">
              {['Immutable keys', 'Subtasks', 'Quota habits', 'Skip today'].map((pill) => (
                <span
                  key={pill}
                  className="rounded-full bg-[#f4f5f8] px-3 py-1 text-xs font-medium text-[#646b78]"
                >
                  {pill}
                </span>
              ))}
            </div>
            <h3 className="mt-5 text-2xl leading-tight font-bold tracking-[-0.025em] sm:text-3xl">
              To-dos with issue keys. Habits without fake streaks.
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#646b78] sm:text-base">
              Projects allocate permanent keys like <code className="rounded bg-[#f4f5f8] px-1.5 py-0.5 font-mono text-xs text-[#111318]">HLT-12</code> and count leaf subtasks accurately. Habits track period quotas (<code className="rounded bg-[#f4f5f8] px-1.5 py-0.5 font-mono text-xs text-[#111318]">4×/week</code>) and include an honest <strong>Skip today</strong> so sick days silence reminders without corrupting your history.
            </p>
          </div>

          <div className="mt-7 flex flex-col gap-2 rounded-2xl bg-[#f4f5f8] p-4">
            <div className="flex items-center gap-2.5 rounded-xl bg-white px-3.5 py-2.5 text-xs ring-[1.5px] ring-[#111318]">
              <span className="size-4 rounded-full border-[1.5px] border-red-500 bg-red-50" />
              <span className="font-mono text-[10px] text-[#646b78]">HLT-12</span>
              <span className="truncate font-semibold">Schedule annual blood panel</span>
              <span className="ml-auto rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                High
              </span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl bg-white px-3.5 py-2.5 text-xs">
              <span className="flex size-4 items-center justify-center rounded-full bg-[#111318] text-white">
                <Check className="size-2.5 stroke-[3]" />
              </span>
              <span className="truncate font-medium">Strength session · 4×/week</span>
              <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                <Flame className="size-2.5" /> 14 in a row
              </span>
            </div>
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-[36px] bg-white p-6 text-[#111318] sm:p-10">
          <div>
            <div className="flex flex-wrap gap-1.5">
              {['TipTap WYSIWYG', 'GFM tables', '.md import & export', 'R2 attachments'].map(
                (pill) => (
                  <span
                    key={pill}
                    className="rounded-full bg-[#f4f5f8] px-3 py-1 text-xs font-medium text-[#646b78]"
                  >
                    {pill}
                  </span>
                ),
              )}
            </div>
            <h3 className="mt-5 text-2xl leading-tight font-bold tracking-[-0.025em] sm:text-3xl">
              A calm compose sheet for lasting knowledge.
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#646b78] sm:text-base">
              Write in a distraction-free compose window with first-class tables, YAML frontmatter Markdown import/export, presigned PDF and image attachments, and instant <code className="rounded bg-[#f4f5f8] px-1.5 py-0.5 font-mono text-xs text-[#111318]">⌘⇧F</code> full-screen focus.
            </p>
          </div>

          <div className="mt-7 rounded-2xl bg-[#f4f5f8] p-4">
            <div className="rounded-xl bg-white p-4">
              <div className="flex items-center justify-between text-[11px] text-[#646b78]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#111318]">
                  <BookOpen className="size-3.5 text-amber-600" /> System Design Notes.md
                </span>
                <span className="text-emerald-700">● Autosaved</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#646b78]">
                Every note inherits its project’s Life Area automatically—so work specs, health logs, and family plans stay organized without manual tagging chores.
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-semibold text-sky-800">
                  Engineering
                </span>
                <span className="rounded-full bg-[#f4f5f8] px-2.5 py-0.5 text-[10px] font-medium text-[#646b78]">
                  2 PDFs attached
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Agents, MCP & Morrow AI Dark Slab */}
      <section
        id="mcp"
        className="grid gap-8 rounded-[36px] border border-white/10 bg-[#10131A] p-6 text-white sm:p-10 lg:grid-cols-[1.02fr_1fr] lg:items-center"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap gap-1.5">
            {['13 MCP tools', 'sb_… access tokens', 'DeepSeek BYOK', 'Task creation'].map(
              (pill) => (
                <span
                  key={pill}
                  className="rounded-full bg-white/[0.08] px-3 py-1 text-xs font-medium text-white/75"
                >
                  {pill}
                </span>
              ),
            )}
          </div>
          <h2 className="mt-5 text-3xl leading-[1.12] font-bold tracking-[-0.03em] sm:text-4xl">
            Your coding agents and AI assistant share the same brain.
          </h2>
          <p className="mt-3.5 text-base leading-relaxed text-white/65">
            Issue a scoped <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-sky-300">sb_…</code> token from Settings and connect Claude Code, Cursor, or Codex through <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-white">second-brain-mcp</code>. Agents pull open tasks, log decisions into Markdown notes, and move tickets—while the in-app assistant answers from your live snapshot.
          </p>
        </div>

        <div className="min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-[#07090D] p-5 font-mono text-xs leading-relaxed text-white/80">
          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5 text-[11px] text-white/50">
            <span className="inline-flex items-center gap-1.5">
              <Terminal className="size-3.5 text-sky-400" /> .mcp.json
            </span>
            <span className="text-emerald-400">13 tools ready</span>
          </div>
          <pre className="overflow-x-auto text-[11px] leading-relaxed text-sky-200/90">
{`{
  "mcpServers": {
    "morrow": {
      "command": "node",
      "args": ["second-brain-mcp/dist/index.js"],
      "env": {
        "SECOND_BRAIN_API_URL": "https://api.mrrw.my.id/api/v1",
        "SECOND_BRAIN_TOKEN": "sb_9f4c...e21a",
        "SECOND_BRAIN_PROJECT": "DWP"
      }
    }
  }
}`}
          </pre>
        </div>
      </section>

      {/* 3-Column Bento Highlights */}
      <div className="grid gap-5 md:grid-cols-3">
        {[
          {
            icon: WifiOff,
            title: 'Offline-ready PWA',
            copy: 'SnapshotSync hydrates every view instantly from local cache and guards mutations cleanly whenever your connection drops.',
          },
          {
            icon: Lock,
            title: 'Private & self-hostable',
            copy: 'Go 1.26 + PostgreSQL 16 backend, Argon2id passwords, AES-GCM encrypted OAuth tokens, and your own Cloudflare R2 bucket.',
          },
          {
            icon: Command,
            title: 'Built for speed',
            copy: 'Hit ⌘K anywhere to search across tasks, notes, habits, areas, and projects, or pop open the docked Inbox tray to triage on the fly.',
          },
          {
            icon: Bell,
            title: 'Smart reminders',
            copy: 'Per-habit lead times, event alerts, and daily task digests delivered via Web Push and the in-app reminder bell.',
          },
          {
            icon: HardDrive,
            title: 'Zero lock-in',
            copy: 'Try Morrow right in browser localStorage with zero setup, import local data to your server in one click, or export notes as clean Markdown.',
          },
          {
            icon: Sparkles,
            title: 'Domain insights, not clutter',
            copy: 'Quiet insight strips surface overdue work, habit consistency, and stale projects—showing honest dashes instead of misleading 0% ratios.',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-[28px] bg-white p-6 text-[#111318] sm:p-7"
            >
              <span className="flex size-10 items-center justify-center rounded-2xl bg-[#f4f5f8] text-[#111318]">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 text-lg font-bold tracking-tight">{card.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#646b78]">{card.copy}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
