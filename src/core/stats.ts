import type { CompletedSession, DailyStats } from '@/types/session';
import { getLocalDayKey } from '@/lib/utils';

export function computeDailyStats(
  sessions: CompletedSession[],
  goal: number,
  referenceDate: Date = new Date(),
): DailyStats {
  const todayKey = getLocalDayKey(referenceDate);
  const todaySessions = sessions.filter((s) => s.dayKey === todayKey);
  const totalSeconds = todaySessions.reduce((sum, s) => sum + s.durationSec, 0);
  const safeGoal = Math.max(1, goal);

  const daysWithActivity = new Set(sessions.map((s) => s.dayKey));
  let streakDays = 0;
  const cursor = new Date(referenceDate);
  // If today has activity count today; otherwise check starting from yesterday so streak doesn't flash 0 every morning
  if (!daysWithActivity.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (daysWithActivity.has(getLocalDayKey(cursor))) {
    streakDays += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return {
    dayKey: todayKey,
    sessionsCompleted: todaySessions.length,
    totalSeconds,
    goal: safeGoal,
    progress: Math.min(1, todaySessions.length / safeGoal),
    streakDays,
  };
}
