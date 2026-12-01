import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Canvas } from './Canvas';
import { ClockProvider } from './clock';
import { HelpOverlay, NotesPanel, SceneIndex } from './Overlays';
import { ChangePasswordOverlay, signOut, typingIn, useAccount } from './account';
import { usePresenter, type Presenter } from './usePresenter';
import type { ModuleDef } from './types';
import { toggleFullscreen, useTheme, type Theme } from './theme';
import { Wordmark } from '../components/Wordmark';
import {
  IconChevronLeft,
  IconChevronRight,
  IconExpand,
  IconGrid,
  IconHelp,
  IconHome,
  IconKey,
  IconLogout,
  IconMoon,
  IconNext,
  IconNotes,
  IconPrev,
  IconReplay,
  IconShrink,
  IconSun,
} from './chromeIcons';

export function Presentation({ mod, onHome }: { mod: ModuleDef; onHome?: () => void }) {
  const p = usePresenter(mod);
  const [indexOpen, setIndexOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [blackout, setBlackout] = useState(false);
  const { theme, toggle: toggleTheme } = useTheme();
  // Presenter controls live in a left sidebar: collapsed by default, opened and
  // closed only by clicking the arrow. Nothing reacts to hover or mouse movement.
  const [sidebar, setSidebar] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const account = useAccount();
  const [fs, setFs] = useState(false);
  const [digits, setDigits] = useState('');

  useEffect(() => {
    const onFs = () => setFs(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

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
      if (indexOpen || accountOpen) return; // those overlays capture their own keys
      if (typingIn(e) || e.metaKey || e.ctrlKey || e.altKey) return;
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
          toggleTheme();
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
  }, [p, indexOpen, accountOpen, helpOpen, blackout, digits, jumpToNumber, toggleTheme, mod.scenes.length]);

  const { pos, scene } = p;
  const Stage = mod.Stage;
  const clockKey = `${pos.scene}:${pos.beat}:${pos.runId}`;

  return (
    <div className="viewport">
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
        {sidebar && (
          <Sidebar
            key="sidebar"
            mod={mod}
            p={p}
            fs={fs}
            theme={theme}
            onIndex={() => setIndexOpen(true)}
            onFullscreen={toggleFullscreen}
            onNotes={() => setNotesOpen((v) => !v)}
            onHelp={() => setHelpOpen(true)}
            onTheme={toggleTheme}
            onHome={onHome}
            notesOpen={notesOpen}
            onChangePassword={account ? () => setAccountOpen(true) : undefined}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>{accountOpen && <ChangePasswordOverlay key="account" onClose={() => setAccountOpen(false)} />}</AnimatePresence>

      <button
        className={`sidebar-toggle${sidebar ? ' open' : ''}`}
        onClick={() => setSidebar((v) => !v)}
        onMouseDown={(e) => e.preventDefault()}
        aria-label={sidebar ? 'Hide presenter controls' : 'Show presenter controls'}
        aria-expanded={sidebar}
      >
        {sidebar ? <IconChevronLeft /> : <IconChevronRight />}
      </button>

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
            onHome={onHome}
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

function SideButton({ icon, label, hint, onClick, disabled, pressed }: { icon: ReactNode; label: string; hint?: string; onClick?: () => void; disabled?: boolean; pressed?: boolean }) {
  return (
    <button className={`side-btn${pressed ? ' on' : ''}`} onClick={onClick} disabled={disabled} aria-pressed={pressed}>
      {icon}
      <span className="side-label">{label}</span>
      {hint && <kbd>{hint}</kbd>}
    </button>
  );
}

function Sidebar({
  mod,
  p,
  fs,
  theme,
  notesOpen,
  onIndex,
  onFullscreen,
  onNotes,
  onHelp,
  onTheme,
  onHome,
  onChangePassword,
}: {
  mod: ModuleDef;
  p: Presenter;
  fs: boolean;
  theme: Theme;
  notesOpen: boolean;
  onIndex: () => void;
  onFullscreen: () => void;
  onNotes: () => void;
  onHelp: () => void;
  onTheme: () => void;
  onHome?: () => void;
  onChangePassword?: () => void;
}) {
  const { scene, pos } = p;
  return (
    <motion.aside
      className="sidebar"
      role="toolbar"
      aria-label="Presenter controls"
      initial={{ x: -320 }}
      animate={{ x: 0 }}
      exit={{ x: -320 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      // keeps focus off the buttons, so a later Space press advances once, not twice
      onMouseDown={(e) => e.preventDefault()}
    >
      <Wordmark size={24} />
      <div className="side-status">
        <div className="label" style={{ fontSize: 12 }}>
          {mod.title}
        </div>
        <div className="side-scene">{scene.number === 0 ? 'Cover' : `Scene ${scene.number} of ${p.total - 1}`}</div>
        <div className="side-sub">
          {scene.title}
          {scene.beats > 1 ? ` · beat ${pos.beat + 1}/${scene.beats}` : ''}
        </div>
      </div>
      <div className="side-nav">
        <button className="side-btn" onClick={p.prev} disabled={p.atStart} aria-label="Previous">
          <IconPrev /> <span className="side-label">Back</span>
        </button>
        <button className="side-btn primary" onClick={p.next} disabled={p.atEnd} aria-label="Next">
          <span className="side-label">Next</span> <IconNext />
        </button>
      </div>
      <div className="side-group">
        {onHome && <SideButton icon={<IconHome />} label="All domains" onClick={onHome} />}
        <SideButton icon={<IconGrid />} label="Scenes" hint="G" onClick={onIndex} />
        <SideButton icon={<IconReplay />} label="Replay scene" hint="R" onClick={p.replay} />
      </div>
      <div className="side-group">
        <SideButton icon={<IconNotes />} label="Speaker notes" hint="N" onClick={onNotes} pressed={notesOpen} />
        <SideButton icon={theme === 'dark' ? <IconSun /> : <IconMoon />} label={theme === 'dark' ? 'Light theme' : 'Dark theme'} hint="T" onClick={onTheme} />
        <SideButton icon={<IconHelp />} label="Shortcuts" hint="H" onClick={onHelp} />
        <SideButton icon={fs ? <IconShrink /> : <IconExpand />} label={fs ? 'Exit fullscreen' : 'Fullscreen'} hint="F" onClick={onFullscreen} />
      </div>
      {onChangePassword && (
        <div className="side-group">
          <SideButton icon={<IconKey />} label="Change password" onClick={onChangePassword} />
          <SideButton icon={<IconLogout />} label="Sign out" onClick={signOut} />
        </div>
      )}
    </motion.aside>
  );
}
