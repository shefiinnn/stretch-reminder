import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  BODY_AREAS,
  EXERCISES,
  buildRoutineForDuration,
  getBodyAreaLabel,
} from '@/data/exercises';
import { formatDurationSeconds } from '@/lib/utils';
import type { BodyArea, Exercise, SessionExercise } from '@/types/exercise';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ExerciseCard } from './ExerciseCard';
import { ExerciseIllustration } from './ExerciseIllustration';

interface LibraryViewProps {
  breakDurationMinutes: number;
  onStartRoutine: (items: SessionExercise[], title: string) => void;
}

export function LibraryView({
  breakDurationMinutes,
  onStartRoutine,
}: LibraryViewProps) {
  const [selectedArea, setSelectedArea] = useState<BodyArea | 'all'>('all');
  const [query, setQuery] = useState('');
  const [activeExercise, setActiveExercise] = useState<Exercise | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXERCISES.filter((ex) => {
      const areaMatch = selectedArea === 'all' || ex.bodyArea === selectedArea;
      const textMatch =
        !q ||
        ex.name.toLowerCase().includes(q) ||
        getBodyAreaLabel(ex.bodyArea).toLowerCase().includes(q) ||
        ex.instructions.some((step) => step.toLowerCase().includes(q));
      return areaMatch && textMatch;
    });
  }, [selectedArea, query]);

  const handleStartSingle = (exercise: Exercise) => {
    setActiveExercise(null);
    onStartRoutine(
      [{ exercise, durationSec: exercise.durationSec }],
      exercise.name,
    );
  };

  const handleStartAreaRoutine = () => {
    const items = buildRoutineForDuration(breakDurationMinutes, selectedArea);
    const label =
      selectedArea === 'all'
        ? `${breakDurationMinutes}-min routine`
        : `${breakDurationMinutes}-min ${getBodyAreaLabel(selectedArea).toLowerCase()} routine`;
    onStartRoutine(items, label);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-foreground">
            Exercises
          </h1>
          <p className="mt-0.5 text-xs text-muted">
            {EXERCISES.length} stretches across 7 body areas.
          </p>
        </div>

        <Button onClick={handleStartAreaRoutine}>
          Start {breakDurationMinutes}m{' '}
          {selectedArea === 'all' ? 'routine' : `${getBodyAreaLabel(selectedArea).toLowerCase()} set`}
        </Button>
      </div>

      {/* Search & body area filter */}
      <div className="flex flex-col gap-3">
        <div className="relative max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search exercises"
            className="pl-8"
            aria-label="Search exercises"
          />
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by body area">
          <button
            type="button"
            onClick={() => setSelectedArea('all')}
            className={`h-7 rounded-md border px-2.5 text-xs font-medium transition-colors ${
              selectedArea === 'all'
                ? 'border-accent bg-accent text-accent-foreground'
                : 'border-border bg-surface text-muted hover:bg-surface-muted hover:text-foreground'
            }`}
          >
            All ({EXERCISES.length})
          </button>
          {BODY_AREAS.map((area) => {
            const count = EXERCISES.filter((e) => e.bodyArea === area.id).length;
            const active = selectedArea === area.id;
            return (
              <button
                key={area.id}
                type="button"
                onClick={() => setSelectedArea(area.id)}
                className={`h-7 rounded-md border px-2.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-accent bg-accent text-accent-foreground'
                    : 'border-border bg-surface text-muted hover:bg-surface-muted hover:text-foreground'
                }`}
              >
                {area.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface px-6 py-10 text-center">
          <p className="text-sm font-medium text-foreground">No matching exercises</p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-3"
            onClick={() => {
              setQuery('');
              setSelectedArea('all');
            }}
          >
            Reset filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((exercise) => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              onInspect={setActiveExercise}
              onStart={handleStartSingle}
            />
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(activeExercise)}
        onOpenChange={(open) => {
          if (!open) setActiveExercise(null);
        }}
      >
        {activeExercise && (
          <DialogContent>
            <DialogHeader>
              <DialogDescription className="tabular-nums">
                {getBodyAreaLabel(activeExercise.bodyArea)} ·{' '}
                {formatDurationSeconds(activeExercise.durationSec)}
              </DialogDescription>
              <DialogTitle>{activeExercise.name}</DialogTitle>
            </DialogHeader>

            <div className="h-32 w-full rounded-md border border-border bg-surface-muted/60 p-2">
              <ExerciseIllustration illustrationKey={activeExercise.illustrationKey} />
            </div>

            <ol className="flex flex-col gap-2 text-[13px] leading-relaxed text-foreground">
              {activeExercise.instructions.map((step, idx) => (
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
              {activeExercise.tip}
            </p>

            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setActiveExercise(null)}>
                Close
              </Button>
              <Button onClick={() => handleStartSingle(activeExercise)}>
                Start exercise
              </Button>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
