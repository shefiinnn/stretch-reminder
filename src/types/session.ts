import type { BodyArea } from './exercise';

export interface CompletedSession {
  id: string;
  completedAt: number; // epoch ms
  dayKey: string; // YYYY-MM-DD local
  durationSec: number;
  exerciseIds: string[];
  exerciseNames: string[];
  bodyAreas: BodyArea[];
  skippedCount: number;
}

export interface DailyStats {
  dayKey: string;
  sessionsCompleted: number;
  totalSeconds: number;
  goal: number;
  progress: number; // 0 to 1
  streakDays: number;
}
