import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Plus, X } from 'lucide-react';
import { hasToken, isServerMode } from '@/services';

const FAQS = [
  {
    q: 'Can I use Morrow locally without setting up a server?',
    a: 'Yes. Without VITE_API_URL configured, Morrow runs completely in your browser with localStorage persistence—great for local use or testing UI workflows. When you connect the Go + PostgreSQL server, you can import your browser workspace in one click.',
  },
  {
    q: 'How does the AI assistant handle my API key and data?',
    a: 'Each account stores its own write-only DeepSeek API key on your Morrow server—the browser never reads it back. When no key is configured, Morrow falls back automatically to deterministic local summaries derived from your tasks, habits, and inbox.',
  },
  {
    q: 'How does Google Calendar two-way sync work?',
    a: 'Connect your Google account in Settings and pick which calendar to sync. Creating, editing, or deleting events in Morrow mirrors to Google Calendar, and background incremental sync pulls remote updates with last-write-wins conflict resolution.',
  },
  {
    q: 'What can coding agents do through second-brain-mcp?',
    a: 'With a personal access token (sb_…) from Settings → Agent access, MCP clients like Claude Code, Cursor, and Codex get 13 non-destructive tools to read project context, search notes, append Markdown architecture logs, and create or update tasks.',
  },
  {
    q: 'Does Morrow work on mobile devices?',
    a: 'Yes. Morrow ships as an installable Progressive Web App (PWA) with a native-feel bottom navigation bar, bottom-sheet drawers, safe-area support, and Web Push OS notifications.',
  },
];

export function LandingFaqFooter() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const isAuthenticated = isServerMode ? hasToken() : false;
  const primaryHref = isServerMode && !isAuthenticated ? '/register' : '/today';
  const primaryLabel = isServerMode && !isAuthenticated ? 'Create your workspace' : 'Open workspace';

  return (
    <>
      {/* FAQ 2-column dark editorial section */}
      <section id="faq" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="inline-flex size-12 items-center justify-center rounded-2xl border border-white/10 bg-[#10131A]">
              <img src="/brand/morrow-mark.svg" alt="" className="size-7" />
            </div>
            <h2 className="mt-5 text-3xl leading-tight font-bold tracking-[-0.03em] text-white sm:text-4xl">
              Frequently asked questions.
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/60">
              Everything you need to know about running Morrow in the browser, on your own server, or alongside your coding agents.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            {FAQS.map((item, index) => {
              const isOpen = openIndex === index;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-white/[0.08] bg-[#10131A] transition-colors"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-sm font-semibold text-white sm:text-base">{item.q}</span>
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-white/75">
                      {isOpen ? <X className="size-4" /> : <Plus className="size-4" />}
                    </span>
                  </button>
                  {isOpen ? (
                    <p className="px-5 pb-5 text-sm leading-relaxed text-white/60">{item.a}</p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final high-contrast white CTA slab */}
      <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
        <div className="flex flex-col items-center rounded-[36px] bg-white px-6 py-12 text-center text-[#111318] sm:px-12 sm:py-16">
          <img src="/brand/morrow-mark.svg" alt="" className="size-14" />
          <h2 className="mt-5 max-w-xl text-3xl leading-[1.1] font-bold tracking-[-0.03em] sm:text-5xl">
            Make room for a better tomorrow.
          </h2>
          <p className="mt-3.5 max-w-md text-sm leading-relaxed text-[#646b78] sm:text-base">
            Plan your day, keep honest habits, and connect your notes directly to the work that matters.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={primaryHref}
              className="inline-flex items-center gap-2 rounded-full bg-[#111318] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1f232d]"
            >
              {primaryLabel}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            {isServerMode && !isAuthenticated ? (
              <Link
                to="/login"
                className="inline-flex items-center rounded-full bg-[#f4f5f8] px-6 py-3 text-sm font-semibold text-[#111318] transition-colors hover:bg-[#e8ebf0]"
              >
                Sign in
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      {/* Minimal dark footer */}
      <footer className="border-t border-white/[0.08] py-8 text-xs text-white/50">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2.5">
            <img src="/brand/morrow-mark.svg" alt="" className="size-5" />
            <span className="font-semibold text-white/85">Morrow (mrrw)</span>
            <span>· Plan · Focus · Grow</span>
          </div>

          <div className="flex items-center gap-5">
            <a href="#features" className="hover:text-white">
              Features
            </a>
            <a href="#mcp" className="hover:text-white">
              MCP
            </a>
            <a href="/privacy.html" className="hover:text-white">
              Privacy Policy
            </a>
            <Link to="/today" className="hover:text-white">
              Workspace
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
