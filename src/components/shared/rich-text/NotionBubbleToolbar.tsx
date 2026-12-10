import { useState } from 'react';
import { type Editor, useEditorState } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import {
  Bold,
  Check,
  ChevronDown,
  Code,
  Columns3,
  Italic,
  Link2,
  Rows3,
  Strikethrough,
  Trash2,
  Underline,
  X,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { NOTION_BLOCK_COMMANDS } from './block-commands';

const TURN_INTO_ITEMS = NOTION_BLOCK_COMMANDS.filter((item) => item.canTurnInto);

export function NotionBubbleToolbar({ editor }: { editor: Editor | null }) {
  const [isTurnIntoOpen, setIsTurnIntoOpen] = useState(false);
  const [isLinkOpen, setIsLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');

  const state = useEditorState({
    editor,
    selector: ({ editor: instance }) => {
      if (!instance) return null;
      let activeLabel = 'Text';
      if (instance.isActive('heading', { level: 1 })) activeLabel = 'Heading 1';
      else if (instance.isActive('heading', { level: 2 })) activeLabel = 'Heading 2';
      else if (instance.isActive('heading', { level: 3 })) activeLabel = 'Heading 3';
      else if (instance.isActive('taskList')) activeLabel = 'To-do';
      else if (instance.isActive('bulletList')) activeLabel = 'Bulleted';
      else if (instance.isActive('orderedList')) activeLabel = 'Numbered';
      else if (instance.isActive('blockquote')) activeLabel = 'Quote';
      else if (instance.isActive('codeBlock')) activeLabel = 'Code';

      return {
        activeLabel,
        bold: instance.isActive('bold'),
        italic: instance.isActive('italic'),
        underline: instance.isActive('underline'),
        strike: instance.isActive('strike'),
        code: instance.isActive('code'),
        link: instance.isActive('link'),
        linkHref: (instance.getAttributes('link').href as string | undefined) ?? '',
        inTable: instance.isActive('table'),
      };
    },
  });

  if (!editor) return null;

  const applyLink = () => {
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      editor.chain().focus().unsetLink().run();
    } else {
      const href = /^(https?:\/\/|mailto:)/i.test(trimmed) ? trimmed : `https://${trimmed}`;
      editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
    }
    setIsLinkOpen(false);
  };

  return (
    <>
      <BubbleMenu
        editor={editor}
        options={{ placement: 'top', offset: 10 }}
        shouldShow={({ editor: instance, from, to }) => {
          if (!instance.isEditable || from === to) return false;
          if (instance.isActive('codeBlock')) return false;
          return true;
        }}
        className="z-50"
      >
        <div
          onMouseDown={(event) => {
            if ((event.target as HTMLElement).tagName !== 'INPUT') {
              event.preventDefault();
            }
          }}
          className="relative flex items-center gap-0.5 rounded-xl border border-border bg-overlay px-1.5 py-1 text-foreground shadow-xl"
        >
          {isLinkOpen ? (
            <div className="flex items-center gap-1 px-1">
              <input
                type="url"
                autoFocus
                value={linkUrl}
                onChange={(event) => setLinkUrl(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    applyLink();
                  }
                  if (event.key === 'Escape') {
                    event.preventDefault();
                    setIsLinkOpen(false);
                  }
                }}
                placeholder="Paste link…"
                aria-label="Link URL"
                className="h-6 w-48 bg-transparent text-xs text-foreground outline-none placeholder:text-muted"
              />
              <button
                type="button"
                aria-label="Apply link"
                onClick={applyLink}
                className="flex size-6 items-center justify-center rounded-md bg-accent text-accent-foreground"
              >
                <Check className="size-3.5" aria-hidden />
              </button>
              <button
                type="button"
                aria-label="Cancel link"
                onClick={() => setIsLinkOpen(false)}
                className="flex size-6 items-center justify-center rounded-md text-muted hover:bg-surface-secondary hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden />
              </button>
            </div>
          ) : (
            <>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsTurnIntoOpen((open) => !open)}
                  className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-xs font-medium text-foreground transition-colors hover:bg-surface-secondary"
                >
                  <span>{state?.activeLabel ?? 'Text'}</span>
                  <ChevronDown className="size-3 text-muted" aria-hidden />
                </button>

                {isTurnIntoOpen ? (
                  <div className="absolute top-full left-0 z-50 mt-1.5 w-44 rounded-xl border border-border bg-overlay p-1 shadow-xl">
                    {TURN_INTO_ITEMS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            item.run(editor);
                            setIsTurnIntoOpen(false);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-surface-secondary"
                        >
                          <Icon className="size-3.5 text-muted" aria-hidden />
                          <span>{item.title}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>

              <span className="mx-0.5 h-4 w-px bg-border" aria-hidden />

              <MarkButton
                label="Bold"
                active={state?.bold ?? false}
                onClick={() => editor.chain().focus().toggleBold().run()}
              >
                <Bold className="size-3.5" aria-hidden />
              </MarkButton>
              <MarkButton
                label="Italic"
                active={state?.italic ?? false}
                onClick={() => editor.chain().focus().toggleItalic().run()}
              >
                <Italic className="size-3.5" aria-hidden />
              </MarkButton>
              <MarkButton
                label="Underline"
                active={state?.underline ?? false}
                onClick={() => editor.chain().focus().toggleUnderline().run()}
              >
                <Underline className="size-3.5" aria-hidden />
              </MarkButton>
              <MarkButton
                label="Strikethrough"
                active={state?.strike ?? false}
                onClick={() => editor.chain().focus().toggleStrike().run()}
              >
                <Strikethrough className="size-3.5" aria-hidden />
              </MarkButton>
              <MarkButton
                label="Inline code"
                active={state?.code ?? false}
                onClick={() => editor.chain().focus().toggleCode().run()}
              >
                <Code className="size-3.5" aria-hidden />
              </MarkButton>
              <MarkButton
                label="Link"
                active={state?.link ?? false}
                onClick={() => {
                  setIsTurnIntoOpen(false);
                  setLinkUrl(state?.linkHref ?? '');
                  setIsLinkOpen(true);
                }}
              >
                <Link2 className="size-3.5" aria-hidden />
              </MarkButton>
            </>
          )}
        </div>
      </BubbleMenu>

      {/* Contextual table controls shown only when cursor is inside a table */}
      {state?.inTable ? (
        <div
          role="toolbar"
          aria-label="Table controls"
          onMouseDown={(event) => event.preventDefault()}
          className="mb-2 inline-flex flex-wrap items-center gap-1 rounded-full border border-border bg-surface-secondary/80 px-2.5 py-1 text-xs"
        >
          <span className="px-1 font-semibold text-muted">Table</span>
          <button
            type="button"
            onClick={() => editor.chain().focus().addRowAfter().run()}
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium text-foreground hover:bg-surface"
          >
            <Rows3 className="size-3" aria-hidden /> + Row
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().addColumnAfter().run()}
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium text-foreground hover:bg-surface"
          >
            <Columns3 className="size-3" aria-hidden /> + Column
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().deleteRow().run()}
            className="rounded-full px-2 py-0.5 text-muted hover:bg-surface hover:text-foreground"
          >
            − Row
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().deleteColumn().run()}
            className="rounded-full px-2 py-0.5 text-muted hover:bg-surface hover:text-foreground"
          >
            − Col
          </button>
          <button
            type="button"
            aria-label="Delete table"
            onClick={() => editor.chain().focus().deleteTable().run()}
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-danger hover:bg-danger-soft"
          >
            <Trash2 className="size-3" aria-hidden />
          </button>
        </div>
      ) : null}
    </>
  );
}

function MarkButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'flex size-7 items-center justify-center rounded-lg transition-colors',
        active
          ? 'bg-accent-soft text-accent'
          : 'text-foreground hover:bg-surface-secondary',
      )}
    >
      {children}
    </button>
  );
}
