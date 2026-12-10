import {
  Extension,
  Node,
  NodeViewContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  mergeAttributes,
  wrappingInputRule,
  type NodeViewProps,
} from '@tiptap/react';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { Check, ChevronRight, Flame, Lightbulb, Sparkles } from 'lucide-react';
import { cn } from '@/lib/cn';

/* -------------------------------------------------------------------------- */
/* 1. Interactive To-Do Checklist (NotionTaskList + NotionTaskItem)           */
/* -------------------------------------------------------------------------- */

export const NotionTaskList = Node.create({
  name: 'taskList',
  priority: 1000,
  group: 'block list',
  content: 'taskItem+',

  parseHTML() {
    return [{ tag: 'ul[data-type="taskList"]', priority: 1000 }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'ul',
      mergeAttributes(HTMLAttributes, { 'data-type': 'taskList', class: 'notion-task-list' }),
      0,
    ];
  },
});

function TaskItemComponent({ node, updateAttributes, editor }: NodeViewProps) {
  const checked = Boolean(node.attrs.checked);

  return (
    <NodeViewWrapper
      as="li"
      data-type="taskItem"
      data-checked={checked ? 'true' : 'false'}
      className={cn('notion-task-item flex items-start gap-2.5 py-0.5', checked && 'is-checked')}
    >
      <button
        type="button"
        contentEditable={false}
        aria-label={checked ? 'Mark to-do incomplete' : 'Mark to-do complete'}
        aria-pressed={checked}
        disabled={!editor.isEditable}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => updateAttributes({ checked: !checked })}
        className={cn(
          'mt-[5px] flex size-[18px] shrink-0 cursor-pointer items-center justify-center rounded-[5px] transition-colors',
          checked
            ? 'bg-sky-600 text-white dark:bg-sky-500'
            : 'border-[1.5px] border-muted/60 bg-surface hover:border-sky-600',
        )}
      >
        {checked ? <Check className="size-3 stroke-[2.75]" aria-hidden /> : null}
      </button>
      <NodeViewContent className="notion-task-content min-w-0 flex-1" />
    </NodeViewWrapper>
  );
}

const TASK_INPUT_REGEX = /^\s*\[([ xX]?)\]\s$/;

export const NotionTaskItem = Node.create({
  name: 'taskItem',
  priority: 1000,
  content: 'paragraph block*',
  defining: true,

  addAttributes() {
    return {
      checked: {
        default: false,
        keepOnSplit: false,
        parseHTML: (element) => element.getAttribute('data-checked') === 'true',
        renderHTML: (attributes) => ({
          'data-checked': attributes.checked ? 'true' : 'false',
        }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'li[data-type="taskItem"]', priority: 1000 }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'li',
      mergeAttributes(HTMLAttributes, { 'data-type': 'taskItem', class: 'notion-task-item' }),
      ['div', { class: 'notion-task-content' }, 0],
    ];
  },

  addKeyboardShortcuts() {
    return {
      Enter: () => {
        const { $anchor } = this.editor.state.selection;
        if (
          $anchor.depth >= 2 &&
          $anchor.node(-1).type.name === this.name &&
          $anchor.parent.textContent.length === 0
        ) {
          return this.editor.commands.liftListItem(this.name);
        }
        return this.editor.commands.splitListItem(this.name);
      },
      'Shift-Tab': () => this.editor.commands.liftListItem(this.name),
      Backspace: () => {
        const { empty, $anchor } = this.editor.state.selection;
        if (!empty || $anchor.parentOffset !== 0) return false;
        if ($anchor.depth >= 2 && $anchor.node(-1).type.name === this.name) {
          if ($anchor.parent.textContent.length === 0) {
            return this.editor.commands.liftListItem(this.name);
          }
        }
        return false;
      },
    };
  },

  addInputRules() {
    return [
      wrappingInputRule({
        find: TASK_INPUT_REGEX,
        type: this.type,
        getAttributes: (match) => ({
          checked: match[1]?.toLowerCase() === 'x',
        }),
      }),
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(TaskItemComponent);
  },
});

/* -------------------------------------------------------------------------- */
/* 2. Notion Callout Block (info / tip / warning)                             */
/* -------------------------------------------------------------------------- */

export type CalloutTone = 'info' | 'tip' | 'warning';

const CALLOUT_TONES: CalloutTone[] = ['info', 'tip', 'warning'];

const CALLOUT_META: Record<
  CalloutTone,
  { label: string; icon: typeof Lightbulb; boxClass: string; iconClass: string }
> = {
  info: {
    label: 'Note callout (click to switch style)',
    icon: Lightbulb,
    boxClass: 'bg-sky-500/[0.08] border-sky-500/20',
    iconClass: 'text-sky-600 dark:text-sky-400',
  },
  tip: {
    label: 'Growth callout (click to switch style)',
    icon: Sparkles,
    boxClass: 'bg-emerald-500/[0.08] border-emerald-500/20',
    iconClass: 'text-emerald-600 dark:text-emerald-400',
  },
  warning: {
    label: 'Important callout (click to switch style)',
    icon: Flame,
    boxClass: 'bg-amber-500/[0.10] border-amber-500/25',
    iconClass: 'text-amber-600 dark:text-amber-400',
  },
};

function CalloutComponent({ node, updateAttributes, editor }: NodeViewProps) {
  const tone = (CALLOUT_TONES.includes(node.attrs.tone) ? node.attrs.tone : 'info') as CalloutTone;
  const meta = CALLOUT_META[tone];
  const Icon = meta.icon;

  const cycleTone = () => {
    if (!editor.isEditable) return;
    const next = CALLOUT_TONES[(CALLOUT_TONES.indexOf(tone) + 1) % CALLOUT_TONES.length];
    updateAttributes({ tone: next });
  };

  return (
    <NodeViewWrapper
      data-type="callout"
      data-tone={tone}
      className={cn(
        'notion-callout my-2.5 flex items-start gap-3 rounded-xl border px-3.5 py-3',
        meta.boxClass,
      )}
    >
      <button
        type="button"
        contentEditable={false}
        title={meta.label}
        aria-label={meta.label}
        onMouseDown={(event) => event.preventDefault()}
        onClick={cycleTone}
        className={cn(
          'mt-0.5 flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-black/5 dark:hover:bg-white/10',
          meta.iconClass,
        )}
      >
        <Icon className="size-4" aria-hidden />
      </button>
      <NodeViewContent className="notion-callout-content min-w-0 flex-1" />
    </NodeViewWrapper>
  );
}

export const NotionCallout = Node.create({
  name: 'callout',
  priority: 1000,
  group: 'block',
  content: 'block+',
  defining: true,

  addAttributes() {
    return {
      tone: {
        default: 'info',
        parseHTML: (element) => element.getAttribute('data-tone') || 'info',
        renderHTML: (attributes) => ({ 'data-tone': attributes.tone || 'info' }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="callout"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, { 'data-type': 'callout', class: 'notion-callout' }),
      0,
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(CalloutComponent);
  },
});

/* -------------------------------------------------------------------------- */
/* 3. Collapsible Toggle Block (<details> compatible)                         */
/* -------------------------------------------------------------------------- */

function ToggleComponent({ node, updateAttributes, editor }: NodeViewProps) {
  const isOpen = node.attrs.open !== false;
  const summary = String(node.attrs.summary ?? '');

  return (
    <NodeViewWrapper
      data-type="toggle"
      data-open={isOpen ? 'true' : 'false'}
      className="notion-toggle my-2 rounded-xl border border-transparent px-1 py-1 transition-colors hover:border-border/60"
    >
      <div contentEditable={false} className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label={isOpen ? 'Collapse toggle' : 'Expand toggle'}
          aria-expanded={isOpen}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => updateAttributes({ open: !isOpen })}
          className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-secondary hover:text-foreground"
        >
          <ChevronRight
            className={cn('size-4 transition-transform duration-150', isOpen && 'rotate-90')}
            aria-hidden
          />
        </button>
        <input
          type="text"
          value={summary}
          readOnly={!editor.isEditable}
          onChange={(event) => updateAttributes({ summary: event.target.value })}
          placeholder="Toggle heading…"
          aria-label="Toggle heading"
          className="min-w-0 flex-1 bg-transparent text-[15px] font-semibold text-foreground outline-none placeholder:text-muted/65"
        />
      </div>
      <div className={cn('pl-7 pt-1.5', !isOpen && 'hidden')}>
        <NodeViewContent className="notion-toggle-content min-w-0" />
      </div>
    </NodeViewWrapper>
  );
}

export const NotionToggle = Node.create({
  name: 'toggleBlock',
  priority: 1000,
  group: 'block',
  content: 'block+',
  defining: true,

  addAttributes() {
    return {
      summary: {
        default: 'Toggle section',
        parseHTML: (element) =>
          element.getAttribute('data-summary') ||
          element.querySelector('summary')?.textContent ||
          'Toggle section',
        renderHTML: (attributes) => ({ 'data-summary': attributes.summary || 'Toggle section' }),
      },
      open: {
        default: true,
        parseHTML: (element) =>
          element.tagName === 'DETAILS'
            ? element.hasAttribute('open')
            : element.getAttribute('data-open') !== 'false',
        renderHTML: (attributes) => ({ 'data-open': attributes.open ? 'true' : 'false' }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="toggle"]' }, { tag: 'details' }];
  },

  renderHTML({ HTMLAttributes }) {
    const summary = String(HTMLAttributes['data-summary'] ?? 'Toggle section');
    const isOpen = HTMLAttributes['data-open'] !== 'false';
    return [
      'details',
      mergeAttributes(HTMLAttributes, {
        'data-type': 'toggle',
        class: 'notion-toggle-details',
        ...(isOpen ? { open: 'open' } : {}),
      }),
      ['summary', { class: 'notion-toggle-summary' }, summary],
      ['div', { class: 'notion-toggle-body' }, 0],
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ToggleComponent);
  },
});

/* -------------------------------------------------------------------------- */
/* 4. Per-Line Notion Placeholder Decoration                                  */
/* -------------------------------------------------------------------------- */

const placeholderPluginKey = new PluginKey('notionPlaceholder');

export function createNotionPlaceholder(emptyDocText: string, lineHintText: string) {
  return Extension.create({
    name: 'notionPlaceholder',

    addProseMirrorPlugins() {
      return [
        new Plugin({
          key: placeholderPluginKey,
          props: {
            decorations: (state) => {
              const { doc, selection } = state;
              const decorations: Decoration[] = [];
              const isDocEmpty =
                doc.childCount === 1 &&
                doc.firstChild?.isTextblock === true &&
                doc.firstChild.content.size === 0;

              doc.descendants((node, pos) => {
                if (!node.isTextblock || node.content.size !== 0) return false;

                if (isDocEmpty && pos === 0) {
                  decorations.push(
                    Decoration.node(pos, pos + node.nodeSize, {
                      class: 'is-editor-empty',
                      'data-placeholder': emptyDocText,
                    }),
                  );
                  return false;
                }

                const hasAnchor = selection.$anchor.pos >= pos && selection.$anchor.pos <= pos + node.nodeSize;
                if (hasAnchor && node.type.name === 'paragraph') {
                  decorations.push(
                    Decoration.node(pos, pos + node.nodeSize, {
                      class: 'is-node-empty',
                      'data-placeholder': lineHintText,
                    }),
                  );
                } else if (hasAnchor && node.type.name === 'heading') {
                  const level = Number(node.attrs.level ?? 1);
                  decorations.push(
                    Decoration.node(pos, pos + node.nodeSize, {
                      class: 'is-node-empty',
                      'data-placeholder': `Heading ${level}`,
                    }),
                  );
                }

                return false;
              });

              return DecorationSet.create(doc, decorations);
            },
          },
        }),
      ];
    },
  });
}
