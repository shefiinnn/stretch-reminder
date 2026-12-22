import type { Exercise } from '@/types/exercise';
import { cn } from '@/lib/utils';

interface ExerciseIllustrationProps {
  illustrationKey: Exercise['illustrationKey'];
  className?: string;
}

/**
 * Minimal, calm line-art SVG illustrations for each desk stretch.
 * Uses currentColor and CSS design tokens so both light and dark modes stay crisp offline.
 */
export function ExerciseIllustration({
  illustrationKey,
  className,
}: ExerciseIllustrationProps) {
  return (
    <svg
      viewBox="0 0 120 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('h-full w-full', className)}
      aria-hidden="true"
    >
      <g
        stroke="var(--foreground)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {renderPose(illustrationKey)}
      </g>
    </svg>
  );
}

function renderPose(key: Exercise['illustrationKey']) {
  switch (key) {
    case 'neck-tilt':
      return (
        <>
          <circle cx="63" cy="31" r="9" />
          <path d="M58 40 L56 48 M38 66 Q42 50 58 49 Q73 50 78 66" />
          <path d="M46 28 Q42 36 47 44" stroke="var(--accent)" strokeWidth="2.2" />
          <path d="M45 41 L47 45 L51 42" stroke="var(--accent)" strokeWidth="2.2" />
        </>
      );
    case 'neck-turn':
      return (
        <>
          <circle cx="60" cy="31" r="9" />
          <path d="M60 40 V49 M40 66 Q44 50 60 49 Q76 50 80 66" />
          <path d="M42 29 Q60 19 78 29" stroke="var(--accent)" strokeWidth="2.2" strokeDasharray="3 3" />
          <path d="M74 25 L79 29 L74 33" stroke="var(--accent)" strokeWidth="2.2" />
        </>
      );
    case 'chin-tuck':
      return (
        <>
          <circle cx="62" cy="32" r="9" />
          <path d="M60 41 V50 M42 66 Q46 51 60 50 Q74 51 78 66" />
          <path d="M36 33 H48" stroke="var(--accent)" strokeWidth="2.4" />
          <path d="M44 29 L49 33 L44 37" stroke="var(--accent)" strokeWidth="2.4" />
        </>
      );
    case 'shoulder-roll':
      return (
        <>
          <circle cx="60" cy="28" r="8" />
          <path d="M60 36 V44 M37 64 Q41 45 60 44 Q79 45 83 64" />
          <path d="M32 52 A11 11 0 1 1 43 41" stroke="var(--accent)" strokeWidth="2.1" />
          <path d="M40 37 L44 41 L39 44" stroke="var(--accent)" strokeWidth="2.1" />
          <path d="M88 52 A11 11 0 1 0 77 41" stroke="var(--accent)" strokeWidth="2.1" />
          <path d="M80 37 L76 41 L81 44" stroke="var(--accent)" strokeWidth="2.1" />
        </>
      );
    case 'cross-shoulder':
      return (
        <>
          <circle cx="60" cy="27" r="8" />
          <path d="M44 68 L44 49 Q44 42 54 42 H66 Q76 42 76 49 L76 68" />
          <path d="M44 49 L78 49" stroke="var(--accent)" strokeWidth="2.6" />
          <path d="M68 62 V45" stroke="var(--accent)" strokeWidth="2.4" />
        </>
      );
    case 'chest-opener':
      return (
        <>
          <circle cx="60" cy="28" r="8" />
          <path d="M60 36 V66" />
          <path d="M60 44 L39 50 L45 64" />
          <path d="M60 44 L81 50 L75 64" />
          <path d="M48 39 Q60 46 72 39" stroke="var(--accent)" strokeWidth="2.2" />
          <path d="M34 41 L29 36 M86 41 L91 36" stroke="var(--accent)" strokeWidth="2" />
        </>
      );
    case 'wrist-flex':
      return (
        <>
          <path d="M26 56 H68" />
          <path d="M68 56 L79 38" stroke="var(--accent)" strokeWidth="2.8" />
          <path d="M83 41 L74 37" stroke="var(--accent)" strokeWidth="2.2" />
          <path d="M64 42 Q76 30 88 38" stroke="var(--accent)" strokeWidth="1.9" strokeDasharray="3 3" />
          <circle cx="68" cy="56" r="3" fill="var(--accent)" stroke="none" />
        </>
      );
    case 'wrist-circles':
      return (
        <>
          <path d="M30 58 L46 50 M90 58 L74 50" />
          <circle cx="48" cy="48" r="10" stroke="var(--accent)" strokeWidth="2" strokeDasharray="4 3" />
          <circle cx="72" cy="48" r="10" stroke="var(--accent)" strokeWidth="2" strokeDasharray="4 3" />
          <circle cx="48" cy="48" r="2.8" fill="var(--foreground)" stroke="none" />
          <circle cx="72" cy="48" r="2.8" fill="var(--foreground)" stroke="none" />
          <path d="M55 41 L57 46 L52 46" stroke="var(--accent)" strokeWidth="1.9" />
          <path d="M65 41 L63 46 L68 46" stroke="var(--accent)" strokeWidth="1.9" />
        </>
      );
    case 'prayer-stretch':
      return (
        <>
          <path d="M28 60 L54 54 M92 60 L66 54" />
          <path d="M54 54 L60 28 L66 54 Z" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2.2" />
          <path d="M60 66 V76 M56 72 L60 76 L64 72" stroke="var(--accent)" strokeWidth="2" />
        </>
      );
    case 'seated-twist':
      return (
        <>
          <circle cx="60" cy="25" r="7.5" />
          <path d="M60 33 L60 56 M46 56 H74 L78 72 M46 56 L42 72" />
          <path d="M60 40 L45 48 L56 54" />
          <path d="M60 40 L76 46" />
          <path d="M40 34 Q60 26 80 34" stroke="var(--accent)" strokeWidth="2" strokeDasharray="3 3" />
        </>
      );
    case 'cat-cow':
      return (
        <>
          <circle cx="38" cy="44" r="6.5" />
          <path d="M44 47 Q61 32 79 49" stroke="var(--accent)" strokeWidth="2.8" />
          <path d="M44 51 Q61 65 79 51" stroke="var(--foreground)" strokeWidth="2" strokeDasharray="3 3" />
          <path d="M46 50 V68 M78 50 V68" />
        </>
      );
    case 'overhead-reach':
      return (
        <>
          <circle cx="60" cy="36" r="7.5" />
          <path d="M60 44 V68 M48 68 H72" />
          <path d="M60 47 L49 34 L56 18 H64 L71 34 L60 47" stroke="var(--accent)" strokeWidth="2.4" />
          <path d="M60 12 V17 M54 14 L57 17 M66 14 L63 17" stroke="var(--accent)" strokeWidth="1.9" />
        </>
      );
    case 'calf-raise':
      return (
        <>
          <path d="M50 22 V58 L58 67 H47" />
          <path d="M70 22 V58 L78 67 H67" />
          <path d="M34 72 H86" opacity="0.45" />
          <path d="M38 46 V30 M34 34 L38 29 L42 34" stroke="var(--accent)" strokeWidth="2.2" />
        </>
      );
    case 'quad-stretch':
      return (
        <>
          <circle cx="58" cy="21" r="6.5" />
          <path d="M58 28 V50 L54 74" />
          <path d="M58 50 L72 58 L64 42" stroke="var(--accent)" strokeWidth="2.6" />
          <path d="M58 34 L70 43 L64 42" />
          <path d="M44 74 H74" opacity="0.4" />
        </>
      );
    case 'hamstring-reach':
      return (
        <>
          <circle cx="44" cy="32" r="6.5" />
          <path d="M44 39 L48 58 L84 62" stroke="var(--accent)" strokeWidth="2.6" />
          <path d="M48 58 L46 73" />
          <path d="M48 44 L73 56" />
          <path d="M84 62 L87 56" stroke="var(--accent)" strokeWidth="2.4" />
        </>
      );
    case 'standing-reach':
      return (
        <>
          <circle cx="60" cy="31" r="7" />
          <path d="M60 38 V57 M60 57 L52 75 M60 57 L68 75" />
          <path d="M60 42 L45 20 M60 42 L75 20" stroke="var(--accent)" strokeWidth="2.6" />
          <path d="M41 18 L45 14 M79 18 L75 14" stroke="var(--accent)" strokeWidth="2" />
        </>
      );
    case 'side-bend':
      return (
        <>
          <circle cx="53" cy="27" r="7" />
          <path d="M56 34 Q63 48 60 58 M60 58 L52 76 M60 58 L68 76" />
          <path d="M59 38 Q71 21 44 19" stroke="var(--accent)" strokeWidth="2.6" />
          <path d="M58 43 L48 55" />
        </>
      );
    case 'march-place':
      return (
        <>
          <circle cx="60" cy="22" r="6.5" />
          <path d="M60 29 V51" />
          <path d="M60 51 L52 74" />
          <path d="M60 51 L73 52 L72 68" stroke="var(--accent)" strokeWidth="2.6" />
          <path d="M60 35 L46 46 M60 35 L74 42" />
        </>
      );
    case 'rule-20-20-20':
      return (
        <>
          <path d="M26 48 Q60 26 94 48 Q60 70 26 48 Z" />
          <circle cx="60" cy="48" r="10" stroke="var(--accent)" strokeWidth="2.4" />
          <circle cx="60" cy="48" r="4" fill="var(--accent)" stroke="none" />
          <path d="M84 26 L94 18 M90 18 H94 V22" stroke="var(--accent)" strokeWidth="2" />
        </>
      );
    case 'palm-warmth':
      return (
        <>
          <circle cx="60" cy="42" r="18" opacity="0.45" />
          <path d="M41 56 Q39 36 53 38 Q56 46 53 58 Z" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2.2" />
          <path d="M79 56 Q81 36 67 38 Q64 46 67 58 Z" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2.2" />
          <path d="M50 66 Q60 73 70 66" opacity="0.6" />
        </>
      );
    case 'eye-roll':
      return (
        <>
          <path
            d="M32 48 C32 34 52 34 60 48 C68 62 88 62 88 48 C88 34 68 34 60 48 C52 62 32 62 32 48 Z"
            stroke="var(--accent)"
            strokeWidth="2.4"
          />
          <circle cx="44" cy="48" r="4" fill="var(--foreground)" stroke="none" />
          <circle cx="76" cy="48" r="4" fill="var(--foreground)" stroke="none" />
        </>
      );
  }
}
