"use client";

import { useEffect, useRef } from "react";

type Point = {
  x: number;
  y: number;
  vx: number;
  vy: number;
};

export default function MeshBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    let animationFrameId = 0;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMobile = width < 768;

    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.scale(dpr, dpr);

    // Lighter particle count on mobile (< 768px) to avoid heavy O(n^2) loops on phones;
    // desktop (>= 768px) remains unchanged at 250 points / 180px link distance.
    const createPoints = (w: number, h: number, mobile: boolean): Point[] =>
      Array.from({
        length: mobile ? 55 : 250,
      }).map(() => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
      }));

    let points: Point[] = createPoints(width, height, isMobile);
    let maxDist = isMobile ? 115 : 180;

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      for (const p of points) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x <= 0 || p.x >= width) {
          p.vx *= -1;
        }

        if (p.y <= 0 || p.y >= height) {
          p.vy *= -1;
        }
      }

      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const dx = points[i].x - points[j].x;
          const dy = points[i].y - points[j].y;

          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDist) {
            const opacity =
              0.12 * (1 - dist / maxDist);

            ctx.strokeStyle =
              `rgba(244,201,93,${opacity})`;

            ctx.lineWidth = 1;

            ctx.beginPath();
            ctx.moveTo(
              points[i].x,
              points[i].y
            );
            ctx.lineTo(
              points[j].x,
              points[j].y
            );
            ctx.stroke();
          }
        }
      }

      for (const p of points) {
        ctx.fillStyle =
          "rgba(244,201,93,0.35)";

        ctx.beginPath();
        ctx.arc(
          p.x,
          p.y,
          1.8,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      animationFrameId =
        requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const nextIsMobile = width < 768;

      if (nextIsMobile !== isMobile) {
        isMobile = nextIsMobile;
        points = createPoints(width, height, isMobile);
        maxDist = isMobile ? 115 : 180;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0
      );
    };

    window.addEventListener(
      "resize",
      handleResize
    );

    return () => {
      cancelAnimationFrame(
        animationFrameId
      );

      window.removeEventListener(
        "resize",
        handleResize
      );
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="
        fixed
        inset-0
        -z-10
        opacity-70
        pointer-events-none
      "
    />
  );
}
