import { Ellipsis } from 'lucide-react';
import { Button, Checkbox, Dropdown, Label } from '@heroui/react';
import { AppTag } from '@/components/shared/AppTag';
import { AreaBadge } from '@/components/shared/AreaBadge';
import { TaskTypeIcon } from '@/components/shared/TaskTypeIcon';
import { PriorityTag, StatusTag } from '@/components/shared/tags';
import { dueLabel, isOverdue, taskTimeLabel } from '@/lib/date';
import { cn } from '@/lib/cn';
import { useUiStore } from '@/stores/ui-store';
import type { Area, Task } from '@/types';
import { useUpdateTask } from './queries';

type TaskRowProps = {
  task: Task;
  projectName?: string;
  area?: Area;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
};

export function TaskRow({ task, projectName, area, onEdit, onDelete }: TaskRowProps) {
  const selectedTaskId = useUiStore((state) => state.selectedTaskId);
  const openTaskPanel = useUiStore((state) => state.openTaskPanel);
  const updateTask = useUpdateTask();
  const isDone = task.status === 'done';
  const overdue = isOverdue(task);
  const isSubtask = Boolean(task.parentId);
  const isSelected = selectedTaskId === task.id;
  const timeLabel = taskTimeLabel(task.startTime, task.endTime);

  return (
    <div
      className={cn(
        'group flex items-start gap-3 rounded-xl px-3.5 py-2.5 transition-colors duration-150',
        isSelected
          ? 'bg-surface ring-[1.5px] ring-foreground shadow-xs'
          : 'bg-surface-secondary/70 hover:bg-surface-secondary',
        isSubtask && 'ml-6',
      )}
    >
      <div className="pt-0.5">
        <Checkbox
          data-priority={task.priority}
          isSelected={isDone}
          onChange={(selected) =>
            updateTask.mutate({
              id: task.id,
              patch: { status: selected ? 'done' : 'todo' },
            })
          }
        >
          <Checkbox.Content>
            <Checkbox.Control>
              <Checkbox.Indicator />
            </Checkbox.Control>
            <span className="sr-only">
              {isDone ? `Mark ${task.title} as not done` : `Mark ${task.title} as done`}
            </span>
          </Checkbox.Content>
        </Checkbox>
      </div>

      <button
        type="button"
        onClick={() => openTaskPanel(task.id)}
        className="min-w-0 flex-1 cursor-pointer text-left"
      >
        <span className="flex min-w-0 items-center gap-2">
          <TaskTypeIcon type={task.type} />
          <span className="shrink-0 font-mono text-[11px] text-muted">{task.key}</span>
          <span
            className={cn(
              'truncate text-sm font-medium',
              isDone ? 'text-muted line-through' : 'text-foreground',
            )}
          >
            {task.title}
          </span>
          {timeLabel ? (
            <span
              className={cn(
                'ml-auto hidden shrink-0 text-xs font-medium tabular-nums sm:inline',
                overdue ? 'text-danger' : 'text-muted',
              )}
            >
              {timeLabel}
            </span>
          ) : null}
        </span>

        <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
          {task.status === 'in_progress' ? <StatusTag status={task.status} /> : null}
          {task.priority !== 'low' ? <PriorityTag priority={task.priority} /> : null}
          {projectName ? (
            <AppTag variant="accent">{projectName}</AppTag>
          ) : area ? (
            <AreaBadge area={area} />
          ) : null}
          {task.labels.slice(0, 2).map((label) => (
            <AppTag key={label} className="bg-surface text-muted">
              {label}
            </AppTag>
          ))}
          {task.labels.length > 2 ? (
            <AppTag className="bg-surface text-muted">+{task.labels.length - 2}</AppTag>
          ) : null}
          {task.syncToPepy ? <AppTag variant="accent">Pepy</AppTag> : null}
          {task.dueDate ? (
            <span
              className={cn(
                'text-xs font-medium tabular-nums',
                overdue ? 'text-danger' : 'text-muted',
              )}
            >
              {dueLabel(task.dueDate)}
            </span>
          ) : null}
          {timeLabel ? (
            <span className="text-xs text-muted tabular-nums sm:hidden">{timeLabel}</span>
          ) : null}
        </span>
      </button>

      {onEdit || onDelete ? (
        <Dropdown>
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label={`Actions for ${task.title}`}
            className="size-7 rounded-full text-muted opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
          >
            <Ellipsis className="size-4" aria-hidden />
          </Button>
          <Dropdown.Popover placement="bottom end" className="min-w-44">
            <Dropdown.Menu
              onAction={(key) => {
                if (key === 'edit') onEdit?.(task);
                if (key === 'delete') onDelete?.(task);
              }}
            >
              {onEdit ? (
                <Dropdown.Item id="edit" textValue="Edit task">
                  <Label>Edit task</Label>
                </Dropdown.Item>
              ) : null}
              {onDelete ? (
                <Dropdown.Item id="delete" textValue="Delete task" variant="danger">
                  <Label>Delete task</Label>
                </Dropdown.Item>
              ) : null}
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
      ) : null}
    </div>
  );
}
