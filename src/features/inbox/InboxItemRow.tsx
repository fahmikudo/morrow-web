import { BookOpen, Ellipsis, SquareCheck } from 'lucide-react';
import { Button, Dropdown, Label } from '@heroui/react';
import { RelativeTime } from '@/components/shared/RelativeTime';
import { TypeTag } from '@/components/shared/tags';
import { excerpt } from '@/lib/text';
import type { InboxItem } from '@/types';

type InboxItemRowProps = {
  item: InboxItem;
  onEdit: (item: InboxItem) => void;
  onConvertToNote: (item: InboxItem) => void;
  onConvertToTask: (item: InboxItem) => void;
  onArchive: (item: InboxItem) => void;
  onRestore: (item: InboxItem) => void;
  onDelete: (item: InboxItem) => void;
  isArchived?: boolean;
};

export function InboxItemRow({
  item,
  onEdit,
  onConvertToNote,
  onConvertToTask,
  onArchive,
  onRestore,
  onDelete,
  isArchived = false,
}: InboxItemRowProps) {
  const preview = item.content ? excerpt(item.content, 100) : '';

  return (
    <div className="group flex items-start gap-3 rounded-xl bg-surface-secondary/70 px-3.5 py-2.5 transition-colors hover:bg-surface-secondary">
      <div className="pt-0.5">
        <TypeTag type={item.type} />
      </div>

      <button
        type="button"
        onClick={() => onEdit(item)}
        className="min-w-0 flex-1 cursor-pointer text-left"
      >
        <span className="block truncate text-sm font-medium text-foreground">{item.title}</span>
        {preview ? <span className="mt-0.5 block truncate text-xs text-muted">{preview}</span> : null}
      </button>

      <div className="flex shrink-0 items-center gap-1.5">
        {!isArchived ? (
          <div className="hidden items-center gap-1 sm:flex">
            <button
              type="button"
              onClick={() => onConvertToTask(item)}
              className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-[11px] font-medium text-muted transition-colors hover:text-accent"
            >
              <SquareCheck className="size-3" aria-hidden />
              Task
            </button>
            <button
              type="button"
              onClick={() => onConvertToNote(item)}
              className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-[11px] font-medium text-muted transition-colors hover:text-foreground"
            >
              <BookOpen className="size-3" aria-hidden />
              Note
            </button>
          </div>
        ) : null}

        <RelativeTime iso={item.createdAt} className="shrink-0 text-xs text-muted" />

        {isArchived ? (
          <Button size="sm" variant="tertiary" onPress={() => onRestore(item)}>
            Restore
          </Button>
        ) : null}

        <Dropdown>
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label={`Actions for ${item.title}`}
            className="size-7 rounded-full text-muted"
          >
            <Ellipsis className="size-4" aria-hidden />
          </Button>
          <Dropdown.Popover placement="bottom end" className="min-w-48">
            <Dropdown.Menu
              onAction={(key) => {
                if (key === 'edit') onEdit(item);
                if (key === 'convert-note') onConvertToNote(item);
                if (key === 'convert-task') onConvertToTask(item);
                if (key === 'archive') onArchive(item);
                if (key === 'restore') onRestore(item);
                if (key === 'delete') onDelete(item);
              }}
            >
              {isArchived ? null : (
                <>
                  <Dropdown.Item id="edit" textValue="Edit">
                    <Label>Edit</Label>
                  </Dropdown.Item>
                  <Dropdown.Item id="convert-task" textValue="Convert to task">
                    <Label>Convert to task</Label>
                  </Dropdown.Item>
                  <Dropdown.Item id="convert-note" textValue="Convert to note">
                    <Label>Convert to note</Label>
                  </Dropdown.Item>
                  <Dropdown.Item id="archive" textValue="Archive">
                    <Label>Archive</Label>
                  </Dropdown.Item>
                </>
              )}
              <Dropdown.Item id="delete" textValue="Delete" variant="danger">
                <Label>Delete</Label>
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
      </div>
    </div>
  );
}
