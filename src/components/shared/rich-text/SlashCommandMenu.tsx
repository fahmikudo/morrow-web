import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Editor } from '@tiptap/react';
import { cn } from '@/lib/cn';
import { NOTION_BLOCK_COMMANDS, type NotionBlockCommand } from './block-commands';

type SlashTrigger = {
  query: string;
  rangeFrom: number;
  rangeTo: number;
  top: number;
  left: number;
};

function detectSlashTrigger(editor: Editor): SlashTrigger | null {
  if (!editor.isEditable || !editor.isFocused) return null;
  const { state, view } = editor;
  const { selection } = state;
  if (!selection.empty) return null;

  const { $from } = selection;
  if (!$from.parent.isTextblock || $from.parent.type.name === 'codeBlock') return null;

  const textBefore = $from.parent.textBetween(0, $from.parentOffset, undefined, '\ufffc');
  const match = /(?:^|\s)\/([a-zA-Z0-9-]{0,24})$/.exec(textBefore);
  if (!match) return null;

  const query = match[1] ?? '';
  const slashOffsetInText = textBefore.length - query.length - 1;
  const blockStart = $from.start();
  const rangeFrom = blockStart + slashOffsetInText;
  const rangeTo = selection.from;

  let coords: { top: number; bottom: number; left: number };
  try {
    coords = view.coordsAtPos(rangeFrom);
  } catch {
    return null;
  }

  const menuWidth = 296;
  const menuHeight = 320;
  const viewportW = window.innerWidth;
  const viewportH = window.innerHeight;

  const left = Math.max(12, Math.min(coords.left, viewportW - menuWidth - 12));
  const fitsBelow = coords.bottom + menuHeight + 16 < viewportH;
  const top = fitsBelow ? coords.bottom + 6 : Math.max(12, coords.top - menuHeight - 6);

  return { query, rangeFrom, rangeTo, top, left };
}

export function SlashCommandMenu({ editor }: { editor: Editor | null }) {
  const [trigger, setTrigger] = useState<SlashTrigger | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const dismissedRangeRef = useRef<number | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!editor) return;

    const sync = () => {
      const next = detectSlashTrigger(editor);
      if (!next) {
        dismissedRangeRef.current = null;
        setTrigger(null);
        return;
      }
      if (dismissedRangeRef.current === next.rangeFrom) {
        setTrigger(null);
        return;
      }
      setTrigger((prev) => {
        if (!prev || prev.query !== next.query) setSelectedIndex(0);
        return next;
      });
    };

    editor.on('transaction', sync);
    editor.on('blur', () => setTrigger(null));

    return () => {
      editor.off('transaction', sync);
    };
  }, [editor]);

  const filtered = useMemo(() => {
    if (!trigger) return [];
    const needle = trigger.query.trim().toLowerCase();
    if (!needle) return NOTION_BLOCK_COMMANDS;
    return NOTION_BLOCK_COMMANDS.filter(
      (item) =>
        item.title.toLowerCase().includes(needle) ||
        item.keywords.some((kw) => kw.includes(needle)),
    );
  }, [trigger]);

  const execute = useCallback(
    (command: NotionBlockCommand) => {
      if (!editor || !trigger) return;
      editor
        .chain()
        .focus()
        .deleteRange({ from: trigger.rangeFrom, to: trigger.rangeTo })
        .run();
      command.run(editor);
      setTrigger(null);
    },
    [editor, trigger],
  );

  useEffect(() => {
    if (!editor || !trigger) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        dismissedRangeRef.current = trigger.rangeFrom;
        setTrigger(null);
        return;
      }

      if (filtered.length === 0) return;

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        event.stopPropagation();
        setSelectedIndex((current) => (current + 1) % filtered.length);
        return;
      }

      if (event.key === 'ArrowUp') {
        event.preventDefault();
        event.stopPropagation();
        setSelectedIndex((current) => (current - 1 + filtered.length) % filtered.length);
        return;
      }

      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        event.stopPropagation();
        const target = filtered[selectedIndex] ?? filtered[0];
        if (target) execute(target);
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [editor, trigger, filtered, selectedIndex, execute]);

  useEffect(() => {
    const activeEl = menuRef.current?.querySelector<HTMLElement>(`[data-slash-idx="${selectedIndex}"]`);
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  if (!trigger || typeof document === 'undefined') return null;

  const groups: Array<'Basic blocks' | 'Structured blocks'> = [
    'Basic blocks',
    'Structured blocks',
  ];

  let runningIdx = -1;

  return createPortal(
    <div
      ref={menuRef}
      role="listbox"
      aria-label="Insert block"
      style={{ top: trigger.top, left: trigger.left }}
      onMouseDown={(event) => event.preventDefault()}
      className="paper-scroll fixed z-[70] max-h-80 w-[292px] overflow-y-auto rounded-2xl border border-border bg-overlay p-1.5 text-foreground shadow-2xl"
    >
      {filtered.length === 0 ? (
        <p className="px-3 py-3 text-xs text-muted">No matching block for “/{trigger.query}”</p>
      ) : (
        groups.map((group) => {
          const items = filtered.filter((entry) => entry.group === group);
          if (items.length === 0) return null;
          return (
            <div key={group} className="mb-1 last:mb-0">
              <p className="px-2.5 pt-1.5 pb-1 text-[10px] font-semibold tracking-wide text-muted uppercase">
                {group}
              </p>
              {items.map((item) => {
                runningIdx += 1;
                const itemIndex = runningIdx;
                const active = itemIndex === selectedIndex;
                const Icon = item.icon;

                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={active}
                    data-slash-idx={itemIndex}
                    onMouseEnter={() => setSelectedIndex(itemIndex)}
                    onClick={() => execute(item)}
                    className={cn(
                      'flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition-colors',
                      active ? 'bg-surface-secondary text-foreground' : 'text-foreground hover:bg-surface-secondary/60',
                    )}
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-surface text-foreground">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold">{item.title}</span>
                        {item.shortcut ? (
                          <span className="shrink-0 font-mono text-[10px] text-muted">
                            {item.shortcut}
                          </span>
                        ) : null}
                      </span>
                      <span className="block truncate text-[11px] text-muted">
                        {item.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          );
        })
      )}
    </div>,
    document.body,
  );
}
