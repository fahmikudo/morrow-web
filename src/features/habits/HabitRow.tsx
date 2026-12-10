import { Check, CircleSlash, Ellipsis, Flame } from 'lucide-react';
import { Button, Dropdown, Label } from '@heroui/react';
import { AppTag } from '@/components/shared/AppTag';
import { todayIso } from '@/lib/date';
import {
  checkInOn,
  habitCadenceLabel,
  habitDots,
  habitProgress,
  habitStreak,
  habitTimeLabel,
  isHabitDueOn,
  isHabitEnded,
  skipOn,
} from '@/lib/habits';
import { cn } from '@/lib/cn';
import type { Area, Habit, HabitCheckIn, HabitSkip } from '@/types';
import { useToggleHabitCheckIn, useToggleHabitSkip } from './queries';

type HabitRowProps = {
  habit: Habit;
  checkIns: HabitCheckIn[];
  skips: HabitSkip[];
  area?: Area;
  projectName?: string;
  onEdit?: (habit: Habit) => void;
  onArchive?: (habit: Habit) => void;
  onRestore?: (habit: Habit) => void;
  onDelete?: (habit: Habit) => void;
  isArchived?: boolean;
};

export function HabitRow({
  habit,
  checkIns,
  skips,
  area,
  projectName,
  onEdit,
  onArchive,
  onRestore,
  onDelete,
  isArchived = false,
}: HabitRowProps) {
  const toggle = useToggleHabitCheckIn();
  const skip = useToggleHabitSkip();
  const today = todayIso();
  const ended = isHabitEnded(habit, today);
  const reference = ended ? (habit.endDate ?? today) : today;
  const checkedToday = checkInOn(checkIns, habit.id, today);
  const skippedToday = skipOn(skips, habit.id, today);
  const progress = habitProgress(habit, checkIns, reference);
  const streak = habitStreak(habit, checkIns, reference);
  const dots = habitDots(habit, checkIns, reference, skips);
  const dueToday = isHabitDueOn(habit, checkIns, today);
  const canSkip = !isArchived && !ended && (skippedToday || (dueToday && !checkedToday));
  const hasMenu = Boolean(onEdit || onArchive || onRestore || onDelete);

  return (
    <div className="group flex items-start gap-3 rounded-xl bg-surface-secondary/70 px-3.5 py-2.5 transition-colors hover:bg-surface-secondary">
      <button
        type="button"
        disabled={isArchived || ended || toggle.isPending}
        aria-label={checkedToday ? `Undo check-in for ${habit.title}` : `Check in ${habit.title}`}
        aria-pressed={checkedToday}
        onClick={() =>
          toggle.mutate({ habitId: habit.id, date: today, remove: checkedToday })
        }
        className={cn(
          'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full transition-colors disabled:opacity-40',
          checkedToday
            ? 'bg-foreground text-background'
            : 'border-[1.5px] border-emerald-600/70 bg-emerald-500/10 text-transparent hover:border-emerald-600 hover:text-emerald-600 dark:border-emerald-400/70',
        )}
      >
        <Check className="size-3 stroke-[2.5]" aria-hidden />
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={cn(
              'truncate text-sm font-medium',
              checkedToday
                ? 'text-muted line-through'
                : isArchived
                  ? 'text-muted'
                  : 'text-foreground',
            )}
          >
            {habit.title}
          </span>
          {habit.startTime ? (
            <span className="ml-auto shrink-0 text-xs font-medium text-muted tabular-nums">
              {habitTimeLabel(habit)}
            </span>
          ) : null}
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-muted">
          {streak > 0 ? (
            <AppTag variant="warning" className="gap-1 tabular-nums">
              <Flame className="size-3" aria-hidden />
              {streak} in a row
            </AppTag>
          ) : null}
          <AppTag className="bg-surface text-muted tabular-nums">
            {habitCadenceLabel(habit)} · {progress.count}/{progress.target}
          </AppTag>
          {ended ? <AppTag>Ended</AppTag> : null}
          {projectName ? (
            <AppTag variant="accent">{projectName}</AppTag>
          ) : area ? (
            <AppTag variant={area.tone}>{area.name}</AppTag>
          ) : null}
          {skippedToday ? <AppTag variant="warning">Skipped today</AppTag> : null}
          {dots.length > 0 ? (
            <span className="ml-1 flex items-center gap-1" aria-hidden>
              {dots.map((dot) => (
                <span
                  key={dot.date}
                  title={dot.skipped ? `${dot.date} · skipped` : dot.date}
                  className={cn(
                    'size-1.5 rounded-full',
                    dot.checked
                      ? 'bg-success'
                      : dot.skipped
                        ? 'bg-transparent ring-1 ring-warning'
                        : 'bg-border',
                    dot.today &&
                      !dot.skipped &&
                      'ring-1 ring-accent ring-offset-1 ring-offset-surface',
                  )}
                />
              ))}
            </span>
          ) : null}
        </div>
      </div>

      {canSkip || hasMenu ? (
        <div className="flex items-center gap-0.5">
          {canSkip ? (
            <Button
              isIconOnly
              size="sm"
              variant="ghost"
              aria-label={
                skippedToday
                  ? `Undo skip for ${habit.title}`
                  : `Skip ${habit.title} today`
              }
              aria-pressed={skippedToday}
              isDisabled={checkedToday || skip.isPending}
              onPress={() =>
                skip.mutate({ habitId: habit.id, date: today, remove: skippedToday })
              }
              className={cn('size-7 rounded-full text-muted', skippedToday && 'text-warning')}
            >
              <CircleSlash className="size-3.5" aria-hidden />
            </Button>
          ) : null}

          {hasMenu ? (
            <Dropdown>
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                aria-label={`Actions for ${habit.title}`}
                className="size-7 rounded-full text-muted"
              >
                <Ellipsis className="size-4" aria-hidden />
              </Button>
              <Dropdown.Popover placement="bottom end" className="min-w-44">
                <Dropdown.Menu
                  onAction={(key) => {
                    if (key === 'edit') onEdit?.(habit);
                    if (key === 'archive') onArchive?.(habit);
                    if (key === 'restore') onRestore?.(habit);
                    if (key === 'delete') onDelete?.(habit);
                  }}
                >
                  {onEdit ? (
                    <Dropdown.Item id="edit" textValue="Edit habit">
                      <Label>Edit habit</Label>
                    </Dropdown.Item>
                  ) : null}
                  {onArchive ? (
                    <Dropdown.Item id="archive" textValue="Archive habit">
                      <Label>Archive habit</Label>
                    </Dropdown.Item>
                  ) : null}
                  {onRestore ? (
                    <Dropdown.Item id="restore" textValue="Restore habit">
                      <Label>Restore habit</Label>
                    </Dropdown.Item>
                  ) : null}
                  {onDelete ? (
                    <Dropdown.Item id="delete" textValue="Delete habit" variant="danger">
                      <Label>Delete habit</Label>
                    </Dropdown.Item>
                  ) : null}
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
