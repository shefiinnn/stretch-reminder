export type BodyArea =
  | 'neck'
  | 'shoulders'
  | 'wrists'
  | 'back'
  | 'legs'
  | 'full-body'
  | 'eyes';

export interface Exercise {
  id: string;
  name: string;
  bodyArea: BodyArea;
  durationSec: number;
  instructions: string[];
  tip: string;
  illustrationKey:
    | 'neck-tilt'
    | 'neck-turn'
    | 'chin-tuck'
    | 'shoulder-roll'
    | 'cross-shoulder'
    | 'chest-opener'
    | 'wrist-flex'
    | 'wrist-circles'
    | 'prayer-stretch'
    | 'seated-twist'
    | 'cat-cow'
    | 'overhead-reach'
    | 'calf-raise'
    | 'quad-stretch'
    | 'hamstring-reach'
    | 'standing-reach'
    | 'side-bend'
    | 'march-place'
    | 'rule-20-20-20'
    | 'palm-warmth'
    | 'eye-roll';
}

export interface BodyAreaMeta {
  id: BodyArea;
  label: string;
  description: string;
}

export interface SessionExercise {
  exercise: Exercise;
  durationSec: number;
}
