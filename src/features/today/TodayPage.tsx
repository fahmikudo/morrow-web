import { useState } from 'react';
import { Link } from 'react-router';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Flame,
  NotebookPen,
  Plus,
  Sparkles,
  SquareCheck,
  TriangleAlert,
} from 'lucide-react';
import { Button, Input, ListBox, ProgressBar, Select, TextField } from '@heroui/react';
import { AppTag } from '@/components/shared/AppTag';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { RelativeTime } from '@/components/shared/RelativeTime';
import { SkeletonList } from '@/components/shared/SkeletonList';
import { useAreas } from '@/features/areas/queries';
import { eventTimeLabel, eventsInRange } from '@/features/calendar/events';
import { useEvents } from '@/features/calendar/queries';
import { HabitRow } from '@/features/habits/HabitRow';
import { useHabitCheckIns, useHabitSkips, useHabits } from '@/features/habits/queries';
import { useCreateInboxItem } from '@/features/inbox/queries';
import { useNotes } from '@/features/knowledge/queries';
import { useProfile } from '@/features/profile/queries';
import { useProjects } from '@/features/projects/queries';
import { ReminderRow } from '@/features/reminders/ReminderRow';
import { useReminders } from '@/features/reminders/queries';
import { TaskRow } from '@/features/tasks/TaskRow';
import { useTasks } from '@/features/tasks/queries';
import { effectiveAreaId } from '@/lib/area';
import { cn } from '@/lib/cn';
import {
  daysFromNow,
  formatLongDate,
  formatWeekday,
  greeting,
  parseDateOnly,
  todayIso,
} from '@/lib/date';
import { isHabitDueOn } from '@/lib/habits';
import { isServerMode } from '@/services';
import { useUiStore } from '@/stores/ui-store';
import type { InboxItemType } from '@/types';
import { deriveToday } from './derive';

const TYPE_OPTIONS: Array<{ id: InboxItemType; label: string }> = [
  { id: 'task', label: 'Task' },
  { id: 'note', label: 'Note' },
  { id: 'idea', label: 'Idea' },
];

const RIBBON_OFFSETS = [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

export function TodayPage() {
  const now = new Date();
  const today = todayIso(now);
  const [selectedOffset, setSelectedOffset] = useState(0);

  const tasksQuery = useTasks();
  const notesQuery = useNotes();
  const projectsQuery = useProjects();
  const eventsQuery = useEvents();
  const habitsQuery = useHabits();
  const checkInsQuery = useHabitCheckIns();
  const skipsQuery = useHabitSkips();
  const remindersQuery = useReminders();
  const { data: areas } = useAreas();
  const { data: profile } = useProfile();
  const firstName = profile?.name.trim().split(/\s+/)[0] ?? null;
  const openQuickCapture = useUiStore((state) => state.openQuickCapture);

  const isPending =
    tasksQuery.isPending ||
    notesQuery.isPending ||
    projectsQuery.isPending ||
    eventsQuery.isPending ||
    habitsQuery.isPending ||
    checkInsQuery.isPending ||
    skipsQuery.isPending;
  const isError =
    tasksQuery.isError ||
    notesQuery.isError ||
    projectsQuery.isError ||
    eventsQuery.isError ||
    habitsQuery.isError ||
    checkInsQuery.isError ||
    skipsQuery.isError;

  const selectedIso = daysFromNow(selectedOffset, now);
  const selectedDate = parseDateOnly(selectedIso);
  const isViewingToday = selectedOffset === 0;

  const header = (
    <PageHeader
      title={isViewingToday ? 'Today' : formatWeekday(selectedDate)}
      description={formatLongDate(selectedDate)}
      actions={
        <div className="flex items-center gap-2">
          <div className="flex h-8 items-center rounded-xl bg-surface-secondary p-0.5">
            <button
              type="button"
              aria-label="Previous day"
              onClick={() => setSelectedOffset((current) => current - 1)}
              className="flex size-7 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-foreground"
            >
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setSelectedOffset(0)}
              className={cn(
                'rounded-lg px-2.5 py-1 text-xs font-medium transition-colors',
                isViewingToday
                  ? 'bg-surface text-foreground shadow-xs'
                  : 'text-muted hover:text-foreground',
              )}
            >
              Today
            </button>
            <button
              type="button"
              aria-label="Next day"
              onClick={() => setSelectedOffset((current) => current + 1)}
              className="flex size-7 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-foreground"
            >
              <ChevronRight className="size-4" aria-hidden />
            </button>
          </div>
          <Button size="sm" onPress={() => openQuickCapture()}>
            <Plus className="size-4" aria-hidden />
            Capture
          </Button>
        </div>
      }
    />
  );

  if (isPending) {
    return (
      <>
        {header}
        <SkeletonList rows={4} />
      </>
    );
  }

  if (isError) {
    return (
      <>
        {header}
        <ErrorState
          onRetry={() => {
            void tasksQuery.refetch();
            void notesQuery.refetch();
            void projectsQuery.refetch();
            void eventsQuery.refetch();
            void habitsQuery.refetch();
            void checkInsQuery.refetch();
            void skipsQuery.refetch();
          }}
        />
      </>
    );
  }

  const tasks = tasksQuery.data ?? [];
  const notes = notesQuery.data ?? [];
  const projects = projectsQuery.data ?? [];
  const events = eventsQuery.data ?? [];
  const habits = habitsQuery.data ?? [];
  const checkIns = checkInsQuery.data ?? [];
  const skips = skipsQuery.data ?? [];
  const reminders = isServerMode ? (remindersQuery.data ?? []) : [];
  const areaById = new Map((areas ?? []).map((area) => [area.id, area]));
  const projectNames = new Map(projects.map((project) => [project.id, project.name]));

  const view = deriveToday(tasks, notes, projects, selectedDate);
  const dayEvents = eventsInRange(events, selectedIso, selectedIso);
  const weekEvents = eventsInRange(events, today, daysFromNow(6, now));
  const dueHabits = habits
    .filter((habit) => isHabitDueOn(habit, checkIns, selectedIso, skips))
    .slice(0, 5);

  const busyDates = new Set<string>([
    ...events.map((entry) => entry.date),
    ...tasks.filter((entry) => entry.status !== 'done' && entry.dueDate).map((entry) => entry.dueDate!),
  ]);

  return (
    <>
      {header}

      {/* Woday-inspired 14-day horizontal date ribbon */}
      <div
        role="group"
        aria-label="Two-week date strip"
        className="smooth-scroll-x mb-4 flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {RIBBON_OFFSETS.map((offset) => {
          const iso = daysFromNow(offset, now);
          const date = parseDateOnly(iso);
          const selected = offset === selectedOffset;
          const isTodayCell = offset === 0;
          const hasActivity = busyDates.has(iso);

          return (
            <button
              key={iso}
              type="button"
              onClick={() => setSelectedOffset(offset)}
              aria-pressed={selected}
              className={cn(
                'flex min-w-10 flex-1 flex-col items-center gap-0.5 rounded-2xl px-1.5 py-1.5 transition-colors',
                selected
                  ? isTodayCell
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'bg-foreground text-background shadow-xs'
                  : isTodayCell
                    ? 'bg-accent-soft/60 text-accent hover:bg-accent-soft'
                    : 'text-muted hover:bg-surface-secondary hover:text-foreground',
              )}
            >
              <span className="text-[11px] font-medium">{formatWeekday(date)}</span>
              <span className="text-sm font-bold tabular-nums">{date.getDate()}</span>
              <span
                aria-hidden
                className={cn(
                  'mt-0.5 size-1 rounded-full',
                  hasActivity
                    ? selected
                      ? 'bg-current opacity-80'
                      : 'bg-sky-500'
                    : 'bg-transparent',
                )}
              />
            </button>
          );
        })}
      </div>

      {/* Conversational Daily Briefing Pill Strip */}
      <div className="mb-5 flex flex-wrap items-center gap-1.5 rounded-2xl bg-surface-secondary/75 px-4 py-3 text-sm text-foreground">
        <span className="font-medium">
          {isViewingToday
            ? `${greeting(now)}${firstName ? `, ${firstName}` : ''} — you have`
            : `On ${formatLongDate(selectedDate)}:`}
        </span>

        <Link to="/calendar">
          <AppTag variant={dayEvents.length > 0 ? 'accent' : 'neutral'} className="gap-1 py-1 hover:opacity-85">
            <CalendarDays className="size-3" aria-hidden />
            {dayEvents.length} {dayEvents.length === 1 ? 'event' : 'events'}
          </AppTag>
        </Link>

        <Link to="/habits">
          <AppTag variant={dueHabits.length > 0 ? 'success' : 'neutral'} className="gap-1 py-1 hover:opacity-85">
            <Flame className="size-3" aria-hidden />
            {dueHabits.length} {dueHabits.length === 1 ? 'habit' : 'habits'}
          </AppTag>
        </Link>

        {view.stats.overdue > 0 ? (
          <Link to="/tasks">
            <AppTag variant="danger" className="gap-1 py-1 hover:opacity-85">
              <TriangleAlert className="size-3" aria-hidden />
              {view.stats.overdue} overdue
            </AppTag>
          </Link>
        ) : null}

        <Link to="/tasks">
          <AppTag variant={view.stats.dueToday > 0 ? 'warning' : 'neutral'} className="gap-1 py-1 hover:opacity-85">
            <SquareCheck className="size-3" aria-hidden />
            {view.stats.dueToday} due
          </AppTag>
        </Link>
      </div>

      {isViewingToday && reminders.length > 0 ? (
        <section className="mb-6 flex flex-col gap-2.5">
          <SectionHeading title="Reminders" hint={`${reminders.length} active`} />
          <div className="flex flex-col gap-1.5">
            {reminders.map((reminder) => (
              <ReminderRow key={reminder.id} reminder={reminder} />
            ))}
          </div>
        </section>
      ) : null}

      <div className="grid gap-7 xl:grid-cols-[1fr_300px]">
        <div className="flex min-w-0 flex-col gap-6">
          <QuickCaptureCard />

          {/* Day's scheduled events interleaved cleanly */}
          {dayEvents.length > 0 ? (
            <section className="flex flex-col gap-2.5">
              <SectionHeading
                title="Schedule"
                hint={isViewingToday ? "Today's calendar events" : 'Scheduled events'}
                action={<LinkRow to="/calendar" label="Calendar" />}
              />
              <div className="flex flex-col gap-1.5">
                {dayEvents.map((event) => (
                  <Link
                    key={event.id}
                    to="/calendar"
                    className="flex items-start gap-3 rounded-xl bg-surface-secondary/70 px-3.5 py-2.5 transition-colors hover:bg-surface-secondary"
                  >
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-amber-500" aria-hidden />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                          {event.title}
                        </span>
                        <span className="shrink-0 text-xs font-medium text-muted tabular-nums">
                          {eventTimeLabel(event)}
                        </span>
                      </div>
                      {event.projectId ? (
                        <div className="mt-1">
                          <AppTag variant="accent">
                            {projectNames.get(event.projectId) ?? 'Project'}
                          </AppTag>
                        </div>
                      ) : null}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {habits.length > 0 ? (
            <section className="flex flex-col gap-2.5">
              <SectionHeading
                title="Habits"
                hint={
                  dueHabits.length > 0
                    ? `${dueHabits.length} scheduled`
                    : 'All caught up'
                }
                action={<LinkRow to="/habits" label="All habits" />}
              />
              {dueHabits.length === 0 ? (
                <div className="rounded-xl bg-surface-secondary/60 px-3.5 py-3 text-xs text-muted">
                  Every habit for this day is complete. Keep the momentum going tomorrow.
                </div>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {dueHabits.map((habit) => {
                    const areaId = effectiveAreaId(habit, projects);
                    return (
                      <HabitRow
                        key={habit.id}
                        habit={habit}
                        checkIns={checkIns}
                        skips={skips}
                        area={areaId ? areaById.get(areaId) : undefined}
                        projectName={
                          habit.projectId ? projectNames.get(habit.projectId) : undefined
                        }
                      />
                    );
                  })}
                </div>
              )}
            </section>
          ) : null}

          <section className="flex flex-col gap-2.5">
            <SectionHeading
              title="Focus & due"
              hint={isViewingToday ? 'Due today or overdue' : 'Due on or before this day'}
              action={<LinkRow to="/tasks" label="All tasks" />}
            />
            {view.attention.length === 0 ? (
              <EmptyState
                icon={Sparkles}
                title="Nothing due"
                description="Your runway is clear. Capture something new or pull upcoming work forward."
                action={<Button onPress={() => openQuickCapture('task')}>New quick item</Button>}
              />
            ) : (
              <div className="flex flex-col gap-1.5">
                {view.attention.map((task) => {
                  const areaId = effectiveAreaId(task, projects);
                  return (
                    <TaskRow
                      key={task.id}
                      task={task}
                      area={areaId ? areaById.get(areaId) : undefined}
                      projectName={task.projectId ? projectNames.get(task.projectId) : undefined}
                    />
                  );
                })}
              </div>
            )}
          </section>

          <section className="flex flex-col gap-2.5">
            <SectionHeading title="Coming up" hint="Next scheduled tasks" />
            {view.upcoming.length === 0 ? (
              <div className="rounded-xl bg-surface-secondary/60 px-3.5 py-3 text-xs text-muted">
                No upcoming task deadlines scheduled yet.
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                {view.upcoming.map((task) => {
                  const areaId = effectiveAreaId(task, projects);
                  return (
                    <TaskRow
                      key={task.id}
                      task={task}
                      area={areaId ? areaById.get(areaId) : undefined}
                      projectName={task.projectId ? projectNames.get(task.projectId) : undefined}
                    />
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <section className="flex flex-col gap-2.5">
            <SectionHeading
              title="This week"
              hint="Next 7 days"
              action={<LinkRow to="/calendar" label="Open calendar" />}
            />
            {weekEvents.length === 0 ? (
              <div className="flex items-center justify-between gap-3 rounded-xl bg-surface-secondary/60 px-3.5 py-3 text-xs text-muted">
                <span>No events this week.</span>
                <LinkRow to="/calendar" label="Schedule" />
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                {weekEvents.slice(0, 5).map((event) => (
                  <Link
                    key={event.id}
                    to="/calendar"
                    className="flex items-center gap-2.5 rounded-xl bg-surface-secondary/70 px-3 py-2 transition-colors hover:bg-surface-secondary"
                  >
                    <span className="w-9 shrink-0 text-xs font-semibold text-accent">
                      {formatWeekday(parseDateOnly(event.date))}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-foreground">{event.title}</p>
                      <p className="text-[11px] text-muted tabular-nums">{eventTimeLabel(event)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="flex flex-col gap-2.5">
            <SectionHeading title="Active projects" action={<LinkRow to="/projects" label="All" />} />
            {view.activeProjects.length === 0 ? (
              <div className="rounded-xl bg-surface-secondary/60 px-3.5 py-3 text-xs text-muted">
                No active projects.
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                {view.activeProjects.map(({ project, progress }) => (
                  <Link
                    key={project.id}
                    to={`/projects/${project.id}`}
                    className="rounded-xl bg-surface-secondary/70 p-3 transition-colors hover:bg-surface-secondary"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-foreground">{project.name}</p>
                      <span className="text-[11px] font-medium text-muted tabular-nums">
                        {progress.percent}%
                      </span>
                    </div>
                    <ProgressBar
                      aria-label={`Progress for ${project.name}`}
                      value={progress.percent}
                      className="mt-2"
                    >
                      <ProgressBar.Track>
                        <ProgressBar.Fill />
                      </ProgressBar.Track>
                    </ProgressBar>
                    <p className="mt-1.5 text-[11px] text-muted tabular-nums">
                      {progress.done}/{progress.total} tasks complete
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="flex flex-col gap-2.5">
            <SectionHeading title="Recent notes" action={<LinkRow to="/knowledge" label="All" />} />
            {view.recentNotes.length === 0 ? (
              <EmptyState
                icon={NotebookPen}
                title="No notes yet"
                description="Capture your first note and it will appear here."
                action={<Button onPress={() => openQuickCapture('note')}>New note</Button>}
              />
            ) : (
              <div className="flex flex-col gap-1.5">
                {view.recentNotes.map((note) => (
                  <Link
                    key={note.id}
                    to={`/knowledge/${note.id}`}
                    className="rounded-xl bg-surface-secondary/70 p-3 transition-colors hover:bg-surface-secondary"
                  >
                    <p className="truncate text-xs font-semibold text-foreground">{note.title}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1">
                      {note.tags.slice(0, 2).map((tag) => (
                        <AppTag key={tag} className="bg-surface text-muted">
                          {tag}
                        </AppTag>
                      ))}
                      <RelativeTime iso={note.updatedAt} className="text-[11px] text-muted" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

function SectionHeading({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <div className="flex items-baseline gap-2">
        <h2 className="text-sm font-semibold tracking-tight text-foreground">{title}</h2>
        {hint ? <span className="text-xs text-muted">{hint}</span> : null}
      </div>
      {action}
    </div>
  );
}

function LinkRow({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="text-xs font-medium text-accent hover:underline">
      {label}
    </Link>
  );
}

function QuickCaptureCard() {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<InboxItemType>('task');
  const createItem = useCreateInboxItem();
  const canSubmit = title.trim().length > 0 && !createItem.isPending;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;

    try {
      await createItem.mutateAsync({ title: title.trim(), type });
      setTitle('');
    } catch {
      // Mutation hook surfaces toast on failure.
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 rounded-2xl bg-surface-secondary/75 p-2.5 sm:flex-row sm:items-center"
    >
      <TextField value={title} onChange={setTitle} className="flex-1">
        <Input
          placeholder="Capture a task, note, or idea…"
          aria-label="Quick capture title"
        />
      </TextField>
      <div className="flex items-center gap-2">
        <Select
          value={type}
          onChange={(value) => setType((value as InboxItemType | null) ?? 'task')}
          aria-label="Capture type"
          className="w-28"
        >
          <Select.Trigger>
            <Select.Value />
            <Select.Indicator />
          </Select.Trigger>
          <Select.Popover>
            <ListBox>
              {TYPE_OPTIONS.map((option) => (
                <ListBox.Item key={option.id} id={option.id} textValue={option.label}>
                  {option.label}
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              ))}
            </ListBox>
          </Select.Popover>
        </Select>
        <Button type="submit" isDisabled={!canSubmit} isPending={createItem.isPending}>
          <Plus className="size-4" aria-hidden />
          Add
        </Button>
      </div>
    </form>
  );
}
