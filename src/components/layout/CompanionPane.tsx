import { useState } from 'react';
import { Link } from 'react-router';
import {
  Archive,
  ArrowUpRight,
  BookOpen,
  Inbox,
  Plus,
  Sparkles,
  SquareCheck,
  TriangleAlert,
  X,
} from 'lucide-react';
import { Button, Drawer } from '@heroui/react';
import { AppTag } from '@/components/shared/AppTag';
import { RelativeTime } from '@/components/shared/RelativeTime';
import { TypeTag } from '@/components/shared/tags';
import { AssistantPane } from '@/features/assistant/AssistantPanel';
import {
  useArchiveInboxItem,
  useConvertInboxItem,
  useCreateInboxItem,
  useInboxItems,
} from '@/features/inbox/queries';
import { TaskInspectorPane } from '@/features/tasks/TaskDetailPanel';
import { useTasks } from '@/features/tasks/queries';
import { useIsDesktop } from '@/hooks/use-media-query';
import { cn } from '@/lib/cn';
import { isOverdue } from '@/lib/date';
import { useUiStore, type CompanionTab } from '@/stores/ui-store';
import type { InboxItemType } from '@/types';

const FILTER_TYPES: Array<{ id: 'all' | InboxItemType; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'task', label: 'Tasks' },
  { id: 'note', label: 'Notes' },
  { id: 'idea', label: 'Ideas' },
];

const CAPTURE_TYPES: Array<{ id: InboxItemType; label: string }> = [
  { id: 'task', label: 'Task' },
  { id: 'note', label: 'Note' },
  { id: 'idea', label: 'Idea' },
];

export function CompanionPane() {
  const isDesktop = useIsDesktop();
  const companionPane = useUiStore((state) => state.companionPane);
  const selectedTaskId = useUiStore((state) => state.selectedTaskId);
  const openCompanionPane = useUiStore((state) => state.openCompanionPane);
  const closeCompanionPane = useUiStore((state) => state.closeCompanionPane);
  const { data: inboxItems } = useInboxItems();
  const inboxCount = inboxItems?.length ?? 0;

  // Mobile drawer for the quick Inbox tray (< lg). Task & Assistant already manage their own mobile drawers.
  if (!isDesktop) {
    return (
      <Drawer.Backdrop
        isOpen={companionPane === 'inbox'}
        onOpenChange={(open) => {
          if (!open) closeCompanionPane();
        }}
      >
        <Drawer.Content placement="bottom">
          <Drawer.Dialog className="flex h-[88dvh] max-h-[88dvh] flex-col pb-[env(safe-area-inset-bottom)]">
            <Drawer.Handle />
            <Drawer.Body className="flex min-h-0 flex-1 flex-col overflow-hidden p-0">
              <QuickInboxTray onClose={closeCompanionPane} />
            </Drawer.Body>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    );
  }

  if (!companionPane) return null;

  const tabs: Array<{ id: CompanionTab; label: string; icon: typeof Inbox; badge?: number }> = [
    { id: 'inbox', label: 'Inbox', icon: Inbox, badge: inboxCount },
    { id: 'assistant', label: 'AI', icon: Sparkles },
  ];

  if (selectedTaskId || companionPane === 'task') {
    tabs.push({ id: 'task', label: 'Inspector', icon: SquareCheck });
  }

  return (
    <aside
      aria-label="Workspace companion"
      className="paper-card hidden min-h-0 w-[384px] shrink-0 flex-col overflow-hidden lg:flex xl:w-[408px]"
    >
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border/80 px-3 py-2">
        <div
          role="tablist"
          aria-label="Companion panels"
          className="flex items-center gap-1 rounded-full bg-surface-secondary p-0.5"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = companionPane === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => openCompanionPane(tab.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                  active
                    ? 'bg-surface text-foreground shadow-xs'
                    : 'text-muted hover:text-foreground',
                )}
              >
                <Icon className="size-3.5" aria-hidden />
                <span>{tab.label}</span>
                {tab.badge && tab.badge > 0 ? (
                  <span className="rounded-full bg-accent-soft px-1.5 text-[10px] font-semibold text-accent tabular-nums">
                    {tab.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        <Button
          isIconOnly
          size="sm"
          variant="ghost"
          aria-label="Close side panel"
          onPress={closeCompanionPane}
          className="size-7 rounded-full text-muted"
        >
          <X className="size-4" aria-hidden />
        </Button>
      </div>

      {companionPane === 'inbox' ? <QuickInboxTray /> : null}
      {companionPane === 'assistant' ? <AssistantPane hideCloseButton /> : null}
      {companionPane === 'task' ? <TaskInspectorPane hideCloseButton /> : null}
    </aside>
  );
}

function QuickInboxTray({ onClose }: { onClose?: () => void }) {
  const [draft, setDraft] = useState('');
  const [captureType, setCaptureType] = useState<InboxItemType>('task');
  const [filter, setFilter] = useState<'all' | InboxItemType>('all');

  const { data: items = [] } = useInboxItems();
  const { data: tasks = [] } = useTasks();
  const createItem = useCreateInboxItem();
  const convertItem = useConvertInboxItem();
  const archiveItem = useArchiveInboxItem();
  const openTaskPanel = useUiStore((state) => state.openTaskPanel);

  const overdueTasks = tasks.filter((task) => isOverdue(task)).slice(0, 3);
  const filtered = [...items]
    .filter((item) => filter === 'all' || item.type === filter)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const title = draft.trim();
    if (!title || createItem.isPending) return;
    try {
      await createItem.mutateAsync({ title, type: captureType });
      setDraft('');
    } catch {
      // Handled by mutation toast
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-surface">
      <div className="flex shrink-0 items-center justify-between border-b border-border/70 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-foreground">Inbox</h2>
          <AppTag>{items.length}</AppTag>
        </div>
        <div className="flex items-center gap-1">
          <Link
            to="/inbox"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-muted transition-colors hover:bg-surface-secondary hover:text-foreground"
          >
            Full view
            <ArrowUpRight className="size-3" aria-hidden />
          </Link>
          {onClose ? (
            <Button isIconOnly size="sm" variant="ghost" aria-label="Close inbox tray" onPress={onClose}>
              <X className="size-4" aria-hidden />
            </Button>
          ) : null}
        </div>
      </div>

      <form onSubmit={submit} className="shrink-0 border-b border-border/70 p-3">
        <div className="flex items-center gap-2 rounded-xl bg-surface-secondary/80 px-3 py-2 focus-within:ring-1 focus-within:ring-accent">
          <Plus className="size-4 shrink-0 text-muted" aria-hidden />
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Quick capture…"
            aria-label="Quick capture to inbox"
            className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted"
          />
          <Button
            size="sm"
            type="submit"
            isDisabled={!draft.trim() || createItem.isPending}
            className="h-7 rounded-full px-3 text-xs"
          >
            Add
          </Button>
        </div>
        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {CAPTURE_TYPES.map((type) => (
              <button
                key={type.id}
                type="button"
                onClick={() => setCaptureType(type.id)}
                className={cn(
                  'rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors',
                  captureType === type.id
                    ? 'bg-foreground text-background'
                    : 'bg-surface-secondary text-muted hover:text-foreground',
                )}
              >
                {type.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            {FILTER_TYPES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={cn(
                  'rounded-full px-2 py-0.5 text-[11px] transition-colors',
                  filter === item.id
                    ? 'font-semibold text-accent'
                    : 'text-muted hover:text-foreground',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </form>

      <div className="paper-scroll min-h-0 flex-1 overflow-y-auto px-3 py-3">
        {overdueTasks.length > 0 ? (
          <div className="mb-4">
            <p className="mb-1.5 flex items-center gap-1.5 px-1 text-[11px] font-semibold text-danger">
              <TriangleAlert className="size-3" aria-hidden />
              Overdue ({overdueTasks.length})
            </p>
            <div className="flex flex-col gap-1.5">
              {overdueTasks.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => openTaskPanel(task.id)}
                  className="flex items-center justify-between gap-2 rounded-xl bg-danger-soft/50 px-3 py-2 text-left transition-colors hover:bg-danger-soft"
                >
                  <span className="truncate text-xs font-medium text-foreground">{task.title}</span>
                  <span className="shrink-0 font-mono text-[10px] text-danger">{task.key}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Inbox className="size-8 text-muted/60" aria-hidden />
            <p className="mt-2 text-sm font-medium text-foreground">Inbox is clear</p>
            <p className="mt-0.5 text-xs text-muted">Drop raw thoughts here and triage them anytime.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="group rounded-xl bg-surface-secondary/75 p-2.5 transition-colors hover:bg-surface-secondary"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-medium leading-snug text-foreground">
                    {item.title}
                  </span>
                  <TypeTag type={item.type} />
                </div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <RelativeTime iso={item.createdAt} className="text-[11px] text-muted" />
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      title="Convert to task"
                      onClick={() => convertItem.mutate({ id: item.id, target: 'task' })}
                      className="inline-flex items-center gap-1 rounded-full bg-surface px-2 py-0.5 text-[11px] font-medium text-muted transition-colors hover:text-accent"
                    >
                      <SquareCheck className="size-3" aria-hidden />
                      Task
                    </button>
                    <button
                      type="button"
                      title="Convert to note"
                      onClick={() => convertItem.mutate({ id: item.id, target: 'note' })}
                      className="inline-flex items-center gap-1 rounded-full bg-surface px-2 py-0.5 text-[11px] font-medium text-muted transition-colors hover:text-foreground"
                    >
                      <BookOpen className="size-3" aria-hidden />
                      Note
                    </button>
                    <button
                      type="button"
                      aria-label={`Archive ${item.title}`}
                      title="Archive"
                      onClick={() => archiveItem.mutate(item.id)}
                      className="inline-flex size-6 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-foreground"
                    >
                      <Archive className="size-3" aria-hidden />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
