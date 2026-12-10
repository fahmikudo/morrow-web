import { NavLink } from 'react-router';
import {
  BookOpen,
  CalendarDays,
  FileText,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  Repeat,
  Settings2,
  Shapes,
  SquareCheck,
  Sun,
} from 'lucide-react';
import { Avatar, ScrollShadow, Tooltip } from '@heroui/react';
import { SidebarAreaRail, SidebarSpaces } from '@/components/layout/SidebarSpaces';
import { useMediaQuery } from '@/components/layout/use-media-query';
import { useAreas } from '@/features/areas/queries';
import { useInboxItems } from '@/features/inbox/queries';
import { useNotes } from '@/features/knowledge/queries';
import { useProfile } from '@/features/profile/queries';
import { useProjects } from '@/features/projects/queries';
import { cn } from '@/lib/cn';
import { initials } from '@/lib/initials';
import { useUiStore } from '@/stores/ui-store';

type NavItem = { to: string; label: string; icon: typeof Sun; module: string };

const PRIMARY_ITEMS: NavItem[] = [
  { to: '/today', label: 'Today', icon: Sun, module: 'today' },
  { to: '/inbox', label: 'Inbox', icon: Inbox, module: 'inbox' },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays, module: 'calendar' },
  { to: '/tasks', label: 'Tasks', icon: SquareCheck, module: 'tasks' },
  { to: '/habits', label: 'Habits', icon: Repeat, module: 'habits' },
  { to: '/knowledge', label: 'Notes', icon: BookOpen, module: 'knowledge' },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, module: 'dashboard' },
];

const IDLE_SHELL_LINK =
  'text-[var(--shell-muted)] hover:bg-[var(--shell-hover)] hover:text-white';
const ACTIVE_SHELL_LINK = 'bg-[var(--shell-active)] text-white';

export function SidebarNav() {
  const isCollapsed = useUiStore((state) => state.isSidebarCollapsed);
  const isWide = useMediaQuery('(min-width: 1024px)');
  const showLabels = isWide && !isCollapsed;

  const { data: inboxItems } = useInboxItems();
  const { data: areas } = useAreas();
  const { data: projects } = useProjects();
  const { data: notes } = useNotes();
  const { data: profile } = useProfile();

  const inboxCount = inboxItems?.length ?? 0;
  const areaList = areas ?? [];
  const projectList = projects ?? [];
  const recentNotes = [...(notes ?? [])]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 4);

  return (
    <aside
      className={cn(
        'motion-sidebar hidden shrink-0 flex-col bg-[var(--shell-bg)] text-[var(--shell-fg)] md:flex',
        showLabels ? 'w-14 lg:w-56' : 'w-14',
      )}
    >
      <ScrollShadow hideScrollBar className="flex min-h-0 flex-1 flex-col gap-0.5 px-2 py-1.5">
        {showLabels ? (
          <>
            <div className="flex flex-col gap-0.5">
              {PRIMARY_ITEMS.map((item) => (
                <SidebarLink
                  key={item.to}
                  item={item}
                  count={item.to === '/inbox' ? inboxCount : 0}
                  showLabels
                />
              ))}
            </div>

            {recentNotes.length > 0 ? (
              <div className="mt-4 flex flex-col gap-0.5">
                <div className="flex items-center justify-between px-2.5 pb-1">
                  <span className="text-[11px] font-medium text-[var(--shell-muted)]">
                    Recent
                  </span>
                </div>
                {recentNotes.map((note) => (
                  <NavLink
                    key={note.id}
                    to={`/knowledge/${note.id}`}
                    className={({ isActive }) =>
                      cn(
                        'flex h-7 items-center gap-2 rounded-lg px-2.5 text-xs transition-colors',
                        isActive ? ACTIVE_SHELL_LINK : IDLE_SHELL_LINK,
                      )
                    }
                  >
                    <FileText className="size-3.5 shrink-0 text-amber-300/80" aria-hidden />
                    <span className="truncate">{note.title || 'Untitled note'}</span>
                  </NavLink>
                ))}
              </div>
            ) : null}

            <div className="mt-4 flex flex-col gap-0.5">
              <div className="flex items-center justify-between pr-1 pl-2.5 pb-0.5">
                <span className="text-[11px] font-medium text-[var(--shell-muted)]">
                  Spaces
                </span>
                <div className="flex items-center gap-0.5">
                  <IconLink
                    to="/projects"
                    label="All projects"
                    icon={FolderKanban}
                    module="projects"
                  />
                  <IconLink to="/areas" label="All areas" icon={Shapes} module="areas" />
                </div>
              </div>
              <SidebarSpaces areas={areaList} projects={projectList} />
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col items-center gap-1">
              {PRIMARY_ITEMS.map((item) => (
                <SidebarLink
                  key={item.to}
                  item={item}
                  count={item.to === '/inbox' ? inboxCount : 0}
                  showLabels={false}
                />
              ))}
            </div>

            <div className="mt-2 flex flex-col items-center gap-1 border-t border-[var(--shell-border)] pt-2">
              <IconLink
                to="/projects"
                label="All projects"
                icon={FolderKanban}
                module="projects"
              />
              <IconLink to="/areas" label="All areas" icon={Shapes} module="areas" />
              <SidebarAreaRail areas={areaList} />
            </div>
          </>
        )}
      </ScrollShadow>

      <div className="border-t border-[var(--shell-border)] p-2">
        <div
          className={cn(
            'flex items-center gap-2 rounded-lg px-2 py-1.5',
            showLabels ? '' : 'justify-center px-0',
          )}
        >
          <Avatar className="size-6 shrink-0 ring-1 ring-white/15">
            <Avatar.Fallback className="bg-sky-600 text-[10px] font-semibold text-white">
              {initials(profile?.name ?? 'Morrow')}
            </Avatar.Fallback>
          </Avatar>
          {showLabels ? (
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-white">
                {profile?.name ?? 'Morrow'}
              </p>
              <p className="truncate text-[10px] text-[var(--shell-muted)]">
                {profile?.email ?? 'Local workspace'}
              </p>
            </div>
          ) : null}
        </div>

        <div className={cn('mt-1 flex items-center', !showLabels && 'justify-center')}>
          <NavLink
            to="/settings"
            aria-label="Settings"
            className={({ isActive }) =>
              cn(
                'flex items-center rounded-lg text-[13px] font-medium transition-colors',
                showLabels ? 'h-8 w-full gap-2.5 px-2.5' : 'size-9 justify-center',
                isActive ? ACTIVE_SHELL_LINK : IDLE_SHELL_LINK,
              )
            }
          >
            <Settings2 className="size-4 shrink-0" aria-hidden />
            {showLabels ? <span className="truncate">Settings</span> : null}
          </NavLink>
        </div>
      </div>
    </aside>
  );
}

function SidebarLink({
  item,
  count,
  showLabels,
}: {
  item: NavItem;
  count: number;
  showLabels: boolean;
}) {
  const Icon = item.icon;

  const link = (
    <NavLink
      to={item.to}
      aria-label={item.label}
      data-module={item.module}
      className={({ isActive }) =>
        cn(
          'shell-module flex items-center rounded-lg text-[13px] font-medium transition-colors',
          showLabels ? 'h-8 w-full gap-2.5 px-2.5' : 'size-9 justify-center',
          isActive ? 'shell-module-active' : IDLE_SHELL_LINK,
        )
      }
    >
      <Icon className="shell-module-icon size-4 shrink-0" aria-hidden />
      {showLabels ? <span className="truncate">{item.label}</span> : null}
      {showLabels && count > 0 ? (
        <span className="ml-auto rounded-full bg-white/[0.08] px-1.5 text-[10px] font-semibold text-white/85 tabular-nums">
          {count}
        </span>
      ) : null}
    </NavLink>
  );

  if (showLabels) return link;

  return (
    <Tooltip delay={200}>
      <Tooltip.Trigger>{link}</Tooltip.Trigger>
      <Tooltip.Content placement="right">{item.label}</Tooltip.Content>
    </Tooltip>
  );
}

function IconLink({
  to,
  label,
  icon: Icon,
  module,
}: {
  to: string;
  label: string;
  icon: typeof Sun;
  module?: string;
}) {
  return (
    <Tooltip delay={200}>
      <Tooltip.Trigger>
        <NavLink
          to={to}
          aria-label={label}
          data-module={module}
          className={({ isActive }) =>
            cn(
              'flex size-6 items-center justify-center rounded-md text-[var(--shell-muted)] transition-colors hover:bg-[var(--shell-hover)] hover:text-white',
              module && 'shell-module',
              isActive && (module ? 'shell-module-active' : ACTIVE_SHELL_LINK),
            )
          }
        >
          <Icon className={cn('size-3.5', module && 'shell-module-icon')} aria-hidden />
        </NavLink>
      </Tooltip.Trigger>
      <Tooltip.Content placement="top">{label}</Tooltip.Content>
    </Tooltip>
  );
}
