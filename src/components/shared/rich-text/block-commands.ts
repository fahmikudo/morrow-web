import type { Editor } from '@tiptap/react';
import {
  ChevronRightSquare,
  Code2,
  Heading1,
  Heading2,
  Heading3,
  Lightbulb,
  List,
  ListOrdered,
  ListTodo,
  Minus,
  Pilcrow,
  Quote,
  Table2,
  type LucideIcon,
} from 'lucide-react';

export type NotionBlockCommand = {
  id: string;
  title: string;
  description: string;
  group: 'Basic blocks' | 'Structured blocks';
  shortcut?: string;
  keywords: string[];
  icon: LucideIcon;
  canTurnInto?: boolean;
  run: (editor: Editor) => void;
};

export const NOTION_BLOCK_COMMANDS: NotionBlockCommand[] = [
  {
    id: 'paragraph',
    title: 'Text',
    description: 'Start writing with plain text',
    group: 'Basic blocks',
    keywords: ['text', 'paragraph', 'plain', 'p'],
    icon: Pilcrow,
    canTurnInto: true,
    run: (editor) => {
      editor.chain().focus().setParagraph().run();
    },
  },
  {
    id: 'h1',
    title: 'Heading 1',
    description: 'Big section heading',
    group: 'Basic blocks',
    shortcut: '#',
    keywords: ['h1', 'heading', 'title', 'large'],
    icon: Heading1,
    canTurnInto: true,
    run: (editor) => {
      editor.chain().focus().setHeading({ level: 1 }).run();
    },
  },
  {
    id: 'h2',
    title: 'Heading 2',
    description: 'Medium section heading',
    group: 'Basic blocks',
    shortcut: '##',
    keywords: ['h2', 'heading', 'subtitle', 'medium'],
    icon: Heading2,
    canTurnInto: true,
    run: (editor) => {
      editor.chain().focus().setHeading({ level: 2 }).run();
    },
  },
  {
    id: 'h3',
    title: 'Heading 3',
    description: 'Compact subsection heading',
    group: 'Basic blocks',
    shortcut: '###',
    keywords: ['h3', 'heading', 'small'],
    icon: Heading3,
    canTurnInto: true,
    run: (editor) => {
      editor.chain().focus().setHeading({ level: 3 }).run();
    },
  },
  {
    id: 'todo',
    title: 'To-do list',
    description: 'Track tasks with an interactive checkbox',
    group: 'Basic blocks',
    shortcut: '[]',
    keywords: ['todo', 'task', 'check', 'checkbox', 'checklist'],
    icon: ListTodo,
    canTurnInto: true,
    run: (editor) => {
      if (editor.isActive('taskItem')) {
        editor.chain().focus().liftListItem('taskItem').run();
      } else {
        editor
          .chain()
          .focus()
          .insertContent({
            type: 'taskList',
            content: [{ type: 'taskItem', attrs: { checked: false }, content: [{ type: 'paragraph' }] }],
          })
          .run();
      }
    },
  },
  {
    id: 'bullet',
    title: 'Bulleted list',
    description: 'Create a simple bulleted list',
    group: 'Basic blocks',
    shortcut: '-',
    keywords: ['bullet', 'ul', 'list', 'unordered'],
    icon: List,
    canTurnInto: true,
    run: (editor) => {
      editor.chain().focus().toggleBulletList().run();
    },
  },
  {
    id: 'numbered',
    title: 'Numbered list',
    description: 'Create a list with numbering',
    group: 'Basic blocks',
    shortcut: '1.',
    keywords: ['numbered', 'ordered', 'ol', 'list'],
    icon: ListOrdered,
    canTurnInto: true,
    run: (editor) => {
      editor.chain().focus().toggleOrderedList().run();
    },
  },
  {
    id: 'callout',
    title: 'Callout',
    description: 'Make key notes or warnings stand out',
    group: 'Structured blocks',
    keywords: ['callout', 'info', 'tip', 'warning', 'note', 'box'],
    icon: Lightbulb,
    run: (editor) => {
      editor
        .chain()
        .focus()
        .insertContent({
          type: 'callout',
          attrs: { tone: 'info' },
          content: [{ type: 'paragraph' }],
        })
        .run();
    },
  },
  {
    id: 'toggle',
    title: 'Toggle list',
    description: 'Toggles can hide and show content inside',
    group: 'Structured blocks',
    keywords: ['toggle', 'collapse', 'details', 'accordion', 'dropdown'],
    icon: ChevronRightSquare,
    run: (editor) => {
      editor
        .chain()
        .focus()
        .insertContent({
          type: 'toggleBlock',
          attrs: { summary: 'Toggle section', open: true },
          content: [{ type: 'paragraph' }],
        })
        .run();
    },
  },
  {
    id: 'quote',
    title: 'Quote',
    description: 'Capture a quote or excerpt',
    group: 'Structured blocks',
    shortcut: '>',
    keywords: ['quote', 'blockquote', 'citation'],
    icon: Quote,
    canTurnInto: true,
    run: (editor) => {
      editor.chain().focus().toggleBlockquote().run();
    },
  },
  {
    id: 'code',
    title: 'Code block',
    description: 'Capture a formatted code snippet',
    group: 'Structured blocks',
    shortcut: '```',
    keywords: ['code', 'pre', 'snippet', 'monospace'],
    icon: Code2,
    canTurnInto: true,
    run: (editor) => {
      editor.chain().focus().toggleCodeBlock().run();
    },
  },
  {
    id: 'table',
    title: 'Table',
    description: 'Add a 3×3 table with header row',
    group: 'Structured blocks',
    keywords: ['table', 'grid', 'rows', 'columns'],
    icon: Table2,
    run: (editor) => {
      editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
    },
  },
  {
    id: 'divider',
    title: 'Divider',
    description: 'Visually divide blocks with a line',
    group: 'Structured blocks',
    shortcut: '---',
    keywords: ['divider', 'hr', 'line', 'separator'],
    icon: Minus,
    run: (editor) => {
      editor.chain().focus().setHorizontalRule().run();
    },
  },
];
