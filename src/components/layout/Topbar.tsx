import { Link, NavLink, useNavigate } from 'react-router';
import { Badge, Button, Popover } from '@heroui/react';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Inbox,
  PanelLeft,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import { AccountMenu } from '@/components/layout/AccountMenu';
import { usePageTitle } from '@/components/layout/use-page-title';
import { useInboxItems } from '@/features/inbox/queries';
import { ReminderRow } from '@/features/reminders/ReminderRow';
import { useReminders } from '@/features/reminders/queries';
import { cn } from '@/lib/cn';
import { isServerMode } from '@/services';
import { useUiStore } from '@/stores/ui-store';

/**
 * Unified obsidian window toolbar: sidebar toggle, brand + history navigation,
 * centered Cmd+K omnibar pill, and companion workspace toggles.
 */
export function Topbar() {
  const navigate = useNavigate();
  const title = usePageTitle();
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const isSidebarCollapsed = useUiStore((state) => state.isSidebarCollapsed);
  const openQuickCapture = useUiStore((state) => state.openQuickCapture);
  const openCommandPalette = useUiStore((state) => state.openCommandPalette);
  const companionPane = useUiStore((state) => state.companionPane);
  const toggleInboxPane = useUiStore((state) => state.toggleInboxPane);
  const toggleAssistant = useUiStore((state) => state.toggleAssistant);

  const { data: reminders } = useReminders();
  const { data: inboxItems } = useInboxItems();
  const reminderCount = reminders?.length ?? 0;
  const inboxCount = inboxItems?.length ?? 0;

  return (
    <header className="relative z-30 shrink-0 bg-[var(--shell-bg)] pt-[env(safe-area-inset-top)] text-[var(--shell-fg)]">
      <div className="flex h-12 items-center gap-2 px-2.5 md:px-3">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden size-8 items-center justify-center rounded-lg text-[var(--shell-muted)] transition-colors hover:bg-[var(--shell-hover)] hover:text-white lg:inline-flex"
          >
            <PanelLeft className="size-4" aria-hidden />
          </button>

          <NavLink
            to="/today"
            aria-label="Morrow home"
            className="flex h-8 shrink-0 items-center gap-2 rounded-lg px-1.5 transition-colors hover:bg-[var(--shell-hover)]"
          >
            <img src="/brand/morrow-mark.svg" alt="" className="size-6 shrink-0" />
            <span className="hidden text-[13px] font-semibold tracking-tight text-white sm:inline">
              Morrow
            </span>
            <span className="hidden rounded-full bg-white/[0.08] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--shell-muted)] xl:inline">
              mrrw
            </span>
          </NavLink>

          <div className="ml-1 hidden items-center gap-0.5 md:flex">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Go back"
              className="flex size-7 items-center justify-center rounded-full text-[var(--shell-muted)] transition-colors hover:bg-[var(--shell-hover)] hover:text-white"
            >
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => navigate(1)}
              aria-label="Go forward"
              className="flex size-7 items-center justify-center rounded-full text-[var(--shell-muted)] transition-colors hover:bg-[var(--shell-hover)] hover:text-white"
            >
              <ChevronRight className="size-4" aria-hidden />
            </button>
          </div>
        </div>

        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-white md:hidden">
          {title}
        </span>

        {/* Centered Woday-style dark Omnibar pill */}
        <div className="hidden flex-1 justify-center px-3 md:flex">
          <button
            type="button"
            aria-label="Search everything"
            onClick={openCommandPalette}
            className="flex h-8 w-full max-w-md items-center gap-2.5 rounded-full border border-[var(--shell-border)] bg-[var(--shell-surface)] px-3.5 text-xs text-[var(--shell-muted)] transition-colors hover:bg-[var(--shell-hover)] hover:text-white"
          >
            <Search className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">Search, jump, or capture anything…</span>
            <kbd className="ml-auto shrink-0 rounded-md bg-white/[0.08] px-1.5 py-0.5 font-sans text-[10px] font-medium text-[var(--shell-muted)]">
              ⌘K
            </kbd>
          </button>
        </div>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <button
            type="button"
            aria-label="Search everything"
            onClick={openCommandPalette}
            className="flex size-8 items-center justify-center rounded-full text-[var(--shell-muted)] transition-colors hover:bg-[var(--shell-hover)] hover:text-white md:hidden"
          >
            <Search className="size-4" aria-hidden />
          </button>

          <button
            type="button"
            onClick={() => openQuickCapture()}
            className="hidden h-7 items-center gap-1.5 rounded-full bg-sky-600 px-3 text-xs font-medium text-white transition-colors hover:bg-sky-500 md:inline-flex"
          >
            <Plus className="size-3.5" aria-hidden />
            <span>Capture</span>
          </button>

          {isServerMode ? (
            <Badge.Anchor>
              <Popover>
                <Button
                  isIconOnly
                  size="sm"
                  variant="ghost"
                  aria-label="Reminders"
                  className="relative size-8 rounded-full text-[var(--shell-muted)] hover:bg-[var(--shell-hover)] hover:text-white"
                >
                  <Bell className="size-4" aria-hidden />
                </Button>
                <Popover.Content placement="bottom end" className="w-80">
                  <Popover.Dialog>
                    <Popover.Heading>Reminders</Popover.Heading>
                    {reminderCount === 0 ? (
                      <p className="mt-2 text-xs text-muted">No reminders yet today.</p>
                    ) : (
                      <div className="mt-2 flex flex-col gap-2">
                        {reminders?.map((reminder) => (
                          <ReminderRow key={reminder.id} reminder={reminder} />
                        ))}
                      </div>
                    )}
                    <Link
                      to="/today"
                      className="mt-3 inline-block text-xs text-accent hover:underline"
                    >
                      Open Today
                    </Link>
                  </Popover.Dialog>
                </Popover.Content>
              </Popover>
              {reminderCount > 0 ? (
                <Badge color="danger" size="sm">
                  {reminderCount}
                </Badge>
              ) : null}
            </Badge.Anchor>
          ) : null}

          <button
            type="button"
            onClick={toggleInboxPane}
            aria-label="Toggle inbox tray"
            aria-pressed={companionPane === 'inbox'}
            className={cn(
              'relative inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition-colors',
              companionPane === 'inbox'
                ? 'bg-[var(--shell-active)] text-white'
                : 'text-[var(--shell-muted)] hover:bg-[var(--shell-hover)] hover:text-white',
            )}
          >
            <Inbox className="size-4" aria-hidden />
            {inboxCount > 0 ? (
              <span className="rounded-full bg-rose-500/20 px-1.5 text-[10px] font-semibold text-rose-300 tabular-nums">
                {inboxCount}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={toggleAssistant}
            aria-label="Toggle assistant"
            aria-pressed={companionPane === 'assistant'}
            className={cn(
              'inline-flex size-8 items-center justify-center rounded-full transition-colors',
              companionPane === 'assistant'
                ? 'bg-[var(--shell-active)] text-amber-300'
                : 'text-[var(--shell-muted)] hover:bg-[var(--shell-hover)] hover:text-white',
            )}
          >
            <Sparkles className="size-4" aria-hidden />
          </button>

          <AccountMenu />
        </div>
      </div>
    </header>
  );
}
