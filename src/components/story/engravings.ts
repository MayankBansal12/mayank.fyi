// The illustrations use a 720 × 640 printing plate, with (0,0) at top left.
// All positions are functions of the playhead, including the camera moves.
type Ink = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
const ivory = '#d0e4ed';
const orange = '#f47b94';
const black = '#0a0914';
const tau = Math.PI * 2;
export const progress = (t: number, start: number, length: number) =>
  Math.max(0, Math.min(1, (t - start) / length));
const ease = (t: number) => t * t * (3 - 2 * t);
function gradient(c: Ink, x: number, y: number, u: number, v: number, ...stops: string[]) {
  const g = c.createLinearGradient(x, y, u, v);
  stops.forEach((s, i) => {
    g.addColorStop(i / (stops.length - 1), s);
  });
  return g;
}
function fill(c: Ink, d: string, color: Paint) {
  c.fillStyle = color;
  c.fill(new Path2D(d));
}
function line(c: Ink, d: string, color: Paint, width = 1) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke(new Path2D(d));
}
function oval(c: Ink, x: number, y: number, w: number, h: number, color: Paint) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, tau);
  c.fillStyle = color;
  c.fill();
}
function star(c: Ink, x: number, y: number, r: number, color: Paint) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  fill(c, 'M0 -1 Q.04 -.05 .78 0 Q.04 .05 0 1 Q-.04 .05 -.78 0 Q-.04 -.05 0 -1', color);
  c.restore();
}
function sky(c: Ink, t: number) {
  for (let i = 1; i < 90; i++) {
    const x = (i * 317) % 720,
      y = (i * i * 53) % 460;
    if (i % 16 === 0) star(c, x, y, 10 + 5 * Math.sin(t * 0.004 + i), ivory);
    else oval(c, x, y, i % 3 === 0 ? 1.4 : 0.8, 1, i % 3 === 0 ? '#9e95ad' : '#585268');
  }
}

// A carved knight. Each bevel picks up light from the sunset behind it.
function knight(c: Ink) {
  const stone = gradient(
    c,
    246,
    193,
    473,
    354,
    ivory,
    '#ac97af',
    '#686087',
    '#393551',
    '#17172b',
    '#0c0c1b',
  );
  const silhouette =
    'M262 437 Q267 402 312 365 Q359 327 354 274 Q331 303 300 293 L266 316 Q257 334 239 332 L214 319 Q202 311 211 286 L270 204 L275 183 L308 160 L296 108 Q325 118 342 141 L358 105 L376 139 Q462 142 499 262 Q524 342 469 415 L476 437 Z';
  line(c, silhouette, '#ce92ad', 6);
  fill(c, silhouette, stone);
  fill(c, 'M311 127 L337 155 L317 161Z M358 117 L371 147 L352 160Z', '#533650');
  fill(c, 'M363 153 Q430 134 476 228 Q428 169 363 153', ivory);
  fill(
    c,
    'M357 163 C464 196 510 315 457 414 L421 428 Q484 357 422 251 Q405 211 357 163',
    gradient(c, 435, 160, 450, 419, '#d591b3', '#784369', '#281930', '#0c0a17'),
  );
  for (let i = 0; i < 13; i++) {
    const a = i * 0.119;
    const x = 361 + 139 * Math.sin(a),
      y = 145 + 166 * (1 - Math.cos(a));
    line(c, `M${x} ${y} q-18 5 -27 22`, '#382139', 3);
  }
  fill(c, 'M212 287 L277 210 L291 180 L326 166 L301 198 L302 220 L231 280 Z', ivory);
  fill(c, 'M230 284 L289 229 L325 203 L295 262 L254 291 L252 317 L228 322Z', '#716486');
  fill(c, 'M285 213 Q298 191 323 196 Q312 222 285 213', '#211832');
  oval(c, 302, 206, 4, 3, ivory);
  fill(c, 'M215 301 Q215 285 233 290 Q233 299 215 301', '#312438');
  line(c, 'M217 314 Q235 311 249 304', '#372239', 3);
  fill(
    c,
    'M254 316 L313 264 Q328 284 351 258 Q361 292 394 285 Q394 341 323 385 L286 427 L262 435 Q269 406 313 364 Q359 330 354 274 Q331 303 300 293Z',
    gradient(c, 302, 251, 338, 420, '#3d234a', '#141026', '#c57897'),
  );
  fill(
    c,
    'M318 244 Q324 216 352 215 Q381 248 343 268 Q325 273 318 244',
    gradient(c, 325, 225, 356, 269, '#ccb9c7', '#755881', '#4a305b'),
  );
  line(c, 'M278 428 Q373 334 380 321 M398 195 Q507 282 455 392', '#d491ab', 2);
  const metal = gradient(
    c,
    233,
    0,
    491,
    0,
    '#846384',
    ivory,
    '#917198',
    '#58446b',
    '#2c213e',
    '#100e1f',
    '#3a2740',
  );
  fill(c, 'M261 428 L472 428 Q501 449 489 468 L238 468 Q238 448 261 428', metal);
  for (const [y, w, h] of [
    [425, 110, 12],
    [442, 118, 7],
    [468, 133, 16],
    [481, 137, 10],
  ]) {
    oval(c, 365, y + 6, w, h, black);
    oval(c, 365, y, w, h, metal);
    line(c, `M${365 - w} ${y} q4 -10 ${w} -9`, ivory, 2);
  }
}
// Paint depth planes once. Blurring the far print instead of a CSS filter
// over the whole frame preserves the ink around the eye and keeps it cheap.
function layer(draw: (ctx: Ink) => void, blur: number) {
  const surface = document.createElement('canvas');
  surface.width = 720;
  surface.height = 640;
  const ctx = surface.getContext('2d');
  if (ctx) {
    draw(ctx);
    if (blur && 'filter' in ctx) {
      ctx.globalCompositeOperation = 'copy';
      ctx.filter = `blur(${blur}px)`;
      ctx.drawImage(surface, 0, 0);
    }
  }
  return surface;
}

function horizon(c: Ink) {
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.moveTo(0, 480);
    for (let x = 0; x <= 720; x += 4) {
      const y =
        293 +
        i * 41 +
        Math.sin(x * 0.029 + i * 8) * 18 +
        Math.cos(x * 0.057) * 8 +
        Math.sin(x * x) * 4 +
        Math.sin(x / 210) * 29;
      c.lineTo(x, y);
    }
    c.lineTo(720, 480);
    c.fillStyle = ['#462040', '#2c1a36', '#18162a'][i];
    c.fill();
  }
  c.fillStyle = black;
  c.fillRect(0, 422, 720, 218);
  const depth = [0, 9, 21, 37, 60, 94, 144, 222];
  for (let j = 0; j < depth.length - 1; j++) {
    const y = 422 + depth[j],
      z = 422 + depth[j + 1],
      a = (y - 397) * 1.7,
      b = (z - 397) * 1.7;
    for (let k = -10; k <= 10; k++) {
      if ((k + j) % 2 === 0) continue;
      fill(
        c,
        `M${360 + (k - 0.5) * a} ${y}h${a}L${360 + (k + 0.5) * b} ${z}h-${b}Z`,
        gradient(c, 360, 418, 360, 640, '#ae7195', '#603953', '#29263c', '#000'),
      );
    }
  }
}
function sun(c: Ink) {
  const sunY = 267;
  const haze = c.createRadialGradient(372, 267, 110, 372, 267, 330);
  haze.addColorStop(0, '#692849');
  haze.addColorStop(1, '#00000000');
  oval(c, 372, 267, 330, 330, haze);
  oval(
    c,
    372,
    sunY,
    186,
    186,
    gradient(c, 0, sunY - 186, 0, sunY + 170, '#e17991', '#b34168', '#7c2856', '#451937'),
  );
  for (let i = 0; i < 19; i++) {
    c.fillStyle = '#170f2877';
    c.fillRect(125, sunY + 12 + i * 8, 490, 1 + i * 0.24);
  }
}
function expose() {
  return {
    sun: layer(sun, 4),
    horizon: layer(horizon, 2.7),
    piece: layer(knight, 0.7),
    shadow: layer(knight, 6),
  };
}
let planes: ReturnType<typeof expose> | undefined;
function opening(c: Ink, t: number) {
  planes ??= expose();
  const dawn = ease(progress(t, 0, 2800));
  sky(c, t);
  c.drawImage(planes.sun, 0, 40 - 71 * dawn);
  c.drawImage(planes.horizon, 0, 0);
  // Foreground and backdrop travel at different rates during the pullback.
  c.translate(32 - 49 * dawn, 0);
  oval(c, 398, 493, 190, 24, '#090716ed');
  c.translate(360, 486);
  c.scale(1.09 - dawn * 0.09, 1.09 - dawn * 0.09);
  c.translate(-360, -486);
  const sharp = ease(progress(t, 60, 1060));
  if (sharp < 1) {
    c.globalAlpha = 1 - sharp;
    c.drawImage(planes.shadow, 0, 0);
  }
  c.globalAlpha = sharp;
  c.drawImage(planes.piece, 0, 0);
  // A small moving glint follows the eye rather than lighting the frame.
  const glint = Math.sin(progress(t, 980, 540) * Math.PI) ** 4;
  if (glint > 0) {
    c.globalAlpha *= glint;
    star(c, 302, 206, 10, '#dcf9ff');
    oval(c, 302, 206, 26, 1, '#b4edff8a');
  }
}

function match(c: Ink, t: number, game: number) {
  const size = 32;
  const move = progress(t, game * 33, 3000) * 5;
  const files = game % 2 ? [3, 6, 4, 2, 0] : [4, 2, 3, 5, 1];
  const plays = files.map((_, i) => files[(i + game) % files.length]);
  c.fillStyle = '#181527';
  c.fillRect(-2, -2, 260, 260);
  for (let i = 0; i < 64; i++) {
    const x = i % 8,
      y = Math.floor(i / 8);
    c.fillStyle = (x + y) % 2 ? '#352743' : '#846687';
    c.fillRect(x * size, y * size, size, size);
  }
  const rank = [0, 1, 6, 7];
  for (const y of rank) {
    for (let x = 0; x < 8; x++) {
      const dark = y < 2,
        pawn = y === 1 || y === 6;
      const turn = plays.indexOf(x);
      const p = pawn && turn >= 0 ? ease(progress(move, turn + (dark ? 0.45 : 0), 0.52)) : 0;
      if (p > 0 && turn === Math.floor(move)) {
        c.fillStyle = '#e37394';
        c.fillRect(x * size, (y + (dark ? 2 : -2)) * size, size, size);
      }
      const xx = x * size + 16,
        yy = (y + p * (dark ? 2 : -2)) * size + 16;
      const ink = dark ? '#151329' : '#c5c5da';
      c.save();
      c.translate(xx, yy);
      c.lineWidth = 2.5;
      c.strokeStyle = dark ? '#77597c' : '#2e2441';
      const head = pawn
        ? 'M-4 1 A6 6 0 1 1 4 1'
        : [
            'M-5 1 L-8 -10 H8 L5 1',
            'M-5 1 L-8 -3 L1 -12 Q9 -8 5 1',
            'M-5 1 Q-9 -6 0 -12 Q9 -6 5 1',
            'M-5 1 L-10 -10 L-4 -5 L0 -13 L4 -5 L10 -10 L5 1',
          ][Math.min(x, 7 - x)];
      const shape = new Path2D(`${head} L9 10 H-9Z`);
      c.stroke(shape);
      c.fillStyle = ink;
      c.fill(shape);
      c.restore();
    }
  }
}
function tournament(c: Ink, t: number) {
  const zoom = 2.04 - 1.36 * ease(progress(t, 160, 2240));
  c.translate(360, 320);
  c.rotate(-0.09 + 0.09 * ease(progress(t, 100, 3000)));
  c.scale(zoom, zoom);
  const radius = zoom > 0.92 ? 1 : 2;
  for (let y = -radius; y <= radius; y++)
    for (let x = -radius; x <= radius; x++) {
      if ((Math.hypot(x, y) * 290 - 190) * zoom > 410) continue;
      c.save();
      c.translate(x * 290 - 128, y * 290 - 128);
      match(c, t, Math.abs(x + 5 * y));
      c.restore();
    }
}

const price = (x: number, m: number) =>
  350 -
  x * (m ? 0.07 : 0.34) +
  Math.sin(x * 0.029) * 46 +
  Math.sin(x * 0.078 + m) * 17 +
  Math.cos(x * 0.18) * 7 +
  Math.sin(x * 0.038 * m) * 50 -
  Math.sin(x * 0.011) * 35;
export function marketTip(t: number) {
  const extent = progress(t, 0, 3270) * 520 + 54;
  return { extent, center: (extent + 72) / 720, focus: price(extent, 0) / 640 };
}
function trading(c: Ink, t: number) {
  sky(c, t);
  const { extent } = marketTip(t);
  for (let i = 0; i < 13; i++) line(c, `M${72 + 48 * i} 92 v456`, '#3a304e');
  for (let i = 0; i < 9; i++) line(c, `M60 ${126 + i * 48} h600`, '#3a304e');

  for (let i = 0; i < extent; i += 12) {
    const a = price(i, 0),
      b = price(i + 12, 0);
    c.fillStyle = a > b ? '#7c4767' : '#463958';
    c.fillRect(i + 71, Math.min(a, b) - 18, 2, Math.abs(a - b) + 36);
    c.fillRect(i + 68, a, 8, b - a);
  }
  for (let m = 1; m >= 0; m--) {
    const color = m ? '#83cacc' : orange;
    c.beginPath();
    c.moveTo(72, 520);
    for (let x = 0; x <= extent; x++) c.lineTo(72 + x, price(x, m));
    c.lineTo(extent + 72, 520);
    c.fillStyle = gradient(c, 0, 130, 0, 520, `${color}79`, `${color}00`);
    c.fill();
    c.beginPath();
    for (let x = 0; x <= extent; x++) c.lineTo(72 + x, price(x, m));
    c.strokeStyle = color;
    c.lineWidth = 3;
    c.stroke();
    oval(c, 72 + extent, price(extent, m), 7, 7, color);
  }
}
function motion(c: Ink, t: number) {
  sky(c, t);
  c.translate(360, 320);
  const apart = ease(progress(t, 1000, 1000));
  for (let side = -1; side <= 1; side += 2) {
    c.save();
    c.translate(side * 154 * apart, 0);
    c.scale(1 - 0.4 * apart, 1 - 0.4 * apart);
    c.rotate(side * t * 0.00048);
    for (let i = 0; i < 32; i++) {
      c.rotate(tau / 32);
      const radius = 99 + Math.sin((i * tau) / 8 + t * 0.003) * 28;
      c.beginPath();
      c.ellipse(
        0,
        radius,
        side > 0 ? 36 : 64,
        128 + Math.cos(t * 0.002 + i * 0.4) * 12,
        side * Math.sin(t * 0.0015) * 0.68,
        0,
        tau,
      );
      c.strokeStyle = side > 0 ? '#f47999' : '#85ced8';
      c.lineWidth = 2;
      c.stroke();
    }
    c.restore();
  }
}
function voice(c: Ink, t: number) {
  sky(c, t);
  if (t < 2400) {
    for (let i = -32; i <= 32; i++) {
      const wave = t * 0.007 + i * 0.45;
      const amp = Math.max(0, Math.cos(i * 0.049));
      const h =
        4 +
        amp *
          (65 + Math.sin(wave) * 29 + Math.sin(wave * 0.37) * 35) *
          (1 - ease(progress(t, 920, 520)));
      c.fillStyle = i < -32 + t * 0.059 ? orange : '#6e5e8c';
      c.fillRect(357 + i * 9, 320 - h, 5, 2 * h);
    }
    const check = ease(progress(t, 1130, 510));
    c.globalAlpha = check;
    oval(c, 360, 320, 99, 99, black);
    oval(c, 360, 320, 80, 80, orange);
    line(c, 'M319 318 l30 30 53 -59', black, 14);
    return;
  }
  const on = ease(progress(t, 2480, 1280));
  c.translate(360, 320);
  for (let i = 0; i < 4; i++) {
    c.rotate(tau / 4);
    for (let k = -4; k <= 4; k++) {
      const end = 177 + Math.abs(k % 3) * 26;
      const d = `M${k * 17} 69 v37 l${k * 24} ${Math.abs(k) * 14} V${end}`;
      line(c, d, '#554465', 4);
      oval(c, k * 41, end, 7, 7, '#996684');
      c.setLineDash([on * 320, 500]);
      line(c, d, orange, 3);
      c.setLineDash([]);
    }
  }
  const kiosk = ease(progress(t, 3380, 640));
  c.fillStyle = '#171424';
  c.fillRect(-93, -93, 186, 186);
  line(c, 'M-93 -93h186v186h-186Z', '#ae789d', 3);
  c.save();
  c.globalAlpha = 1 - kiosk;
  c.font = '34px monospace';
  c.fillStyle = ivory;
  c.textAlign = 'center';
  c.fillText('ESP32', 0, 12);
  c.restore();
  c.globalAlpha = kiosk;
  fill(
    c,
    'M-111 -194H111V196H-111Z',
    gradient(c, -111, 0, 111, 0, '#ceaac0', '#656081', '#322a47'),
  );
  fill(c, 'M-99 -180H99V113H-99Z', black);
  fill(c, 'M-91 -172H91V105H-91Z', gradient(c, 0, -172, 0, 105, '#e590a5', '#9a3763', '#321534'));
  oval(c, 0, -34, 51, 51, '#341633');
  oval(c, 0, -34, 43, 43, '#d3698e');
  star(c, 35, -69, 30, ivory);
  line(c, 'M-61 143H61', black, 9);
  line(c, 'M-136 202H136', ivory, 8);
}

export type Illustration = 'chess' | 'market' | 'taste' | 'voice';
export function drawPlate(c: Ink, scene: Illustration, t: number) {
  c.save();
  c.fillStyle = '#000';
  c.fillRect(0, 0, 720, 640);
  switch (scene) {
    case 'chess':
      if (t < 3100) {
        opening(c, t);
      } else {
        tournament(c, t - 3100);
      }
      break;
    case 'market':
      trading(c, t);
      break;
    case 'taste':
      motion(c, t);
      break;
    case 'voice':
      voice(c, t);
      break;
  }
  c.restore();
}
