import { notebook } from './notebook';

// Capture the board at its real scroll offset. The two plates include the
// dotted paper, full-bleed rules, sticky controls and the fixed minimap.
// Never transform the live page or make a second set of interactive targets.
function impression(board: HTMLElement) {
  const copy = board.cloneNode(true) as HTMLElement;
  const sections = board.querySelectorAll('.portfolio-rail > section, .portfolio-rail > div');
  copy
    .querySelectorAll<HTMLElement>('.portfolio-rail > section, .portfolio-rail > div')
    .forEach((section, i) => {
      const r = sections[i].getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) {
        section.style.height = `${r.height}px`;
        section.replaceChildren();
      }
    });
  for (const n of copy.querySelectorAll('[id]')) n.removeAttribute('id');
  for (const field of copy.querySelectorAll('input')) {
    field.removeAttribute('name');
    field.value = '';
  }
  return copy;
}

function plate(print: HTMLElement, board: HTMLElement) {
  const layer = document.createElement('div');
  layer.className = 'ink-plate';
  const roll = document.createElement('div');
  layer.append(roll);
  roll.append(print);
  // cloneNode copies canvas dimensions, not the portrait or moving train.
  for (const canvas of print.querySelectorAll('canvas')) {
    const source = board.querySelector<HTMLCanvasElement>(`canvas.${canvas.classList[0]}`);
    if (source) canvas.getContext('2d')?.drawImage(source, 0, 0);
  }
  return layer;
}

// Dust in the margins, with broken runs of ink at the edge of each slip.
// Draw once per strike. Only the position and opacity change during playback.
function grit(tears: number[]) {
  const canvas = document.createElement('canvas');
  const w = Math.min(1440, innerWidth);
  canvas.width = w;
  const h = Math.min(1080, innerHeight);
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const tile = document.createElement('canvas');
  tile.width = 201;
  tile.height = 147;
  const t = tile.getContext('2d');
  if (!t) return canvas;
  const pixels = t.createImageData(tile.width, tile.height);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const white = Math.random() > 0.5;
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = white ? 255 : 0;
    pixels.data[i + 3] = Math.random() ** 3 * 41;
  }
  t.putImageData(pixels, 0, 0);
  ctx.fillStyle = ctx.createPattern(tile, 'repeat') ?? 'transparent';
  ctx.fillRect(0, 0, w, h);
  for (const seam of tears) {
    const y = Math.round(h * seam);
    const drift = Math.random() * w;
    for (let i = 0; i < w * 0.62; i++) {
      const x = Math.random() * w;
      const spread = Math.sin((x + drift) * 0.009) * 0.5 + 0.5;
      ctx.fillStyle = ['#e03a3499', '#0eacbf99', '#fff9', '#211a2388'][i % 4];
      ctx.fillRect(
        x,
        Math.round(y + (Math.random() - 0.5) * (2 + spread * 12)),
        1 + Math.random() ** 5 * spread * 32,
        1,
      );
    }
  }
  return canvas;
}

export function strike(
  board: HTMLElement,
  study: HTMLImageElement,
  finish: () => void,
  onStart: () => void,
) {
  const overlay = document.createElement('div');
  overlay.className = 'ink-strike';
  overlay.inert = true;
  overlay.setAttribute('aria-hidden', 'true');
  const sheet = document.createElement('div');
  sheet.className = 'ink-sheet';
  const copy = impression(board);
  const red = plate(copy.cloneNode(true) as HTMLElement, board);
  const cyan = plate(copy, board);
  const tears = [0.18, 0.43, 0.76].map((y) => y + (Math.random() - 0.5) * 0.15);
  // At the gaps the stationary paper underneath shows through.
  const cuts = tears.map((y, i) => {
    const top = y * 100;
    const end = top + [1.1, 3.4, 0.65][i];
    return `100% ${top}%, 0 ${top}%, 0 ${end}%, 100% ${end}%`;
  });
  sheet.style.clipPath = `polygon(0 0,100% 0,${cuts.join(',')},100% 100%,0 100%)`;
  sheet.append(cyan, red);
  const grain = grit(tears);
  const draft = notebook(board, study);
  overlay.append(sheet, draft, grain);
  document.body.append(overlay);
  const grid = board.querySelector('.github-grid-scroll');
  for (const layer of [cyan, red]) {
    if (layer.firstElementChild) layer.firstElementChild.scrollTop = scrollY;
    const calendar = layer.querySelector('.github-grid-scroll');
    if (grid && calendar) calendar.scrollLeft = grid.scrollLeft;
  }

  // A small wind-up, one missed tooth, a shorter catch, then a clean lock.
  // Land on whole pixels. Red runs ahead of the paper before snapping back.
  const sign = Math.random() < 0.5 ? -1 : 1;
  const duration = 460;
  const poses = [
    [0, 0, 0, 0, 0],
    [42, 1, 0, -2, 0.32],
    [74, -5, 1, 6, 0.68],
    [126, -2, 0, 4, 0.66],
    [178, -1, 0, 3, 0.58],
    [210, 0, 0, 1, 0.28],
    [238, 3, -1, -4, 0.54],
    [314, 1, 0, -2, 0.38],
    [358, 0, 0, -1, 0.18],
    [460, 0, 0, 0, 0],
  ];
  const pulse = sheet.animate(
    poses.map(([ms, , , , opacity]) => ({ offset: ms / duration, opacity })),
    { duration, fill: 'both' },
  );
  const drawing = draft.animate(
    [
      { opacity: 0 },
      { opacity: 0, offset: 0.13 },
      { opacity: 1, offset: 0.21, transform: 'translateX(-2px)' },
      { opacity: 1, offset: 0.54, transform: 'translateX(0)' },
      { opacity: 0, offset: 0.69 },
      { opacity: 0 },
    ],
    { duration, fill: 'both' },
  );
  board
    .querySelector('.footer-train')
    ?.dispatchEvent(new CustomEvent('ink-register', { detail: { draft: drawing, overlay } }));
  grain.animate(
    poses.map(([ms, , , , opacity]) => ({ offset: ms / duration, opacity })),
    { duration, fill: 'both' },
  );
  const step = { duration, fill: 'both', easing: 'linear' } as const;
  sheet.animate(
    poses.map(([ms, x, y]) => ({
      offset: ms / duration,
      easing: 'step-end',
      transform: `translate(${x * sign}px,${y}px)`,
    })),
    step,
  );
  red.animate(
    poses.map(([ms, , , x]) => ({
      offset: ms / duration,
      easing: 'step-end',
      transform: `translateX(${x * sign}px)`,
    })),
    step,
  );
  grain.animate([{ transform: 'translate(-2%,0)' }, { transform: 'translate(0,-1%)' }], {
    duration,
    easing: 'steps(7)',
  });
  // A busy frame can delay the compositor. Don't let the sound get ahead.
  void pulse.ready.then(
    () => {
      if (overlay.isConnected) onStart();
    },
    () => {
      /* Interrupted before first paint. */
    },
  );
  pulse.onfinish = () => {
    if (overlay.isConnected) finish();
  };
  return overlay;
}
