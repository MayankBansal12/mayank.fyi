import { useLayoutEffect, useRef } from 'react';
import {
  ArrowUpRight,
  Asterisk,
  Bell,
  Bot,
  Camera,
  Check,
  Clock,
  Cloud,
  Coffee,
  Compass,
  Feather,
  Heart,
  Key,
  Moon,
  Music,
  Scissors,
  Search,
  SketchIcon,
  Smile,
  Sparkles,
  Star,
  Sun,
  User,
  Zap,
} from 'sketchicon';
import type { StoryScene } from '@/data/story';
import { drawPlate, type Illustration, marketTip, progress } from './engravings';
import FilmStill from './FilmStill';
import { slip } from './interference';
import { Register } from './Register';

const icons = {
  Sun,
  Camera,
  Smile,
  ArrowUpRight,
  Moon,
  Feather,
  Music,
  Star,
  Clock,
  Search,
  Compass,
  Heart,
  Cloud,
  Scissors,
  Zap,
  Coffee,
  Bell,
  Key,
  Check,
  Sparkles,
};
const people = { User, Bot, Smile, Sparkles };

function Engraving({ scene, time }: { scene: Illustration; time: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current?.getContext('2d', { alpha: false });
    if (c) drawPlate(c, scene, time);
  }, [scene, time]);
  // Slowly scan across the print, then reframe on the hard cut to the boards.
  const close = scene === 'chess' && time < 3100;
  const camera = close
    ? 1.45 - 0.25 * Math.sin((time / 3100) * Math.PI * 0.5)
    : scene === 'taste'
      ? 1.02
      : 1.06 + Math.min(time, 4000) * 0.000018;
  return (
    <canvas
      width={720}
      height={640}
      className='film-plate'
      ref={ref}
      style={{ transform: `scale(${camera})` }}
    />
  );
}

type Timing = { time: number; phase?: number };

function Reel({ time, phase }: Timing) {
  return (
    <div className='film-reel'>
      {[0, 1, 2].map((i) => {
        // The join opens left-to-right. A trace passes each edge as
        // the corresponding piece picks up speed, never the entire reel.
        const p = progress(time, 830 + i * 89, 980);
        const amount = p * p * (3 - 2 * p);
        const wave = phase === undefined ? 0 : (phase - 0.17 * i) / 0.66;
        const active = wave > 0 && wave < 1;
        const registration = active ? slip(wave) : 0;
        const id = `cell-${i}`;
        const crop = i + (1 - i) * amount * 0.62;
        return (
          <div
            key={i}
            className='film-cell'
            style={{
              transform: `translate(${(i - 1) * amount * 13 + registration}%, ${amount * (i === 1 ? -10 : 6)}%) rotate(${(i - 1) * amount * 2}deg)`,
              filter: active ? `url(#${id})` : undefined,
            }}
          >
            <div>
              <div
                className='film-frame'
                style={{
                  transform: `translateX(${(-crop * 100) / 3}%) scale(${1 + amount * i * 0.085 + progress(time, 1280, 2900) * 0.054})`,
                }}
              >
                <FilmStill plate='desk' />
              </div>
            </div>
            <span>{p > 0.42 ? `00${i + 1}.ts` : i === 0 ? 'upload.mp4' : ' '}</span>
            {active && (
              <Register id={id} phase={wave} focus={0.38 + i * 0.1} strength={2.25} span={0.84} />
            )}
          </div>
        );
      })}
      <div className='film-buffer'>
        <i
          style={{
            transform: `scaleX(${time < 1150 ? 0.09 : progress(time, 1150, 2360) * 0.91 + 0.09})`,
          }}
        />
      </div>
    </div>
  );
}
function Editor({ time }: { time: number }) {
  const move = progress(time, 440, 1000);
  const cut = move * move * (3 - 2 * move);
  return (
    <div className='film-editor'>
      <div className='film-monitor'>
        <div style={{ transform: `scale(${1 + 0.13 * cut})` }}>
          <FilmStill plate='desk' />
        </div>
      </div>
      <div className='film-trim-track'>
        <FilmStill plate='timeline' />
        <div className='film-trim-left' style={{ transform: `translateX(${-95 + 95 * cut}%)` }} />
        <div className='film-trim-right' style={{ transform: `translateX(${95 - 95 * cut}%)` }} />
      </div>
    </div>
  );
}
function Projects({ scene, time, phase }: Timing & { scene: StoryScene }) {
  switch (scene) {
    case 'icons':
      return (
        <div className='film-icons'>
          {Object.entries(icons).map(([name, icon], i) => (
            <span
              key={name}
              style={{
                opacity: progress(time, 100 + i * 62, 300),
                transform: `translateY(${(1 - progress(time, 100 + i * 62, 380)) * 16}px)`,
              }}
            >
              <SketchIcon icon={icon} size='100%' strokeWidth={1.2} />
            </span>
          ))}
        </div>
      );
    case 'edit':
      return <Editor time={time} />;
    case 'read':
      return (
        <div className='film-pages'>
          {['a day at sea', 'une journée en mer', 'un día en el mar'].map((title, i) => (
            <div
              key={title}
              className='film-page'
              style={{
                clipPath: `inset(0 ${i ? 100 - progress(time, i * 770, 490) * 100 : 0}% 0 0)`,
              }}
            >
              <div>{title}</div>
              <div className='film-sea' />
              <div className='film-lines' />
            </div>
          ))}
        </div>
      );
    case 'common':
      return (
        <div className='film-room'>
          {Object.entries(people).map(([name, icon], i) => {
            const p = progress(time, i * 190, 900);
            const angle = (i * Math.PI) / 2 - 0.45 + (1 - p) * 0.68;
            const r = 42 + (1 - p) * 18;
            return (
              <div
                key={name}
                style={{
                  opacity: p,
                  transform:
                    'translate(' +
                    Math.cos(angle) * r * 4.54 +
                    '%,' +
                    Math.sin(angle) * r * 4.54 +
                    '%)',
                }}
              >
                <SketchIcon icon={icon} size='66%' />
              </div>
            );
          })}
          <SketchIcon icon={Asterisk} size='24%' />
        </div>
      );
    case 'hello':
      return (
        <code className='film-code'>
          {'printf("hello, world");'.slice(0, Math.floor(time / 65) + 1)}
          <i style={{ opacity: time % 1000 < 660 ? 1 : 0 }} />
        </code>
      );
    case 'stream':
      return <Reel time={time} phase={phase} />;
    case 'signature':
      return (
        <div className='film-photograph'>
          <FilmStill plate='portrait' />
        </div>
      );
    case 'chess':
    case 'market':
    case 'taste':
    case 'voice':
      return <Engraving scene={scene} time={time} />;
    default:
      return null;
  }
}
// Register on the object, never on the stage, title or transport.
function framing(scene: StoryScene, time: number) {
  switch (scene) {
    case 'chess':
      return time < 3100
        ? { center: 0.425, focus: 0.3, span: 0.205 }
        : { center: 0.5, focus: 0.555, span: 0.29 };
    case 'market': {
      const { center, focus } = marketTip(time);
      return { center, focus, span: 0.195 };
    }
    case 'taste':
      return { focus: 0.5, span: 0.34, strength: 0.72 };
    case 'voice':
      return { center: progress(time, 0, 1200) * 0.64 + 0.16, focus: 0.49, span: 0.25 };
    case 'edit':
      return { center: 0.75, focus: 0.91, span: 0.22 };
    case 'read':
      return { center: progress(time, 1540, 490), focus: 0.15, span: 0.22, strength: 1.6 };
    case 'hello':
      return { center: 0.9, focus: 0.5, span: 0.17 };
    case 'signature':
      return { center: 0.48, focus: 0.365, span: 0.24, strength: 0.6 };
    default:
      return {};
  }
}
export default function SceneArt({
  scene,
  time,
  phase,
  duration,
  reduced,
}: Timing & { scene: StoryScene; duration: number; reduced: boolean }) {
  if (scene === 'measure' || scene === 'before' || scene === 'make') return null;
  const active = phase !== undefined && scene !== 'stream';
  const cut = scene === 'chess' ? 3100 : scene === 'voice' ? 2400 : 0;
  const start = time >= cut ? cut : 0;
  const end = time < cut ? cut : duration;
  const enter = progress(time, start, 320);
  const exit = scene === 'signature' ? 0 : progress(time, end - 200, 200);
  const opacity = reduced ? 1 : (0.1 + 0.9 * (1 - (1 - enter) ** 3)) * (1 - 0.94 * exit * exit);
  return (
    <div
      className='film-art'
      aria-hidden='true'
      data-register={active || undefined}
      style={{ opacity }}
    >
      <Projects scene={scene} time={time} phase={phase} />
      {active && <Register id='film-register' phase={phase} {...framing(scene, time)} />}
    </div>
  );
}
