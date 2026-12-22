import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Toaster, toast } from 'sonner';
import { playReminderChime } from '@/core/audio';
import {
  requestNotificationPermission,
  showStretchNotification,
} from '@/core/notifications';
import { resetAllLocalData } from '@/core/storage';
import { computeEffectiveDailyGoal } from '@/core/workingHours';
import { buildRoutineForDuration } from '@/data/exercises';
import { useInstallPrompt } from '@/hooks/useInstallPrompt';
import { useReminder } from '@/hooks/useReminder';
import { useSessions } from '@/hooks/useSessions';
import { useSettings } from '@/hooks/useSettings';
import { useTheme } from '@/hooks/useTheme';
import type { BodyArea, SessionExercise } from '@/types/exercise';
import { TooltipProvider } from '@/components/ui/tooltip';
import { DashboardView } from '@/components/dashboard/DashboardView';
import { AppShell, type NavTab } from '@/components/layout/AppShell';
import { LibraryView } from '@/components/library/LibraryView';
import { SessionView } from '@/components/session/SessionView';
import { SettingsView } from '@/components/settings/SettingsView';

export function App() {
  const { settings, updateSettings, updateWorkingHours, resetSettings } = useSettings();
  const resolvedTheme = useTheme(settings.theme);
  const { canInstall, isInstalled, isOnline, promptInstall } = useInstallPrompt();

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [routine, setRoutine] = useState<SessionExercise[]>([]);
  const [routineTitle, setRoutineTitle] = useState('Quick Stretch');
  const routineSeedRef = useRef(0);

  const effectiveDailyGoal = useMemo(
    () =>
      computeEffectiveDailyGoal(
        settings.dailyGoal,
        settings.autoDailyGoal,
        settings.intervalMinutes,
        settings.workingHours,
      ),
    [
      settings.dailyGoal,
      settings.autoDailyGoal,
      settings.intervalMinutes,
      settings.workingHours,
    ],
  );

  const { sessions, stats, recordSession, clearSessions } = useSessions(effectiveDailyGoal);

  const startQuickSession = useCallback(
    (minutes?: number) => {
      const targetMin = minutes ?? settings.breakDurationMinutes;
      routineSeedRef.current += 1;
      const built = buildRoutineForDuration(targetMin, 'all', routineSeedRef.current);
      setRoutine(built);
      setRoutineTitle(`${targetMin}-min Quick Stretch`);
      setActiveTab('session');
    },
    [settings.breakDurationMinutes],
  );

  const startCustomRoutine = useCallback((items: SessionExercise[], title: string) => {
    setRoutine(items);
    setRoutineTitle(title);
    setActiveTab('session');
  }, []);

  const handleEnableStateChange = useCallback(
    (enabled: boolean) => {
      updateSettings({ remindersEnabled: enabled });
    },
    [updateSettings],
  );

  const {
    snapshot,
    now,
    permission,
    toggleReminders,
    pause,
    resume,
    snooze,
    dismissDue,
    resetCycle,
    completeBreak,
    refreshPermission,
  } = useReminder({
    settings,
    onEnableStateChange: handleEnableStateChange,
    onNotificationClickStart: () => startQuickSession(),
    onReminderDue: ({ intervalMinutes, wasSnooze }) => {
      toast.info('Time to stretch!', {
        description: wasSnooze
          ? 'Your snooze is up — take a quick stretch break.'
          : `You've been working for ${intervalMinutes} ${intervalMinutes === 1 ? 'minute' : 'minutes'}.`,
        action: {
          label: 'Start',
          onClick: () => startQuickSession(),
        },
        duration: 10000,
      });
    },
  });

  // Handle Service Worker notification actions & deep-link ?action=start-stretch / ?action=snooze
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const action = params.get('action');
    if (action === 'start-stretch') {
      startQuickSession();
      params.delete('action');
      const next = params.toString();
      window.history.replaceState({}, '', `${window.location.pathname}${next ? `?${next}` : ''}`);
    } else if (action === 'snooze') {
      snooze(settings.snoozeMinutes);
      toast.message(`Snoozed for ${settings.snoozeMinutes} minutes`);
      params.delete('action');
      const next = params.toString();
      window.history.replaceState({}, '', `${window.location.pathname}${next ? `?${next}` : ''}`);
    }
  }, [settings.snoozeMinutes, snooze, startQuickSession]);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const onMessage = (event: MessageEvent) => {
      const data = event.data as { type?: string } | undefined;
      if (!data?.type) return;
      if (data.type === 'START_STRETCH_SESSION') {
        startQuickSession();
      } else if (data.type === 'SNOOZE_REMINDER') {
        snooze(settings.snoozeMinutes);
        toast.message(`Snoozed for ${settings.snoozeMinutes} minutes`);
      }
    };
    navigator.serviceWorker.addEventListener('message', onMessage);
    return () => {
      navigator.serviceWorker.removeEventListener('message', onMessage);
    };
  }, [settings.snoozeMinutes, snooze, startQuickSession]);

  const handleToggleReminders = async (enable: boolean) => {
    const res = await toggleReminders(enable);
    if (enable) {
      if (res.ok) {
        toast.success('Stretch reminders enabled', {
          description: `You'll be reminded every ${settings.intervalMinutes} ${settings.intervalMinutes === 1 ? 'minute' : 'minutes'} while active.`,
        });
      } else if (res.reason === 'unsupported') {
        toast.error('Notifications unavailable', {
          description: 'Your browser does not support desktop notifications.',
        });
      } else if (res.reason === 'denied') {
        toast.error('Notification permission denied', {
          description: 'Allow notifications in your browser site settings to receive desktop alerts.',
        });
      } else {
        toast.message('Notification permission dismissed', {
          description: 'Enable reminders again whenever you are ready.',
        });
      }
    } else {
      toast.message('Stretch reminders disabled', {
        description: 'Scheduled timers have been cleared.',
      });
    }
  };

  const handleTestNotification = async () => {
    const perm = await requestNotificationPermission();
    refreshPermission();
    if (perm !== 'granted') {
      toast.error(
        perm === 'unsupported'
          ? 'Desktop notifications are not supported in this browser.'
          : 'Allow notifications in browser settings to send a test alert.',
      );
      return;
    }

    await playReminderChime(settings.soundEnabled);
    const result = await showStretchNotification(
      {
        title: 'Time to stretch! 🧘',
        body: `Test reminder: notifications are working (${settings.intervalMinutes}-min interval).`,
        tag: 'stretch-reminder-test',
        isTest: true,
      },
      () => startQuickSession(),
    );

    if (result.sent) {
      toast.success('Test notification sent');
    } else {
      toast.error('Could not display notification');
    }
  };

  const handleToggleTheme = () => {
    updateSettings({ theme: resolvedTheme === 'dark' ? 'light' : 'dark' });
  };

  const handleInstall = async () => {
    const outcome = await promptInstall();
    if (outcome === 'accepted') {
      toast.success('Stretch Reminder installed');
    }
  };

  const handleCompleteSession = async (result: {
    durationSec: number;
    exerciseIds: string[];
    exerciseNames: string[];
    bodyAreas: BodyArea[];
    skippedCount: number;
  }) => {
    await recordSession(result);
    completeBreak();
    toast.success('Stretch session saved');
  };

  const handleClearHistory = async () => {
    await clearSessions();
    toast.message('Session history cleared');
  };

  const handleResetAll = async () => {
    await resetAllLocalData();
    resetSettings();
    await clearSessions();
    setRoutine([]);
    setActiveTab('dashboard');
    toast.message('All local data reset');
  };

  return (
    <TooltipProvider>
      <AppShell
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        resolvedTheme={resolvedTheme}
        onToggleTheme={handleToggleTheme}
        canInstall={canInstall}
        onInstall={handleInstall}
        isOnline={isOnline}
        hasActiveSession={routine.length > 0 && activeTab !== 'session'}
        reminderDue={snapshot.status === 'due'}
      >
        {activeTab === 'dashboard' && (
          <DashboardView
            now={now}
            settings={settings}
            snapshot={snapshot}
            permission={permission}
            stats={stats}
            recentSessions={sessions}
            onToggleReminders={handleToggleReminders}
            onPause={() => {
              pause();
              toast.message('Reminder paused');
            }}
            onResume={() => {
              resume();
              toast.message('Reminder resumed');
            }}
            onSnooze={(min) => {
              const duration = min ?? settings.snoozeMinutes;
              snooze(duration);
              toast.message(`Snoozed for ${duration} minutes`);
            }}
            onResetCycle={() => {
              resetCycle();
              toast.message('Countdown reset');
            }}
            onDismissDue={() => {
              dismissDue();
              toast.message('Reminder dismissed — next cycle started');
            }}
            onStartQuickSession={startQuickSession}
            onRefreshPermission={refreshPermission}
            onOpenSettings={() => setActiveTab('settings')}
            onOpenLibrary={() => setActiveTab('library')}
            onUpdateBreakDuration={(min) => updateSettings({ breakDurationMinutes: min })}
          />
        )}

        {activeTab === 'library' && (
          <LibraryView
            breakDurationMinutes={settings.breakDurationMinutes}
            onStartRoutine={startCustomRoutine}
          />
        )}

        {activeTab === 'session' && (
          <SessionView
            items={routine}
            title={routineTitle}
            soundEnabled={settings.soundEnabled}
            breakDurationMinutes={settings.breakDurationMinutes}
            onRebuildDuration={(min) => {
              updateSettings({ breakDurationMinutes: min });
              startQuickSession(min);
            }}
            onComplete={handleCompleteSession}
            onExit={() => {
              setRoutine([]);
              setActiveTab('dashboard');
            }}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            permission={permission}
            canInstall={canInstall}
            isInstalled={isInstalled}
            onUpdateSettings={updateSettings}
            onUpdateWorkingHours={updateWorkingHours}
            onToggleReminders={handleToggleReminders}
            onTestNotification={handleTestNotification}
            onRefreshPermission={refreshPermission}
            onInstall={handleInstall}
            onClearHistory={handleClearHistory}
            onResetAll={handleResetAll}
          />
        )}
      </AppShell>

      <Toaster
        position="bottom-right"
        theme={resolvedTheme}
        toastOptions={{
          style: {
            borderRadius: '8px',
            border: '1px solid var(--border)',
            background: 'var(--surface)',
            color: 'var(--foreground)',
            boxShadow: 'var(--flyout-shadow)',
            fontSize: '13px',
            padding: '10px 14px',
          },
        }}
      />
    </TooltipProvider>
  );
}

export default App;
