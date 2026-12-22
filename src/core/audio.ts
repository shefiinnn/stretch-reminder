let sharedContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedContext) {
    sharedContext = new Ctx();
  }
  return sharedContext;
}

function playTone(
  ctx: AudioContext,
  frequency: number,
  startOffset: number,
  duration: number,
  peakGain: number,
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(frequency, ctx.currentTime + startOffset);

  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(peakGain, ctx.currentTime + startOffset + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffset + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.02);
}

/** Plays a soft, calm chime for stretch reminders without external audio files. */
export async function playReminderChime(enabled: boolean): Promise<void> {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    // Gentle ascending fifth (E5 -> B5)
    playTone(ctx, 659.25, 0, 0.42, 0.08);
    playTone(ctx, 987.77, 0.16, 0.56, 0.06);
  } catch {
    // Gracefully ignore autoplay blocking when user hasn't interacted yet
  }
}

/** Soft single tick for transitioning to the next stretch exercise. */
export async function playTransitionChime(enabled: boolean): Promise<void> {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    playTone(ctx, 523.25, 0, 0.28, 0.055);
  } catch {
    // Ignore autoplay errors
  }
}

/** Warm three-note chord on session completion. */
export async function playCompletionChime(enabled: boolean): Promise<void> {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    playTone(ctx, 523.25, 0, 0.45, 0.065);
    playTone(ctx, 659.25, 0.12, 0.5, 0.065);
    playTone(ctx, 783.99, 0.24, 0.65, 0.065);
  } catch {
    // Ignore autoplay errors
  }
}
