import type { NotificationPermissionState } from '@/types/reminder';

export const STRETCH_NOTIFICATION_TAG = 'stretch-reminder-due';

export interface NotificationPayload {
  title: string;
  body: string;
  tag?: string;
  intervalMinutes?: number;
  withActions?: boolean;
  isTest?: boolean;
}

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function isServiceWorkerSupported(): boolean {
  return typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
}

export function getNotificationPermission(): NotificationPermissionState {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (!isNotificationSupported()) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function buildStretchNotificationPayload(
  intervalMinutes: number,
  snoozeMinutes?: number,
): NotificationPayload {
  const label = intervalMinutes === 1 ? '1 minute' : `${intervalMinutes} minutes`;
  return {
    title: 'Time to stretch! 🧘',
    body: snoozeMinutes
      ? `Your ${snoozeMinutes}-minute snooze is up. Take a short break and relax your body.`
      : `You've been working for ${label}. Take a short break and relax your body.`,
    tag: STRETCH_NOTIFICATION_TAG,
    intervalMinutes,
    withActions: true,
  };
}

function getAssetUrl(relativePath: string): string {
  try {
    return new URL(relativePath, document.baseURI).href;
  } catch {
    return relativePath;
  }
}

export async function showStretchNotification(
  payload: NotificationPayload,
  onForegroundClick?: () => void,
): Promise<{ sent: boolean; channel: 'service-worker' | 'window' | 'none' }> {
  if (!isNotificationSupported() || Notification.permission !== 'granted') {
    return { sent: false, channel: 'none' };
  }

  const icon = getAssetUrl('./icons/icon-192.png');
  const badge = getAssetUrl('./icons/badge-96.png');

  // Prefer Service Worker notifications when active so click routing works reliably
  // even when the app window is minimized or in the background.
  if (isServiceWorkerSupported()) {
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration && registration.active) {
        const swOptions: NotificationOptions & {
          renotify?: boolean;
          actions?: Array<{ action: string; title: string }>;
          data?: Record<string, unknown>;
        } = {
          body: payload.body,
          icon,
          badge,
          tag: payload.tag ?? STRETCH_NOTIFICATION_TAG,
          renotify: true,
          silent: false,
          data: {
            url: './?action=start-stretch',
            type: payload.isTest ? 'test' : 'stretch-due',
          },
        };

        if (payload.withActions && !payload.isTest) {
          swOptions.actions = [
            { action: 'start', title: 'Start stretch' },
            { action: 'snooze', title: 'Snooze' },
          ];
        }

        await registration.showNotification(payload.title, swOptions);
        return { sent: true, channel: 'service-worker' };
      }
    } catch {
      // Fall back to window Notification API below
    }
  }

  try {
    const notification = new Notification(payload.title, {
      body: payload.body,
      icon,
      tag: payload.tag ?? STRETCH_NOTIFICATION_TAG,
    });
    notification.onclick = () => {
      try {
        window.focus();
      } catch {
        // Ignore
      }
      notification.close();
      if (!payload.isTest && onForegroundClick) {
        onForegroundClick();
      }
    };
    return { sent: true, channel: 'window' };
  } catch {
    return { sent: false, channel: 'none' };
  }
}

export async function closeStretchNotifications(): Promise<void> {
  if (!isServiceWorkerSupported()) return;
  try {
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration) return;
    const active = await registration.getNotifications({
      tag: STRETCH_NOTIFICATION_TAG,
    });
    active.forEach((n) => n.close());
  } catch {
    // Ignore
  }
}
