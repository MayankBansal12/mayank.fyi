// The film uses a larger crop of the very same photo as the avatar. Rebuild
// its object-fit:cover rectangle so the eyes land in the right place, even
// when the viewer started playback at the bottom of the page.
export function landPortrait(dialog: HTMLDialogElement, done: () => void) {
  const source = dialog.querySelector<HTMLCanvasElement>(
    '.film-photograph canvas[data-ready="true"]',
  );
  const target = document.querySelector('.portfolio-portrait[data-ready="true"]');
  const film = dialog.querySelector<HTMLElement>('.film');
  if (!source || !target || !film || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    done();
    return;
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
  const from = source.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const zoom = Math.max(from.width / source.width, from.height / source.height);
  const width = source.width * zoom;
  const height = source.height * zoom;
  const [px, py] = getComputedStyle(source)
    .objectPosition.split(' ')
    .map((v) => parseFloat(v) / 100);
  const x = from.x + (from.width - width) * px;
  const y = from.y + (from.height - height) * py;
  // Portrait crop (.205, .21, .57 of the original width) relative to
  // FilmStill's (.12, .13, .77, .69) crop. Keep the shot square at landing.
  const left = (width * (0.205 - 0.12)) / 0.77;
  const top = (height * (0.21 - 0.13)) / 0.69;
  const size = (width * 0.57) / 0.77;
  const scale = to.width / size;
  const still = document.createElement('canvas');
  still.width = source.width;
  still.height = source.height;
  const ctx = still.getContext('2d');
  if (!ctx) {
    done();
    return;
  }
  ctx.drawImage(source, 0, 0);
  still.className = 'film-return';
  still.setAttribute('aria-hidden', 'true');
  Object.assign(still.style, {
    width: `${width}px`,
    height: `${height}px`,
    left: `${x}px`,
    top: `${y}px`,
  });
  dialog.append(still);
  dialog.dataset.landing = 'true';
  film.inert = true;
  const ease = 'cubic-bezier(0.77, 0, 0.175, 1)';
  const duration = 1120;
  const options = { duration, fill: 'both' } as const;
  // Clear the old photograph and captions before moving the new print.
  // Keep the dark stage behind it until the page is ready to show through.
  const outgoing = Array.from(film.children, (child) =>
    child.animate([{ opacity: getComputedStyle(child).opacity }, { opacity: 0 }], {
      duration: 180,
      fill: 'forwards',
    }),
  );
  const reveal = target.animate(
    [{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1, offset: 0.83 }, { opacity: 1 }],
    options,
  );
  const fade = film.animate(
    [{ opacity: 1 }, { opacity: 1, offset: 0.26 }, { opacity: 0, offset: 0.69 }, { opacity: 0 }],
    options,
  );
  still.animate(
    [
      {
        transform: 'translate(0px,0px) scale(1)',
        clipPath: `inset(${from.top - y}px ${width - from.right + x}px ${height - from.bottom + y}px ${from.left - x}px round 0px)`,
      },
      {
        transform: `translate(${to.x - x - scale * left}px,${to.y - y - scale * top}px) scale(${scale})`,
        clipPath: `inset(${top}px ${width - left - size}px ${height - top - size}px ${left}px round ${size * 0.1}px)`,
      },
    ],
    { duration: duration * 0.84, fill: 'forwards', easing: ease },
  );
  const resolve = still.animate(
    [{ opacity: 0 }, { opacity: 1, offset: 0.16 }, { opacity: 1, offset: 0.72 }, { opacity: 0 }],
    options,
  );
  resolve.onfinish = done;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  reduced.addEventListener('change', done, { once: true });
  window.addEventListener('resize', done, { once: true });
  return () => {
    reduced.removeEventListener('change', done);
    window.removeEventListener('resize', done);
    resolve.cancel();
    fade.cancel();
    reveal.cancel();
    for (const animation of outgoing) animation.cancel();
    still.remove();
    film.inert = false;
    delete dialog.dataset.landing;
  };
}
