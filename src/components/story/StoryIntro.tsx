import { ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { STORY_DURATION, storyChapters, storyStarts } from '@/data/story';
import { warmPlate } from './FilmStill';
import { beatAt, slip } from './interference';
import { landPortrait } from './landing';
import SceneArt from './SceneArt';

const clock = (ms: number) =>
  `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;

// Preserve the original text flow and line breaks. A single ink edge
// responds just after its object, without rendering a second caption.
function phrase(copy: string, beat: ReturnType<typeof beatAt>) {
  if (!beat?.word || !copy.includes(beat.word)) return copy;
  const i = copy.indexOf(beat.word);
  const letters = Array.from(beat.word);
  return (
    <>
      {copy.slice(0, i)}
      {letters.map((letter, index) => {
        // Registration travels in reading order. No separate clone, scaling
        // or inline-blocks that could change the line breaks during a beat.
        const amt = slip((beat.phase - 0.06 - (0.32 * index) / letters.length) / 0.62);
        const x = amt * 0.042;
        const alpha = 0.62 * Math.abs(amt);
        return (
          <span
            key={letters.slice(0, index + 1).join('')}
            style={{
              textShadow: `${x}em 0 rgba(80,212,222,${alpha}), ${-x * 0.74}em 0 rgba(235,80,118,${alpha})`,
            }}
          >
            {letter}
          </span>
        );
      })}
      {copy.slice(i + beat.word.length)}
    </>
  );
}

export default function StoryIntro({
  onDismiss,
  effects,
  onToggleEffects,
}: {
  onDismiss: () => void;
  effects: boolean;
  onToggleEffects: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const position = useRef(0);
  const [landing, setLanding] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const index = Math.max(
    0,
    storyStarts.findLastIndex((start) => start <= elapsed),
  );
  const chapter = storyChapters[index];
  const inScene = elapsed - storyStarts[index];
  const beat = effects && !reduce ? beatAt(chapter.id, inScene) : undefined;
  const ended = elapsed >= STORY_DURATION;
  const cue = 'cue' in chapter && inScene >= chapter.cue ? chapter.next : chapter;
  const [line, emphasis] = cue.copy;
  const cueTime = 'cue' in chapter && inScene >= chapter.cue ? inScene - chapter.cue : inScene;
  const untilNext =
    'cue' in chapter && inScene < chapter.cue ? chapter.cue - inScene : chapter.duration - inScene;
  const finish = chapter.id === 'signature' && cue !== chapter;
  const incoming = Math.min(1, cueTime / 370);
  const outgoing = finish ? 0 : Math.max(0, 1 - untilNext / 180);
  const opacity = (1 - (1 - incoming) ** 3) * (1 - outgoing * outgoing);
  const copyMotion = reduce
    ? undefined
    : {
        opacity: 0.08 + 0.92 * opacity,
        transform: `translateY(${0.11 * (1 - incoming) ** 3 - 0.045 * outgoing * outgoing}em)`,
      };
  // Explicit playback with reduced motion uses one still per caption.
  const still =
    'cue' in chapter && inScene < chapter.cue ? chapter.cue - 150 : chapter.duration - 150;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    element.focus({ preventScroll: true });
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => {
      setReduce(motion.matches);
      if (motion.matches) setPlaying(false);
    };
    updateMotion();
    setPlaying(!motion.matches);
    const visibility = () => setTabVisible(!document.hidden);
    visibility();
    motion.addEventListener('change', updateMotion);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      element.close();
      document.body.style.overflow = previousOverflow;
      motion.removeEventListener('change', updateMotion);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);

  useEffect(() => {
    if (chapter.id === 'before') warmPlate('desk');
    if (chapter.id === 'make') warmPlate('timeline');
    if (chapter.id === 'hello') warmPlate('portrait');
  }, [chapter.id]);

  useEffect(() => {
    if (landing && dialog.current) return landPortrait(dialog.current, onDismiss);
  }, [landing, onDismiss]);

  useEffect(() => {
    if (!playing || !tabVisible || landing) return;
    let previous = performance.now();
    let frame: number;
    const advance = (now: number) => {
      // Sample at display cadence. A fixed interval or a 33 ms cutoff skips
      // the short recoil on high-refresh and irregular frame schedules.
      position.current = Math.min(STORY_DURATION, position.current + Math.max(0, now - previous));
      previous = now;
      setElapsed(position.current);
      if (position.current === STORY_DURATION) {
        setPlaying(false);
        if (!reduce) setLanding(true);
        return;
      }
      frame = requestAnimationFrame(advance);
    };
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [playing, tabVisible, reduce, landing]);

  function seek(ms: number) {
    position.current = Math.max(0, Math.min(STORY_DURATION, ms));
    setElapsed(position.current);
    if (position.current === STORY_DURATION) setPlaying(false);
  }
  function toggle() {
    if (ended) seek(0);
    setPlaying(ended || !playing);
  }
  function jump(offset: number) {
    const next = Math.max(0, Math.min(storyChapters.length - 1, index + offset));
    seek(storyStarts[next] + (playing ? 0 : 400));
  }

  return (
    <dialog
      ref={dialog}
      className='story-dialog'
      aria-label='Just to see what happens, a short film by Mayank Bansal'
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
      onKeyDown={(event) => {
        if (landing || event.target instanceof HTMLInputElement) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          jump(event.key === 'ArrowLeft' ? -1 : 1);
        } else if (event.key === ' ' && !(event.target instanceof HTMLButtonElement)) {
          event.preventDefault();
          toggle();
        }
      }}
    >
      <div className='film'>
        <div className='film-grain' aria-hidden='true' />
        <header className='film-header'>
          <span className='film-mark'>
            mayank<span>.</span>
          </span>
          {!reduce && (
            <button
              type='button'
              aria-pressed={effects}
              onClick={onToggleEffects}
              className='film-fx'
            >
              glitch {effects ? 'on' : 'off'}
            </button>
          )}
          <button type='button' onClick={onDismiss} className='film-skip'>
            skip to portfolio <ArrowRight size={15} />
          </button>
        </header>
        <section
          key={chapter.id}
          className='film-scene'
          data-scene={chapter.id}
          aria-label={chapter.label}
        >
          <SceneArt
            scene={chapter.id}
            time={reduce ? still : inScene}
            phase={beat?.phase}
            duration={chapter.duration}
            reduced={reduce}
          />
          <div className='film-narration'>
            <div className='film-copy' key={line} style={copyMotion}>
              {'credit' in cue && <span className='film-credit'>{cue.credit}</span>}
              <h2 aria-label={`${line} ${emphasis}`}>
                {phrase(line, beat)} <em>{phrase(emphasis, beat)}</em>
              </h2>
            </div>
            {chapter.id === 'signature' && (
              <button type='button' className='film-enter' onClick={() => setLanding(true)}>
                open portfolio <ArrowRight size={17} />
              </button>
            )}
          </div>
        </section>
        <footer className='film-controls'>
          <button
            type='button'
            className='film-play'
            onClick={toggle}
            aria-label={ended ? 'Replay story' : playing ? 'Pause story' : 'Play story'}
          >
            {ended ? (
              <RotateCcw size={16} />
            ) : playing ? (
              <Pause size={15} fill='currentColor' />
            ) : (
              <Play size={15} fill='currentColor' />
            )}
          </button>
          <div className='film-timeline'>
            <div className='film-ticks' aria-hidden='true'>
              {storyChapters.map((item, i) => (
                <span key={item.id} style={{ flexGrow: item.duration }}>
                  <i
                    style={{
                      transform: `scaleX(${Math.max(0, Math.min(1, (elapsed - storyStarts[i]) / item.duration))})`,
                    }}
                  />
                </span>
              ))}
            </div>
            <input
              type='range'
              min={0}
              max={STORY_DURATION}
              step={10}
              value={elapsed}
              onChange={(e) => seek(e.currentTarget.valueAsNumber)}
              aria-label='Story progress'
              aria-valuetext={`${clock(elapsed)} of ${clock(STORY_DURATION)}, ${chapter.label}`}
            />
          </div>
          <span className='film-time'>
            {clock(elapsed)} <span>/ {clock(STORY_DURATION)}</span>
          </span>
        </footer>
      </div>
    </dialog>
  );
}
