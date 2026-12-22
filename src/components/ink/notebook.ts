// The draft underneath the finished print. Paint against the live type
// bounds instead of changing fonts on the page or reflowing the cards.
export function notebook(board: HTMLElement, study: HTMLImageElement) {
  const canvas = document.createElement('canvas');
  canvas.className = 'ink-draft';
  const quality = Math.min(1.5, devicePixelRatio);
  canvas.width = innerWidth * quality;
  canvas.height = innerHeight * quality;
  const pen = canvas.getContext('2d');
  if (!pen) return canvas;
  pen.scale(quality, quality);
  const paper = getComputedStyle(board).getPropertyValue('--board-background').trim();
  const ink = getComputedStyle(board).color;
  const rust = document.documentElement.classList.contains('dark') ? '#ff9770' : '#cf4326';
  const hand = '"Excalifont-Regular", cursive';
  const head = board.querySelector('.portfolio-portrait')?.getBoundingClientRect();
  const top = board.querySelector('.portfolio-controls')?.getBoundingClientRect().bottom ?? 0;
  pen.beginPath();
  pen.rect(0, top, innerWidth, innerHeight);
  pen.clip();
  pen.lineCap = 'round';
  if (head && head.bottom > top && study.naturalWidth) {
    const { x, y, width } = head;
    pen.save();
    pen.translate(x + width / 2, y + width / 2);
    pen.rotate(-0.047);
    pen.drawImage(study, -width / 2 - 2, -width / 2 - 2, width + 4, width + 4);
    if (!document.documentElement.classList.contains('dark')) {
      pen.globalCompositeOperation = 'multiply';
      pen.fillStyle = paper;
      pen.fillRect(-width / 2 - 2, -width / 2 - 2, width + 4, width + 4);
      pen.globalCompositeOperation = 'source-over';
    }
    pen.strokeStyle = rust;
    pen.lineWidth = 1.6;
    pen.beginPath();
    pen.moveTo(-width * 0.19, -width * 0.51);
    pen.lineTo(width * 0.17, -width * 0.52);
    pen.moveTo(-width * 0.09, -width * 0.53);
    pen.lineTo(width * 0.15, -width * 0.54);
    pen.stroke();
    pen.restore();
    // A curved proofreader's arrow, tucked beside the same portrait even
    // when the layout stacks on a phone.
    if (x > 94) {
      pen.save();
      pen.translate(x - 12, y + width * 0.35);
      pen.rotate(-0.17);
      pen.fillStyle = pen.strokeStyle = rust;
      pen.lineWidth = 1.6;
      pen.font = `18px ${hand}`;
      pen.textAlign = 'right';
      pen.fillText('still me.', -7, -23);
      pen.stroke(new Path2D('M-53 -15 Q-43 15 -2 0 M-12 -4 L-1 0 L-9 9'));
      pen.restore();
    }
  }
  const rail = board.querySelector('.portfolio-home')?.getBoundingClientRect();
  for (const title of board.querySelectorAll<HTMLElement>(
    '.portfolio-identity h1, .portfolio-section h2',
  )) {
    const r = title.getBoundingClientRect();
    if (r.top < top || r.bottom > innerHeight || !title.textContent) continue;
    const size = parseFloat(getComputedStyle(title).fontSize);
    if (r.height > size * 1.7) continue;
    pen.save();
    pen.fillStyle = paper;
    pen.fillRect(r.x - 7, r.y - 3, r.width + 14, r.height + 6);
    pen.translate(r.x, r.y + r.height * 0.84);
    pen.rotate(-0.025);
    pen.font = `${size * 1.02}px ${hand}`;
    pen.fillStyle = ink;
    pen.fillText(title.textContent, 0, 0, r.width);
    const width = Math.min(r.width, pen.measureText(title.textContent).width);
    pen.strokeStyle = rust;
    pen.lineWidth = 1.7;
    pen.beginPath();
    pen.moveTo(width * 0.48, 7);
    pen.quadraticCurveTo(width * 0.8, 2, width + 4, 6);
    pen.lineTo(width * 0.77, 8);
    pen.stroke();
    pen.restore();
    if (rail && innerWidth - rail.right > 161) {
      pen.save();
      pen.translate(rail.right + 24, r.y + 5);
      pen.rotate(0.11);
      pen.font = `17px ${hand}`;
      pen.fillStyle = rust;
      pen.fillText(title.tagName === 'H1' ? 'draft no. 01' : 'work in progress', 0, 0);
      pen.restore();
    }
  }
  return canvas;
}
