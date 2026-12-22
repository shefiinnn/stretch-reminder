import { getBodyAreaLabel } from '@/data/exercises';
import { formatDurationSeconds } from '@/lib/utils';
import type { Exercise } from '@/types/exercise';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ExerciseIllustration } from './ExerciseIllustration';

interface ExerciseCardProps {
  exercise: Exercise;
  onInspect: (exercise: Exercise) => void;
  onStart: (exercise: Exercise) => void;
}

export function ExerciseCard({ exercise, onInspect, onStart }: ExerciseCardProps) {
  return (
    <Card className="flex flex-col overflow-hidden transition-colors hover:border-border-strong">
      <button
        type="button"
        onClick={() => onInspect(exercise)}
        className="flex flex-1 flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
      >
        <div className="h-24 w-full border-b border-border bg-surface-muted/60 p-2">
          <ExerciseIllustration illustrationKey={exercise.illustrationKey} />
        </div>

        <div className="flex flex-1 flex-col gap-1 px-3.5 py-3">
          <div className="flex items-center justify-between gap-2 text-[11px] text-muted">
            <span>{getBodyAreaLabel(exercise.bodyArea)}</span>
            <span className="tabular-nums">{formatDurationSeconds(exercise.durationSec)}</span>
          </div>
          <h3 className="text-[13px] font-semibold text-foreground">{exercise.name}</h3>
          <p className="line-clamp-2 text-xs leading-relaxed text-muted">
            {exercise.instructions[0]}
          </p>
        </div>
      </button>

      <div className="flex items-center justify-end border-t border-border px-3.5 py-2">
        <Button
          size="sm"
          variant="secondary"
          onClick={() => onStart(exercise)}
          aria-label={`Start ${exercise.name}`}
        >
          Start
        </Button>
      </div>
    </Card>
  );
}
