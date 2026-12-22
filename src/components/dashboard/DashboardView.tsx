import {
  formatClockWithSeconds,
  formatDurationSeconds,
  formatTimeString,
  getGreeting,
} from '@/lib/utils';
import type { NotificationPermissionState, SchedulerSnapshot } from '@/types/reminder';
import type { CompletedSession, DailyStats } from '@/types/session';
import { BREAK_DURATION_PRESETS, type ReminderSettings } from '@/types/settings';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { HistoryStrip } from '@/components/history/HistoryStrip';
import { PermissionNoticeBanner, StretchDueBanner } from '@/components/layout/StatusBanner';
import { CountdownRing } from './CountdownRing';
import { ReliabilityCard } from './ReliabilityCard';

interface DashboardViewProps {
  now: Date;
  settings: ReminderSettings;
  snapshot: SchedulerSnapshot;
  permission: NotificationPermissionState;
  stats: DailyStats;
  recentSessions: CompletedSession[];
  onToggleReminders: (enabled: boolean) => void;
  onPause: () => void;
  onResume: () => void;
  onSnooze: (minutes?: number) => void;
  onResetCycle: () => void;
  onDismissDue: () => void;
  onStartQuickSession: (minutes?: number) => void;
  onRefreshPermission: () => void;
  onOpenSettings: () => void;
  onOpenLibrary: () => void;
  onUpdateBreakDuration: (minutes: number) => void;
}

export function DashboardView({
  now,
  settings,
  snapshot,
  permission,
  stats,
  recentSessions,
  onToggleReminders,
  onPause,
  onResume,
  onSnooze,
  onResetCycle,
  onDismissDue,
  onStartQuickSession,
  onRefreshPermission,
  onOpenSettings,
  onOpenLibrary,
  onUpdateBreakDuration,
}: DashboardViewProps) {
  const statusMeta = (() => {
    switch (snapshot.status) {
      case 'active':
        return { label: 'Active', dot: 'bg-accent' };
      case 'paused':
        return { label: 'Paused', dot: 'bg-warning' };
      case 'snoozed':
        return { label: 'Snoozed', dot: 'bg-accent' };
      case 'due':
        return { label: 'Due now', dot: 'bg-accent' };
      case 'outside-hours':
        return { label: 'Outside hours', dot: 'bg-border-strong' };
      default:
        return { label: 'Off', dot: 'bg-border-strong' };
    }
  })();

  const formattedDate = now.toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const progressPct = Math.round(stats.progress * 100);

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
            {getGreeting(now)}
          </h1>
          <p className="mt-0.5 text-xs text-muted">{formattedDate}</p>
        </div>
        <div className="text-right">
          <div className="text-lg font-medium text-foreground tabular-nums">
            {formatClockWithSeconds(now)}
          </div>
          <div className="flex items-center justify-end gap-1.5 text-[11px] text-muted">
            <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`} aria-hidden="true" />
            <span>{statusMeta.label}</span>
          </div>
        </div>
      </div>

      <PermissionNoticeBanner permission={permission} onRefresh={onRefreshPermission} />
      {snapshot.status === 'due' && (
        <StretchDueBanner
          intervalMinutes={settings.intervalMinutes}
          snoozeMinutes={settings.snoozeMinutes}
          onStartStretch={() => onStartQuickSession()}
          onSnooze={() => onSnooze()}
          onDismiss={onDismissDue}
        />
      )}

      {/* Primary Timer Panel */}
      <Card>
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3.5">
          <div>
            <div className="text-[13px] font-semibold text-foreground">
              Stretch reminder
            </div>
            <div className="mt-0.5 text-xs text-muted">
              Every {settings.intervalMinutes} min
              {settings.workingHours.enabled
                ? ` · ${formatTimeString(settings.workingHours.start)}–${formatTimeString(settings.workingHours.end)}`
                : ''}
            </div>
          </div>
          <Switch
            checked={settings.remindersEnabled}
            onCheckedChange={(checked) => onToggleReminders(checked)}
            aria-label="Enable Stretch Reminder"
          />
        </div>

        <CardContent className="flex flex-col items-center gap-7 p-6 sm:flex-row sm:justify-between sm:px-8">
          <CountdownRing
            progress={snapshot.progress}
            remainingMs={snapshot.remainingMs}
            status={snapshot.status}
            intervalMinutes={settings.intervalMinutes}
          />

          <div className="flex w-full max-w-[280px] flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Button size="lg" onClick={() => onStartQuickSession()} className="w-full">
                Start {settings.breakDurationMinutes}-minute stretch
              </Button>

              {snapshot.status === 'active' || snapshot.status === 'snoozed' ? (
                <Button variant="secondary" size="lg" onClick={onPause} className="w-full">
                  Pause
                </Button>
              ) : snapshot.status === 'paused' ? (
                <Button variant="secondary" size="lg" onClick={onResume} className="w-full">
                  Resume
                </Button>
              ) : null}

              {settings.remindersEnabled && snapshot.status !== 'outside-hours' && (
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" onClick={() => onSnooze()}>
                    Snooze {settings.snoozeMinutes}m
                  </Button>
                  <Button variant="outline" onClick={onResetCycle}>
                    Reset
                  </Button>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
              <span className="text-xs text-muted">Break length</span>
              <div className="flex items-center gap-1">
                {BREAK_DURATION_PRESETS.map((min) => (
                  <button
                    key={min}
                    type="button"
                    onClick={() => onUpdateBreakDuration(min)}
                    className={`h-6 rounded px-2 text-xs font-medium transition-colors tabular-nums ${
                      settings.breakDurationMinutes === min
                        ? 'bg-accent text-accent-foreground'
                        : 'text-muted hover:bg-surface-muted hover:text-foreground'
                    }`}
                  >
                    {min}m
                  </button>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Progress & Recent Sessions */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="text-[13px] font-semibold text-foreground">Today</h2>
            <span className="text-xs text-muted tabular-nums">{progressPct}%</span>
          </div>
          <CardContent className="flex flex-col gap-4 p-4">
            <div className="grid grid-cols-3 divide-x divide-border">
              <div className="pr-3">
                <div className="text-2xl font-semibold text-foreground tabular-nums">
                  {stats.sessionsCompleted}
                  <span className="ml-1 text-xs font-normal text-muted">/ {stats.goal}</span>
                </div>
                <div className="mt-0.5 text-[11px] text-muted">Stretches</div>
              </div>
              <div className="px-3">
                <div className="text-2xl font-semibold text-foreground tabular-nums">
                  {formatDurationSeconds(stats.totalSeconds)}
                </div>
                <div className="mt-0.5 text-[11px] text-muted">Time</div>
              </div>
              <div className="pl-3">
                <div className="text-2xl font-semibold text-foreground tabular-nums">
                  {stats.streakDays}
                </div>
                <div className="mt-0.5 text-[11px] text-muted">
                  {stats.streakDays === 1 ? 'Day streak' : 'Days streak'}
                </div>
              </div>
            </div>

            <div
              className="h-1.5 w-full overflow-hidden rounded-full bg-border"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Daily stretch progress"
            >
              <div
                className="h-full rounded-full bg-accent transition-[width] duration-300"
                style={{ width: `${Math.min(100, progressPct)}%` }}
              />
            </div>

            <div className="flex items-center gap-4 pt-0.5 text-xs">
              <button
                type="button"
                onClick={onOpenLibrary}
                className="font-medium text-accent hover:underline"
              >
                Browse exercises
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                className="text-muted hover:text-foreground hover:underline"
              >
                Schedule settings
              </button>
            </div>
          </CardContent>
        </Card>

        <HistoryStrip sessions={recentSessions} />
      </div>

      <ReliabilityCard />
    </div>
  );
}
