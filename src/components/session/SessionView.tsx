import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { playCompletionChime, playTransitionChime } from '@/core/audio';
import { getBodyAreaLabel } from '@/data/exercises';
import { formatCountdown, formatDurationSeconds } from '@/lib/utils';
import type { BodyArea, SessionExercise } from '@/types/exercise';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ExerciseIllustration } from '@/components/library/ExerciseIllustration';

interface SessionViewProps {
  items: SessionExercise[];
  title: string;
  soundEnabled: boolean;
  breakDurationMinutes: number;
  onRebuildDuration: (minutes: number) => void;
  onComplete: (result: {
    durationSec: number;
    exerciseIds: string[];
    exerciseNames: string[];
    bodyAreas: BodyArea[];
    skippedCount: number;
  }) => void;
  onExit: () => void;
}

export function SessionView({
  items,
  title,
  soundEnabled,
  breakDurationMinutes,
  onRebuildDuration,
  onComplete,
  onExit,
}: SessionViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRunning, setIsRunning] = useState(true);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [skippedCount, setSkippedCount] = useState(0);
  const [elapsedTotalSec, setElapsedTotalSec] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentItem = items[currentIndex];
  const [secondsLeft, setSecondsLeft] = useState<number>(
    currentItem?.durationSec ?? 30,
  );
  const finishedRef = useRef(false);

  const routineKey = useMemo(
    () => items.map((i) => `${i.exercise.id}:${i.durationSec}`).join('|'),
    [items],
  );

  useEffect(() => {
    setCurrentIndex(0);
    setSecondsLeft(items[0]?.durationSec ?? 30);
    setIsRunning(true);
    setCompletedIds([]);
    setSkippedCount(0);
    setElapsedTotalSec(0);
    setFinished(false);
    finishedRef.current = false;
  }, [routineKey, items]);

  const finishSession = useCallback(
    (finalCompletedIds: string[], finalSkipped: number, finalElapsed: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setIsRunning(false);
      setFinished(true);
      void playCompletionChime(soundEnabled);

      const usedItems = items.filter((item) =>
        finalCompletedIds.includes(item.exercise.id),
      );
      const effectiveItems = usedItems.length > 0 ? usedItems : items.slice(0, 1);

      onComplete({
        durationSec: Math.max(10, finalElapsed),
        exerciseIds: effectiveItems.map((i) => i.exercise.id),
        exerciseNames: effectiveItems.map((i) => i.exercise.name),
        bodyAreas: effectiveItems.map((i) => i.exercise.bodyArea),
        skippedCount: finalSkipped,
      });
    },
    [items, onComplete, soundEnabled],
  );

  const advance = useCallback(
    (skipped: boolean) => {
      if (!currentItem || finishedRef.current) return;
      const nextCompleted = skipped
        ? completedIds
        : Array.from(new Set([...completedIds, currentItem.exercise.id]));
      const nextSkipped = skipped ? skippedCount + 1 : skippedCount;

      setCompletedIds(nextCompleted);
      setSkippedCount(nextSkipped);

      if (currentIndex + 1 >= items.length) {
        finishSession(nextCompleted, nextSkipped, elapsedTotalSec);
        return;
      }

      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      setSecondsLeft(items[nextIdx].durationSec);
      void playTransitionChime(soundEnabled);
    },
    [
      completedIds,
      currentIndex,
      currentItem,
      elapsedTotalSec,
      finishSession,
      items,
      skippedCount,
      soundEnabled,
    ],
  );

  useEffect(() => {
    if (!isRunning || finished || !currentItem) return;
    const id = window.setInterval(() => {
      setElapsedTotalSec((t) => t + 1);
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.setTimeout(() => advance(false), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [advance, currentItem, finished, isRunning]);

  const adjustTime = (deltaSec: number) => {
    setSecondsLeft((prev) => Math.max(5, Math.min(600, prev + deltaSec)));
  };

  if (items.length === 0) {
    return (
      <Card className="mx-auto max-w-md">
        <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
          <div>
            <h1 className="text-lg font-semibold text-foreground">Start a stretch session</h1>
            <p className="mt-1 text-xs text-muted">Pick a duration to begin.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-1.5">
            {[1, 2, 3, 5, 10].map((min) => (
              <Button
                key={min}
                variant={min === breakDurationMinutes ? 'default' : 'secondary'}
                size="sm"
                onClick={() => onRebuildDuration(min)}
              >
                {min} min
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (finished) {
    const doneCount = Math.max(1, completedIds.length);
    return (
      <div className="mx-auto flex max-w-md flex-col gap-5 py-8">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-foreground">
            Session complete
          </h1>
          <p className="mt-1 text-xs text-muted">
            Saved to your local history. Next reminder timer has reset.
          </p>
        </div>

        <Card>
          <CardContent className="grid grid-cols-3 divide-x divide-border p-4 text-center">
            <div className="pr-2">
              <div className="text-xl font-semibold text-foreground tabular-nums">
                {doneCount}
              </div>
              <div className="text-[11px] text-muted">Completed</div>
            </div>
            <div className="px-2">
              <div className="text-xl font-semibold text-foreground tabular-nums">
                {formatDurationSeconds(Math.max(10, elapsedTotalSec))}
              </div>
              <div className="text-[11px] text-muted">Duration</div>
            </div>
            <div className="pl-2">
              <div className="text-xl font-semibold text-foreground tabular-nums">
                {skippedCount}
              </div>
              <div className="text-[11px] text-muted">Skipped</div>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center gap-2">
          <Button onClick={onExit}>Back to dashboard</Button>
          <Button variant="secondary" onClick={() => onRebuildDuration(breakDurationMinutes)}>
            Stretch again
          </Button>
        </div>
      </div>
    );
  }

  const totalDuration = Math.max(currentItem.durationSec, secondsLeft);
  const pctElapsed = Math.min(1, Math.max(0, 1 - secondsLeft / totalDuration));
  const ringRadius = 68;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - pctElapsed);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted tabular-nums">
            {title} · {currentIndex + 1} of {items.length} ·{' '}
            {getBodyAreaLabel(currentItem.exercise.bodyArea)}
          </p>
          <h1 className="mt-0.5 text-[22px] font-semibold tracking-[-0.02em] text-foreground">
            {currentItem.exercise.name}
          </h1>
        </div>
        <Button variant="ghost" size="sm" onClick={onExit}>
          Exit
        </Button>
      </div>

      {/* Progress segments */}
      <div className="flex gap-1" aria-hidden="true">
        {items.map((item, idx) => (
          <div
            key={`${item.exercise.id}-${idx}`}
            className="h-1 flex-1 overflow-hidden rounded-full bg-border"
          >
            <div
              className="h-full bg-accent transition-[width] duration-300"
              style={{
                width:
                  idx < currentIndex
                    ? '100%'
                    : idx === currentIndex
                      ? `${Math.round(pctElapsed * 100)}%`
                      : '0%',
              }}
            />
          </div>
        ))}
      </div>

      <Card>
        <CardContent className="grid grid-cols-1 gap-6 p-5 md:grid-cols-12 md:items-center">
          <div className="flex flex-col items-center gap-4 md:col-span-5">
            <div className="h-32 w-full max-w-[240px] rounded-md border border-border bg-surface-muted/60 p-2">
              <ExerciseIllustration illustrationKey={currentItem.exercise.illustrationKey} />
            </div>

            <div className="relative flex h-[152px] w-[152px] items-center justify-center">
              <svg width="152" height="152" viewBox="0 0 152 152" className="-rotate-90" aria-hidden="true">
                <circle cx="76" cy="76" r={ringRadius} fill="none" stroke="var(--border)" strokeWidth="5.5" />
                <circle
                  cx="76"
                  cy="76"
                  r={ringRadius}
                  fill="none"
                  stroke={isRunning ? 'var(--accent)' : 'var(--warning)'}
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                  className="transition-[stroke-dashoffset,stroke] duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[30px] font-semibold tracking-[-0.03em] text-foreground tabular-nums">
                  {formatCountdown(secondsLeft * 1000)}
                </span>
                {!isRunning && (
                  <span className="mt-1 text-[11px] text-warning">Paused</span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <Button variant="secondary" size="sm" onClick={() => adjustTime(-10)} aria-label="Subtract 10 seconds">
                -10s
              </Button>
              <Button variant="secondary" size="sm" onClick={() => adjustTime(15)} aria-label="Add 15 seconds">
                +15s
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-4 md:col-span-7">
            <ol className="flex flex-col gap-2.5 text-[13px] leading-relaxed text-foreground">
              {currentItem.exercise.instructions.map((step, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <span className="w-4 shrink-0 text-right font-medium text-muted tabular-nums">
                    {idx + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            <p className="border-t border-border pt-3 text-xs text-muted">
              <strong className="font-medium text-foreground">Note:</strong>{' '}
              {currentItem.exercise.tip}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button size="lg" onClick={() => setIsRunning((r) => !r)} className="min-w-[96px]">
                {isRunning ? 'Pause' : 'Resume'}
              </Button>
              <Button variant="secondary" size="lg" onClick={() => advance(false)}>
                {currentIndex + 1 >= items.length ? 'Finish' : 'Next'}
              </Button>
              <Button variant="outline" size="lg" onClick={() => advance(true)}>
                Skip
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => finishSession(completedIds, skippedCount, elapsedTotalSec)}
                className="ml-auto text-muted hover:text-foreground"
              >
                Complete now
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {currentIndex + 1 < items.length && (
        <div className="flex items-center justify-between px-1 text-xs text-muted">
          <span>
            Next: <strong className="font-medium text-foreground">{items[currentIndex + 1].exercise.name}</strong>
          </span>
          <span className="tabular-nums">
            {formatDurationSeconds(items[currentIndex + 1].durationSec)}
          </span>
        </div>
      )}
    </div>
  );
}
