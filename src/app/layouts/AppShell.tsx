import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';
import { BottomNav } from '@/components/layout/BottomNav';
import { CompanionPane } from '@/components/layout/CompanionPane';
import { SidebarNav } from '@/components/layout/SidebarNav';
import { Topbar } from '@/components/layout/Topbar';
import { AssistantPanel } from '@/features/assistant/AssistantPanel';
import { QuickCaptureDialog } from '@/features/inbox/QuickCaptureDialog';
import { CommandPalette } from '@/features/search/CommandPalette';
import { TaskDetailPanel } from '@/features/tasks/TaskDetailPanel';
import { cn } from '@/lib/cn';
import { useUiStore } from '@/stores/ui-store';

export function AppShell() {
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const isOffline = useUiStore((state) => state.isOffline);
  const isNoteFocusMode = useUiStore((state) => state.isNoteFocusMode);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const store = useUiStore.getState();

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (store.isCommandPaletteOpen) store.closeCommandPalette();
        else store.openCommandPalette();
        return;
      }

      if (event.key === 'Escape') {
        if (store.isCommandPaletteOpen) {
          store.closeCommandPalette();
          return;
        }
        if (store.isNoteFocusMode) return;
        if (store.companionPane) store.closeCompanionPane();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--shell-bg)] text-foreground md:h-dvh md:overflow-hidden">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:shadow-lg"
      >
        Skip to content
      </a>

      <Topbar />

      {isOffline ? (
        <p
          role="status"
          className="mx-2 mb-1.5 rounded-lg border border-amber-400/20 bg-amber-500/15 px-4 py-1.5 text-xs text-amber-200"
        >
          Offline — showing last synced data. Changes are disabled.
        </p>
      ) : null}

      <div className="flex min-h-0 flex-1 md:gap-2 md:pr-2 md:pb-2">
        <SidebarNav />

        <div
          className={cn(
            'paper-card flex min-h-0 min-w-0 flex-1 flex-col',
            !isNoteFocusMode && 'md:overflow-hidden',
          )}
        >
          <main
            ref={mainRef}
            id="main"
            tabIndex={-1}
            style={{ scrollbarGutter: 'stable' }}
            className="paper-scroll paper-scroll-stable min-h-0 flex-1 overflow-y-auto focus:outline-none"
          >
            <div className="page-container">
              <Outlet />
            </div>
          </main>
        </div>

        <CompanionPane />
      </div>

      <BottomNav />
      <QuickCaptureDialog />
      <CommandPalette />
      <AssistantPanel />
      <TaskDetailPanel />
    </div>
  );
}
