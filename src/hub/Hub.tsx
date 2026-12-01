import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Canvas } from '../engine/Canvas';
import { toggleFullscreen, useTheme } from '../engine/theme';
import { ChangePasswordOverlay, signOut, typingIn, useAccount } from '../engine/account';
import { Wordmark } from '../components/Wordmark';
import type { Domain } from '../modules/registry';

const EASE = [0.16, 1, 0.3, 1] as const;
const CARD = { x: 96, y: 470, w: 414, h: 450, gap: 24 };

/**
 * Home: the presenter picks today's domain before the session starts.
 * ← → (or hover) to choose, Enter / click to open, 1–4 to jump straight in.
 */
export function Hub({ domains, onOpen }: { domains: Domain[]; onOpen: (id: string) => void }) {
  const { toggle } = useTheme();
  const [sel, setSel] = useState(0);
  const [accountOpen, setAccountOpen] = useState(false);
  const account = useAccount();
  const leaving = useRef(false);

  const open = (i: number) => {
    if (leaving.current || !domains[i]) return;
    leaving.current = true;
    onOpen(domains[i].id);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (leaving.current || accountOpen || typingIn(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      if (k === 'ArrowRight' || k === 'ArrowDown') setSel((s) => Math.min(domains.length - 1, s + 1));
      else if (k === 'ArrowLeft' || k === 'ArrowUp') setSel((s) => Math.max(0, s - 1));
      else if (k === 'Enter' || k === ' ' || k === 'PageDown') open(sel);
      else if (/^[1-9]$/.test(k)) open(parseInt(k, 10) - 1);
      else if (k === 't' || k === 'T') toggle();
      else if (k === 'f' || k === 'F') toggleFullscreen();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [domains, sel, toggle, accountOpen]);

  return (
    <div className="viewport">
      <Canvas>
        <motion.div className="abs" style={{ left: 96, top: 84 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
          <Wordmark size={44} />
        </motion.div>

        <motion.div
          className="abs"
          style={{ left: 96, top: 236, width: 1500 }}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
        >
          <div className="label green" style={{ fontSize: 22 }}>
            Choose today’s session
          </div>
          <h1 style={{ margin: '18px 0 0', fontSize: 104, lineHeight: 1, fontWeight: 800, letterSpacing: '-0.045em' }}>What are we learning today?</h1>
        </motion.div>

        {domains.map((d, i) => (
          <DomainCard key={d.id} d={d} i={i} selected={i === sel} onSelect={() => setSel(i)} onOpen={() => open(i)} />
        ))}

        <motion.div
          className="abs mono"
          style={{ left: 96, top: 984, fontSize: 18, color: 'var(--ink-3)', letterSpacing: '0.06em', display: 'flex', gap: 22, alignItems: 'center' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0, duration: 0.6 }}
        >
          <span>
            <kbd>←</kbd> <kbd>→</kbd> choose
          </span>
          <span>
            <kbd>Enter</kbd> start
          </span>
          <span>
            <kbd>1</kbd>–<kbd>{domains.length}</kbd> jump
          </span>
          <span>
            <kbd>T</kbd> theme
          </span>
          <span>
            <kbd>F</kbd> fullscreen
          </span>
        </motion.div>
      </Canvas>
      {account && (
        <div className="hub-account">
          <button className="ctl" onClick={() => setAccountOpen(true)}>
            Change password
          </button>
          <button className="ctl" onClick={signOut}>
            Sign out
          </button>
        </div>
      )}
      <AnimatePresence>{accountOpen && <ChangePasswordOverlay key="account" onClose={() => setAccountOpen(false)} />}</AnimatePresence>
    </div>
  );
}

function DomainCard({ d, i, selected, onSelect, onOpen }: { d: Domain; i: number; selected: boolean; onSelect: () => void; onOpen: () => void }) {
  const ready = d.status === 'ready';
  const scenes = d.module.scenes.filter((s) => s.number > 0).length;
  return (
    <motion.button
      className="abs"
      onFocus={onSelect}
      onClick={onOpen}
      aria-label={`${d.title}${ready ? '' : ' (coming soon)'}`}
      initial={{ opacity: 0, y: 60 }}
      animate={{ opacity: 1, y: selected ? -10 : 0 }}
      transition={{ duration: 0.7, ease: EASE, delay: 0.25 + i * 0.08, y: { duration: 0.45, ease: EASE } }}
      style={{
        left: CARD.x + i * (CARD.w + CARD.gap),
        top: CARD.y,
        width: CARD.w,
        height: CARD.h,
        textAlign: 'left',
        cursor: 'pointer',
        padding: '28px 30px',
        borderRadius: 26,
        border: `2px solid ${selected ? 'var(--green)' : 'var(--rule)'}`,
        background: selected ? 'var(--surface-2)' : 'var(--surface)',
        boxShadow: selected ? '0 30px 80px -30px var(--green-dim), var(--shadow)' : 'var(--shadow)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'border-color 0.3s, background 0.3s, box-shadow 0.3s',
        outline: 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
        <span className="mono" style={{ fontSize: 22, color: selected ? 'var(--green)' : 'var(--ink-3)', fontWeight: 600, letterSpacing: '0.08em' }}>
          {d.n}
        </span>
        {ready ? (
          <span className="chip green" style={{ fontSize: 16, padding: '6px 12px' }}>
            <span className="dot" /> {scenes} scenes
          </span>
        ) : (
          <span className="chip" style={{ fontSize: 16, padding: '6px 12px' }}>
            Coming soon
          </span>
        )}
      </div>
      <div style={{ marginTop: 26, height: 120, opacity: ready ? 1 : 0.55 }}>
        <Motif kind={d.motif} active={selected} />
      </div>
      <div style={{ marginTop: 'auto' }}>
        <div style={{ fontSize: 40, fontWeight: 780, letterSpacing: '-0.025em', lineHeight: 1.08, color: ready ? 'var(--ink)' : 'var(--ink-2)' }}>{d.title}</div>
        <div style={{ fontSize: 19, color: 'var(--ink-2)', lineHeight: 1.42, marginTop: 12 }}>{d.blurb}</div>
      </div>
    </motion.button>
  );
}

/** Small line illustrations, one per domain. They draw themselves in when selected. */
function Motif({ kind, active }: { kind: Domain['motif']; active: boolean }) {
  const stroke = active ? 'var(--green)' : 'var(--ink-3)';
  const draw = { initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: 1.1, ease: 'easeInOut' as const } };
  const common = { fill: 'none', stroke, strokeWidth: 4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, style: { transition: 'stroke 0.3s' } };
  return (
    <svg width={180} height={120} viewBox="0 0 180 120" aria-hidden>
      {kind === 'data' && (
        <g key={String(active)}>
          <ellipse cx={52} cy={24} rx={40} ry={12} {...common} />
          <motion.path d="M12 24 V92 Q52 116 92 92 V24" {...common} {...draw} />
          <motion.path d="M12 58 Q52 82 92 58" {...common} {...draw} />
          <path d="M106 96 C130 96 128 62 148 58 S170 30 170 18" {...common} strokeDasharray="2 10" />
          <circle cx={170} cy={18} r={7} fill={stroke} />
        </g>
      )}
      {kind === 'pv' && (
        <g key={String(active)}>
          <motion.path d="M60 8 L102 22 V56 C102 84 84 102 60 112 C36 102 18 84 18 56 V22 Z" {...common} {...draw} />
          <rect x={40} y={48} width={40} height={20} rx={10} {...common} />
          <path d="M60 48 V68" {...common} />
          <motion.path d="M112 70 H128 L136 50 L146 92 L154 70 H174" {...common} {...draw} />
        </g>
      )}
      {kind === 'coding' && (
        <g key={String(active)}>
          <motion.path d="M20 8 H74 L96 30 V112 H20 Z" {...common} {...draw} />
          <path d="M74 8 V30 H96" {...common} />
          <path d="M36 54 H80 M36 72 H70 M36 90 H62" {...common} />
          <motion.path d="M122 40 L108 60 L122 80 M154 40 L168 60 L154 80 M144 34 L132 86" {...common} {...draw} />
        </g>
      )}
      {kind === 'compare' && (
        <g key={String(active)}>
          <motion.path d="M14 108 H170" {...common} {...draw} />
          <rect x={24} y={58} width={28} height={50} rx={6} {...common} />
          <rect x={66} y={30} width={28} height={78} rx={6} {...common} />
          <rect x={108} y={72} width={28} height={36} rx={6} {...common} />
          <path d="M38 44 L80 16 L122 58 L164 26" {...common} strokeDasharray="2 10" />
        </g>
      )}
    </svg>
  );
}
