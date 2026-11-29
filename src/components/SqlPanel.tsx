import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useTyped } from '../engine/clock';
import { CheckIcon } from './icons';
import { Swap } from './Swap';

const EASE = [0.16, 1, 0.3, 1] as const;

type Tok = { t: 'kw' | 'str' | 'num' | 'id' | 'punct' | 'ws'; s: string };

const KEYWORDS = new Set([
  'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'WHERE', 'SELECT', 'FROM', 'AND', 'OR', 'NULL',
  'DELETE', 'CREATE', 'TABLE', 'ORDER', 'BY', 'LIMIT', 'JOIN', 'ON', 'AS', 'GROUP', 'NOT',
]);

export function tokenize(sql: string): Tok[] {
  const out: Tok[] = [];
  const re = /(\s+)|('(?:[^']|'')*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|([^\sA-Za-z0-9_'])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(sql))) {
    if (m[1]) out.push({ t: 'ws', s: m[1] });
    else if (m[2]) out.push({ t: 'str', s: m[2] });
    else if (m[3]) out.push({ t: 'num', s: m[3] });
    else if (m[4]) out.push({ t: KEYWORDS.has(m[4].toUpperCase()) ? 'kw' : 'id', s: m[4] });
    else if (m[5]) out.push({ t: 'punct', s: m[5] });
  }
  return out;
}

const COLOR: Record<Tok['t'], string> = {
  kw: 'var(--syn-kw)',
  str: 'var(--syn-str)',
  num: 'var(--syn-num)',
  id: 'var(--syn-id)',
  punct: 'var(--syn-punct)',
  ws: 'inherit',
};

/** Syntax-highlighted SQL, truncated to the first `visible` characters. */
export function SqlCode({ sql, visible, caret, fontSize }: { sql: string; visible?: number; caret?: boolean; fontSize: number }) {
  const toks = tokenize(sql);
  let left = visible ?? sql.length;
  const nodes: ReactNode[] = [];
  for (let i = 0; i < toks.length && left > 0; i++) {
    const tk = toks[i];
    const s = tk.s.slice(0, left);
    left -= s.length;
    nodes.push(
      <span key={i} style={{ color: COLOR[tk.t], fontWeight: tk.t === 'kw' ? 700 : 450 }}>
        {s}
      </span>,
    );
  }
  return (
    <pre
      className="mono"
      style={{ margin: 0, fontSize, lineHeight: 1.62, whiteSpace: 'pre', color: 'var(--syn-id)', tabSize: 2 }}
    >
      {nodes}
      {caret && (
        <span
          style={{
            display: 'inline-block',
            width: '0.6em',
            height: '1.15em',
            verticalAlign: '-0.2em',
            background: 'var(--green)',
            marginLeft: 1,
            animation: 'sql-caret 1s steps(1) infinite',
          }}
        />
      )}
    </pre>
  );
}

export interface SqlPanelProps {
  sql: string;
  op: string;
  /** seconds into the beat when typing begins; undefined = show instantly */
  startAt?: number;
  cps?: number;
  fontSize?: number;
  width: number;
  result?: string;
  title?: string;
}

export function SqlPanel({ sql, op, startAt, cps = 85, fontSize = 23, width, result = 'Query OK · 1 row affected', title = 'rideease_db' }: SqlPanelProps) {
  const typed = useTyped(sql, startAt ?? -100, startAt === undefined ? 1e6 : cps);
  const done = typed.done;
  return (
    <div className="card" style={{ width, overflow: 'hidden', borderRadius: 20 }}>
      <style>{'@keyframes sql-caret { 50% { opacity: 0 } }'}</style>
      <div
        style={{
          height: 52,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '0 24px',
          borderBottom: '1px solid var(--rule)',
          background: 'var(--surface-2)',
        }}
      >
        <span style={{ display: 'flex', gap: 7 }}>
          {[0, 1, 2].map((i) => (
            <span key={i} style={{ width: 12, height: 12, borderRadius: 6, background: 'var(--rule)' }} />
          ))}
        </span>
        <span className="mono" style={{ fontSize: 16, color: 'var(--ink-3)', letterSpacing: '0.06em', marginLeft: 8 }}>
          SQL · {title}
        </span>
        <span style={{ flex: 1 }} />
        <Swap k={op} dy={8}>
          <span className="chip green" style={{ fontSize: 16, fontWeight: 700, letterSpacing: '0.12em', padding: '5px 14px' }}>
            {op}
          </span>
        </Swap>
      </div>
      <div style={{ padding: '20px 28px 18px' }}>
        <SqlCode sql={sql} visible={typed.value.length} caret={!done && typed.active} fontSize={fontSize} />
        <AnimatePresence>
          {done && result && (
            <motion.div
              key="res"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE, delay: 0.15 }}
              className="mono"
              style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 10, fontSize: 17, color: 'var(--green)' }}
            >
              <CheckIcon size={20} color="var(--green)" />
              {result}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
