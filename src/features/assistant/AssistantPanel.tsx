import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowDown, ArrowUp, Copy, Sparkles, Trash2, X } from 'lucide-react';
import { Button, Drawer, toast } from '@heroui/react';
import { useQueryClient } from '@tanstack/react-query';
import { AppTag } from '@/components/shared/AppTag';
import { EntityIcon } from '@/components/shared/EntityIcon';
import { useHabitCheckIns, useHabits } from '@/features/habits/queries';
import { useInboxItems } from '@/features/inbox/queries';
import { taskKeys, useTasks } from '@/features/tasks/queries';
import { useIsDesktop } from '@/hooks/use-media-query';
import { formatTime, isOverdue, todayIso } from '@/lib/date';
import { habitProgress } from '@/lib/habits';
import { createId } from '@/lib/id';
import { cn } from '@/lib/cn';
import { useUiStore } from '@/stores/ui-store';
import { repositories } from '@/services';
import { useSettings } from '@/features/settings/queries';
import { ASSISTANT_REASON_COPY, type AssistantMessage } from './types';

const PROMPT_PILLS = [
  'Summarize my day',
  'What should I focus on?',
  'What is overdue right now?',
  'Walk through my active projects',
  'How are my habits tracking?',
];

export function AssistantPane({ hideCloseButton = false }: { hideCloseButton?: boolean }) {
  const closeAssistant = useUiStore((state) => state.closeAssistant);
  const clearAssistantMessages = useUiStore((state) => state.clearAssistantMessages);
  const messages = useUiStore((state) => state.assistantMessages);
  const appendMessage = useUiStore((state) => state.appendAssistantMessage);

  const { data: tasks = [] } = useTasks();
  const { data: inbox = [] } = useInboxItems();
  const { data: habits = [] } = useHabits();
  const { data: checkIns = [] } = useHabitCheckIns();

  const { data: settings } = useSettings();
  const queryClient = useQueryClient();

  const [draft, setDraft] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isNearBottom, setIsNearBottom] = useState(true);

  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const today = todayIso();
  const openTasks = tasks.filter((task) => task.status !== 'done').length;
  const overdueTasks = tasks.filter((task) => isOverdue(task)).length;
  const habitsOnTrack = habits.filter(
    (habit) => habitProgress(habit, checkIns, today).met,
  ).length;

  const scrollToLatest = (behavior: ScrollBehavior = 'smooth') => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior });
  };

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      scrollToLatest('auto');
      setIsNearBottom(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (isNearBottom) scrollToLatest();
  }, [messages.length, isThinking, isNearBottom]);

  useEffect(() => {
    const node = textareaRef.current;
    if (!node) return;
    node.style.height = 'auto';
    node.style.height = `${Math.min(node.scrollHeight, 128)}px`;
  }, [draft]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || isThinking) return;

    appendMessage({
      id: createId('m'),
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
    });
    setDraft('');
    setIsThinking(true);
    setIsNearBottom(true);

    try {
      const reply = await repositories.assistant.reply(content, todayIso());

      appendMessage({
        id: createId('m'),
        role: 'assistant',
        content: reply.reply,
        sources: reply.sources,
        ...(reply.created.length > 0 ? { created: reply.created } : {}),
        ...(reply.reason ? { reason: reply.reason } : {}),
        createdAt: new Date().toISOString(),
      });

      if (reply.created.length > 0) {
        void queryClient.invalidateQueries({ queryKey: taskKeys.all });
      }
    } catch {
      appendMessage({
        id: createId('m'),
        role: 'assistant',
        content: "I couldn't reach the server. Try again when you're online.",
        createdAt: new Date().toISOString(),
      });
    } finally {
      setIsThinking(false);
    }
  };

  const copyMessage = async (message: AssistantMessage) => {
    try {
      await navigator.clipboard.writeText(message.content);
      toast.success('Copied to clipboard');
    } catch {
      toast.danger('Clipboard is unavailable');
    }
  };

  const isFresh = messages.length <= 1;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-surface">
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-border/80 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <img src="/brand/morrow-mark.svg" alt="" className="size-5 shrink-0" />
          <h2 className="truncate text-sm font-semibold text-foreground">Morrow AI</h2>
          <AppTag variant={settings?.ai.enabled ? 'accent' : 'neutral'}>
            {settings?.ai.enabled ? settings.ai.model : 'Derived'}
          </AppTag>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label="Clear conversation"
            isDisabled={isFresh}
            onPress={() => {
              clearAssistantMessages();
              toast.success('Conversation cleared');
            }}
            className="text-muted"
          >
            <Trash2 className="size-3.5" aria-hidden />
          </Button>
          {hideCloseButton ? null : (
            <Button
              isIconOnly
              size="sm"
              variant="ghost"
              aria-label="Close assistant"
              onPress={closeAssistant}
              className="text-muted"
            >
              <X className="size-4" aria-hidden />
            </Button>
          )}
        </div>
      </header>

      <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-border/70 px-4 py-2">
        <AppTag>{openTasks} open</AppTag>
        <AppTag variant={overdueTasks > 0 ? 'danger' : 'neutral'}>
          {overdueTasks} overdue
        </AppTag>
        <AppTag variant="success">
          {habitsOnTrack}/{habits.length} habits
        </AppTag>
        <AppTag>{inbox.length} inbox</AppTag>
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col">
        <div
          ref={scrollRef}
          onScroll={(event) => {
            const node = event.currentTarget;
            setIsNearBottom(node.scrollHeight - node.scrollTop - node.clientHeight < 48);
          }}
          className="paper-scroll min-h-0 flex-1 overflow-y-auto"
        >
          {isFresh && !isThinking ? (
            <div className="flex flex-col items-center px-5 pt-8 pb-4 text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-surface-secondary p-2.5">
                <img src="/brand/morrow-mark.svg" alt="" className="size-9" />
              </div>
              <h3 className="mt-3 text-base font-semibold tracking-tight text-foreground">
                Ask Morrow
              </h3>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted">
                Plan your day, review active projects, or turn ideas into tasks grounded in your workspace.
              </p>

              <div className="mt-5 flex w-full flex-col gap-1.5">
                {PROMPT_PILLS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void send(prompt)}
                    className="rounded-xl bg-surface-secondary/80 px-3.5 py-2.5 text-left text-xs font-medium text-foreground transition-colors hover:bg-surface-tertiary/70"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4 px-4 py-4">
              {messages.map((message, index) => {
                const previous = messages[index - 1];
                const showAvatar = !previous || previous.role !== message.role;

                return (
                  <MessageRow
                    key={message.id}
                    message={message}
                    showAvatar={showAvatar}
                    onCopy={() => void copyMessage(message)}
                  />
                );
              })}

              {isThinking ? <TypingRow /> : null}
            </div>
          )}
        </div>

        {!isNearBottom ? (
          <Button
            size="sm"
            variant="secondary"
            aria-label="Jump to latest message"
            onPress={() => scrollToLatest()}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full shadow-md"
          >
            <ArrowDown className="size-3.5" aria-hidden />
            Latest
          </Button>
        ) : null}
      </div>

      <div className="shrink-0 border-t border-border/80 p-3">
        {!isFresh ? (
          <div className="smooth-scroll-x mb-2 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {PROMPT_PILLS.slice(0, 3).map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void send(prompt)}
                className="shrink-0 rounded-full bg-surface-secondary px-3 py-1 text-[11px] font-medium text-muted transition-colors hover:bg-surface-tertiary hover:text-foreground"
              >
                {prompt}
              </button>
            ))}
          </div>
        ) : null}

        <form
          onSubmit={(event) => {
            event.preventDefault();
            void send(draft);
          }}
          className="rounded-2xl border border-border bg-surface-secondary/60 p-2 focus-within:border-accent"
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                void send(draft);
              }
            }}
            aria-label="Message the assistant"
            placeholder="Ask, plan, or create tasks…"
            className="max-h-32 min-h-8 w-full resize-none bg-transparent px-1.5 py-1 text-sm text-foreground outline-none placeholder:text-muted"
          />
          <div className="mt-1 flex items-center justify-between gap-2 px-1">
            <span className="text-[11px] text-muted">
              {settings?.ai.enabled ? 'Grounded AI' : 'Local summary'} · ↵ send
            </span>
            <Button
              isIconOnly
              size="sm"
              type="submit"
              aria-label="Send message"
              isDisabled={!draft.trim() || isThinking}
              className="size-7 rounded-full"
            >
              <ArrowUp className="size-3.5" aria-hidden />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

/**
 * Mobile / tablet bottom drawer (< lg). On desktop (lg+), AppShell docks
 * AssistantPane inside the right floating CompanionPane.
 */
export function AssistantPanel() {
  const isDesktop = useIsDesktop();
  const isOpen = useUiStore((state) => state.isAssistantOpen);
  const closeAssistant = useUiStore((state) => state.closeAssistant);

  if (isDesktop) return null;

  return (
    <Drawer.Backdrop
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) closeAssistant();
      }}
    >
      <Drawer.Content placement="bottom">
        <Drawer.Dialog className="flex h-[88dvh] max-h-[88dvh] flex-col pb-[env(safe-area-inset-bottom)]">
          <Drawer.Handle />
          <Drawer.Body className="flex min-h-0 flex-1 flex-col overflow-hidden p-0">
            <AssistantPane />
          </Drawer.Body>
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
}

function MessageRow({
  message,
  showAvatar,
  onCopy,
}: {
  message: AssistantMessage;
  showAvatar: boolean;
  onCopy: () => void;
}) {
  const isUser = message.role === 'user';

  return (
    <div className={cn('flex gap-2', isUser ? 'justify-end' : 'justify-start')}>
      {isUser ? null : (
        <span
          className={cn(
            'mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full',
            showAvatar ? 'bg-accent-soft text-accent' : 'opacity-0',
          )}
          aria-hidden
        >
          <Sparkles className="size-3.5" />
        </span>
      )}

      <div className={cn('flex min-w-0 max-w-[85%] flex-col gap-1', isUser && 'items-end')}>
        <div
          className={cn(
            'rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line',
            isUser
              ? 'rounded-br-md bg-accent text-accent-foreground'
              : 'rounded-bl-md bg-surface-secondary text-foreground',
          )}
        >
          {message.content}
        </div>
        {!isUser && message.sources && message.sources.length > 0 ? (
          <div className="flex flex-col gap-1">
            {message.sources.map((source) => (
              <Link
                key={`${source.kind}-${source.id}`}
                to={source.href}
                className="inline-flex min-w-0 items-center gap-1.5 text-xs text-muted transition-colors hover:text-foreground"
              >
                <EntityIcon kind={source.kind} className="size-3.5" />
                <span className="truncate">{source.title}</span>
              </Link>
            ))}
          </div>
        ) : null}
        {!isUser && message.created && message.created.length > 0 ? (
          <div className="mt-0.5 flex flex-col gap-1 rounded-xl border border-border bg-surface p-2">
            <p className="section-label">Created tasks</p>
            {message.created.map((entry) => (
              <Link
                key={entry.id}
                to="/tasks"
                className="flex min-w-0 items-center gap-2 text-xs text-muted transition-colors hover:text-foreground"
              >
                <span className="shrink-0 font-mono text-[10px] text-muted">{entry.key}</span>
                <span className="truncate">{entry.title}</span>
              </Link>
            ))}
          </div>
        ) : null}
        {!isUser && message.reason ? (
          <p className="text-[11px] text-muted">{ASSISTANT_REASON_COPY[message.reason]}</p>
        ) : null}
        <div className="flex items-center gap-1 text-[11px] text-muted">
          <span>{formatTime(message.createdAt)}</span>
          {isUser ? null : (
            <Button
              isIconOnly
              size="sm"
              variant="ghost"
              aria-label="Copy reply"
              onPress={onCopy}
              className="size-5 text-muted"
            >
              <Copy className="size-3" aria-hidden />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function TypingRow() {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
        <Sparkles className="size-3.5" aria-hidden />
      </span>
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-surface-secondary px-3.5 py-3">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="size-1.5 animate-bounce rounded-full bg-muted"
            style={{ animationDelay: `${delay}ms` }}
            aria-hidden
          />
        ))}
        <span className="sr-only">Assistant is thinking</span>
      </div>
    </div>
  );
}
