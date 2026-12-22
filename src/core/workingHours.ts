import type { WorkingHoursConfig } from '@/types/settings';

function parseMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 9 * 60;
  return h * 60 + m;
}

export function getWorkingWindowDurationMinutes(config: WorkingHoursConfig): number {
  const start = parseMinutes(config.start);
  const end = parseMinutes(config.end);
  if (end > start) return end - start;
  if (end < start) return 24 * 60 - start + end; // Overnight shift support
  return 24 * 60;
}

export function isWithinWorkingHours(
  timestamp: number,
  config: WorkingHoursConfig,
): boolean {
  if (!config.enabled) return true;
  if (config.activeDays.length === 0) return false;

  const date = new Date(timestamp);
  const day = date.getDay();
  const minutesNow = date.getHours() * 60 + date.getMinutes();
  const start = parseMinutes(config.start);
  const end = parseMinutes(config.end);

  if (start === end) {
    return config.activeDays.includes(day);
  }

  if (end > start) {
    return config.activeDays.includes(day) && minutesNow >= start && minutesNow < end;
  }

  // Overnight window (e.g., 22:00 to 06:00)
  if (minutesNow >= start) {
    return config.activeDays.includes(day);
  }
  if (minutesNow < end) {
    const prevDay = (day + 6) % 7;
    return config.activeDays.includes(prevDay);
  }
  return false;
}

export function getNextWorkingWindowStart(
  fromTimestamp: number,
  config: WorkingHoursConfig,
): number | null {
  if (!config.enabled) return fromTimestamp;
  if (isWithinWorkingHours(fromTimestamp, config)) return fromTimestamp;
  if (config.activeDays.length === 0) return null;

  const startMinutes = parseMinutes(config.start);
  const startHour = Math.floor(startMinutes / 60);
  const startMin = startMinutes % 60;

  for (let offset = 0; offset <= 8; offset += 1) {
    const candidate = new Date(fromTimestamp);
    candidate.setDate(candidate.getDate() + offset);
    candidate.setHours(startHour, startMin, 0, 0);

    if (
      candidate.getTime() > fromTimestamp &&
      config.activeDays.includes(candidate.getDay())
    ) {
      return candidate.getTime();
    }
  }
  return null;
}

export function computeEffectiveDailyGoal(
  manualGoal: number,
  autoDailyGoal: boolean,
  intervalMinutes: number,
  workingHours: WorkingHoursConfig,
): number {
  if (!autoDailyGoal) return manualGoal;
  const windowMinutes = workingHours.enabled
    ? getWorkingWindowDurationMinutes(workingHours)
    : 8 * 60;
  return Math.max(1, Math.min(48, Math.floor(windowMinutes / Math.max(1, intervalMinutes))));
}
