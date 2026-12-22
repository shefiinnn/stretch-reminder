import { useCallback, useEffect, useState } from 'react';
import { loadSettings, sanitizeSettings, saveSettings } from '@/core/storage';
import { DEFAULT_SETTINGS, type ReminderSettings } from '@/types/settings';

export function useSettings() {
  const [settings, setSettings] = useState<ReminderSettings>(() => loadSettings());

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const updateSettings = useCallback(
    (patch: Partial<ReminderSettings>) => {
      setSettings((prev) => sanitizeSettings({ ...prev, ...patch }));
    },
    [],
  );

  const updateWorkingHours = useCallback(
    (patch: Partial<ReminderSettings['workingHours']>) => {
      setSettings((prev) =>
        sanitizeSettings({
          ...prev,
          workingHours: { ...prev.workingHours, ...patch },
        }),
      );
    },
    [],
  );

  const resetSettings = useCallback(() => {
    setSettings({
      ...DEFAULT_SETTINGS,
      workingHours: { ...DEFAULT_SETTINGS.workingHours },
    });
  }, []);

  return {
    settings,
    setSettings,
    updateSettings,
    updateWorkingHours,
    resetSettings,
  };
}
