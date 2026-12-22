import { AlertCircle, Bell, Ban } from 'lucide-react';
import type { NotificationPermissionState } from '@/types/reminder';
import { Button } from '@/components/ui/button';

interface PermissionBannerProps {
  permission: NotificationPermissionState;
  onRefresh: () => void;
}

export function PermissionNoticeBanner({ permission, onRefresh }: PermissionBannerProps) {
  if (permission === 'granted' || permission === 'default') return null;

  if (permission === 'unsupported') {
    return (
      <div className="flex items-start gap-2.5 rounded-lg border border-warning/30 bg-warning-soft px-3.5 py-3 text-[13px] text-foreground">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
        <p className="text-xs leading-relaxed">
          <strong className="font-semibold">Notifications unavailable.</strong>{' '}
          This browser doesn&apos;t support the Web Notifications API. On-screen timers and sounds still work while this tab is open.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-danger/25 bg-danger-soft px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-2.5">
        <Ban className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
        <div className="text-xs leading-relaxed text-foreground">
          <strong className="font-semibold">Notifications are blocked.</strong>{' '}
          Click the site info icon beside the address bar, set <strong>Notifications</strong> to <strong>Allow</strong>, then recheck.
        </div>
      </div>
      <Button size="sm" variant="secondary" onClick={onRefresh} className="shrink-0 self-start sm:self-auto">
        Check again
      </Button>
    </div>
  );
}

interface DueBannerProps {
  intervalMinutes: number;
  snoozeMinutes: number;
  onStartStretch: () => void;
  onSnooze: () => void;
  onDismiss: () => void;
}

export function StretchDueBanner({
  intervalMinutes,
  snoozeMinutes,
  onStartStretch,
  onSnooze,
  onDismiss,
}: DueBannerProps) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-lg border border-accent/30 bg-accent-soft px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-2.5">
        <Bell className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
        <div className="text-xs leading-relaxed text-foreground">
          <strong className="font-semibold">Time to stretch.</strong>{' '}
          You&apos;ve been working for {intervalMinutes}{' '}
          {intervalMinutes === 1 ? 'minute' : 'minutes'}.
        </div>
      </div>

      <div className="flex items-center gap-2 sm:shrink-0">
        <Button size="sm" onClick={onStartStretch}>
          Start
        </Button>
        <Button size="sm" variant="secondary" onClick={onSnooze}>
          Snooze {snoozeMinutes}m
        </Button>
        <Button size="sm" variant="ghost" onClick={onDismiss}>
          Dismiss
        </Button>
      </div>
    </div>
  );
}
