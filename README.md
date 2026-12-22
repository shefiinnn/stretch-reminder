# Stretch Reminder PWA

A lightweight, calm, offline-first **Stretch Reminder** web application inspired by Windows 11 productivity design. Built with **React, TypeScript, Vite, Tailwind CSS v4, shadcn/ui-style Radix primitives, Lucide icons, and `vite-plugin-pwa`** — with zero backend, no paid services, and local-only storage.

## Features

- **Dashboard**: Time-aware greeting, live clock, circular focus-to-stretch countdown ring, daily completed stretches, streak & progress bar, and quick start / pause / snooze / reset controls.
- **Flexible reminders & scheduling**:
  - Presets: `15`, `20`, `30`, `45`, `60`, or `90` minutes — plus any custom interval (`1–240` min).
  - Flexible break durations (`1`, `2`, `3`, `5`, `10` min presets or `1–30` min custom) that automatically tailor your stretch routine.
  - Working hours (active start/end times, overnight shift support, and day-of-week toggles).
  - Snooze options: `5`, `10`, or `15` minutes.
  - Optional gentle synthesized notification chime via the Web Audio API (no external audio files).
  - Editable daily goal or auto-calculated target from working hours ÷ interval.
- **Browser notifications & honest background framing**:
  - Uses Service Worker `showNotification()` when active (with `Start stretch` and `Snooze` actions where supported) and foreground Web Notifications API as fallback.
  - Deduplicates alerts with timestamp guards and stable notification tags.
  - Clicking a notification focuses or opens the app and launches a guided stretch session.
  - Timestamp-based scheduling with single-shot `setTimeout` + visibility/focus wakeups (never relies on `setInterval` or claims guaranteed closed-app background execution).
- **Stretch exercise library**: 21 desk-friendly exercises across **Neck, Shoulders, Wrists, Back, Legs, Full body, and Eyes**, each with minimal inline SVG illustrations, step-by-step instructions, tips, and recommended durations.
- **Guided stretch session**: Animated countdown ring, pause/resume, flexible `+15s` / `-10s` adjustments, skip, next, complete session, and automatic local session tracking in IndexedDB.
- **Installable PWA & offline support**: Custom `injectManifest` Service Worker (`src/sw.ts`) using Workbox precaching, standalone display mode, light/dark Windows 11-inspired themes, and an in-app install prompt.

## Local Setup

Requires Node.js 18+ and `pnpm`.

```bash
pnpm install
pnpm run generate:icons
pnpm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

> **Note on notifications & PWA testing:** Browsers allow Service Workers and the Web Notifications API on `http://localhost` and `https://` origins. To test production PWA caching and installation locally, build and preview:
>
> ```bash
> pnpm run build
> pnpm run preview
> ```

## Installing as a PWA on Windows

1. Open the app in **Microsoft Edge** or **Google Chrome** over `https://` or `http://localhost`.
2. Click **Install app** in the left sidebar / Settings page, or open the browser menu (`⋯`) → **Apps** → **Install this site as an app**.
3. Launch Stretch Reminder in its own standalone window and optionally pin it to your taskbar.

## Browser Notification Limitations

- **Reliable while active:** Countdown tracking and desktop notifications work reliably while the browser tab or installed PWA window remains open (even minimized or behind other apps).
- **Best-effort in background:** Modern browsers may throttle timers or suspend Service Workers once the app is completely closed. This web app intentionally does not claim guaranteed closed-app notifications and does not use Tauri, native binaries, Windows Quick Settings, or system tray integrations.

## Deployment (Static Hosting)

Because everything runs client-side with zero backend, you can deploy the `dist/` folder directly to any static HTTPS host:

- **Vercel / Netlify / Cloudflare Pages**
  - Build command: `pnpm run build`
  - Output directory: `dist`
- **GitHub Pages**
  - Set `base: '/<repo-name>/'` in `vite.config.ts` if hosted under a subpath, run `pnpm run build`, and publish `dist/`.

## Scripts

| Command | Description |
| :--- | :--- |
| `pnpm run dev` | Start Vite dev server |
| `pnpm run typecheck` | Run TypeScript type checks (`tsc --noEmit`) |
| `pnpm run build` | Type-check and build production bundle + PWA Service Worker |
| `pnpm run preview` | Preview the built production app locally |
| `pnpm run generate:icons` | Regenerate PNG app & badge icons into `public/icons/` |
