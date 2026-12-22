import type { PersistedSchedulerState } from '@/types/reminder';
import type { CompletedSession } from '@/types/session';
import { DEFAULT_SETTINGS, type ReminderSettings, type ThemeMode } from '@/types/settings';
import { clamp } from '@/lib/utils';

const SETTINGS_KEY = 'stretch-reminder:settings:v1';
const SCHEDULER_KEY = 'stretch-reminder:scheduler:v1';
const THEME_KEY = 'stretch-reminder:theme';
const SESSIONS_FALLBACK_KEY = 'stretch-reminder:sessions:v1';

const DB_NAME = 'stretch-reminder-db';
const DB_VERSION = 1;
const STORE_SESSIONS = 'sessions';

export function sanitizeSettings(raw: Partial<ReminderSettings> | null | undefined): ReminderSettings {
  const s = raw ?? {};
  const snooze = s.snoozeMinutes === 10 || s.snoozeMinutes === 15 ? s.snoozeMinutes : 5;
  const theme: ThemeMode = s.theme === 'light' || s.theme === 'dark' ? s.theme : 'system';
  const wh = s.workingHours ?? DEFAULT_SETTINGS.workingHours;
  const timePattern = /^([01]\d|2[0-3]):([0-5]\d)$/;

  const activeDays = Array.isArray(wh.activeDays)
    ? Array.from(new Set(wh.activeDays.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6)))
    : DEFAULT_SETTINGS.workingHours.activeDays;

  return {
    remindersEnabled: Boolean(s.remindersEnabled),
    intervalMinutes: clamp(
      Math.round(Number(s.intervalMinutes) || DEFAULT_SETTINGS.intervalMinutes),
      1,
      240,
    ),
    breakDurationMinutes: clamp(
      Math.round(Number(s.breakDurationMinutes) || DEFAULT_SETTINGS.breakDurationMinutes),
      1,
      30,
    ),
    snoozeMinutes: snooze,
    soundEnabled: s.soundEnabled !== undefined ? Boolean(s.soundEnabled) : true,
    workingHours: {
      enabled: Boolean(wh.enabled),
      start: timePattern.test(wh.start) ? wh.start : DEFAULT_SETTINGS.workingHours.start,
      end: timePattern.test(wh.end) ? wh.end : DEFAULT_SETTINGS.workingHours.end,
      activeDays: activeDays.length > 0 ? activeDays : [1, 2, 3, 4, 5],
    },
    dailyGoal: clamp(Math.round(Number(s.dailyGoal) || DEFAULT_SETTINGS.dailyGoal), 1, 48),
    autoDailyGoal: Boolean(s.autoDailyGoal),
    theme,
  };
}

export function loadSettings(): ReminderSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS, workingHours: { ...DEFAULT_SETTINGS.workingHours } };
    return sanitizeSettings(JSON.parse(raw) as Partial<ReminderSettings>);
  } catch {
    return { ...DEFAULT_SETTINGS, workingHours: { ...DEFAULT_SETTINGS.workingHours } };
  }
}

export function saveSettings(settings: ReminderSettings): void {
  try {
    const clean = sanitizeSettings(settings);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(clean));
    localStorage.setItem(THEME_KEY, clean.theme);
  } catch {
    // Storage quota or restricted privacy mode
  }
}

export function loadSchedulerState(): PersistedSchedulerState | null {
  try {
    const raw = localStorage.getItem(SCHEDULER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedSchedulerState>;
    if (!parsed || typeof parsed.status !== 'string') return null;
    return {
      status: parsed.status as PersistedSchedulerState['status'],
      cycleStartedAt: typeof parsed.cycleStartedAt === 'number' ? parsed.cycleStartedAt : null,
      cycleDurationMs: typeof parsed.cycleDurationMs === 'number' && parsed.cycleDurationMs > 0 ? parsed.cycleDurationMs : 30 * 60_000,
      nextReminderAt: typeof parsed.nextReminderAt === 'number' ? parsed.nextReminderAt : null,
      pausedRemainingMs: typeof parsed.pausedRemainingMs === 'number' ? parsed.pausedRemainingMs : null,
      lastNotifiedForTarget: typeof parsed.lastNotifiedForTarget === 'number' ? parsed.lastNotifiedForTarget : null,
      lastNotifiedAt: typeof parsed.lastNotifiedAt === 'number' ? parsed.lastNotifiedAt : null,
      snoozeCount: typeof parsed.snoozeCount === 'number' ? parsed.snoozeCount : 0,
      dueSince: typeof parsed.dueSince === 'number' ? parsed.dueSince : null,
    };
  } catch {
    return null;
  }
}

export function saveSchedulerState(state: PersistedSchedulerState): void {
  try {
    localStorage.setItem(SCHEDULER_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage failures
  }
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_SESSIONS)) {
          const store = db.createObjectStore(STORE_SESSIONS, { keyPath: 'id' });
          store.createIndex('completedAt', 'completedAt', { unique: false });
          store.createIndex('dayKey', 'dayKey', { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function loadFallbackSessions(): CompletedSession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_FALLBACK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CompletedSession[]) : [];
  } catch {
    return [];
  }
}

function saveFallbackSessions(sessions: CompletedSession[]): void {
  try {
    localStorage.setItem(SESSIONS_FALLBACK_KEY, JSON.stringify(sessions.slice(0, 300)));
  } catch {
    // Ignore storage errors
  }
}

export async function loadSessions(): Promise<CompletedSession[]> {
  const db = await openDatabase();
  if (!db) {
    return loadFallbackSessions().sort((a, b) => b.completedAt - a.completedAt);
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_SESSIONS, 'readonly');
      const store = tx.objectStore(STORE_SESSIONS);
      const req = store.getAll();
      req.onsuccess = () => {
        const rows = (req.result as CompletedSession[]) ?? [];
        resolve(rows.sort((a, b) => b.completedAt - a.completedAt));
      };
      req.onerror = () => resolve(loadFallbackSessions());
    } catch {
      resolve(loadFallbackSessions());
    }
  });
}

export async function addSession(session: CompletedSession): Promise<void> {
  const db = await openDatabase();
  if (!db) {
    const current = loadFallbackSessions();
    saveFallbackSessions([session, ...current]);
    return;
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_SESSIONS, 'readwrite');
      const store = tx.objectStore(STORE_SESSIONS);
      store.put(session);
      tx.oncomplete = () => resolve();
      tx.onerror = () => {
        const current = loadFallbackSessions();
        saveFallbackSessions([session, ...current]);
        resolve();
      };
    } catch {
      resolve();
    }
  });
}

export async function clearAllSessions(): Promise<void> {
  const db = await openDatabase();
  try {
    localStorage.removeItem(SESSIONS_FALLBACK_KEY);
  } catch {
    // Ignore
  }
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_SESSIONS, 'readwrite');
      tx.objectStore(STORE_SESSIONS).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function resetAllLocalData(): Promise<void> {
  try {
    localStorage.removeItem(SETTINGS_KEY);
    localStorage.removeItem(SCHEDULER_KEY);
    localStorage.removeItem(THEME_KEY);
    localStorage.removeItem(SESSIONS_FALLBACK_KEY);
  } catch {
    // Ignore
  }
  await clearAllSessions();
}
