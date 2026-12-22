import type { StoryScene } from '@/data/story';

// Local times, relative to the action (the move, the split, the trim).
// A quiet shot needs no distortion. Only one word can respond to a beat.
type Beat = { at: number; duration: number; word?: string };
const beats: Partial<Record<StoryScene, Beat[]>> = {
  chess: [
    { at: 1030, duration: 380, word: 'chess?' },
    { at: 3820, duration: 290 },
  ],
  market: [{ at: 2140, duration: 280 }],
  taste: [{ at: 1400, duration: 360, word: 'taste?' }],
  before: [{ at: 3120, duration: 290, word: 'exactly' }],
  stream: [{ at: 1010, duration: 560, word: 'pieces' }],
  voice: [{ at: 930, duration: 320 }],
  edit: [{ at: 1070, duration: 340, word: 'offline.' }],
  read: [{ at: 1580, duration: 300 }],
  hello: [{ at: 1330, duration: 320 }],
  signature: [{ at: 1340, duration: 320, word: 'mayank.' }],
};

export function beatAt(id: StoryScene, time: number) {
  const beat = beats[id]?.find(({ at, duration }) => time >= at && time < at + duration);
  if (!beat) return;
  return { phase: (time - beat.at) / beat.duration, word: beat.word };
}

// Lead, separate, recoil, settle. Continuous at the joins, with a longer
// tail than attack. Sampling by time also makes seeking deterministic.
export function slip(t: number) {
  if (t <= 0 || t >= 1) return 0;
  const arc = (start: number, end: number) =>
    0.5 - 0.5 * Math.cos((Math.PI * (t - start)) / (end - start));
  if (t < 0.12) return -0.22 * arc(0, 0.12);
  if (t < 0.32) return -0.22 + 1.22 * arc(0.12, 0.32);
  if (t < 0.49) return 1 - 0.16 * arc(0.32, 0.49);
  if (t < 0.76) return 0.84 - 1.2 * arc(0.49, 0.76);
  return -0.36 + 0.36 * arc(0.76, 1);
}
