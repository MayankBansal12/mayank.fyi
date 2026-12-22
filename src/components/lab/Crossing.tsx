import { useTheme } from 'next-themes';
import { useEffect, useRef } from 'react';
import { useAppearance } from '@/components/AppearanceProvider';
import { crossing, DURATION, HEIGHT, LENGTH, lightAt, printValley, WIDTH, weather } from './valley';

// A quiet loop at the end of the page. Only paint while the print is visible.
export default function Crossing({ accent }: { accent: string }) {
  const { background } = useAppearance();
  const { resolvedTheme } = useTheme();
  const scene = useRef<HTMLCanvasElement>(null);
  const clock = useRef(0);
  useEffect(() => {
    const canvas = scene.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !background || !resolvedTheme) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0,
      visible = false,
      previous = 0;
    let light: ReturnType<typeof lightAt> = lightAt(new Date().getHours());
    let timer = 0;
    // Keep both colour plates on the same frame as the moving train.
    let strike: { draft: Animation; copies: CanvasRenderingContext2D[] } | undefined;
    const register = (event: Event) => {
      if (!visible || motion.matches || !(event instanceof CustomEvent)) return;
      const { draft, overlay } = event.detail as { draft: Animation; overlay: HTMLElement };
      const copies = Array.from(
        overlay.querySelectorAll<HTMLCanvasElement>('.footer-train'),
      ).flatMap((copy) => copy.getContext('2d') ?? []);
      strike = { draft, copies };
    };
    canvas.addEventListener('ink-register', register);

    let plates: ReturnType<typeof printValley> | undefined;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    const draw = (now: number) => {
      // next-themes sets the class in a parent effect after this one.
      // Resolve the colours on the first actual paint, never during setup.
      if (!plates) {
        const style = getComputedStyle(canvas);
        plates = printValley(
          style.getPropertyValue('--board-background').trim(),
          style.color,
          accent,
          light,
        );
      }
      if (previous) clock.current += Math.max(0, Math.min(now - previous, 64));
      previous = now;
      const elapsed = motion.matches ? 0 : clock.current;
      // Both ends are fully behind the trees when the loop wraps.
      const progress = motion.matches ? 0.5 : (0.36 + elapsed / DURATION) % 1;
      const x = (WIDTH + LENGTH) * progress - LENGTH / 2;
      if (strike && !strike.copies[0]?.canvas.isConnected) strike = undefined;
      const phase = strike?.draft.effect?.getComputedTiming().progress ?? 0;
      // Resolve from rough pencil back into ink on the notebook's recoil.
      const graphite = Math.max(0, Math.min(1, (phase - 0.08) / 0.1, (0.72 - phase) / 0.16));
      ctx.clearRect(0, 0, WIDTH, HEIGHT);
      ctx.drawImage(plates.back, 0, 0, WIDTH, HEIGHT);
      weather(ctx, light, elapsed, plates.ink, plates.paper);
      crossing(ctx, plates, x, graphite);
      if (strike)
        for (const copy of strike.copies) {
          // The sky, mist, and coaches move; the bridge and river never do.
          const h = 2 * 108;
          copy.clearRect(0, 0, canvas.width, h);
          copy.drawImage(canvas, 0, 0, canvas.width, h, 0, 0, canvas.width, h);
        }
      if (!motion.matches) frame = requestAnimationFrame(draw);
    };
    function update() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (!visible || document.hidden || motion.matches) strike = undefined;
      clearTimeout(timer);
      if (visible && !document.hidden) {
        const now = new Date();
        const here = lightAt(now.getHours());
        if (here !== light) {
          light = here;
          plates = undefined;
        }
        if (canvas) canvas.dataset.light = light;
        const next = new Date(now);
        next.setMinutes(60, 0, 0);
        timer = window.setTimeout(update, next.getTime() - now.getTime() + 50);
        frame = requestAnimationFrame(draw);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(canvas);
    motion.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      canvas.removeEventListener('ink-register', register);
      observer.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, [accent, background, resolvedTheme]);
  return (
    <canvas
      className='footer-train'
      width={2 * WIDTH}
      height={2 * HEIGHT}
      ref={scene}
      aria-label='A train crossing a mountain viaduct'
    />
  );
}
