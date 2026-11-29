import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ModuleDef } from './types';

export interface Position {
  scene: number;
  beat: number;
  runId: number;
}

function parseHash(mod: ModuleDef): { scene: number; beat: number } | null {
  // #/<module>/<scene-id>/<beat 1-based>
  const parts = window.location.hash.replace(/^#\/?/, '').split('/');
  if (parts[0] !== mod.id) return null;
  const idx = mod.scenes.findIndex((s) => s.id === parts[1]);
  if (idx < 0) return null;
  const beat = Math.max(0, Math.min(mod.scenes[idx].beats - 1, (parseInt(parts[2] ?? '1', 10) || 1) - 1));
  return { scene: idx, beat };
}

export function usePresenter(mod: ModuleDef) {
  const [pos, setPos] = useState<Position>(() => {
    const p = parseHash(mod);
    return { scene: p?.scene ?? 0, beat: p?.beat ?? 0, runId: 0 };
  });

  const total = mod.scenes.length;
  const scene = mod.scenes[pos.scene];

  useEffect(() => {
    const hash = `#/${mod.id}/${scene.id}/${pos.beat + 1}`;
    if (window.location.hash !== hash) window.history.replaceState(null, '', hash);
  }, [mod.id, scene.id, pos.beat]);

  useEffect(() => {
    const onHash = () => {
      const p = parseHash(mod);
      if (p) setPos((cur) => (cur.scene === p.scene && cur.beat === p.beat ? cur : { ...p, runId: cur.runId + 1 }));
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [mod]);

  const next = useCallback(() => {
    setPos((cur) => {
      const s = mod.scenes[cur.scene];
      if (cur.beat < s.beats - 1) return { ...cur, beat: cur.beat + 1 };
      if (cur.scene < total - 1) return { scene: cur.scene + 1, beat: 0, runId: cur.runId };
      return cur;
    });
  }, [mod, total]);

  const prev = useCallback(() => {
    setPos((cur) => {
      if (cur.beat > 0) return { ...cur, beat: cur.beat - 1 };
      if (cur.scene > 0) {
        const p = cur.scene - 1;
        return { scene: p, beat: mod.scenes[p].beats - 1, runId: cur.runId };
      }
      return cur;
    });
  }, [mod]);

  const nextScene = useCallback(() => {
    setPos((cur) => (cur.scene < total - 1 ? { scene: cur.scene + 1, beat: 0, runId: cur.runId } : cur));
  }, [total]);

  const prevScene = useCallback(() => {
    setPos((cur) => (cur.scene > 0 ? { scene: cur.scene - 1, beat: 0, runId: cur.runId } : { ...cur, beat: 0 }));
  }, []);

  const goTo = useCallback(
    (scene: number, beat = 0) => {
      const s = Math.max(0, Math.min(total - 1, scene));
      setPos((cur) => ({ scene: s, beat: Math.min(beat, mod.scenes[s].beats - 1), runId: cur.runId + 1 }));
    },
    [mod, total],
  );

  /** Restart the current scene from its first beat and replay every animation. */
  const replay = useCallback(() => {
    setPos((cur) => ({ scene: cur.scene, beat: 0, runId: cur.runId + 1 }));
  }, []);

  /** Replay only the current beat. */
  const replayBeat = useCallback(() => {
    setPos((cur) => ({ ...cur, runId: cur.runId + 1 }));
  }, []);

  const atStart = pos.scene === 0 && pos.beat === 0;
  const atEnd = pos.scene === total - 1 && pos.beat === scene.beats - 1;

  return useMemo(
    () => ({ pos, scene, total, next, prev, nextScene, prevScene, goTo, replay, replayBeat, atStart, atEnd }),
    [pos, scene, total, next, prev, nextScene, prevScene, goTo, replay, replayBeat, atStart, atEnd],
  );
}

export type Presenter = ReturnType<typeof usePresenter>;
