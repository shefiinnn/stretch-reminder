import type { PersistedSchedulerState, SchedulerSnapshot } from '@/types/reminder';
import type { ReminderSettings } from '@/types/settings';
import { playReminderChime } from './audio';
import {
  buildStretchNotificationPayload,
  closeStretchNotifications,
  showStretchNotification,
} from './notifications';
import { loadSchedulerState, saveSchedulerState } from './storage';
import { getNextWorkingWindowStart, isWithinWorkingHours } from './workingHours';

// Single-shot timeout capped at 60s so laptop sleep, clock drift, and tab throttling
// self-correct quickly without relying on setInterval.
const MAX_TIMEOUT_MS = 60_000;

export interface SchedulerCallbacks {
  onDueNotificationClick?: () => void;
  onReminderDue?: (info: { intervalMinutes: number; wasSnooze: boolean }) => void;
}

type Listener = (snapshot: SchedulerSnapshot) => void;

export class ReminderScheduler {
  private settings: ReminderSettings;
  private state: PersistedSchedulerState;
  private timeoutId: number | null = null;
  private listeners = new Set<Listener>();
  private callbacks: SchedulerCallbacks;
  private notifying = false;
  private attached = false;

  constructor(initialSettings: ReminderSettings, callbacks: SchedulerCallbacks = {}) {
    this.settings = initialSettings;
    this.callbacks = callbacks;

    const restored = loadSchedulerState();
    this.state = restored ?? this.createDisabledState(initialSettings.intervalMinutes);
    this.reconcileOnInit();
    this.attachEnvironmentListeners();
  }

  private createDisabledState(intervalMinutes: number): PersistedSchedulerState {
    return {
      status: 'disabled',
      cycleStartedAt: null,
      cycleDurationMs: intervalMinutes * 60_000,
      nextReminderAt: null,
      pausedRemainingMs: null,
      lastNotifiedForTarget: null,
      lastNotifiedAt: null,
      snoozeCount: 0,
      dueSince: null,
    };
  }

  private handleEnvironmentWake = (): void => {
    if (this.state.status === 'disabled' || this.state.status === 'paused') return;
    this.evaluateNow();
  };

  private attachEnvironmentListeners(): void {
    if (this.attached || typeof window === 'undefined') return;
    this.attached = true;
    document.addEventListener('visibilitychange', this.handleEnvironmentWake);
    window.addEventListener('focus', this.handleEnvironmentWake);
    window.addEventListener('pageshow', this.handleEnvironmentWake);
  }

  public dispose(): void {
    this.clearTimer();
    if (this.attached && typeof window !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleEnvironmentWake);
      window.removeEventListener('focus', this.handleEnvironmentWake);
      window.removeEventListener('pageshow', this.handleEnvironmentWake);
      this.attached = false;
    }
    this.listeners.clear();
  }

  public setCallbacks(callbacks: SchedulerCallbacks): void {
    this.callbacks = callbacks;
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private clearTimer(): void {
    if (this.timeoutId !== null) {
      window.clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }

  private persistAndEmit(): void {
    saveSchedulerState(this.state);
    const snap = this.getSnapshot();
    this.listeners.forEach((l) => l(snap));
  }

  private reconcileOnInit(): void {
    if (!this.settings.remindersEnabled) {
      this.state = this.createDisabledState(this.settings.intervalMinutes);
      saveSchedulerState(this.state);
      return;
    }

    const now = Date.now();
    if (this.state.status === 'disabled') {
      this.startFreshCycle(now);
      return;
    }

    if (this.state.status === 'paused') {
      this.persistAndEmit();
      return;
    }

    if (this.state.status === 'due') {
      this.persistAndEmit();
      return;
    }

    this.evaluateNow();
  }

  public getSnapshot(now: number = Date.now()): SchedulerSnapshot {
    const duration = Math.max(1000, this.state.cycleDurationMs || this.settings.intervalMinutes * 60_000);

    let remainingMs = duration;
    let progress = 0;
    let nextWindowStartAt: number | null = null;

    if (this.state.status === 'disabled') {
      remainingMs = this.settings.intervalMinutes * 60_000;
      progress = 0;
    } else if (this.state.status === 'paused') {
      remainingMs = Math.max(0, this.state.pausedRemainingMs ?? duration);
      progress = Math.min(1, Math.max(0, 1 - remainingMs / duration));
    } else if (this.state.status === 'due') {
      remainingMs = 0;
      progress = 1;
    } else if (this.state.status === 'outside-hours') {
      nextWindowStartAt = getNextWorkingWindowStart(now, this.settings.workingHours);
      remainingMs = nextWindowStartAt ? Math.max(0, nextWindowStartAt - now) : 0;
      progress = 0;
    } else if (this.state.nextReminderAt !== null) {
      remainingMs = Math.max(0, this.state.nextReminderAt - now);
      progress = Math.min(1, Math.max(0, 1 - remainingMs / duration));
    }

    return {
      ...this.state,
      remainingMs,
      progress,
      isRunning: this.state.status === 'active' || this.state.status === 'snoozed',
      nextWindowStartAt,
    };
  }

  public updateSettings(next: ReminderSettings): void {
    const prev = this.settings;
    this.settings = next;

    if (!next.remindersEnabled) {
      this.disable();
      return;
    }

    const enabledChanged = !prev.remindersEnabled && next.remindersEnabled;
    const intervalChanged = prev.intervalMinutes !== next.intervalMinutes;
    const workingHoursChanged =
      prev.workingHours.enabled !== next.workingHours.enabled ||
      prev.workingHours.start !== next.workingHours.start ||
      prev.workingHours.end !== next.workingHours.end ||
      prev.workingHours.activeDays.join(',') !== next.workingHours.activeDays.join(',');

    if (enabledChanged) {
      this.startFreshCycle();
      return;
    }

    if (intervalChanged && this.state.status !== 'snoozed') {
      const durationMs = next.intervalMinutes * 60_000;
      if (this.state.status === 'paused') {
        this.state = {
          ...this.state,
          cycleDurationMs: durationMs,
          pausedRemainingMs: Math.min(durationMs, this.state.pausedRemainingMs ?? durationMs),
        };
        this.persistAndEmit();
        return;
      }
      this.startFreshCycle();
      return;
    }

    if (workingHoursChanged) {
      this.evaluateNow();
      return;
    }

    this.persistAndEmit();
  }

  public enable(): void {
    this.settings = { ...this.settings, remindersEnabled: true };
    this.startFreshCycle();
  }

  public disable(): void {
    this.clearTimer();
    this.settings = { ...this.settings, remindersEnabled: false };
    this.state = this.createDisabledState(this.settings.intervalMinutes);
    void closeStretchNotifications();
    this.persistAndEmit();
  }

  public startFreshCycle(now: number = Date.now()): void {
    this.clearTimer();
    if (!this.settings.remindersEnabled) {
      this.disable();
      return;
    }

    const durationMs = this.settings.intervalMinutes * 60_000;
    if (!isWithinWorkingHours(now, this.settings.workingHours)) {
      const nextStart = getNextWorkingWindowStart(now, this.settings.workingHours);
      this.state = {
        ...this.state,
        status: 'outside-hours',
        cycleStartedAt: null,
        cycleDurationMs: durationMs,
        nextReminderAt: nextStart,
        pausedRemainingMs: null,
        snoozeCount: 0,
        dueSince: null,
      };
      this.persistAndEmit();
      this.armTimer();
      return;
    }

    this.state = {
      ...this.state,
      status: 'active',
      cycleStartedAt: now,
      cycleDurationMs: durationMs,
      nextReminderAt: now + durationMs,
      pausedRemainingMs: null,
      snoozeCount: 0,
      dueSince: null,
    };
    void closeStretchNotifications();
    this.persistAndEmit();
    this.armTimer();
  }

  public pause(): void {
    if (this.state.status !== 'active' && this.state.status !== 'snoozed') return;
    this.clearTimer();
    const now = Date.now();
    const remaining = this.state.nextReminderAt
      ? Math.max(1000, this.state.nextReminderAt - now)
      : this.state.cycleDurationMs;
    this.state = {
      ...this.state,
      status: 'paused',
      nextReminderAt: null,
      pausedRemainingMs: remaining,
    };
    this.persistAndEmit();
  }

  public resume(): void {
    if (this.state.status !== 'paused' || !this.settings.remindersEnabled) return;
    const now = Date.now();
    if (!isWithinWorkingHours(now, this.settings.workingHours)) {
      this.startFreshCycle(now);
      return;
    }
    const remaining = Math.max(1000, this.state.pausedRemainingMs ?? this.state.cycleDurationMs);
    this.state = {
      ...this.state,
      status: 'active',
      cycleStartedAt: now - (this.state.cycleDurationMs - remaining),
      nextReminderAt: now + remaining,
      pausedRemainingMs: null,
      dueSince: null,
    };
    this.persistAndEmit();
    this.armTimer();
  }

  public snooze(minutes: number = this.settings.snoozeMinutes): void {
    if (!this.settings.remindersEnabled) return;
    this.clearTimer();
    const now = Date.now();
    const durationMs = Math.max(1, minutes) * 60_000;
    this.state = {
      ...this.state,
      status: 'snoozed',
      cycleStartedAt: now,
      cycleDurationMs: durationMs,
      nextReminderAt: now + durationMs,
      pausedRemainingMs: null,
      snoozeCount: this.state.snoozeCount + 1,
      dueSince: null,
    };
    void closeStretchNotifications();
    this.persistAndEmit();
    this.armTimer();
  }

  public dismissDue(): void {
    if (!this.settings.remindersEnabled) return;
    this.startFreshCycle();
  }

  public completeBreak(): void {
    if (!this.settings.remindersEnabled) {
      void closeStretchNotifications();
      return;
    }
    this.startFreshCycle();
  }

  private armTimer(): void {
    this.clearTimer();
    if (!this.settings.remindersEnabled) return;
    if (this.state.status === 'disabled' || this.state.status === 'paused' || this.state.status === 'due') {
      return;
    }
    if (this.state.nextReminderAt === null) return;

    const now = Date.now();
    const delta = this.state.nextReminderAt - now;
    const delay = delta <= 0 ? 50 : Math.min(delta, MAX_TIMEOUT_MS);

    this.timeoutId = window.setTimeout(() => {
      this.timeoutId = null;
      this.evaluateNow();
    }, delay);
  }

  private evaluateNow(): void {
    this.clearTimer();
    if (!this.settings.remindersEnabled) {
      this.disable();
      return;
    }
    if (this.state.status === 'paused' || this.state.status === 'disabled' || this.state.status === 'due') {
      return;
    }

    const now = Date.now();
    const inHours = isWithinWorkingHours(now, this.settings.workingHours);

    if (!inHours) {
      const nextStart = getNextWorkingWindowStart(now, this.settings.workingHours);
      this.state = {
        ...this.state,
        status: 'outside-hours',
        nextReminderAt: nextStart,
        pausedRemainingMs: null,
      };
      this.persistAndEmit();
      this.armTimer();
      return;
    }

    if (this.state.status === 'outside-hours') {
      this.startFreshCycle(now);
      return;
    }

    if (this.state.nextReminderAt !== null && now >= this.state.nextReminderAt) {
      const target = this.state.nextReminderAt;
      const wasSnooze = this.state.status === 'snoozed';
      const persisted = loadSchedulerState();
      const alreadyNotified =
        this.state.lastNotifiedForTarget === target ||
        persisted?.lastNotifiedForTarget === target;

      this.state = {
        ...this.state,
        status: 'due',
        dueSince: now,
        lastNotifiedForTarget: target,
        lastNotifiedAt: alreadyNotified
          ? (persisted?.lastNotifiedAt ?? this.state.lastNotifiedAt)
          : now,
      };
      this.persistAndEmit();

      if (!alreadyNotified && !this.notifying) {
        void this.dispatchDueNotification(wasSnooze);
      }
      return;
    }

    this.armTimer();
  }

  private async dispatchDueNotification(wasSnooze: boolean): Promise<void> {
    this.notifying = true;
    try {
      const payload = buildStretchNotificationPayload(
        this.settings.intervalMinutes,
        wasSnooze ? this.settings.snoozeMinutes : undefined,
      );
      this.callbacks.onReminderDue?.({
        intervalMinutes: this.settings.intervalMinutes,
        wasSnooze,
      });
      await Promise.allSettled([
        playReminderChime(this.settings.soundEnabled),
        showStretchNotification(payload, () => {
          this.callbacks.onDueNotificationClick?.();
        }),
      ]);
    } finally {
      this.notifying = false;
    }
  }
}
