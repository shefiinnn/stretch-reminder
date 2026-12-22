import type { ReminderStatus } from '@/types/reminder';
import { formatCountdown } from '@/lib/utils';

interface CountdownRingProps {
  progress: number;
  remainingMs: number;
  status: ReminderStatus;
  intervalMinutes: number;
}

const SIZE = 200;
const STROKE = 6;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function CountdownRing({
  progress,
  remainingMs,
  status,
  intervalMinutes,
}: CountdownRingProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const dashOffset = CIRCUMFERENCE * (1 - clamped);

  const strokeColor =
    status === 'due' || status === 'active' || status === 'snoozed'
      ? 'var(--accent)'
      : status === 'paused'
        ? 'var(--warning)'
        : 'var(--border-strong)';

  const subLabel = (() => {
    switch (status) {
      case 'active':
        return 'Next break';
      case 'snoozed':
        return 'Snoozed';
      case 'paused':
        return 'Paused';
      case 'due':
        return 'Break due';
      case 'outside-hours':
        return 'Outside hours';
      default:
        return `${intervalMinutes}m interval`;
    }
  })();

  const mainValue =
    status === 'due'
      ? 'Now'
      : status === 'outside-hours'
        ? remainingMs > 0
          ? formatCountdown(remainingMs)
          : '--:--'
        : formatCountdown(remainingMs);

  return (
    <div className="relative flex h-[200px] w-[200px] shrink-0 items-center justify-center">
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="var(--border)"
          strokeWidth={STROKE}
        />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke={strokeColor}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset,stroke] duration-500 ease-out"
        />
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-[40px] font-semibold leading-none tracking-[-0.03em] text-foreground tabular-nums">
          {mainValue}
        </span>
        <span className="mt-2 text-xs text-muted">{subLabel}</span>
      </div>
    </div>
  );
}
