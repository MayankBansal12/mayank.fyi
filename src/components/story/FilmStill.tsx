import { getImageProps } from 'next/image';
import { useEffect, useRef } from 'react';

// The Echio reel and Snip editor share the same desk still.
// Use normalized bounds so the same crop works at any source resolution.
const plates = {
  desk: { file: '/projects/snip.png', crop: [0.164, 0.132, 0.672, 0.504], width: 960 },
  timeline: { file: '/projects/snip.png', crop: [0.147, 0.827, 0.697, 0.061], width: 760 },
  portrait: { file: '/images/mayank-portrait.jpg', crop: [0.12, 0.13, 0.77, 0.69], width: 560 },
} as const;

type Plate = keyof typeof plates;
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const cache = new Map<Plate, Promise<HTMLCanvasElement>>();

// Expose the shadows, then quantize each channel with ordered dithering.
// Keep the desk lamp's warm cast. Render the still once, even across replays.
async function printPlate(name: Plate) {
  const { file, crop, width } = plates[name];
  const image = new Image();
  image.src =
    name === 'portrait'
      ? getImageProps({ src: file, width: 640, height: 853, alt: '' }).props.src
      : file;
  await image.decode();
  const [x, y, w, h] = crop;
  const height = Math.round((width * image.naturalHeight * h) / (image.naturalWidth * w));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.drawImage(
    image,
    x * image.naturalWidth,
    y * image.naturalHeight,
    w * image.naturalWidth,
    h * image.naturalHeight,
    0,
    0,
    width,
    height,
  );
  const pixels = ctx.getImageData(0, 0, width, height);
  const { data } = pixels;
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      const i = (row * width + col) * 4;
      const luminance = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
      const exposed = 249 * (luminance / 255) ** (name === 'timeline' ? 0.85 : 0.59);
      const threshold = (bayer[(row % 4) * 4 + (col % 4)] + 0.5) / 16;
      const ink = Math.floor(exposed / 20 + threshold) * 20;
      const saturation = name === 'portrait' ? 0.24 : 0.57;
      const light = name === 'portrait' ? ink * 0.79 : ink;
      data[i] = light + (data[i] - luminance) * saturation;
      data[i + 1] = light * 0.97 + (data[i + 1] - luminance) * saturation;
      data[i + 2] = light * 0.91 + (data[i + 2] - luminance) * saturation;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas;
}

function getPlate(plate: Plate) {
  const existing = cache.get(plate);
  if (existing) return existing;
  const result = printPlate(plate);
  cache.set(plate, result);
  result.catch(() => cache.delete(plate));
  return result;
}

// Warm one still during each preceding quiet shot. Skipping the story
// doesn't download and process all of the assets up front.
export function warmPlate(plate: Plate) {
  void getPlate(plate);
}

export default function FilmStill({ plate }: { plate: Plate }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const target = ref.current;
    if (!target) return;
    let cancelled = false;
    getPlate(plate)
      .then((print) => {
        if (cancelled) return;
        target.width = print.width;
        target.height = print.height;
        target.getContext('2d')?.drawImage(print, 0, 0);
        target.dataset.ready = 'true';
      })
      .catch(() => {
        /* A failed plate must not stop the transport. */
      });
    return () => {
      cancelled = true;
    };
  }, [plate]);
  return <canvas ref={ref} className='film-still' tabIndex={-1} aria-hidden='true' />;
}
