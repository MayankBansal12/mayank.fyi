// Each cut has a local clock in milliseconds. Copy pairs are regular / italic.
export const storyChapters = [
  {
    id: 'chess',
    label: 'Chess with LLM',
    duration: 6600,
    credit: 'chess with llm',
    copy: ['can a language model', 'play chess?'],
    cue: 3100,
    next: { credit: 'chess with llm', copy: ['what if i made them', 'play each other?'] },
  },
  {
    id: 'market',
    label: 'Paper trading',
    duration: 3700,
    credit: 'paper trading bench',
    copy: ['could they turn a profit', 'with play money?'],
  },
  {
    id: 'taste',
    label: 'Motion design',
    duration: 4100,
    credit: 'motion design bench',
    copy: ['could they develop', 'a sense of taste?'],
  },
  {
    id: 'measure',
    label: 'Measuring taste',
    duration: 2500,
    copy: ['how do you even', 'measure that?'],
  },
  {
    id: 'before',
    label: 'Engineering',
    duration: 4700,
    copy: ['before i started asking computers', 'questions,'],
    cue: 2200,
    next: { copy: ['i spent a lot of time telling them', 'exactly what to do.'] },
  },
  {
    id: 'stream',
    label: 'Echio video infrastructure',
    duration: 4200,
    credit: 'echio',
    copy: ['split a video into pieces', 'so it plays sooner.'],
  },
  {
    id: 'voice',
    label: 'Evol voice agent and kiosk',
    duration: 5000,
    credit: 'evol',
    copy: ['turn a spoken request', 'into a task.'],
    cue: 2400,
    next: { credit: 'evol', copy: ['keep a kiosk running', 'on launch day.'] },
  },
  {
    id: 'make',
    label: 'Independent products',
    duration: 2700,
    copy: ['sometimes, i just want', 'something to exist.'],
  },
  {
    id: 'icons',
    label: 'Sketchicon',
    duration: 2600,
    credit: 'sketchicon',
    copy: ['1,700+ icons', 'with a human wobble.'],
  },
  { id: 'edit', label: 'Snip', duration: 2400, credit: 'snip', copy: ['trim a clip.', 'offline.'] },
  {
    id: 'read',
    label: 'Shift',
    duration: 2500,
    credit: 'shift',
    copy: ['change the language.', 'keep the layout.'],
  },
  {
    id: 'common',
    label: 'Common',
    duration: 2500,
    credit: 'common',
    copy: ['one room for people', 'and their agents.'],
  },
  {
    id: 'hello',
    label: 'First line of code',
    duration: 4800,
    credit: 'first day of college, 2021',
    copy: ['this was my', 'first line of code.'],
    cue: 2600,
    next: { copy: ['i haven’t quite', 'stopped since.'] },
  },
  {
    id: 'signature',
    label: 'Mayank Bansal',
    duration: 5100,
    copy: ['hey. i’m', 'mayank.'],
    cue: 2400,
    next: {
      credit: 'just to see what happens.',
      copy: ['i made this film', 'with ai, too.'],
    },
  },
] as const;

export type StoryScene = (typeof storyChapters)[number]['id'];
export const STORY_DURATION = storyChapters.reduce((sum, chapter) => sum + chapter.duration, 0);
export const storyStarts = storyChapters.map((_, index) =>
  storyChapters.slice(0, index).reduce((sum, chapter) => sum + chapter.duration, 0),
);
