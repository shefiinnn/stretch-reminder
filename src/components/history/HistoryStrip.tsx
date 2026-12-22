import { getBodyAreaLabel } from '@/data/exercises';
import { formatClock, formatDurationSeconds } from '@/lib/utils';
import type { CompletedSession } from '@/types/session';
import { Card } from '@/components/ui/card';

interface HistoryStripProps {
  sessions: CompletedSession[];
}

export function HistoryStrip({ sessions }: HistoryStripProps) {
  const recent = sessions.slice(0, 4);

  return (
    <Card className="flex flex-col">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h2 className="text-[13px] font-semibold text-foreground">Recent sessions</h2>
        {sessions.length > 0 && (
          <span className="text-xs text-muted tabular-nums">{sessions.length}</span>
        )}
      </div>

      {recent.length === 0 ? (
        <div className="flex flex-1 items-center justify-center px-4 py-8 text-center">
          <p className="text-xs text-muted">Completed sessions appear here.</p>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {recent.map((session) => (
            <li
              key={session.id}
              className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs"
            >
              <div className="min-w-0">
                <div className="truncate font-medium text-foreground">
                  {session.bodyAreas.slice(0, 2).map(getBodyAreaLabel).join(', ')}
                  {session.bodyAreas.length > 2 ? ` +${session.bodyAreas.length - 2}` : ''}
                </div>
                <div className="text-[11px] text-muted">
                  {session.exerciseIds.length}{' '}
                  {session.exerciseIds.length === 1 ? 'exercise' : 'exercises'} ·{' '}
                  {formatClock(new Date(session.completedAt))}
                </div>
              </div>
              <span className="shrink-0 text-muted tabular-nums">
                {formatDurationSeconds(session.durationSec)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
