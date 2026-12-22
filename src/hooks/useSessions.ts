import { useCallback, useEffect, useMemo, useState } from 'react';
import { computeDailyStats } from '@/core/stats';
import { addSession, clearAllSessions, loadSessions } from '@/core/storage';
import { getLocalDayKey } from '@/lib/utils';
import type { BodyArea } from '@/types/exercise';
import type { CompletedSession } from '@/types/session';

export function useSessions(effectiveDailyGoal: number) {
  const [sessions, setSessions] = useState<CompletedSession[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    void loadSessions().then((rows) => {
      if (!active) return;
      setSessions(rows);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const recordSession = useCallback(
    async (input: {
      durationSec: number;
      exerciseIds: string[];
      exerciseNames: string[];
      bodyAreas: BodyArea[];
      skippedCount: number;
    }) => {
      const now = Date.now();
      const entry: CompletedSession = {
        id: `session-${now}-${Math.random().toString(36).slice(2, 7)}`,
        completedAt: now,
        dayKey: getLocalDayKey(new Date(now)),
        durationSec: Math.max(10, Math.round(input.durationSec)),
        exerciseIds: input.exerciseIds,
        exerciseNames: input.exerciseNames,
        bodyAreas: Array.from(new Set(input.bodyAreas)),
        skippedCount: input.skippedCount,
      };
      setSessions((prev) => [entry, ...prev]);
      await addSession(entry);
      return entry;
    },
    [],
  );

  const clearSessions = useCallback(async () => {
    setSessions([]);
    await clearAllSessions();
  }, []);

  const stats = useMemo(
    () => computeDailyStats(sessions, effectiveDailyGoal),
    [sessions, effectiveDailyGoal],
  );

  return {
    sessions,
    stats,
    loaded,
    recordSession,
    clearSessions,
  };
}
