import { animate, motion, useMotionValue, useTransform, type AnimationPlaybackControls, type MotionValue } from 'framer-motion';
import { createContext, useContext, useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { useCue } from './clock';

/**
 * The camera: the locked motion standard for every module.
 *
 * A module draws ONE continuous world (a map, a street, a building) in world
 * coordinates. The camera decides which part of it fills the viewport. Moving
 * between views is always a glide: a lateral pan when the zoom stays the same,
 * a push-in / pull-back when it changes. There are no cuts and no reloads.
 *
 *   <Camera width={1920} height={1080} shots={{ cx: 960, cy: 540, z: 1 }}>
 *     ...world content, absolutely positioned in world px...
 *   </Camera>
 *
 * `shots` can be a list of timed shots for one beat, e.g. zoom into a leg, then
 * pull back out after the punchline: [{ ...leg, at: 0 }, { ...overview, at: 4.2 }].
 */

export interface View {
  /** world point at the centre of the viewport */
  cx: number;
  cy: number;
  /** zoom: 1 = one world px per viewport px */
  z: number;
}

export interface Shot extends View {
  /** seconds into the beat when the camera starts moving to this shot (default 0) */
  at?: number;
  /** seconds the move takes (default 1.6; 0 = snap) */
  dur?: number;
  ease?: readonly [number, number, number, number];
}

export type Shots = Shot | Shot[];

/** Ease-in-out: a dolly move, not a whip. Shared by camera moves and scene pans. */
export const CAMERA_EASE = [0.65, 0, 0.35, 1] as const;
export const CAMERA_DUR = 1.6;

/**
 * Below this zoom, people are too small for idle motion (breathing, blinking) to
 * read, so it pauses (class `cam-far`) and the browser has less to repaint.
 */
const FAR_ZOOM = 0.45;

export const shotList = (s: Shots): Shot[] => (Array.isArray(s) ? s : [s]);
export const lastShot = (s: Shots): Shot => {
  const l = shotList(s);
  return l[l.length - 1];
};

export interface Bounds {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Keeps the viewport inside the world so its edges never show. */
export function clampView(v: View, b: Bounds | undefined, vw: number, vh: number): View {
  if (!b) return v;
  const hw = vw / (2 * v.z);
  const hh = vh / (2 * v.z);
  const cx = b.x1 - b.x0 <= hw * 2 ? (b.x0 + b.x1) / 2 : Math.min(b.x1 - hw, Math.max(b.x0 + hw, v.cx));
  const cy = b.y1 - b.y0 <= hh * 2 ? (b.y0 + b.y1) / 2 : Math.min(b.y1 - hh, Math.max(b.y0 + hh, v.cy));
  return { cx, cy, z: v.z };
}

const ZoomContext = createContext<MotionValue<number> | null>(null);

/** The live camera zoom, for content that should not grow with the world (labels, pins). */
export const useCameraZoom = () => useContext(ZoomContext);

export function Camera({
  width,
  height,
  shots,
  bounds,
  children,
  style,
  className,
}: {
  width: number;
  height: number;
  shots: Shots;
  bounds?: Bounds;
  children: ReactNode;
  style?: CSSProperties;
  className?: string;
}) {
  const list = shotList(shots);
  const cue = useCue(list.map((s) => s.at ?? 0));
  // before the first shot's `at`, the camera holds wherever it is (e.g. waits for someone to stand up)
  const holding = cue < 0;
  const shot = list[Math.min(Math.max(0, cue), list.length - 1)];
  const target = clampView(shot, bounds, width, height);

  const cx = useMotionValue(target.cx);
  const cy = useMotionValue(target.cy);
  const z = useMotionValue(target.z);
  const run = useRef<AnimationPlaybackControls | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const key = `${target.cx.toFixed(2)}:${target.cy.toFixed(2)}:${target.z.toFixed(5)}:${shot.dur ?? ''}`;

  useEffect(() => {
    if (holding) return;
    const f = { cx: cx.get(), cy: cy.get(), z: z.get() };
    const t = target;
    if (Math.abs(f.cx - t.cx) < 0.01 && Math.abs(f.cy - t.cy) < 0.01 && Math.abs(f.z - t.z) < 1e-5) return;
    run.current?.stop();
    const el = box.current;
    const settle = () => el?.classList.remove('cam-moving');
    const dur = shot.dur ?? CAMERA_DUR;
    if (dur <= 0) {
      settle();
      cx.set(t.cx);
      cy.set(t.cy);
      z.set(t.z);
      return;
    }
    const l0 = Math.log(f.z);
    const l1 = Math.log(t.z);
    const zooming = Math.abs(l1 - l0) > 0.05;
    // While moving (class cam-moving), the world travels as one GPU layer instead of
    // being repainted every frame, and idle motion (breathing, floating) pauses.
    // Not permanent: a standing layer would be repainted whole by every idle animation.
    el?.classList.add('cam-moving');
    run.current = animate(0, 1, {
      duration: dur,
      ease: (shot.ease ?? CAMERA_EASE) as [number, number, number, number],
      onComplete: settle,
      onUpdate: (p) => {
        const zz = Math.exp(l0 + (l1 - l0) * p);
        // While zooming, move the centre in step with the visible width. That keeps the
        // point we are zooming toward steady on screen instead of sliding off and back.
        const w = zooming ? (1 / zz - 1 / f.z) / (1 / t.z - 1 / f.z) : p;
        cx.set(f.cx + (t.cx - f.cx) * w);
        cy.set(f.cy + (t.cy - f.cy) * w);
        z.set(zz);
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, holding]);

  useEffect(() => () => run.current?.stop(), []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const apply = (v: number) => el.classList.toggle('cam-far', v < FAR_ZOOM);
    apply(z.get());
    return z.on('change', apply);
  }, [z]);

  const x = useTransform([cx, z], ([c, s]: number[]) => width / 2 - c * s);
  const y = useTransform([cy, z], ([c, s]: number[]) => height / 2 - c * s);

  return (
    <div ref={box} className={className} style={{ position: 'absolute', left: 0, top: 0, width, height, overflow: 'hidden', ...style }}>
      <motion.div className="camera-world" style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, x, y, scale: z, originX: 0, originY: 0 }}>
        <ZoomContext.Provider value={z}>{children}</ZoomContext.Provider>
      </motion.div>
    </div>
  );
}

/**
 * SVG group pinned at a world point that resists the camera zoom.
 * k = 1 keeps a constant on-screen size; k = 0.6 lets it grow a little (map labels).
 * Children are drawn around (0, 0).
 */
export function SvgPin({ x = 0, y = 0, k = 1, children }: { x?: number; y?: number; k?: number; children: ReactNode }) {
  const ref = useRef<SVGGElement>(null);
  const z = useCameraZoom();
  useLayoutEffect(() => {
    const apply = (zz: number) => ref.current?.setAttribute('transform', `translate(${x} ${y}) scale(${Math.pow(zz, -k)})`);
    apply(z ? z.get() : 1);
    if (!z) return;
    return z.on('change', apply);
  }, [z, x, y, k]);
  return (
    <g ref={ref} transform={`translate(${x} ${y})`}>
      {children}
    </g>
  );
}

/**
 * HTML box pinned at a world point. (ax, ay) is the anchor inside the box
 * (0.5, 1 = bottom centre, e.g. a speech bubble above a head). With k = 1 the box
 * keeps its on-screen size at any zoom, so text stays readable.
 */
export function WorldPin({
  x,
  y,
  k = 1,
  ax = 0.5,
  ay = 1,
  width,
  children,
  style,
}: {
  x: number;
  y: number;
  k?: number;
  ax?: number;
  ay?: number;
  width?: number;
  children: ReactNode;
  style?: CSSProperties;
}) {
  const z = useCameraZoom();
  const one = useMotionValue(1);
  const s = useTransform(z ?? one, (v) => Math.pow(v, -k));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 0, height: 0 }}>
      <motion.div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: width ?? 'max-content',
          x: `${-ax * 100}%`,
          y: `${-ay * 100}%`,
          scale: s,
          originX: ax,
          originY: ay,
          ...style,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
