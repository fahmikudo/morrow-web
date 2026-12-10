import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type StatTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

const TONE_TILE: Record<StatTone, string> = {
  neutral: 'bg-surface text-muted',
  accent: 'bg-accent-soft text-accent',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
};

type StatTileProps = {
  label: string;
  value: ReactNode;
  icon: LucideIcon;
  hint?: string;
  tone?: StatTone;
  valueClassName?: string;
};

export function StatTile({
  label,
  value,
  icon: Icon,
  hint,
  tone = 'neutral',
  valueClassName,
}: StatTileProps) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-surface-secondary/75 p-3.5">
      <span
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-xl',
          TONE_TILE[tone],
        )}
      >
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-xs font-medium text-muted">{label}</span>
        <span
          className={cn(
            'text-xl font-bold tracking-tight text-foreground tabular-nums',
            valueClassName,
          )}
        >
          {value}
        </span>
        {hint ? <span className="truncate text-[11px] text-muted">{hint}</span> : null}
      </div>
    </div>
  );
}
