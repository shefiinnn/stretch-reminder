import type { BodyArea, BodyAreaMeta, Exercise, SessionExercise } from '@/types/exercise';

export const BODY_AREAS: BodyAreaMeta[] = [
  { id: 'neck', label: 'Neck', description: 'Ease tension from screen focus' },
  { id: 'shoulders', label: 'Shoulders', description: 'Open rounded upper-body posture' },
  { id: 'wrists', label: 'Wrists', description: 'Relieve typing and mouse strain' },
  { id: 'back', label: 'Back', description: 'Decompress spine and lower back' },
  { id: 'legs', label: 'Legs', description: 'Restore circulation after sitting' },
  { id: 'full-body', label: 'Full body', description: 'Reset posture and energy quickly' },
  { id: 'eyes', label: 'Eyes', description: 'Reduce digital eye fatigue' },
];

export const EXERCISES: Exercise[] = [
  // Neck
  {
    id: 'neck-side-tilt',
    name: 'Gentle Neck Side Tilt',
    bodyArea: 'neck',
    durationSec: 40,
    illustrationKey: 'neck-tilt',
    instructions: [
      'Sit upright with both shoulders relaxed away from your ears.',
      'Slowly lower your right ear toward your right shoulder until you feel a light stretch.',
      'Hold for 20 seconds, breathing steadily without forcing the tilt.',
      'Return to center and repeat on the left side for 20 seconds.',
    ],
    tip: 'Keep the opposite shoulder softly pressed down to deepen the release.',
  },
  {
    id: 'neck-slow-turns',
    name: 'Slow Neck Rotations',
    bodyArea: 'neck',
    durationSec: 40,
    illustrationKey: 'neck-turn',
    instructions: [
      'Look straight ahead with your jaw unclenched and spine tall.',
      'Turn your head smoothly to look over your right shoulder.',
      'Hold briefly, inhale to center, then turn toward your left shoulder.',
      'Complete 3–4 unhurried turns to each side.',
    ],
    tip: 'Move only as far as feels smooth and pain-free.',
  },
  {
    id: 'chin-tucks',
    name: 'Posture Chin Tucks',
    bodyArea: 'neck',
    durationSec: 35,
    illustrationKey: 'chin-tuck',
    instructions: [
      'Keep your eyes level with the horizon and face forward.',
      'Gently glide your chin straight back as if making a light double chin.',
      'Hold for 3–5 seconds, feeling the back of your neck lengthen.',
      'Relax and repeat 6 times.',
    ],
    tip: 'Avoid tilting your chin up or down — think horizontal glide.',
  },

  // Shoulders
  {
    id: 'shoulder-rolls',
    name: 'Backward Shoulder Rolls',
    bodyArea: 'shoulders',
    durationSec: 35,
    illustrationKey: 'shoulder-roll',
    instructions: [
      'Let your arms rest loosely by your sides or on your thighs.',
      'Inhale as you lift both shoulders toward your ears.',
      'Exhale as you roll them slowly back and down, squeezing your shoulder blades lightly.',
      'Continue for 8–10 slow circles.',
    ],
    tip: 'Focus on the downward and backward phase to counter desk hunching.',
  },
  {
    id: 'cross-body-shoulder',
    name: 'Cross-Body Shoulder Stretch',
    bodyArea: 'shoulders',
    durationSec: 45,
    illustrationKey: 'cross-shoulder',
    instructions: [
      'Bring your right arm across your chest at shoulder height.',
      'Gently support your upper arm (avoid pressing directly on the elbow joint) with your left hand.',
      'Hold for 20–22 seconds while keeping both shoulders level.',
      'Switch arms and repeat on the left side.',
    ],
    tip: 'Keep your chest facing forward rather than twisting your torso.',
  },
  {
    id: 'doorway-chest-opener',
    name: 'Seated Chest Opener',
    bodyArea: 'shoulders',
    durationSec: 40,
    illustrationKey: 'chest-opener',
    instructions: [
      'Clasp your hands loosely behind your back or rest palms at your lower ribs.',
      'Draw your shoulders back and gently open your collarbone toward the ceiling.',
      'Take 4 slow, deep breaths into the front of your chest.',
      'Release slowly back to a neutral seated posture.',
    ],
    tip: 'Keep your neck long and avoid overarching your lower back.',
  },

  // Wrists
  {
    id: 'wrist-flexor-extensor',
    name: 'Wrist Flexor & Extensor Stretch',
    bodyArea: 'wrists',
    durationSec: 40,
    illustrationKey: 'wrist-flex',
    instructions: [
      'Extend your right arm straight in front of you, palm facing up.',
      'Gently pull your fingers back and down with your left hand for 10 seconds.',
      'Flip your palm down and softly draw the back of your hand toward you for 10 seconds.',
      'Repeat both directions on your left wrist.',
    ],
    tip: 'Keep the stretch mild — stop before you feel tingling or sharp strain.',
  },
  {
    id: 'wrist-circles',
    name: 'Loose Wrist Circles',
    bodyArea: 'wrists',
    durationSec: 30,
    illustrationKey: 'wrist-circles',
    instructions: [
      'Lift both hands slightly off the desk and keep your fingers relaxed.',
      'Trace slow, wide circles with both wrists clockwise for 15 seconds.',
      'Reverse direction and circle counterclockwise for 15 seconds.',
      'Finish by shaking your fingers out gently.',
    ],
    tip: 'Let your forearms stay still so the motion isolates the wrist joints.',
  },
  {
    id: 'prayer-wrist-stretch',
    name: 'Prayer Wrist Press',
    bodyArea: 'wrists',
    durationSec: 35,
    illustrationKey: 'prayer-stretch',
    instructions: [
      'Press your palms together in front of your chest with fingers pointing up.',
      'Keep your palms connected as you slowly lower your hands toward your waist.',
      'Pause when you feel a smooth stretch along the underside of your forearms.',
      'Hold for 25–30 seconds while relaxing your shoulders.',
    ],
    tip: 'If your palms separate easily, raise your hands slightly higher.',
  },

  // Back
  {
    id: 'seated-spinal-twist',
    name: 'Seated Spinal Twist',
    bodyArea: 'back',
    durationSec: 45,
    illustrationKey: 'seated-twist',
    instructions: [
      'Plant both feet flat on the floor and lengthen through the crown of your head.',
      'Inhale tall, then exhale as you rotate your torso gently to the right.',
      'Rest your left hand on your outer right thigh and hold for 20 seconds.',
      'Unwind smoothly and repeat to the left side.',
    ],
    tip: 'Rotate from your mid-back rather than pulling hard with your arms.',
  },
  {
    id: 'seated-cat-cow',
    name: 'Seated Cat–Cow Mobility',
    bodyArea: 'back',
    durationSec: 45,
    illustrationKey: 'cat-cow',
    instructions: [
      'Sit toward the front edge of your chair with hands resting on your knees.',
      'Inhale: gently arch your chest forward and lift your gaze slightly (Cow).',
      'Exhale: round your upper back softly and tuck your chin toward your chest (Cat).',
      'Flow between both shapes for 5–6 slow breath cycles.',
    ],
    tip: 'Match each shift to a full breath to keep the rhythm calming.',
  },
  {
    id: 'overhead-spinal-reach',
    name: 'Overhead Spine Lengthener',
    bodyArea: 'back',
    durationSec: 35,
    illustrationKey: 'overhead-reach',
    instructions: [
      'Interlace your fingers and turn your palms toward the ceiling.',
      'Reach straight up while keeping your hips grounded in your chair.',
      'Breathe deeply into your ribcage for 4–5 slow breaths.',
      'Lower your arms slowly out to the sides as you exhale.',
    ],
    tip: 'Think of creating space between your ribs and hips.',
  },

  // Legs
  {
    id: 'standing-calf-raises',
    name: 'Standing Calf Raises',
    bodyArea: 'legs',
    durationSec: 40,
    illustrationKey: 'calf-raise',
    instructions: [
      'Stand behind your chair or near your desk for light balance.',
      'Rise smoothly onto the balls of both feet and pause for 2 seconds.',
      'Lower your heels back down with control.',
      'Repeat 12–15 steady repetitions to boost lower-leg blood flow.',
    ],
    tip: 'Keep your ankles aligned — avoid rolling outward on the pinky toes.',
  },
  {
    id: 'standing-quad-stretch',
    name: 'Supported Quad Stretch',
    bodyArea: 'legs',
    durationSec: 50,
    illustrationKey: 'quad-stretch',
    instructions: [
      'Stand beside your desk and hold on lightly with one hand.',
      'Bend your right knee and gently hold your ankle or foot behind you.',
      'Keep your knees close together and hold for 25 seconds.',
      'Switch legs and stretch the left thigh for 25 seconds.',
    ],
    tip: 'Tuck your tailbone slightly to keep your lower back comfortable.',
  },
  {
    id: 'seated-hamstring-reach',
    name: 'Seated Hamstring Extension',
    bodyArea: 'legs',
    durationSec: 45,
    illustrationKey: 'hamstring-reach',
    instructions: [
      'Scoot slightly forward in your chair and extend your right leg with heel down.',
      'Keep your spine straight and hinge forward gently from the hips.',
      'Hold for 20 seconds when you feel a mild pull behind the thigh.',
      'Return upright and repeat on your left leg.',
    ],
    tip: 'Flex your toes gently toward your shin for a deeper calf-hamstring stretch.',
  },

  // Full body
  {
    id: 'full-body-reach',
    name: 'Standing Full-Body Reach',
    bodyArea: 'full-body',
    durationSec: 35,
    illustrationKey: 'standing-reach',
    instructions: [
      'Stand up with feet hip-width apart and knees softly unlocked.',
      'Inhale as you sweep both arms overhead and gently look toward your hands.',
      'Stretch tall for 3 seconds, then exhale as you lower your arms loosely.',
      'Repeat 4 slow cycles.',
    ],
    tip: 'Step briefly away from your screen to give both your mind and eyes a reset.',
  },
  {
    id: 'lateral-side-bend',
    name: 'Standing Side Bends',
    bodyArea: 'full-body',
    durationSec: 40,
    illustrationKey: 'side-bend',
    instructions: [
      'Stand tall with feet slightly wider than hip-width.',
      'Reach your right arm overhead and lean gently to the left side.',
      'Hold for 20 seconds, breathing into the open right ribcage.',
      'Return to center and switch sides for 20 seconds.',
    ],
    tip: 'Keep both feet planted firmly and avoid leaning forward.',
  },
  {
    id: 'energy-march',
    name: 'Easy Deskside March',
    bodyArea: 'full-body',
    durationSec: 45,
    illustrationKey: 'march-place',
    instructions: [
      'Stand clear of your chair and begin marching softly in place.',
      'Lift each knee comfortably to hip level while swinging opposite arms.',
      'Maintain a relaxed, brisk rhythm to shake off stiffness.',
      'Slow down gradually during the final 10 seconds.',
    ],
    tip: 'Keep your gaze level and your landing quiet and light.',
  },

  // Eyes
  {
    id: 'rule-20-20-20',
    name: '20–20–20 Distance Focus',
    bodyArea: 'eyes',
    durationSec: 30,
    illustrationKey: 'rule-20-20-20',
    instructions: [
      'Look away from your monitor toward something at least 20 feet (6 m) away.',
      'Let your eyes rest softly on that distant point without squinting.',
      'Blink normally 8–10 times to refresh your tear film.',
      'Stay relaxed for the full countdown before returning to your screen.',
    ],
    tip: 'Looking out a window at natural light adds extra relief.',
  },
  {
    id: 'warm-palming',
    name: 'Warm Palm Eye Rest',
    bodyArea: 'eyes',
    durationSec: 35,
    illustrationKey: 'palm-warmth',
    instructions: [
      'Rub your palms briskly together for 5 seconds until comfortably warm.',
      'Close your eyes and cup your palms lightly over them without pressing.',
      'Enjoy the quiet darkness while taking 4 slow diaphragmatic breaths.',
      'Lower your hands and open your eyes gradually.',
    ],
    tip: 'Curve your hands so no direct pressure rests on your eyelids.',
  },
  {
    id: 'gentle-eye-tracking',
    name: 'Slow Eye Figure-Eights',
    bodyArea: 'eyes',
    durationSec: 35,
    illustrationKey: 'eye-roll',
    instructions: [
      'Keep your head still and shoulders relaxed.',
      'Slowly trace a wide horizontal figure-eight with your gaze.',
      'After 15 seconds, reverse the direction of the trace.',
      'Finish by blinking slowly a few times and softening your focus.',
    ],
    tip: 'Stop immediately if you feel any dizziness and simply close your eyes.',
  },
];

export function getBodyAreaLabel(area: BodyArea): string {
  return BODY_AREAS.find((b) => b.id === area)?.label ?? area;
}

export function getExerciseById(id: string): Exercise | undefined {
  return EXERCISES.find((e) => e.id === id);
}

/**
 * Builds a balanced routine that adapts flexibly to any target break duration in minutes.
 * Rotates areas so consecutive routines feel fresh.
 */
export function buildRoutineForDuration(
  targetMinutes: number,
  preferredArea?: BodyArea | 'all',
  seedOffset = 0,
): SessionExercise[] {
  const targetSec = Math.max(45, Math.round(targetMinutes * 60));

  const pool =
    preferredArea && preferredArea !== 'all'
      ? EXERCISES.filter((e) => e.bodyArea === preferredArea)
      : (() => {
          // Interleave one exercise from each body area for a balanced break
          const order: BodyArea[] = [
            'neck',
            'shoulders',
            'eyes',
            'wrists',
            'back',
            'legs',
            'full-body',
          ];
          const interleaved: Exercise[] = [];
          for (let round = 0; round < 3; round += 1) {
            for (let i = 0; i < order.length; i += 1) {
              const area = order[(i + seedOffset) % order.length];
              const list = EXERCISES.filter((e) => e.bodyArea === area);
              const pick = list[(round + seedOffset) % list.length];
              if (pick && !interleaved.some((x) => x.id === pick.id)) {
                interleaved.push(pick);
              }
            }
          }
          return interleaved;
        })();

  if (pool.length === 0) return [];

  const result: SessionExercise[] = [];
  let accumulated = 0;
  let index = 0;

  while (accumulated < targetSec && result.length < 12) {
    const base = pool[index % pool.length];
    // Prevent duplicate exercises when target duration is short; allow repeat only when area-filtered and long
    if (result.some((item) => item.exercise.id === base.id) && index < pool.length) {
      index += 1;
      continue;
    }
    const remaining = targetSec - accumulated;
    const durationSec =
      result.length > 0 && remaining < 25 ? Math.max(20, remaining) : base.durationSec;

    result.push({ exercise: base, durationSec });
    accumulated += durationSec;
    index += 1;
    if (index >= pool.length && (!preferredArea || preferredArea === 'all')) {
      break;
    }
  }

  // If only 1 exercise and user asked for a slightly longer focused break, gently extend its duration
  if (result.length === 1 && targetSec > result[0].durationSec && targetSec <= 120) {
    result[0].durationSec = targetSec;
  }

  // Fine-tune final exercise so total stays close to the user's flexible target
  if (result.length > 1) {
    const sum = result.reduce((acc, s) => acc + s.durationSec, 0);
    const diff = targetSec - sum;
    if (Math.abs(diff) <= 20) {
      result[result.length - 1].durationSec = Math.max(
        20,
        result[result.length - 1].durationSec + diff,
      );
    }
  }

  return result;
}
