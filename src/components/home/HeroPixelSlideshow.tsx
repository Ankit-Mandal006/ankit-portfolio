"use client";

import { useEffect, useRef } from "react";

const IMAGES = ["/Hero_BG/spy-fiction(ART).png", "/Hero_BG/Leap of Lies (ART).png", "/Hero_BG/merry catcher (ART).png"];
const HOLD_MS = 5050;
const TRANSITION_MS = 2500;
const DESKTOP_TILE_SIZE = 10;
const MOBILE_TILE_SIZE = 18;
const BOTTOM_DISSOLVE_RATIO = 0.27; // Bottom 22% dissolves to alpha 0 in pixels

const ANCHOR_X = 0.22; // 0 = far left, 0.22 = slightly left of center, 0.5 = center

function coverImage(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  width: number,
  height: number
) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;
  const overflowX = width - drawWidth; // negative when wider than canvas
  const offsetX = overflowX * ANCHOR_X;
  const offsetY = (height - drawHeight) / 2;
  ctx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);
}


function hash2D(col: number, row: number) {
  let h = (col * 374761393 + row * 668265263 + col * row * 144269) >>> 0;
  h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

export default function HeroPixelSlideshow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let tileSize = DESKTOP_TILE_SIZE;
    let frame = 0;
    let images: HTMLImageElement[] = [];
    let buffers: HTMLCanvasElement[] = [];
    let maskCanvas: HTMLCanvasElement | null = null;
    let startedAt = 0;
    let showing = 0;
    let disposed = false;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const buildPixelBottomMask = () => {
      const mask = document.createElement("canvas");
      mask.width = canvas.width;
      mask.height = canvas.height;
      const mctx = mask.getContext("2d");
      if (!mctx) return null;

      mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mctx.clearRect(0, 0, width, height);

      const dissolveStartY = height * (1 - BOTTOM_DISSOLVE_RATIO);
      const dissolveSpan = Math.max(1, height - dissolveStartY);

      const cols = Math.ceil(width / tileSize);
      const rows = Math.ceil(height / tileSize);

      // Solid upper region
      mctx.fillStyle = "#fff";
      mctx.fillRect(0, 0, width, Math.max(0, dissolveStartY));

      // Pixelated dissolve band at the bottom
      for (let row = Math.floor(dissolveStartY / tileSize); row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = col * tileSize;
          const y = row * tileSize;
          const tileW = Math.min(tileSize, width - x);
          const tileH = Math.min(tileSize, height - y);

          const centerY = y + tileH * 0.5;
          if (centerY <= dissolveStartY) {
            mctx.fillRect(x, y, tileW, tileH);
            continue;
          }

          // 0 at top of dissolve band -> 1 at very bottom
          const t = Math.min(1, Math.max(0, (centerY - dissolveStartY) / dissolveSpan));
          // Ease curve so the last few rows drop sharply to 0 alpha
          const keepProb = Math.pow(1 - t, 1.45);
          const threshold = hash2D(col, row);

          if (threshold < keepProb) {
            mctx.fillRect(x, y, tileW, tileH);
          }
        }
      }

      return mask;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.ceil(rect.width));
      height = Math.max(1, Math.ceil(rect.height));
      const isMobile = window.innerWidth < 768;
      tileSize = isMobile ? MOBILE_TILE_SIZE : DESKTOP_TILE_SIZE;
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      buffers = images.map((image) => {
        const buffer = document.createElement("canvas");
        buffer.width = canvas.width;
        buffer.height = canvas.height;
        const bufferContext = buffer.getContext("2d");
        if (bufferContext) {
          bufferContext.setTransform(dpr, 0, 0, dpr, 0, 0);
          coverImage(bufferContext, image, width, height);
        }
        return buffer;
      });

      maskCanvas = buildPixelBottomMask();
    };

    const draw = (now: number) => {
      if (disposed || !buffers.length) return;
      const next = (showing + 1) % buffers.length;
      const elapsed = now - startedAt;
      const transitioning = !reduceMotion && elapsed >= HOLD_MS;
      const progress = transitioning ? Math.min((elapsed - HOLD_MS) / TRANSITION_MS, 1) : 0;

      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(buffers[showing], 0, 0, width, height);

      if (transitioning) {
        const cols = Math.ceil(width / tileSize);
        const rows = Math.ceil(height / tileSize);
        const noiseTick = Math.floor(now / 45);

        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < cols; col++) {
            const seed = (col * 374761393 + row * 668265263 + col * row * 144269) >>> 0;
            const jitter = (((seed ^ (seed >>> 13)) % 1000) / 1000) * 0.28;
            const order = Math.min(0.999, (row / Math.max(rows - 1, 1)) * 0.72 + jitter);

            const x = col * tileSize;
            const y = row * tileSize;
            const tileWidth = Math.min(tileSize, width - x);
            const tileHeight = Math.min(tileSize, height - y);

            if (progress >= order) {
              ctx.drawImage(
                buffers[next],
                x * dpr,
                y * dpr,
                tileWidth * dpr,
                tileHeight * dpr,
                x,
                y,
                tileWidth,
                tileHeight
              );
            }

            const delta = progress - order;
            if (delta > -0.14 && delta < 0.1) {
              const noiseSeed = (seed ^ (noiseTick * 2654435761)) >>> 0;
              const roll = (noiseSeed & 0xff) / 255;
              if (roll > 0.62) {
                const alpha = (1 - Math.abs(delta) / 0.14) * 0.22;
                ctx.fillStyle =
                  roll > 0.88
                    ? `rgba(34, 211, 238, ${alpha * 0.75})`
                    : `rgba(255, 255, 255, ${alpha})`;
                ctx.fillRect(x, y, tileWidth, tileHeight);
              }
            }
          }
        }

        if (progress >= 1) {
          showing = next;
          startedAt = now;
        }
      }

      // Punch out the bottom edge to true 0 alpha with pixel blocks
      if (maskCanvas) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = "destination-in";
        ctx.drawImage(maskCanvas, 0, 0);
        ctx.restore();
      }

      frame = requestAnimationFrame(draw);
    };

    Promise.all(
      IMAGES.map(
        (src) =>
          new Promise<HTMLImageElement>((resolve, reject) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.onerror = reject;
            image.src = src;
          })
      )
    )
      .then((loaded) => {
        if (disposed) return;
        images = loaded;
        resize();
        startedAt = performance.now();
        frame = requestAnimationFrame(draw);
      })
      .catch(() => undefined);

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 z-0 h-full w-full pointer-events-none"
    />
  );
}