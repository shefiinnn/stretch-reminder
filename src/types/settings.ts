export type ThemeMode = 'light' | 'dark' | 'system';

export interface WorkingHoursConfig {
  enabled: boolean;
  start: string; // "HH:MM" 24-hour format
  end: string; // "HH:MM" 24-hour format
  activeDays: number[]; // 0 = Sun ... 6 = Sat
}

export interface ReminderSettings {
  remindersEnabled: boolean;
  intervalMinutes: number; // Flexible: 1 to 240
  breakDurationMinutes: number; // Flexible: 1 to 30
  snoozeMinutes: 5 | 10 | 15;
  soundEnabled: boolean;
  workingHours: WorkingHoursConfig;
  dailyGoal: number; // Manual target when autoDailyGoal is false
  autoDailyGoal: boolean; // Auto-calculate from working hours / interval
  theme: ThemeMode;
}

export const INTERVAL_PRESETS = [15, 20, 30, 45, 60, 90] as const;
export const BREAK_DURATION_PRESETS = [1, 2, 3, 5, 10] as const;
export const SNOOZE_PRESETS = [5, 10, 15] as const;

export const DAY_LABELS = [
  { value: 1, short: 'Mon', full: 'Monday' },
  { value: 2, short: 'Tue', full: 'Tuesday' },
  { value: 3, short: 'Wed', full: 'Wednesday' },
  { value: 4, short: 'Thu', full: 'Thursday' },
  { value: 5, short: 'Fri', full: 'Friday' },
  { value: 6, short: 'Sat', full: 'Saturday' },
  { value: 0, short: 'Sun', full: 'Sunday' },
] as const;

export const DEFAULT_SETTINGS: ReminderSettings = {
  remindersEnabled: false,
  intervalMinutes: 30,
  breakDurationMinutes: 3,
  snoozeMinutes: 5,
  soundEnabled: true,
  workingHours: {
    enabled: false,
    start: '09:00',
    end: '18:00',
    activeDays: [1, 2, 3, 4, 5],
  },
  dailyGoal: 8,
  autoDailyGoal: false,
  theme: 'system',
};
