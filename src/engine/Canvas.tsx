import { useEffect, useState, type ReactNode } from 'react';

export const CANVAS_W = 1920;
export const CANVAS_H = 1080;

function fit() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const scale = Math.min(vw / CANVAS_W, vh / CANVAS_H);
  return { scale, left: (vw - CANVAS_W * scale) / 2, top: (vh - CANVAS_H * scale) / 2 };
}

/**
 * Everything is authored on a fixed 1920x1080 canvas and scaled to the screen,
 * letterboxed. Positions in scenes are plain canvas pixels, so a scene looks the
 * same on a laptop, a 4K TV, or a 1024x768 college projector.
 */
export function Canvas({ children }: { children: ReactNode }) {
  const [box, setBox] = useState(fit);
  useEffect(() => {
    const onResize = () => setBox(fit());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return (
    <div
      className="canvas"
      style={{ left: box.left, top: box.top, transform: `scale(${box.scale})` }}
      data-scale={box.scale.toFixed(3)}
    >
      <div className="canvas-bg" />
      {children}
    </div>
  );
}
