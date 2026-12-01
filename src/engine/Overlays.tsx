import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import type { ModuleDef, SceneDef } from './types';
import { perBeat } from './types';
import { IconClose, IconHome } from './chromeIcons';

const EASE = [0.16, 1, 0.3, 1] as const;

/* ------------------------------------------------------------------ */
/* Scene index                                                         */
/* ------------------------------------------------------------------ */

export function SceneIndex({
  mod,
  current,
  onPick,
  onClose,
  onHome,
}: {
  mod: ModuleDef;
  current: number;
  onPick: (i: number) => void;
  onClose: () => void;
  onHome?: () => void;
}) {
  const [sel, setSel] = useState(current);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const COLS = 4;

  useEffect(() => {
    refs.current[sel]?.focus();
  }, [sel]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = mod.scenes.length;
      let handled = true;
      if (e.key === 'ArrowRight') setSel((s) => Math.min(n - 1, s + 1));
      else if (e.key === 'ArrowLeft') setSel((s) => Math.max(0, s - 1));
      else if (e.key === 'ArrowDown') setSel((s) => Math.min(n - 1, s + COLS));
      else if (e.key === 'ArrowUp') setSel((s) => Math.max(0, s - COLS));
      else if (e.key === 'Enter' || e.key === ' ') onPick(sel);
      else if (e.key === 'Escape' || e.key === 'g' || e.key === 'G' || e.key === 'm' || e.key === 'M') onClose();
      else handled = false;
      if (handled) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [mod.scenes.length, onPick, onClose, sel]);

  // group by act, preserving order
  const groups: { label: string; items: { s: SceneDef; i: number }[] }[] = [];
  mod.scenes.forEach((s, i) => {
    const label = s.act ? `Act ${s.act.n} · ${s.act.title}` : 'Opening';
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.items.push({ s, i });
    else groups.push({ label, items: [{ s, i }] });
  });

  return (
    <motion.div
      className="overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    >
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '36px 40px 120px' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 24 }}>
          <div>
            <div className="label green" style={{ fontSize: 13 }}>
              {mod.scenes.filter((s) => s.number > 0).length} scenes + cover
            </div>
            <h1 style={{ margin: '10px 0 0', fontSize: 44, fontWeight: 700, letterSpacing: '-0.02em' }}>{mod.title}</h1>
            <div style={{ color: 'var(--ink-2)', fontSize: 18, marginTop: 6 }}>{mod.subtitle}</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {onHome && (
              <button className="ctl" onClick={onHome} aria-label="All domains">
                <IconHome /> <span>All domains</span>
              </button>
            )}
            <button className="ctl" onClick={onClose} aria-label="Close scene index">
              <IconClose /> <span>Esc</span>
            </button>
          </div>
        </div>

        {groups.map((g) => (
          <section key={g.label} style={{ marginBottom: 20 }}>
            <div className="label" style={{ fontSize: 13, marginBottom: 12 }}>
              {g.label}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${COLS}, 1fr)`, gap: 12 }}>
              {g.items.map(({ s, i }) => {
                const isCur = i === current;
                const isSel = i === sel;
                return (
                  <button
                    key={s.id}
                    ref={(el) => {
                      refs.current[i] = el;
                    }}
                    onClick={() => onPick(i)}
                    style={{
                      textAlign: 'left',
                      cursor: 'pointer',
                      padding: '13px 16px',
                      borderRadius: 14,
                      border: `1px solid ${isSel ? 'var(--green)' : 'var(--rule)'}`,
                      background: isCur ? 'var(--green-ghost)' : 'var(--surface)',
                      outline: 'none',
                      minHeight: 88,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <span className="mono" style={{ fontSize: 13, color: isCur ? 'var(--green)' : 'var(--ink-3)', letterSpacing: '0.1em' }}>
                      {s.number === 0 ? 'COVER' : `SCENE ${String(s.number).padStart(2, '0')}`}
                      {isCur ? ' · NOW' : ''}
                    </span>
                    <span style={{ fontSize: 19, fontWeight: 600, color: 'var(--ink)', lineHeight: 1.25 }}>{s.title}</span>
                    <span style={{ display: 'flex', gap: 5, marginTop: 'auto' }}>
                      {Array.from({ length: s.beats }).map((_, b) => (
                        <span key={b} style={{ width: 16, height: 4, borderRadius: 2, background: isCur ? 'var(--green)' : 'var(--rule)' }} />
                      ))}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}

        {mod.upcoming && mod.upcoming.length > 0 && (
        <section style={{ marginTop: 40 }}>
          <div className="label" style={{ fontSize: 13, marginBottom: 12 }}>
            Coming next in this domain
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${COLS}, 1fr)`, gap: 12 }}>
            {mod.upcoming.map((u) => (
              <div
                key={u}
                style={{
                  padding: '16px 18px',
                  borderRadius: 14,
                  border: '1px dashed var(--rule)',
                  color: 'var(--ink-3)',
                  fontSize: 16,
                }}
              >
                {u}
              </div>
            ))}
          </div>
        </section>
        )}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Help                                                                */
/* ------------------------------------------------------------------ */

const SHORTCUTS: [string[], string][] = [
  [['→', 'Space', 'PgDn'], 'Next beat, then next scene'],
  [['Click'], 'Next (anywhere on the slide)'],
  [['‹ ›'], 'Bottom-left arrow: show / hide the controls'],
  [['←', 'PgUp'], 'Previous beat'],
  [['↓', '↑'], 'Jump to next / previous scene'],
  [['R'], 'Replay this scene from the start'],
  [['Shift', 'R'], 'Replay just this beat'],
  [['G'], 'Scene index'],
  [['1', '2', 'Enter'], 'Type a scene number, Enter to jump'],
  [['Home', 'End'], 'First / last scene'],
  [['F'], 'Fullscreen'],
  [['N'], 'Speaker notes'],
  [['T'], 'Light theme for bright rooms'],
  [['B'], 'Black screen (pause)'],
  [['H', '?'], 'This help'],
];

export function HelpOverlay({ onClose }: { onClose: () => void }) {
  return (
    <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <div
        className="card"
        style={{ maxWidth: 640, margin: '9vh auto', padding: '32px 36px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <div className="label green" style={{ fontSize: 13 }}>
              Presenter
            </div>
            <h2 style={{ margin: '6px 0 0', fontSize: 30 }}>Keyboard shortcuts</h2>
          </div>
          <button className="ctl" onClick={onClose} aria-label="Close help">
            <IconClose />
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '12px 24px', alignItems: 'center' }}>
          {SHORTCUTS.map(([keys, label]) => (
            <div key={label} style={{ display: 'contents' }}>
              <div style={{ display: 'flex', gap: 6 }}>
                {keys.map((k) => (
                  <kbd key={k}>{k}</kbd>
                ))}
              </div>
              <div style={{ color: 'var(--ink-2)', fontSize: 16 }}>{label}</div>
            </div>
          ))}
        </div>
        <p style={{ color: 'var(--ink-3)', fontSize: 14, marginTop: 24, marginBottom: 0, lineHeight: 1.5 }}>
          Wireless clickers work out of the box: they send PgDn / PgUp. The controls sidebar opens and closes only
          with the arrow in the bottom-left corner. The URL tracks your position, so a refresh or a crashed tab lands
          you back on the same beat.
        </p>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Speaker notes                                                       */
/* ------------------------------------------------------------------ */

export function NotesPanel({ scene, beat }: { scene: SceneDef; beat: number }) {
  const note = perBeat(scene.notes, beat);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.3, ease: EASE }}
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        margin: '0 auto',
        bottom: 28,
        width: 'min(920px, 80vw)',
        zIndex: 45,
        padding: '16px 22px',
        borderRadius: 16,
        background: 'color-mix(in srgb, var(--bg-2) 92%, transparent)',
        border: '1px solid var(--rule)',
        backdropFilter: 'blur(12px)',
        fontSize: 17,
        lineHeight: 1.5,
        color: 'var(--ink-2)',
      }}
    >
      <div className="label green" style={{ fontSize: 12, marginBottom: 6 }}>
        Notes · scene {scene.number} · beat {beat + 1}/{scene.beats}
      </div>
      {note ?? 'No notes for this beat.'}
    </motion.div>
  );
}
