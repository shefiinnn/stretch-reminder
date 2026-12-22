import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getNotificationPermission,
  isNotificationSupported,
  requestNotificationPermission,
} from '@/core/notifications';
import { ReminderScheduler } from '@/core/scheduler';
import type { NotificationPermissionState, SchedulerSnapshot } from '@/types/reminder';
import type { ReminderSettings } from '@/types/settings';

interface UseReminderOptions {
  settings: ReminderSettings;
  onEnableStateChange: (enabled: boolean) => void;
  onNotificationClickStart?: () => void;
  onReminderDue?: (info: { intervalMinutes: number; wasSnooze: boolean }) => void;
}

export function useReminder({
  settings,
  onEnableStateChange,
  onNotificationClickStart,
  onReminderDue,
}: UseReminderOptions) {
  const schedulerRef = useRef<ReminderScheduler | null>(null);
  const [permission, setPermission] = useState<NotificationPermissionState>(() =>
    getNotificationPermission(),
  );
  const [now, setNow] = useState<Date>(() => new Date());

  const callbacksRef = useRef({ onNotificationClickStart, onReminderDue });
  callbacksRef.current = { onNotificationClickStart, onReminderDue };

  if (!schedulerRef.current) {
    schedulerRef.current = new ReminderScheduler(settings, {
      onDueNotificationClick: () => callbacksRef.current.onNotificationClickStart?.(),
      onReminderDue: (info) => callbacksRef.current.onReminderDue?.(info),
    });
  }

  const [snapshot, setSnapshot] = useState<SchedulerSnapshot>(() =>
    schedulerRef.current!.getSnapshot(),
  );

  // Sync scheduler subscription and lifecycle
  useEffect(() => {
    const scheduler = schedulerRef.current!;
    scheduler.setCallbacks({
      onDueNotificationClick: () => callbacksRef.current.onNotificationClickStart?.(),
      onReminderDue: (info) => callbacksRef.current.onReminderDue?.(info),
    });
    const unsubscribe = scheduler.subscribe(setSnapshot);
    return () => {
      unsubscribe();
    };
  }, []);

  // Push setting changes into scheduler
  useEffect(() => {
    schedulerRef.current?.updateSettings(settings);
  }, [settings]);

  // 1-second UI clock + countdown refresh (display only; scheduling lives in ReminderScheduler)
  useEffect(() => {
    const id = window.setInterval(() => {
      const current = new Date();
      setNow(current);
      if (schedulerRef.current) {
        setSnapshot(schedulerRef.current.getSnapshot(current.getTime()));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Refresh permission status when returning to tab (in case user updated browser settings)
  useEffect(() => {
    const refreshPermission = () => {
      setPermission(getNotificationPermission());
    };
    document.addEventListener('visibilitychange', refreshPermission);
    window.addEventListener('focus', refreshPermission);
    return () => {
      document.removeEventListener('visibilitychange', refreshPermission);
      window.removeEventListener('focus', refreshPermission);
    };
  }, []);

  // Dispose scheduler cleanly on unmount
  useEffect(() => {
    return () => {
      schedulerRef.current?.dispose();
    };
  }, []);

  const toggleReminders = useCallback(
    async (enable: boolean): Promise<{ ok: boolean; reason?: 'unsupported' | 'denied' | 'dismissed' }> => {
      const scheduler = schedulerRef.current;
      if (!scheduler) return { ok: false };

      if (!enable) {
        scheduler.disable();
        onEnableStateChange(false);
        return { ok: true };
      }

      if (!isNotificationSupported()) {
        setPermission('unsupported');
        onEnableStateChange(false);
        return { ok: false, reason: 'unsupported' };
      }

      const result = await requestNotificationPermission();
      setPermission(result);

      if (result === 'granted') {
        onEnableStateChange(true);
        scheduler.enable();
        return { ok: true };
      }

      onEnableStateChange(false);
      scheduler.disable();
      return { ok: false, reason: result === 'denied' ? 'denied' : 'dismissed' };
    },
    [onEnableStateChange],
  );

  const pause = useCallback(() => schedulerRef.current?.pause(), []);
  const resume = useCallback(() => schedulerRef.current?.resume(), []);
  const snooze = useCallback(
    (minutes?: number) => schedulerRef.current?.snooze(minutes),
    [],
  );
  const dismissDue = useCallback(() => schedulerRef.current?.dismissDue(), []);
  const resetCycle = useCallback(() => schedulerRef.current?.startFreshCycle(), []);
  const completeBreak = useCallback(() => schedulerRef.current?.completeBreak(), []);

  return {
    snapshot,
    now,
    permission,
    notificationSupported: isNotificationSupported(),
    toggleReminders,
    pause,
    resume,
    snooze,
    dismissDue,
    resetCycle,
    completeBreak,
    refreshPermission: () => setPermission(getNotificationPermission()),
  };
}
