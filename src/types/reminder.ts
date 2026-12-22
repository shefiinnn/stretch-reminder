export type NotificationPermissionState =
  | NotificationPermission
  | 'unsupported';

export type ReminderStatus =
  | 'disabled'
  | 'active'
  | 'paused'
  | 'snoozed'
  | 'outside-hours'
  | 'due';

export interface PersistedSchedulerState {
  status: ReminderStatus;
  cycleStartedAt: number | null;
  cycleDurationMs: number;
  nextReminderAt: number | null;
  pausedRemainingMs: number | null;
  lastNotifiedForTarget: number | null;
  lastNotifiedAt: number | null;
  snoozeCount: number;
  dueSince: number | null;
}

export interface SchedulerSnapshot extends PersistedSchedulerState {
  remainingMs: number;
  progress: number; // 0 to 1 elapsed
  isRunning: boolean;
  nextWindowStartAt: number | null;
}
