import { useEffect, useState } from 'react';
import { computeEffectiveDailyGoal } from '@/core/workingHours';
import {
  BREAK_DURATION_PRESETS,
  DAY_LABELS,
  INTERVAL_PRESETS,
  SNOOZE_PRESETS,
  type ReminderSettings,
  type ThemeMode,
} from '@/types/settings';
import type { NotificationPermissionState } from '@/types/reminder';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { PermissionNoticeBanner } from '@/components/layout/StatusBanner';
import { ReliabilityCard } from '@/components/dashboard/ReliabilityCard';

interface SettingsViewProps {
  settings: ReminderSettings;
  permission: NotificationPermissionState;
  canInstall: boolean;
  isInstalled: boolean;
  onUpdateSettings: (patch: Partial<ReminderSettings>) => void;
  onUpdateWorkingHours: (patch: Partial<ReminderSettings['workingHours']>) => void;
  onToggleReminders: (enabled: boolean) => void;
  onTestNotification: () => void;
  onRefreshPermission: () => void;
  onInstall: () => void;
  onClearHistory: () => void;
  onResetAll: () => void;
}

export function SettingsView({
  settings,
  permission,
  canInstall,
  isInstalled,
  onUpdateSettings,
  onUpdateWorkingHours,
  onToggleReminders,
  onTestNotification,
  onRefreshPermission,
  onInstall,
  onClearHistory,
  onResetAll,
}: SettingsViewProps) {
  const [customInterval, setCustomInterval] = useState(String(settings.intervalMinutes));
  const [customBreak, setCustomBreak] = useState(String(settings.breakDurationMinutes));
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setCustomInterval(String(settings.intervalMinutes));
  }, [settings.intervalMinutes]);

  useEffect(() => {
    setCustomBreak(String(settings.breakDurationMinutes));
  }, [settings.breakDurationMinutes]);

  const effectiveGoal = computeEffectiveDailyGoal(
    settings.dailyGoal,
    settings.autoDailyGoal,
    settings.intervalMinutes,
    settings.workingHours,
  );

  const applyCustomInterval = () => {
    const val = Math.round(Number(customInterval));
    if (Number.isFinite(val) && val >= 1 && val <= 240) {
      onUpdateSettings({ intervalMinutes: val });
    } else {
      setCustomInterval(String(settings.intervalMinutes));
    }
  };

  const applyCustomBreak = () => {
    const val = Math.round(Number(customBreak));
    if (Number.isFinite(val) && val >= 1 && val <= 30) {
      onUpdateSettings({ breakDurationMinutes: val });
    } else {
      setCustomBreak(String(settings.breakDurationMinutes));
    }
  };

  const toggleDay = (day: number) => {
    const exists = settings.workingHours.activeDays.includes(day);
    const next = exists
      ? settings.workingHours.activeDays.filter((d) => d !== day)
      : [...settings.workingHours.activeDays, day];
    if (next.length === 0) return;
    onUpdateWorkingHours({ activeDays: next });
  };

  const themeOptions: Array<{ value: ThemeMode; label: string }> = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'system', label: 'System' },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
          Settings
        </h1>
        <p className="mt-0.5 text-xs text-muted">
          Saved locally in this browser.
        </p>
      </div>

      <PermissionNoticeBanner permission={permission} onRefresh={onRefreshPermission} />

      {/* Schedule Section */}
      <section className="flex flex-col gap-2">
        <h2 className="text-xs font-semibold text-muted">Schedule</h2>
        <Card className="divide-y divide-border">
          {/* Enable */}
          <div className="flex items-center justify-between gap-4 px-4 py-3.5">
            <div>
              <Label htmlFor="settings-reminders-toggle" className="text-[13px]">
                Stretch reminders
              </Label>
              <p className="mt-0.5 text-xs text-muted">
                Notification permission: <span className="capitalize">{permission}</span>
              </p>
            </div>
            <Switch
              id="settings-reminders-toggle"
              checked={settings.remindersEnabled}
              onCheckedChange={(checked) => onToggleReminders(checked)}
            />
          </div>

          {/* Interval */}
          <div className="flex flex-col gap-3 px-4 py-3.5">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <Label className="text-[13px]">Reminder interval</Label>
                <p className="mt-0.5 text-xs text-muted">1 to 240 minutes</p>
              </div>
              <div className="flex items-center gap-1.5">
                <Input
                  type="number"
                  min={1}
                  max={240}
                  value={customInterval}
                  onChange={(e) => setCustomInterval(e.target.value)}
                  onBlur={applyCustomInterval}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') applyCustomInterval();
                  }}
                  aria-label="Custom reminder interval in minutes"
                  className="w-20 tabular-nums"
                />
                <span className="text-xs text-muted">min</span>
                <Button variant="secondary" size="sm" onClick={applyCustomInterval}>
                  Apply
                </Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {INTERVAL_PRESETS.map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ intervalMinutes: min });
                    setCustomInterval(String(min));
                  }}
                  className={`h-7 rounded-md border px-2.5 text-xs font-medium transition-colors tabular-nums ${
                    settings.intervalMinutes === min
                      ? 'border-accent bg-accent text-accent-foreground'
                      : 'border-border bg-transparent text-foreground hover:bg-surface-muted'
                  }`}
                >
                  {min}m
                </button>
              ))}
            </div>
          </div>

          {/* Break duration */}
          <div className="flex flex-col gap-3 px-4 py-3.5">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <Label className="text-[13px]">Break duration</Label>
                <p className="mt-0.5 text-xs text-muted">1 to 30 minutes</p>
              </div>
              <div className="flex items-center gap-1.5">
                <Input
                  type="number"
                  min={1}
                  max={30}
                  value={customBreak}
                  onChange={(e) => setCustomBreak(e.target.value)}
                  onBlur={applyCustomBreak}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') applyCustomBreak();
                  }}
                  aria-label="Custom break duration in minutes"
                  className="w-20 tabular-nums"
                />
                <span className="text-xs text-muted">min</span>
                <Button variant="secondary" size="sm" onClick={applyCustomBreak}>
                  Apply
                </Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {BREAK_DURATION_PRESETS.map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ breakDurationMinutes: min });
                    setCustomBreak(String(min));
                  }}
                  className={`h-7 rounded-md border px-2.5 text-xs font-medium transition-colors tabular-nums ${
                    settings.breakDurationMinutes === min
                      ? 'border-accent bg-accent text-accent-foreground'
                      : 'border-border bg-transparent text-foreground hover:bg-surface-muted'
                  }`}
                >
                  {min}m
                </button>
              ))}
            </div>
          </div>

          {/* Snooze */}
          <div className="flex flex-col justify-between gap-2.5 px-4 py-3.5 sm:flex-row sm:items-center">
            <Label className="text-[13px]">Snooze duration</Label>
            <div className="flex items-center gap-1.5">
              {SNOOZE_PRESETS.map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => onUpdateSettings({ snoozeMinutes: min })}
                  className={`h-7 rounded-md border px-3 text-xs font-medium transition-colors tabular-nums ${
                    settings.snoozeMinutes === min
                      ? 'border-accent bg-accent text-accent-foreground'
                      : 'border-border bg-transparent text-foreground hover:bg-surface-muted'
                  }`}
                >
                  {min} min
                </button>
              ))}
            </div>
          </div>

          {/* Daily goal */}
          <div className="flex flex-col gap-3 px-4 py-3.5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <Label htmlFor="auto-goal-toggle" className="text-[13px]">
                  Auto-calculate daily goal
                </Label>
                <p className="mt-0.5 text-xs text-muted">
                  From working hours and interval ({effectiveGoal} per day)
                </p>
              </div>
              <Switch
                id="auto-goal-toggle"
                checked={settings.autoDailyGoal}
                onCheckedChange={(checked) => onUpdateSettings({ autoDailyGoal: checked })}
              />
            </div>

            {!settings.autoDailyGoal && (
              <div className="flex items-center justify-between gap-4">
                <Label htmlFor="daily-goal-input" className="text-xs font-normal text-muted">
                  Daily target
                </Label>
                <div className="flex items-center gap-1.5">
                  <Input
                    id="daily-goal-input"
                    type="number"
                    min={1}
                    max={48}
                    value={settings.dailyGoal}
                    onChange={(e) => {
                      const v = Math.round(Number(e.target.value));
                      if (Number.isFinite(v) && v >= 1 && v <= 48) {
                        onUpdateSettings({ dailyGoal: v });
                      }
                    }}
                    className="w-20 tabular-nums"
                  />
                  <span className="text-xs text-muted">per day</span>
                </div>
              </div>
            )}
          </div>
        </Card>
      </section>

      {/* Working Hours Section */}
      <section className="flex flex-col gap-2">
        <h2 className="text-xs font-semibold text-muted">Working hours</h2>
        <Card className="divide-y divide-border">
          <div className="flex items-center justify-between gap-4 px-4 py-3.5">
            <div>
              <Label htmlFor="working-hours-toggle" className="text-[13px]">
                Limit reminders to working hours
              </Label>
              <p className="mt-0.5 text-xs text-muted">
                Pause notifications outside your active schedule
              </p>
            </div>
            <Switch
              id="working-hours-toggle"
              checked={settings.workingHours.enabled}
              onCheckedChange={(checked) => onUpdateWorkingHours({ enabled: checked })}
            />
          </div>

          {settings.workingHours.enabled && (
            <>
              <div className="grid grid-cols-1 gap-3 px-4 py-3.5 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="work-start" className="text-xs text-muted">
                    Start
                  </Label>
                  <Input
                    id="work-start"
                    type="time"
                    value={settings.workingHours.start}
                    onChange={(e) => onUpdateWorkingHours({ start: e.target.value })}
                    className="tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="work-end" className="text-xs text-muted">
                    End
                  </Label>
                  <Input
                    id="work-end"
                    type="time"
                    value={settings.workingHours.end}
                    onChange={(e) => onUpdateWorkingHours({ end: e.target.value })}
                    className="tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-col justify-between gap-2.5 px-4 py-3.5 sm:flex-row sm:items-center">
                <Label className="text-[13px]">Active days</Label>
                <div className="flex flex-wrap gap-1">
                  {DAY_LABELS.map((day) => {
                    const active = settings.workingHours.activeDays.includes(day.value);
                    return (
                      <button
                        key={day.value}
                        type="button"
                        onClick={() => toggleDay(day.value)}
                        aria-label={day.full}
                        className={`h-7 min-w-[38px] rounded-md border px-2 text-xs font-medium transition-colors ${
                          active
                            ? 'border-accent bg-accent text-accent-foreground'
                            : 'border-border bg-transparent text-muted hover:bg-surface-muted'
                        }`}
                      >
                        {day.short}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </Card>
      </section>

      {/* Alerts & Appearance */}
      <section className="flex flex-col gap-2">
        <h2 className="text-xs font-semibold text-muted">Alerts and appearance</h2>
        <Card className="divide-y divide-border">
          <div className="flex items-center justify-between gap-4 px-4 py-3.5">
            <div>
              <Label htmlFor="sound-toggle" className="text-[13px]">
                Notification sound
              </Label>
              <p className="mt-0.5 text-xs text-muted">
                Play a short chime when a break is due
              </p>
            </div>
            <Switch
              id="sound-toggle"
              checked={settings.soundEnabled}
              onCheckedChange={(checked) => onUpdateSettings({ soundEnabled: checked })}
            />
          </div>

          <div className="flex items-center justify-between gap-4 px-4 py-3.5">
            <div>
              <div className="text-[13px] font-medium text-foreground">Test notification</div>
              <p className="mt-0.5 text-xs text-muted">Send a sample desktop alert</p>
            </div>
            <Button size="sm" variant="secondary" onClick={onTestNotification}>
              Send test
            </Button>
          </div>

          <div className="flex flex-col justify-between gap-2.5 px-4 py-3.5 sm:flex-row sm:items-center">
            <Label className="text-[13px]">Theme</Label>
            <div className="inline-flex w-fit rounded-md border border-border bg-surface-muted p-0.5">
              {themeOptions.map(({ value, label }) => {
                const active = settings.theme === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => onUpdateSettings({ theme: value })}
                    className={`rounded px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-surface text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                        : 'text-muted hover:text-foreground'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </Card>
      </section>

      {/* App & Data */}
      <section className="flex flex-col gap-2">
        <h2 className="text-xs font-semibold text-muted">App and data</h2>
        <Card className="divide-y divide-border">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
            <div>
              <div className="text-[13px] font-medium text-foreground">
                {isInstalled ? 'Installed app' : 'Install as app'}
              </div>
              <p className="mt-0.5 text-xs text-muted">
                {isInstalled
                  ? 'Running in standalone mode with offline support'
                  : canInstall
                    ? 'Open in its own window and pin to your taskbar'
                    : 'Edge or Chrome menu → Apps → Install this site as an app'}
              </p>
            </div>
            {canInstall && (
              <Button size="sm" onClick={onInstall}>
                Install
              </Button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
            <div>
              <div className="text-[13px] font-medium text-foreground">Local data</div>
              <p className="mt-0.5 text-xs text-muted">
                Clears saved sessions or resets all settings
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={onClearHistory}>
                Clear history
              </Button>
              {!confirmReset ? (
                <Button variant="danger" size="sm" onClick={() => setConfirmReset(true)}>
                  Reset all
                </Button>
              ) : (
                <>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      onResetAll();
                      setConfirmReset(false);
                    }}
                  >
                    Confirm
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setConfirmReset(false)}>
                    Cancel
                  </Button>
                </>
              )}
            </div>
          </div>
        </Card>
      </section>

      <ReliabilityCard />
    </div>
  );
}
