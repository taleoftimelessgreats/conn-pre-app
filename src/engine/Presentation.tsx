import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from './Canvas';
import { ClockProvider } from './clock';
import { HelpOverlay, NotesPanel, SceneIndex } from './Overlays';
import { usePresenter, type Presenter } from './usePresenter';
import type { ModuleDef } from './types';
import {
  IconExpand,
  IconGrid,
  IconHelp,
  IconMoon,
  IconNext,
  IconNotes,
  IconPrev,
  IconReplay,
  IconShrink,
  IconSun,
} from './chromeIcons';

type Theme = 'dark' | 'light';

function readTheme(): Theme {
  try {
    return (localStorage.getItem('connectoi-theme') as Theme) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function Presentation({ mod }: { mod: ModuleDef }) {
  const p = usePresenter(mod);
  const [indexOpen, setIndexOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [blackout, setBlackout] = useState(false);
  const [theme, setTheme] = useState<Theme>(readTheme);
  const [chrome, setChrome] = useState(true);
  const [fs, setFs] = useState(false);
  const [digits, setDigits] = useState('');
  const hideTimer = useRef<number>();
  const overControls = useRef(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('connectoi-theme', theme);
    } catch {
      /* private mode: theme just won't persist */
    }
  }, [theme]);

  useEffect(() => {
    const onFs = () => setFs(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }, []);

  // Presenter chrome auto-hides so the projected frame stays clean.
  const poke = useCallback(() => {
    setChrome(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      if (!overControls.current) setChrome(false);
    }, 2600);
  }, []);

  useEffect(() => {
    poke();
    window.addEventListener('mousemove', poke);
    return () => window.removeEventListener('mousemove', poke);
  }, [poke]);

  const jumpToNumber = useCallback(
    (n: number) => {
      const idx = mod.scenes.findIndex((s) => s.number === n);
      if (idx >= 0) p.goTo(idx);
    },
    [mod.scenes, p],
  );

  useEffect(() => {
    if (!digits) return;
    const id = window.setTimeout(() => setDigits(''), 3000);
    return () => window.clearTimeout(id);
  }, [digits]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (indexOpen) return; // the index captures its own keys
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;

      if (helpOpen && (k === 'Escape' || k === 'h' || k === 'H' || k === '?')) {
        setHelpOpen(false);
        e.preventDefault();
        return;
      }
      if (blackout && k !== 'b' && k !== 'B' && k !== '.') {
        setBlackout(false);
        e.preventDefault();
        return;
      }
      if (/^[0-9]$/.test(k)) {
        setDigits((d) => (d + k).slice(-2));
        e.preventDefault();
        return;
      }

      switch (k) {
        case 'ArrowRight':
        case 'PageDown':
        case ' ':
          e.shiftKey && k === 'ArrowRight' ? p.nextScene() : p.next();
          break;
        case 'Enter':
          if (digits) {
            jumpToNumber(parseInt(digits, 10));
            setDigits('');
          } else p.next();
          break;
        case 'ArrowLeft':
        case 'PageUp':
        case 'Backspace':
          e.shiftKey && k === 'ArrowLeft' ? p.prevScene() : p.prev();
          break;
        case 'ArrowDown':
          p.nextScene();
          break;
        case 'ArrowUp':
          p.prevScene();
          break;
        case 'Home':
          p.goTo(0);
          break;
        case 'End':
          p.goTo(mod.scenes.length - 1);
          break;
        case 'r':
          p.replay();
          break;
        case 'R':
          p.replayBeat();
          break;
        case 'g':
        case 'G':
        case 'm':
        case 'M':
          setIndexOpen(true);
          break;
        case 'f':
        case 'F':
          toggleFullscreen();
          break;
        case 'n':
        case 'N':
          setNotesOpen((v) => !v);
          break;
        case 't':
        case 'T':
          setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
          break;
        case 'b':
        case 'B':
        case '.':
          setBlackout((v) => !v);
          break;
        case 'h':
        case 'H':
        case '?':
          setHelpOpen(true);
          break;
        case 'Escape':
          setDigits('');
          break;
        default:
          return;
      }
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [p, indexOpen, helpOpen, blackout, digits, jumpToNumber, toggleFullscreen, mod.scenes.length]);

  const { pos, scene } = p;
  const Stage = mod.Stage;
  const clockKey = `${pos.scene}:${pos.beat}:${pos.runId}`;

  return (
    <div className={`viewport${chrome ? '' : ' hide-cursor'}`}>
      {/* click anywhere on the slide to advance, like PowerPoint (controls sit outside this area) */}
      <div style={{ position: 'absolute', inset: 0 }} onClick={() => p.next()}>
        <Canvas>
        <ClockProvider clockKey={clockKey}>
            <Stage scene={scene} sceneIndex={pos.scene} beat={pos.beat} runId={pos.runId} />
          </ClockProvider>
        </Canvas>
      </div>

      <Progress p={p} />

      <AnimatePresence>
        {chrome && (
          <motion.div
            key="controls"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.25 }}
            style={{ position: 'fixed', left: 0, right: 0, bottom: 0, height: 0, zIndex: 50 }}
            onMouseEnter={() => (overControls.current = true)}
            onMouseLeave={() => (overControls.current = false)}
          >
            <Controls
              p={p}
              fs={fs}
              theme={theme}
              onIndex={() => setIndexOpen(true)}
              onFullscreen={toggleFullscreen}
              onNotes={() => setNotesOpen((v) => !v)}
              onHelp={() => setHelpOpen(true)}
              onTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              notesOpen={notesOpen}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>{notesOpen && <NotesPanel key="notes" scene={scene} beat={pos.beat} />}</AnimatePresence>

      <AnimatePresence>
        {indexOpen && (
          <SceneIndex
            key="index"
            mod={mod}
            current={pos.scene}
            onPick={(i) => {
              p.goTo(i);
              setIndexOpen(false);
            }}
            onClose={() => setIndexOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>{helpOpen && <HelpOverlay key="help" onClose={() => setHelpOpen(false)} />}</AnimatePresence>

      <AnimatePresence>
        {digits && (
          <div key="digits" style={{ position: 'fixed', top: 24, left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 80, pointerEvents: 'none' }}>
            <motion.div className="toast" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              Go to scene <b style={{ color: 'var(--green)' }}>{digits}</b> · press Enter
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {blackout && (
          <motion.div key="black" className="blackout" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} />
        )}
      </AnimatePresence>
    </div>
  );
}

function Progress({ p }: { p: Presenter }) {
  return (
    <div className="progress" aria-hidden>
      {Array.from({ length: p.total }).map((_, i) => {
        const fill = i < p.pos.scene ? 1 : i === p.pos.scene ? (p.pos.beat + 1) / p.scene.beats : 0;
        return (
          <div key={i}>
            <motion.span initial={false} animate={{ scaleX: fill }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} />
          </div>
        );
      })}
    </div>
  );
}

function Controls({
  p,
  fs,
  theme,
  notesOpen,
  onIndex,
  onFullscreen,
  onNotes,
  onHelp,
  onTheme,
}: {
  p: Presenter;
  fs: boolean;
  theme: Theme;
  notesOpen: boolean;
  onIndex: () => void;
  onFullscreen: () => void;
  onNotes: () => void;
  onHelp: () => void;
  onTheme: () => void;
}) {
  const { scene, pos } = p;
  return (
    // mousedown preventDefault keeps focus off the buttons, so a later Space press
    // advances once (keyboard handler) instead of twice (handler + button click).
    <div className="controls" role="toolbar" aria-label="Presenter controls" onMouseDown={(e) => e.preventDefault()}>
      <button className="ctl" onClick={onIndex} title="Scene index (G)">
        <IconGrid /> <span>Scenes</span>
      </button>
      <button className="ctl" onClick={p.replay} title="Replay scene (R)">
        <IconReplay /> <span>Replay</span>
      </button>
      <span className="ctl-sep" />
      <button className="ctl" onClick={p.prev} disabled={p.atStart} title="Previous (←)" aria-label="Previous">
        <IconPrev />
      </button>
      <span className="ctl-status">
        {scene.number === 0 ? (
          <b>Cover</b>
        ) : (
          <>
            <b>Scene {scene.number}</b> / {p.total - 1}
          </>
        )}
        {scene.beats > 1 && (
          <span style={{ color: 'var(--ink-3)' }}>
            {' '}
            · beat {pos.beat + 1}/{scene.beats}
          </span>
        )}
      </span>
      <button className="ctl primary" onClick={p.next} disabled={p.atEnd} title="Next (→ / Space)">
        <span>Next</span> <IconNext />
      </button>
      <span className="ctl-sep" />
      <button className="ctl" onClick={onNotes} title="Speaker notes (N)" aria-pressed={notesOpen} aria-label="Speaker notes">
        <IconNotes />
      </button>
      <button className="ctl" onClick={onTheme} title="Toggle light theme (T)" aria-label="Toggle theme">
        {theme === 'dark' ? <IconSun /> : <IconMoon />}
      </button>
      <button className="ctl" onClick={onHelp} title="Shortcuts (H)" aria-label="Keyboard shortcuts">
        <IconHelp />
      </button>
      <button className="ctl" onClick={onFullscreen} title="Fullscreen (F)" aria-label="Fullscreen">
        {fs ? <IconShrink /> : <IconExpand />}
      </button>
    </div>
  );
}
