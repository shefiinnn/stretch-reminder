import type { ReactNode } from 'react';
import {
  BookOpen,
  Download,
  Home,
  Moon,
  Settings,
  Sun,
  Timer,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export type NavTab = 'dashboard' | 'library' | 'session' | 'settings';

interface AppShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  resolvedTheme: 'light' | 'dark';
  onToggleTheme: () => void;
  canInstall: boolean;
  onInstall: () => void;
  isOnline: boolean;
  hasActiveSession: boolean;
  reminderDue: boolean;
  children: ReactNode;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: typeof Home }> = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'library', label: 'Exercises', icon: BookOpen },
  { id: 'session', label: 'Session', icon: Timer },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AppShell({
  activeTab,
  onSelectTab,
  resolvedTheme,
  onToggleTheme,
  canInstall,
  onInstall,
  isOnline,
  hasActiveSession,
  reminderDue,
  children,
}: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas md:flex-row">
      {/* Desktop Left Navigation */}
      <aside className="sticky top-0 z-20 hidden h-screen w-[220px] shrink-0 flex-col border-r border-border bg-canvas px-2.5 py-4 md:flex">
        <div className="flex items-center gap-2 px-3 pb-5 pt-0.5">
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 shrink-0 text-accent"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="5.5" r="2.1" />
            <path d="M12 8.5v6.2" />
            <path d="M6.8 11.4c1.9-1.6 3.6-2.3 5.2-2.3s3.3.7 5.2 2.3" />
            <path d="M8.6 19.6l3.4-4.9 3.4 4.9" />
          </svg>
          <span className="truncate text-[14px] font-semibold text-foreground">
            Stretch Reminder
          </span>
        </div>

        <nav className="flex flex-1 flex-col gap-0.5" aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={cn(
                  'relative flex h-9 items-center gap-3 rounded-md px-3 text-[13px] transition-colors',
                  active
                    ? 'bg-foreground/[0.06] font-medium text-foreground dark:bg-white/[0.07]'
                    : 'font-normal text-muted hover:bg-foreground/[0.04] hover:text-foreground dark:hover:bg-white/[0.04]',
                )}
              >
                {active && (
                  <span
                    className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                )}
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span className="flex-1 text-left">{label}</span>
                {id === 'session' && hasActiveSession && (
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-label="Session active" />
                )}
                {id === 'dashboard' && reminderDue && (
                  <span className="h-1.5 w-1.5 rounded-full bg-info" aria-label="Stretch due" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-3 flex flex-col gap-0.5 border-t border-border pt-3">
          {!isOnline && (
            <div className="px-3 py-1.5 text-[11px] font-medium text-warning">
              Offline
            </div>
          )}
          {canInstall && (
            <button
              type="button"
              onClick={onInstall}
              className="flex h-8 items-center gap-3 rounded-md px-3 text-[13px] text-accent transition-colors hover:bg-foreground/[0.04] dark:hover:bg-white/[0.04]"
            >
              <Download className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span>Install app</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
            className="flex h-8 items-center gap-3 rounded-md px-3 text-[13px] text-muted transition-colors hover:bg-foreground/[0.04] hover:text-foreground dark:hover:bg-white/[0.04]"
          >
            {resolvedTheme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>Light mode</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>Dark mode</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-canvas px-4 py-2.5 md:hidden">
        <div className="flex items-center gap-2">
          <svg
            viewBox="0 0 24 24"
            className="h-4.5 w-4.5 text-accent"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="5.5" r="2.1" />
            <path d="M12 8.5v6.2" />
            <path d="M6.8 11.4c1.9-1.6 3.6-2.3 5.2-2.3s3.3.7 5.2 2.3" />
            <path d="M8.6 19.6l3.4-4.9 3.4 4.9" />
          </svg>
          <span className="text-sm font-semibold text-foreground">Stretch Reminder</span>
          {!isOnline && (
            <span className="text-[11px] font-medium text-warning">· Offline</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {canInstall && (
            <Button variant="secondary" size="sm" onClick={onInstall}>
              Install
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onToggleTheme}
            aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-20 pt-5 sm:px-6 md:px-8 md:pb-8 md:pt-7">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-20 grid grid-cols-4 border-t border-border bg-canvas px-1 pb-[env(safe-area-inset-bottom)] pt-1 md:hidden"
        aria-label="Mobile navigation"
      >
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={cn(
                'relative flex flex-col items-center gap-0.5 rounded-md py-1.5 text-[11px] font-medium transition-colors',
                active ? 'text-accent' : 'text-muted',
              )}
            >
              <Icon className="h-4 w-4" strokeWidth={1.75} />
              <span>{label}</span>
              {id === 'session' && hasActiveSession && (
                <span className="absolute right-[28%] top-1.5 h-1.5 w-1.5 rounded-full bg-accent" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
