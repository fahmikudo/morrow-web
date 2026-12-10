import { useEffect, useMemo, useRef } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table';
import '@/styles/editor.css';
import { cn } from '@/lib/cn';
import { BlockGutterMenu } from './BlockGutterMenu';
import { EditorToolbar, type EditorToolbarVariant } from './EditorToolbar';
import {
  NotionCallout,
  NotionTaskItem,
  NotionTaskList,
  NotionToggle,
  createNotionPlaceholder,
} from './extensions';
import { NotionBubbleToolbar } from './NotionBubbleToolbar';
import { SlashCommandMenu } from './SlashCommandMenu';

const MIN_HEIGHT: Record<'sm' | 'lg', string> = {
  sm: 'min-h-40',
  lg: 'min-h-[360px]',
};

export type RichTextMode = EditorToolbarVariant | 'notion';

type RichTextEditorProps = {
  value: string;
  onChange: (html: string) => void;
  label: string;
  variant?: RichTextMode;
  /** Borderless, padding-free surface for a document page. */
  plain?: boolean;
  minHeight?: 'sm' | 'lg';
  stickyToolbar?: boolean;
  stickyTopClass?: string;
  /** Hint shown inside the empty document, in place of a text cursor prompt. */
  placeholder?: string;
  /** Focus the caret at the end on mount; used after a note is first saved. */
  autoFocus?: boolean;
  /** Called once the editor has taken focus, so the caller can clear the request. */
  onAutoFocus?: () => void;
  className?: string;
};

export function RichTextEditor({
  value,
  onChange,
  label,
  variant = 'compact',
  plain = false,
  minHeight = 'sm',
  stickyToolbar = false,
  stickyTopClass,
  placeholder = "Type '/' for blocks, or start writing…",
  autoFocus = false,
  onAutoFocus,
  className,
}: RichTextEditorProps) {
  const onChangeRef = useRef(onChange);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const isNotionPage = variant === 'notion';

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const extensions = useMemo(
    () => [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: { openOnClick: false },
      }),
      NotionTaskList,
      NotionTaskItem,
      NotionCallout,
      NotionToggle,
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      createNotionPlaceholder(placeholder, "Type '/' for commands…"),
    ],
    [placeholder],
  );

  const editor = useEditor({
    extensions,
    content: value,
    editorProps: {
      attributes: {
        class: `tiptap rich-text ${MIN_HEIGHT[minHeight]}${plain ? ' tiptap--plain' : ''}`,
        'aria-label': label,
      },
    },
    onUpdate: ({ editor: instance }) => onChangeRef.current(instance.getHTML()),
  });

  useEffect(() => {
    if (!editor) return;
    if (value !== editor.getHTML()) {
      editor.commands.setContent(value, { emitUpdate: false });
    }
  }, [editor, value]);

  const autoFocusRef = useRef(autoFocus);
  const onAutoFocusRef = useRef(onAutoFocus);

  useEffect(() => {
    onAutoFocusRef.current = onAutoFocus;
  }, [onAutoFocus]);

  useEffect(() => {
    if (!editor || !autoFocusRef.current) return;
    autoFocusRef.current = false;
    editor.commands.focus('end');
    onAutoFocusRef.current?.();
  }, [editor]);

  return (
    <div
      className={cn(
        plain ? 'bg-transparent' : 'rounded-xl border border-border bg-surface',
        className,
      )}
    >
      {isNotionPage ? null : (
        <EditorToolbar
          editor={editor}
          variant={variant}
          sticky={stickyToolbar}
          stickyTopClass={stickyTopClass}
        />
      )}

      <div ref={surfaceRef} className="relative">
        {isNotionPage ? <NotionBubbleToolbar editor={editor} /> : null}
        {isNotionPage && plain ? (
          <BlockGutterMenu editor={editor} containerRef={surfaceRef} />
        ) : null}
        <SlashCommandMenu editor={editor} />
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
