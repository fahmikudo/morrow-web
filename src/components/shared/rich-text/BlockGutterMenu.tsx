import { useEffect, useRef, useState } from 'react';
import type { Editor } from '@tiptap/react';
import { ArrowDown, ArrowUp, Copy, GripVertical, Plus, Trash2 } from 'lucide-react';
import { NOTION_BLOCK_COMMANDS } from './block-commands';

type HoveredBlock = {
  pos: number;
  nodeSize: number;
  top: number;
};

const QUICK_TURN_INTO = NOTION_BLOCK_COMMANDS.filter((item) => item.canTurnInto);

export function BlockGutterMenu({
  editor,
  containerRef,
}: {
  editor: Editor | null;
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  const [hovered, setHovered] = useState<HoveredBlock | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!editor || !container) return;

    const handleMouseMove = (event: MouseEvent) => {
      if (isMenuOpen || !editor.isEditable) return;

      const rootDom = editor.view.dom;
      const containerRect = container.getBoundingClientRect();

      // Probe slightly inside the text column so hovering the left gutter keeps the handle alive
      const probeX = Math.max(rootDom.getBoundingClientRect().left + 16, event.clientX);
      const posInfo = editor.view.posAtCoords({ left: probeX, top: event.clientY });
      if (!posInfo) return;

      const $pos = editor.state.doc.resolve(posInfo.pos);
      if ($pos.depth < 1) {
        if (editor.state.doc.childCount === 1 && editor.state.doc.firstChild) {
          const dom = editor.view.nodeDOM(0);
          if (dom instanceof HTMLElement) {
            setHovered({
              pos: 0,
              nodeSize: editor.state.doc.firstChild.nodeSize,
              top: dom.getBoundingClientRect().top - containerRect.top,
            });
          }
        }
        return;
      }

      const topPos = $pos.before(1);
      const topNode = editor.state.doc.nodeAt(topPos);
      const domNode = editor.view.nodeDOM(topPos);
      if (!topNode || !(domNode instanceof HTMLElement)) return;

      const blockRect = domNode.getBoundingClientRect();
      setHovered({
        pos: topPos,
        nodeSize: topNode.nodeSize,
        top: blockRect.top - containerRect.top,
      });
    };

    const handleMouseLeave = () => {
      if (!isMenuOpen) setHovered(null);
    };

    container.addEventListener('mousemove', handleMouseMove);
    container.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [editor, containerRef, isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const closeOnOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', closeOnOutside);
    return () => window.removeEventListener('mousedown', closeOnOutside);
  }, [isMenuOpen]);

  if (!editor || !hovered) return null;

  const insertBelowWithSlash = () => {
    const current = editor.state.doc.nodeAt(hovered.pos);
    if (!current) return;

    // If current block is already an empty paragraph, focus it and insert '/' directly
    if (current.type.name === 'paragraph' && current.content.size === 0) {
      editor
        .chain()
        .focus(hovered.pos + 1)
        .insertContent('/')
        .run();
      return;
    }

    const insertAt = hovered.pos + current.nodeSize;
    editor
      .chain()
      .insertContentAt(insertAt, { type: 'paragraph', content: [{ type: 'text', text: '/' }] })
      .focus(insertAt + 2)
      .run();
  };

  const duplicateBlock = () => {
    const node = editor.state.doc.nodeAt(hovered.pos);
    if (!node) return;
    const insertAt = hovered.pos + node.nodeSize;
    editor.chain().focus().insertContentAt(insertAt, node.toJSON()).run();
    setIsMenuOpen(false);
  };

  const deleteBlock = () => {
    const node = editor.state.doc.nodeAt(hovered.pos);
    if (!node) return;
    editor
      .chain()
      .focus()
      .deleteRange({ from: hovered.pos, to: hovered.pos + node.nodeSize })
      .run();
    setIsMenuOpen(false);
    setHovered(null);
  };

  const moveBlock = (direction: -1 | 1) => {
    const { doc } = editor.state;
    const blocks: Array<{ pos: number; size: number; json: Record<string, unknown> }> = [];
    doc.forEach((child, offset) => {
      blocks.push({ pos: offset, size: child.nodeSize, json: child.toJSON() as Record<string, unknown> });
    });

    const index = blocks.findIndex((b) => b.pos === hovered.pos);
    const targetIndex = index + direction;
    if (index < 0 || targetIndex < 0 || targetIndex >= blocks.length) return;

    const next = [...blocks];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);

    editor
      .chain()
      .focus()
      .setContent({ type: 'doc', content: next.map((b) => b.json) })
      .run();
    setIsMenuOpen(false);
  };

  return (
    <div
      ref={menuRef}
      style={{ top: Math.max(0, hovered.top + 2) }}
      onMouseDown={(event) => event.preventDefault()}
      className="absolute -left-12 z-20 hidden items-center gap-0.5 sm:flex"
    >
      <button
        type="button"
        title="Click to add a block below"
        aria-label="Add block below"
        onClick={insertBelowWithSlash}
        className="flex size-6 items-center justify-center rounded-md text-muted/75 transition-colors hover:bg-surface-secondary hover:text-foreground"
      >
        <Plus className="size-3.5" aria-hidden />
      </button>

      <button
        type="button"
        title="Click to open block menu"
        aria-label="Block actions"
        aria-expanded={isMenuOpen}
        onClick={() => setIsMenuOpen((open) => !open)}
        className="flex size-6 items-center justify-center rounded-md text-muted/75 transition-colors hover:bg-surface-secondary hover:text-foreground"
      >
        <GripVertical className="size-3.5" aria-hidden />
      </button>

      {isMenuOpen ? (
        <div className="absolute top-7 left-0 z-50 w-48 rounded-xl border border-border bg-overlay p-1 text-xs text-foreground shadow-xl">
          <p className="px-2 pt-1 pb-0.5 text-[10px] font-semibold tracking-wide text-muted uppercase">
            Turn into
          </p>
          {QUICK_TURN_INTO.slice(0, 6).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  editor.chain().focus(hovered.pos + 1).run();
                  item.run(editor);
                  setIsMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-surface-secondary"
              >
                <Icon className="size-3.5 text-muted" aria-hidden />
                <span>{item.title}</span>
              </button>
            );
          })}

          <div className="my-1 h-px bg-border" />

          <button
            type="button"
            onClick={duplicateBlock}
            className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-surface-secondary"
          >
            <Copy className="size-3.5 text-muted" aria-hidden />
            <span>Duplicate</span>
          </button>
          <button
            type="button"
            onClick={() => moveBlock(-1)}
            className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-surface-secondary"
          >
            <ArrowUp className="size-3.5 text-muted" aria-hidden />
            <span>Move up</span>
          </button>
          <button
            type="button"
            onClick={() => moveBlock(1)}
            className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-surface-secondary"
          >
            <ArrowDown className="size-3.5 text-muted" aria-hidden />
            <span>Move down</span>
          </button>
          <button
            type="button"
            onClick={deleteBlock}
            className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-danger transition-colors hover:bg-danger-soft"
          >
            <Trash2 className="size-3.5" aria-hidden />
            <span>Delete</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
