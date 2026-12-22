// Draw once in page coordinates. A fixed seed keeps the pencil marks on
// the page still when the light, paper, or colour of the train changes.
type Pen = CanvasRenderingContext2D;
export const HEIGHT = 168;
export const WIDTH = 760;
export const LENGTH = 148;
export const DURATION = 7680;
export function lightAt(hour: number) {
  if (hour < 5 || hour >= 20) return 'night';
  if (hour < 11) return 'morning';
  return hour < 17 ? 'afternoon' : 'sunset';
}
type Light = ReturnType<typeof lightAt>;

function pencil(c: Pen, ink: string, initialSeed: number) {
  c.lineCap = 'round';
  c.lineJoin = 'round';
  let seed = initialSeed;
  const r = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    },
    j = (k = 1) => (r() - 0.5) * k;
  function path(s: string, a = 0.7, w = 1, fill: string | null = null, color = ink) {
    const p = new Path2D(s);
    if (fill) {
      c.fillStyle = fill;
      c.globalAlpha = 1;
      c.fill(p);
    }
    c.globalAlpha = a;
    c.lineWidth = w;
    c.strokeStyle = color;
    c.stroke(p);
  }
  function pen(x: number, y: number, u: number, v: number, a = 0.7, w = 1, d = 1, color = ink) {
    const t = Math.min(1, Math.hypot(x - u, y - v) / 17) * d;
    path(
      'M' +
        [x + j(t), y + j(t)] +
        ' Q' +
        [(x + u) / 2 + j(2 * t), (y + v) / 2 + j(2 * t), u + j(t), v + j(t)],
      a,
      w,
      null,
      color,
    );
  }
  function circle(x: number, y: number, R: number, a: number, w: number) {
    c.beginPath();
    for (let i = 0; i <= 70; i++) {
      const t = i * 0.098,
        R2 = R + j(0.53) + 0.52 * Math.sin(3 * t);
      c.lineTo(x + R2 * Math.cos(t), y + R2 * Math.sin(t));
    }
    c.globalAlpha = a;
    c.lineWidth = w;
    c.strokeStyle = ink;
    c.stroke();
  }

  return { path, pen, circle, r, j };
}

function sky(c: Pen, ink: string, light: Light) {
  const { circle, path, pen, r, j } = pencil(c, ink, 37211);
  if (light !== 'night') {
    c.save();
    c.translate(
      light === 'morning' ? -36 : light === 'sunset' ? 12 : 0,
      light === 'afternoon' ? -20 : light === 'morning' ? 0 : 10,
    );
    circle(429, 53, 18, 0.75, 1.2);
    circle(430, 52, 18.5, 0.42, 0.66);
    for (let i = 0; i < 13; i++) {
      const t = i * 0.49 + j(0.15),
        D = 24 + r() * 7;
      pen(
        429 + 22 * Math.cos(t),
        53 + 22 * Math.sin(t),
        429 + D * Math.cos(t),
        53 + D * Math.sin(t),
        0.69,
        1.15,
      );
    }
    for (let i = 0; i < 12; i++) {
      const y = i * 1.5 - 1,
        x = Math.sqrt(17 * 17 - y * y);
      pen(428 - x, 54 + y, 429 + x, 52 + y, 0.35, 0.75);
    }
    c.restore();
    for (const [x, y, f] of [
      [321, 43, 5],
      [339, 33, 4],
      [347, 47, 3],
      [360, 26, 3],
    ])
      path(
        'M' +
          [x - f, y] +
          'q' +
          [f * 0.7, 0, f, f * 0.58] +
          'q' +
          [0.3 * f, -0.9 * f, f * 1.27, -f],
        0.88,
        1.28,
      );
  } else {
    path('M439 17C415 17 409 46 428 53Q442 58 451 44C434 48 428 29 439 17Z', 0.86, 1.35);
    path('M434 18Q416 24 422 46M437 19Q423 35 440 43', 0.65, 0.66);
    for (let i = 0; i < 35; i++) {
      const x = 95 + r() * 570,
        y = 8 + r() * 47;
      if (Math.hypot(x - 431, y - 33) < 27) continue;
      const f = i % 4 === 0 ? 3.5 : 0.75;
      pen(x - f, y, x + f, y, 0.8, 1);
      pen(x, y - f * 1.4, x, y + f * 1.4, 0.8, 1);
    }
  }
}

function landscape(c: Pen, paper: string, ink: string) {
  const { path, pen, r, j } = pencil(c, ink, 652);
  function mountain(points: number[][], shade: number) {
    const ridge = points.slice(1).reduce(
      (arr, [u, v], i) => {
        const [x, y] = points[i];
        const n = Math.ceil((u - x) / 4.5);
        for (let k = 1; k <= n; k++)
          arr.push([x + ((u - x) * k) / n, y + ((v - y) * k) / n + (k === n ? 0 : j(4))]);
        return arr;
      },
      [points[0]],
    );
    const s = `M${ridge.join('L')}`;
    // Erase hidden ridge lines instead of painting an opaque sky. The
    // dotted page (including its colour transition) shows through.
    c.save();
    c.globalCompositeOperation = 'destination-out';
    c.globalAlpha = 1;
    c.fill(new Path2D(`${s}V100H${points[0][0]}Z`));
    c.restore();
    path(s, shade, 1.3);
    for (let k = 1; k < ridge.length; k++) {
      const [x, y] = ridge[k],
        [u, v] = ridge[k - 1];
      if (r() < 0.37) pen(u - 4, v + 1, x + 1, y + 1, shade * 0.6, 0.67, 2);
      if (y > 84) continue;
      // Hatch only the slopes in shadow, leaving the other faces bare.
      if (y > v) {
        const h = Math.min(85 - y, 6 + r() * 16);
        for (let m = 0; m < 3; m++) {
          const t = h * (0.3 + 0.9 * r());
          pen(
            x - m * 1.5,
            y + j(3),
            x - m * 1.4 - t * 0.65,
            y + t,
            shade * (0.3 + 0.65 * r()),
            0.45 + 0.6 * r(),
          );
        }
      } else if (r() < 0.5) pen(x, y, x - 7, y + 8, shade * 0.45, 0.75);
    }
  }
  mountain(
    [
      [106, 77],
      [206, 46],
      [278, 69],
      [323, 48],
      [373, 79],
      [400, 65],
      [414, 70],
      [504, 51],
      [589, 72],
      [684, 57],
    ],
    0.36,
  );
  mountain(
    [
      [32, 92],
      [97, 58],
      [133, 76],
      [176, 45],
      [194, 52],
      [229, 19],
      [244, 39],
      [252, 35],
      [303, 76],
      [319, 71],
      [352, 89],
      [403, 79],
      [460, 90],
      [523, 42],
      [543, 53],
      [577, 26],
      [596, 51],
      [604, 46],
      [643, 77],
      [677, 61],
      [728, 91],
    ],
    0.77,
  );
  path(
    'M193 53l12 -3 1 5 10 -9 6 3 6 -17 6 10 3 -5 8 11 6 -2 8 10M552 47l7 4 4 -10 6 4 6 -11 7 10 2 -5 8 10 5 -1',
    0.6,
    1,
  );
  for (const [x, y, l] of [
    [108, 39, 44],
    [130, 34, 38],
    [273, 63, 32],
    [373, 70, 55],
    [461, 38, 23],
    [604, 34, 44],
    [316, 81, 22],
  ])
    for (let i = 0; i < 3; i++) pen(x + j(9), y + 2 * i, x + l * r(), y + 2 * i - 1, 0.29, 0.77);
  for (let i = 0; i < 54; i++) {
    const x = 380 + j(99),
      y = 132 + r() * 26;
    pen(x, y, x + 4 + r() * 22, y - 0.6, 0.2 + r() * 0.4, 0.75);
  }
  // Seven stone arches and their reflections.
  for (let x = 205; x < 553; x += 50) {
    const b = 151 - Math.abs(355 - x) * 0.078 + j(3);
    c.save();
    c.translate(x, 0);
    const a =
      'M0 107L.3 ' +
      b +
      'l5 1 L6 137C6 111 45 107 46 137L46 ' +
      (b + 1) +
      'L51 ' +
      (b - 1) +
      'L50 106Z';
    path(a, 0.87, 1.38, paper);
    path(`M8 ${b + 1}L9 136Q11 118 29 118M5 133Q8 112 31 116M45 129Q48 132 47 ${b}`, 0.7, 0.8);
    for (let i = 0; i < 9; i++) pen(1, 114 + 3 * i, 6, 110 + 3 * i, 0.63, 0.82);
    for (let i = 0; i < 12; i++) pen(i * 4, 112 + r() * 3, i * 4 + 4, 109, 0.3, 0.8);
    for (let i = 0; i < 3; i++) pen(-4, b - 2 + i * 2, 8 + r() * 6, b - 2 + i * 2, 0.65, 0.87);
    pen(-7, b + 1, 14, b + 1, 0.68, 0.91);
    c.restore();
  }
  for (let i = 0; i < 3; i++) pen(105, 102 + i * 3, 652, 102 + i * 3, 0.92, i === 1 ? 2 : 1.3, 1.5);
  for (let x = 157; x < 610; x += 5) pen(x, 102, x - 0.4, 105, 0.85, 1);
}

function banks(c: Pen, mask: Path2D, ink: string) {
  const { path, pen, r, j } = pencil(c, ink, 1790);
  function tree(x: number, y: number, h: number) {
    const X = x + j(h * 0.12);
    pen(X, y - h, x, y, 0.94, 1.45);
    for (let i = 1; i < 13; i++) {
      const t = i * 0.066,
        xx = X + t * (x - X),
        yy = y - h + h * t,
        l = (t + 0.1) * h * (0.13 + 0.12 * r());
      for (const d of [-1, 1]) {
        const q = d * l * (0.64 + r() * 0.48);
        pen(xx, yy, xx + q, yy + h * (0.06 + r() * 0.09), 0.7 + r() * 0.3, 1.12, 2);
        pen(xx, yy + h * 0.04, xx + q * 0.72, yy + h * 0.13, 0.82, 1.38);
      }
    }
  }
  for (let side = 0; side < 2; side++) {
    c.save();
    if (side) {
      c.translate(760, 0);
      c.scale(-1, 1);
    }
    const bank = (x: number) =>
      95 +
      Math.max(0, x - 104) * 0.33 +
      5 * Math.sin(0.056 * x + 1.7 * side) +
      Math.sin(0.2 * x) * 1.2;
    let s = 'M13 100';
    for (let x = 14; x < 306; x += 3) s += `L${[x, bank(x) + j(2)]}`;
    mask.addPath(new Path2D(`${s}L304 162H14Z`), side ? { a: -1, e: WIDTH } : {});
    path(s, 0.88, 1.35);
    for (let i = 0; i < 169; i++) {
      const x = 32 + r() * 248,
        y = bank(x) + r() * 8,
        h = (5 + r() * 24) * (1 - x / 315) * Math.min(1, (x - 23) / 45);
      pen(x, y, x - h * 0.74, y + h, 0.29 + 0.46 * r(), 0.54 + r() * 0.64);
    }
    for (let x = 54; x < 285; x += r() * 13 + 4)
      tree(x, bank(x) + 3, (14 + r() * 39) * (1 - x / 335));
    tree(79, bank(79), 62 - side * 9);
    for (let i = 0; i < 28; i++) {
      const x = 45 + r() * 243,
        y = bank(x) + r() * 19;
      pen(x, y, x + 4 + r() * 26, y - 1, 0.46, 0.9);
    }
    c.restore();
  }
}

function carriage(
  c: Pen,
  paper: string,
  ink: string,
  accent: string,
  lit: boolean,
  draft: boolean,
) {
  const { path, pen, circle, j } = pencil(c, ink, 283);
  c.translate(6, 12);
  if (draft) {
    // Overdraw the guides and leave the last windows unfinished.
    for (const y of [-2, 10, 18]) pen(-5, y, 153, y + 1, 0.65, 0.8, 2);
    for (const x of [0, 48, 100, 144]) pen(x, -7, x + 1, 23, 0.56, 0.86, 2);
    pen(0, 1, 145, -2, 0.55, 1.1, 3);
  }
  for (let i = 0; i < 3; i++) {
    c.save();
    c.translate(i * 50, 0);
    pen(3, 17, 45, 17, 0.97, 3);
    pen(0, 15, 47, 15, 0.95, 1.7);
    for (const x of [8, 39]) circle(x, 17, 2.2, 0.9, 1.2);
    path(
      i === 2
        ? 'M.2 15L0 4Q1 1 4 1L37 1Q41 0 43 5L48 12 47 15Z'
        : 'M0 15L.3 4Q0 1 4 1L43 .5Q48 0 47.5 5L48 15Z',
      draft ? 0.84 : 0.99,
      draft ? 1.1 : 1.45,
      draft ? paper : accent,
    );
    if (!draft) pen(1, 12, 46, 12, 0.92, 1.6, 1, paper);
    else {
      pen(-3, 12, 51, 11, 0.6, 0.84);
      pen(1, 2, 46, 0, 0.45, 1.3);
      for (let k = 0; k < 6; k++) pen(4 * k, 14, 4 * k + 5, 9, 0.53, 0.8);
    }
    pen(4, 0, 38, 0, 0.93, 1.44);
    for (let k = 0; k < (draft ? 5 - 2 * i : 6); k++) {
      const x = 3 + 6 * k;
      path(`M${[x, 4 + j(1)]}l4 -.2 .1 5 -4 .2Z`, 0.91, 0.93, lit && !draft ? '#ffcf62' : paper);
    }
    path('M40 4l3 .1 2 5 -5 0Z', 0.99, 1, ink);
    if (i === 1) path('M21 0l-7 -5 8 -4 8 .5M24 0l-6 -5 7 -4', 1, 1);
    c.restore();
  }

  if (lit && !draft) {
    // A pair of fine headlamp rays, not a glow filter.
    pen(146, 12, 148, 12, 1, 2, 0, '#ffcf62');
    pen(150, 11, 172, 8, 0.56, 1);
    pen(151, 13, 161, 14, 0.52, 1);
  }
}

function plate(draw: (c: Pen) => void, width = WIDTH, height = HEIGHT) {
  const canvas = document.createElement('canvas');
  canvas.width = width * 2;
  canvas.height = height * 2;
  const c = canvas.getContext('2d');
  if (c) {
    c.scale(2, 2);
    draw(c);
  }
  return canvas;
}

export function printValley(paper: string, ink: string, accent: string, light: Light) {
  const mask = new Path2D();
  const lit = light === 'sunset' || light === 'night';
  const sprite = (draft: boolean) =>
    plate((c) => carriage(c, paper, ink, accent, lit, draft), 182, 37);
  return {
    ink,
    paper,
    back: plate((c) => {
      sky(c, ink, light);
      landscape(c, paper, ink);
    }),
    mask,
    track: new Path2D(track),
    front: plate((c) => banks(c, mask, ink)),
    train: sprite(false),
    pencil: sprite(true),
  };
}

// The train emerges from behind the pines, never from the edge of a box.
const track = 'M77 69L83 82L80 84L89 93L84 92L93 107H669L677 92L671 94L682 81L679 80L684 69Z';
export function crossing(
  ctx: Pen,
  print: ReturnType<typeof printValley>,
  x: number,
  draft: number,
) {
  ctx.save();
  ctx.clip(print.track);
  if (draft < 1) {
    ctx.globalAlpha = 1 - draft;
    ctx.drawImage(print.train, x - LENGTH / 2 - 6, 71, 182, 37);
  }
  if (draft > 0) {
    ctx.globalAlpha = draft;
    ctx.drawImage(print.pencil, x - LENGTH / 2 - 6, 71, 182, 37);
  }
  ctx.restore();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fill(print.mask);
  ctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(print.front, 0, 0, WIDTH, HEIGHT);
}

export function weather(c: Pen, light: Light, ms: number, ink: string, paper: string) {
  if (light === 'morning') {
    c.save();
    c.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const x = 121 + 145 * i + Math.sin(ms * 0.00032 + i * 2) * 36;
      const y = 69 + (i % 2) * 6;
      c.strokeStyle = paper;
      c.globalAlpha = 0.72;
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 79, y - 1);
      c.stroke();
      c.strokeStyle = ink;
      c.globalAlpha = 0.32;
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(x + 12, y + 2);
      c.lineTo(x + 93, y + 1);
      c.stroke();
    }
    c.restore();
  }
  const p = ((ms % 23600) - 3400) / 900;
  if (light !== 'night' || p < 0 || p > 1) return;
  const x = 412 - 96 * p,
    y = 6 + 39 * p;
  c.save();
  c.translate(x, y);
  c.globalAlpha = Math.sin(Math.PI * p);
  c.strokeStyle = ink;
  c.lineWidth = 1.2;
  c.stroke(new Path2D('M0 -4V4M-3 0H3M4 -2L38 -16M8 -1L23 -7'));
  c.restore();
}
