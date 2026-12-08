/*
 * Renders the 360° frames ourselves with Canvas 2D (no external images).
 * A side-profile shoe is drawn once on a layer; each frame re-draws it with a
 * horizontal scale = cos(angle) to fake a turnaround, with a front/back ellipse
 * fading in at 90°/270°. The result reads as a shoe turning side → front → side → back.
 */
const SIZE = 520;
const CX = SIZE / 2;
const CY = SIZE / 2 + 20;

let cache: string[] | null = null;

function drawSideShoe(ctx: CanvasRenderingContext2D, color: string) {
  // Sole
  ctx.fillStyle = '#2d3436';
  ctx.beginPath();
  ctx.ellipse(CX, CY + 52, 150, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 4;
  ctx.stroke();
  // Tread pattern
  ctx.fillStyle = '#1a1a1a';
  for (let i = -120; i <= 120; i += 34) {
    ctx.fillRect(CX + i - 4, CY + 70, 8, 14);
  }
  // Upper (side silhouette)
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(CX - 130, CY + 30); // heel back
  ctx.lineTo(CX - 110, CY - 8); // heel up
  ctx.bezierCurveTo(CX - 90, CY - 40, CX - 20, CY - 60, CX + 40, CY - 50); // ankle top
  ctx.lineTo(CX + 120, CY - 42); // toe cap top
  ctx.lineTo(CX + 132, CY - 10); // toe down
  ctx.bezierCurveTo(CX + 120, CY + 12, CX + 100, CY + 28, CX + 80, CY + 38); // toe underside
  ctx.lineTo(CX - 130, CY + 30);
  ctx.fill();
  // Heel counter
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath();
  ctx.moveTo(CX - 110, CY - 8);
  ctx.lineTo(CX - 130, CY + 30);
  ctx.lineTo(CX - 122, CY + 16);
  ctx.closePath();
  ctx.fill();
  // Laces
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    const x = -10 + t * 90;
    const y = -36 - Math.sin(t * Math.PI) * 14;
    ctx.beginPath();
    ctx.moveTo(CX + x - 6, CY + y - 4);
    ctx.lineTo(CX + x + 6, CY + y + 4);
    ctx.stroke();
  }
  // Brand swoosh accent
  ctx.strokeStyle = '#3643BA';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(CX + 20, CY - 30);
  ctx.bezierCurveTo(CX + 60, CY - 20, CX + 90, CY - 14, CX + 105, CY - 20);
  ctx.stroke();
  // Shadow under shoe
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(CX, CY + 72, 140, 16, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawFrontView(ctx: CanvasRenderingContext2D, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(CX - 34, CY + 30);
  ctx.lineTo(CX - 34, CY - 26);
  ctx.bezierCurveTo(CX - 34, CY - 56, CX - 6, CY - 62, CX, CY - 62);
  ctx.bezierCurveTo(CX + 6, CY - 62, CX + 34, CY - 56, CX + 34, CY - 26);
  ctx.lineTo(CX + 34, CY + 30);
  ctx.lineTo(CX - 34, CY + 30);
  ctx.fill();
  // Laces hint
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(CX - 12, CY - 16);
  ctx.lineTo(CX - 12, CY - 42);
  ctx.moveTo(CX + 12, CY - 16);
  ctx.lineTo(CX + 12, CY - 42);
  ctx.stroke();
  ctx.fillStyle = '#2d3436';
  ctx.beginPath();
  ctx.ellipse(CX, CY + 52, 60, 22, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function generateFrames(count = 30): string[] {
  if (cache) return cache;
  if (typeof document === 'undefined') return [];

  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d')!;
  const frames: string[] = [];
  const color = '#ffffff';

  // Pre-draw side profile to a layer once
  const layer = document.createElement('canvas');
  layer.width = SIZE;
  layer.height = SIZE;
  const lctx = layer.getContext('2d')!;
  drawSideShoe(lctx, color);

  for (let i = 0; i < count; i++) {
    const angle = (i / Math.max(count - 1, 1)) * Math.PI * 2;
    const scaleX = Math.cos(angle);
    const flip = scaleX < 0 ? -1 : 1;
    const sx = Math.abs(scaleX);

    ctx.clearRect(0, 0, SIZE, SIZE);
    // background hint (light floor)
    ctx.fillStyle = '#f3f4f6';
    ctx.fillRect(0, CY + 40, SIZE, SIZE - CY - 40);

    ctx.save();
    ctx.translate(CX, CY);
    ctx.scale(sx * flip, 1);
    ctx.drawImage(layer, -CX, -CY);
    ctx.restore();

    // Front/back hint at profile positions
    const frontAlpha = Math.max(0, Math.sin(angle));
    if (frontAlpha > 0.02) {
      ctx.globalAlpha = frontAlpha * 0.9;
      drawFrontView(ctx, color);
      ctx.globalAlpha = 1;
    }

    frames.push(canvas.toDataURL('image/jpeg', 0.88));
  }

  cache = frames;
  return frames;
}
