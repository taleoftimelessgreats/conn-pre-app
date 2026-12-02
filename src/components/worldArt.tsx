import type { ReactNode } from 'react';

/**
 * Drawing kit for camera worlds: flat cutaway rooms, roofs, windows, doors, in
 * world px. Ground level is FLOOR in every world.
 */

export const FLOOR = 900;

export const S = {
  wall: 'var(--surface)',
  wall2: 'var(--bg-2)',
  floor: 'var(--surface-2)',
  furn: 'var(--surface-3)',
  line: 'var(--rule)',
  soft: 'var(--rule-soft)',
  glass: 'var(--blue-dim)',
};

export const mono = (size: number, weight = 600, fill = 'var(--ink-3)', spacing = '0.16em') => ({ font: `${weight} ${size}px var(--font-mono)`, fill, letterSpacing: spacing });

/** Cutaway room: back wall, ceiling slab, floor slab, side walls. */
export function Room({ x0, x1, y0, y1 = FLOOR, children }: { x0: number; x1: number; y0: number; y1?: number; children?: ReactNode }) {
  return (
    <g>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={S.wall} />
      <rect x={x0} y={y1 - 6} width={x1 - x0} height={6} fill={S.line} />
      {children}
      <rect x={x0 - 24} y={y0 - 24} width={x1 - x0 + 48} height={24} rx={4} fill={S.furn} />
      <rect x={x0 - 24} y={y0} width={24} height={y1 - y0} fill={S.furn} />
      <rect x={x1} y={y0} width={24} height={y1 - y0} fill={S.furn} />
    </g>
  );
}

export function Roof({ x0, x1, y }: { x0: number; x1: number; y: number }) {
  const mid = (x0 + x1) / 2;
  return <path d={`M${x0 - 60} ${y} L${mid} ${y - 210} L${x1 + 60} ${y} Z`} fill={S.floor} stroke={S.line} strokeWidth={4} strokeLinejoin="round" />;
}

export function Window({ x, y, w, h, night }: { x: number; y: number; w: number; h: number; night?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={8} fill={S.glass} stroke={S.line} strokeWidth={6} />
      <path d={`M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}`} stroke={S.line} strokeWidth={5} />
      {night && <circle cx={x + w * 0.72} cy={y + h * 0.28} r={22} fill="var(--ink-3)" opacity={0.5} />}
    </g>
  );
}

export function Door({ x, w = 160, h = 480 }: { x: number; w?: number; h?: number }) {
  return (
    <g>
      <rect x={x} y={FLOOR - h} width={w} height={h} rx={6} fill={S.furn} stroke={S.line} strokeWidth={5} />
      <rect x={x + 22} y={FLOOR - h + 30} width={w - 44} height={h * 0.38} rx={6} fill="none" stroke={S.soft} strokeWidth={4} />
      <circle cx={x + w - 26} cy={FLOOR - h / 2 + 10} r={8} fill="var(--ink-3)" />
    </g>
  );
}

/** Career ladder: rails, rungs, one platform per level above the ground, a flag on top. */
export function Ladder({ x, levels }: { x: number; levels: number[] }) {
  const top = levels[levels.length - 1] - 200;
  const rungs = [];
  for (let y = FLOOR - 40; y > top + 20; y -= 60) rungs.push(y);
  return (
    <g>
      {/* platforms: one per role */}
      {levels.slice(1).map((y) => (
        <g key={y}>
          <rect x={x + 70} y={y} width={1130} height={16} rx={6} fill={S.furn} />
          <rect x={x + 1180} y={y + 16} width={14} height={120} fill={S.furn} opacity={0.6} />
        </g>
      ))}
      <rect x={x - 70} y={top} width={18} height={FLOOR - top} rx={8} fill="var(--ink-3)" />
      <rect x={x + 52} y={top} width={18} height={FLOOR - top} rx={8} fill="var(--ink-3)" />
      {rungs.map((y) => (
        <rect key={y} x={x - 60} y={y} width={120} height={10} rx={5} fill="var(--ink-3)" />
      ))}
      {/* summit flag */}
      <rect x={x - 4} y={top - 120} width={8} height={120} fill="var(--ink-3)" />
      <path d={`M${x + 4} ${top - 120} l90 26 l-90 26 Z`} fill="var(--green)" />
    </g>
  );
}

/** The AI assistant: a floating lens with a soft green halo. */
export function AiBot({ size = 1 }: { size?: number }) {
  return (
    <g transform={`scale(${size})`}>
      <circle r={120} fill="var(--green)" opacity={0.08} />
      <circle r={86} fill="var(--surface-2)" stroke="var(--green)" strokeWidth={6} />
      <rect x={-56} y={-26} width={112} height={52} rx={26} fill="var(--bg)" />
      <circle cx={-22} cy={0} r={9} fill="var(--green)" className="char-buzz" />
      <circle cx={22} cy={0} r={9} fill="var(--green)" className="char-buzz" />
      <path d="M0 -86 V-118" stroke="var(--green)" strokeWidth={6} strokeLinecap="round" />
      <circle cy={-124} r={10} fill="var(--green)" />
    </g>
  );
}
