import * as THREE from 'three';

/** Small helper: paint a canvas and wrap it as a repeating texture. */
const tex = (
  w: number,
  h: number,
  paint: (c: CanvasRenderingContext2D, w: number, h: number) => void,
  repeat: [number, number] = [1, 1]
): THREE.CanvasTexture => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  paint(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 4;
  return t;
};
const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Warm herringbone-ish parquet wood floor. */
export const woodFloor = (): THREE.CanvasTexture =>
  tex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#5a3d24';
    ctx.fillRect(0, 0, w, h);
    const bw = 64, bh = 22;
    for (let y = 0; y < h; y += bh) {
      const off = ((y / bh) % 2) * (bw / 2);
      for (let x = -bw; x < w; x += bw) {
        const t = 0.8 + Math.random() * 0.35;
        ctx.fillStyle = `rgb(${Math.floor(120 * t)},${Math.floor(80 * t)},${Math.floor(46 * t)})`;
        ctx.fillRect(x + off + 1, y + 1, bw - 2, bh - 2);
        ctx.strokeStyle = 'rgba(30,18,8,0.5)';
        ctx.lineWidth = 1;
        for (let g = 0; g < 3; g++) {
          const gy = y + rand(3, bh - 3);
          ctx.beginPath();
          ctx.moveTo(x + off, gy);
          ctx.lineTo(x + off + bw, gy + rand(-2, 2));
          ctx.stroke();
        }
      }
    }
  }, [5, 5]);

/** Warm wood-panelled wainscot wall. */
export const wallPanel = (): THREE.CanvasTexture =>
  tex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#6d5334';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 64) {
      ctx.fillStyle = `rgb(${90 + Math.floor(rand(0, 25))},${68},${42})`;
      ctx.fillRect(x + 4, 4, 56, h - 8);
      ctx.strokeStyle = 'rgba(30,20,10,0.6)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 4, 4, 56, h - 8);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(0, h - 10, w, 10);
  }, [6, 2]);

/** Old concrete/plaster ceiling. */
export const plaster = (tint = '#3a3730'): THREE.CanvasTexture =>
  tex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = `rgba(0,0,0,${rand(0.02, 0.07)})`;
      ctx.fillRect(rand(0, w), rand(0, h), rand(1, 3), rand(1, 3));
    }
  }, [4, 4]);

/** A worn patterned rug. */
export const rug = (): THREE.CanvasTexture =>
  tex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#5c1f22';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c9a24a';
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.strokeStyle = '#7c2b2e';
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 30, w - 60, h - 60);
    ctx.fillStyle = '#c9a24a';
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.translate(rand(50, w - 50), rand(50, h - 50));
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-8, -8, 16, 16);
      ctx.restore();
    }
  });

/** A map / dossier pinboard sheet. */
export const mapSheet = (): THREE.CanvasTexture =>
  tex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#d9cba2';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(70,90,120,0.5)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 30; i++) {
      ctx.beginPath();
      ctx.moveTo(rand(0, w), rand(0, h));
      ctx.lineTo(rand(0, w), rand(0, h));
      ctx.stroke();
    }
    ctx.strokeStyle = '#b3372f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w * 0.6, h * 0.4, 30, 0, Math.PI * 2);
    ctx.stroke();
  });
