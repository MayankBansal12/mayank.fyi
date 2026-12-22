import { useEffect, useRef } from 'react';
import { strike } from './strike';

export function InkEcho({ enabled, watching }: { enabled: boolean; watching: boolean }) {
  const returning = useRef(false);
  useEffect(() => {
    if (watching) {
      returning.current = true;
      return;
    }
    if (!enabled) {
      returning.current = false;
      return;
    }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const study = new Image();
    if (!reduced.matches) study.src = '/images/mayank-study.webp';
    const sound = new Audio('/sounds/register.wav');
    let timer = 0;
    let active: HTMLElement | undefined;
    let lastY = scrollY,
      lastTime = -Infinity;

    function clear() {
      clearTimeout(timer);
      active?.remove();
      active = undefined;
      if (!sound.paused) sound.pause();
    }
    function pulse(trigger: 'arrival' | 'period' | 'scroll') {
      const board = document.querySelector<HTMLElement>('main.board-surface');
      if (
        !board ||
        document.hidden ||
        reduced.matches ||
        active?.isConnected ||
        performance.now() - lastTime < 520 ||
        document.querySelector(
          '.project-modal-backdrop,dialog[open],.appearance-menu,input:focus,textarea:focus,.scroll-minimap-dragging',
        ) ||
        window.getSelection()?.isCollapsed === false
      )
        return;
      clear();
      lastY = scrollY;
      lastTime = performance.now();
      active = strike(board, study, clear, () => {
        if (
          trigger === 'period' ||
          (trigger === 'scroll' && navigator.userActivation?.hasBeenActive)
        ) {
          sound.volume = trigger === 'period' ? 0.18 : 0.095;
          sound.currentTime = 0;
          void sound.play().catch(() => {
            /* Playback may require a direct gesture. */
          });
        }
      });
    }
    function scroll() {
      clear();
      if (Math.abs(scrollY - lastY) < innerHeight * 0.75 || performance.now() - lastTime < 5400)
        return;
      timer = window.setTimeout(() => pulse('scroll'), 190);
    }
    function click(event: MouseEvent) {
      if (event.target instanceof Element && event.target.closest('.ink-dot')) pulse('period');
    }
    if (!returning.current) timer = window.setTimeout(() => pulse('arrival'), 820);
    returning.current = false;
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', clear);
    document.addEventListener('pointerdown', clear, true);
    document.addEventListener('keydown', clear, true);
    document.addEventListener('click', click);
    document.addEventListener('visibilitychange', clear);
    reduced.addEventListener('change', clear);
    return () => {
      clear();
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', clear);
      document.removeEventListener('pointerdown', clear, true);
      document.removeEventListener('keydown', clear, true);
      document.removeEventListener('click', click);
      document.removeEventListener('visibilitychange', clear);
      reduced.removeEventListener('change', clear);
    };
  }, [enabled, watching]);
  return null;
}
