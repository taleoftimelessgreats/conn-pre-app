import { AnimatePresence, motion } from 'framer-motion';
import type { CSSProperties, ReactNode } from 'react';
import { useAt } from '../engine/clock';
import { TableIcon } from './icons';
import { Swap } from './Swap';

const EASE = [0.16, 1, 0.3, 1] as const;

export interface Column {
  key: string;
  label: string;
  width: number;
  align?: 'left' | 'right';
  hidden?: boolean;
}

export type CellTone = 'green' | 'amber' | 'red' | 'blue' | 'muted';

export interface Cell {
  v: string | number | null;
  /** draws the "this cell changed" highlight */
  changed?: boolean;
  tone?: CellTone;
}

export type CellInput = string | number | null | Cell;

export interface Row {
  id: string;
  cells: Record<string, CellInput>;
  tone?: 'new' | 'focus' | 'dim';
  /** seconds into the beat when this row slides in */
  enterAt?: number;
}

export interface DataTableProps {
  name: string;
  caption?: ReactNode;
  badge?: ReactNode;
  columns: Column[];
  rows: Row[];
  rowHeight?: number;
  fontSize?: number;
  headerFontSize?: number;
  wrap?: boolean;
  ellipsis?: { label: string; position: 'top' | 'bottom' };
  /** horizontal padding inside each cell */
  cellPad?: number;
  style?: CSSProperties;
}

const PAD_X = 12;
const TITLE_H = 66;
const HEAD_H = 50;
const ELLIPSIS_H = 46;

export function tableWidth(columns: Column[]) {
  return columns.reduce((s, c) => s + (c.hidden ? 0 : c.width), 0) + PAD_X * 2;
}

export function tableHeight(rowCount: number, rowHeight: number, ellipsis = false) {
  return TITLE_H + HEAD_H + rowCount * rowHeight + (ellipsis ? ELLIPSIS_H : 0);
}

const TONE: Record<CellTone, string> = {
  green: 'var(--green)',
  amber: 'var(--amber)',
  red: 'var(--red)',
  blue: 'var(--blue)',
  muted: 'var(--ink-3)',
};

function norm(c: CellInput): Cell {
  if (c !== null && typeof c === 'object') return c;
  return { v: c };
}

export function DataTable({
  name,
  caption,
  badge,
  columns,
  rows,
  rowHeight = 56,
  fontSize = 18,
  headerFontSize,
  wrap,
  ellipsis,
  cellPad = 14,
  style,
}: DataTableProps) {
  const width = tableWidth(columns);
  return (
    <motion.div
      className="card"
      initial={false}
      animate={{ width }}
      transition={{ duration: 0.8, ease: EASE }}
      style={{ overflow: 'hidden', borderRadius: 20, ...style }}
    >
      {/* title bar */}
      <div
        style={{
          height: TITLE_H,
          padding: `0 ${PAD_X + 14}px`,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          borderBottom: '1px solid var(--rule)',
          background: 'var(--surface-2)',
          whiteSpace: 'nowrap',
        }}
      >
        <TableIcon size={26} color="var(--green)" />
        <Swap k={name}>
          <span className="mono" style={{ fontSize: 24, fontWeight: 700, color: 'var(--ink)' }}>
            {name}
          </span>
        </Swap>
        <span className="mono" style={{ fontSize: 15, color: 'var(--ink-3)', letterSpacing: '0.08em' }}>
          TABLE
        </span>
        <span style={{ flex: 1 }} />
        {badge}
        {caption && (
          <span className="mono tnum" style={{ fontSize: 17, color: 'var(--ink-2)' }}>
            {caption}
          </span>
        )}
      </div>

      {/* column headers */}
      <div style={{ display: 'flex', height: HEAD_H, padding: `0 ${PAD_X}px`, borderBottom: '1px solid var(--rule)' }}>
        {columns.map((c) => (
          <motion.div
            key={c.key}
            initial={false}
            animate={{ width: c.hidden ? 0 : c.width, opacity: c.hidden ? 0 : 1 }}
            transition={{ duration: 0.8, ease: EASE }}
            className="mono"
            style={{
              flex: 'none',
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              justifyContent: c.align === 'right' ? 'flex-end' : 'flex-start',
              padding: `0 ${cellPad}px`,
              fontSize: headerFontSize ?? Math.max(14, fontSize - 3),
              fontWeight: 600,
              color: 'var(--ink-3)',
            }}
          >
            {c.label}
          </motion.div>
        ))}
      </div>

      {ellipsis?.position === 'top' && <EllipsisRow label={ellipsis.label} />}

      <AnimatePresence initial={false}>
        {rows.map((r) => (
          <RowGate key={r.id} at={r.enterAt}>
            <TableRow row={r} columns={columns} rowHeight={rowHeight} fontSize={fontSize} wrap={wrap} cellPad={cellPad} />
          </RowGate>
        ))}
      </AnimatePresence>

      {ellipsis?.position === 'bottom' && <EllipsisRow label={ellipsis.label} />}
    </motion.div>
  );
}

function EllipsisRow({ label }: { label: string }) {
  return (
    <div
      className="mono"
      style={{
        height: ELLIPSIS_H,
        display: 'flex',
        alignItems: 'center',
        padding: `0 ${PAD_X + 14}px`,
        fontSize: 16,
        color: 'var(--ink-3)',
        borderBottom: '1px solid var(--rule-soft)',
        letterSpacing: '0.02em',
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ letterSpacing: '0.3em', marginRight: 14 }}>⋮</span>
      {label}
    </div>
  );
}

function RowGate({ at, children }: { at?: number; children: ReactNode }) {
  const show = useAt(at ?? 0);
  return <AnimatePresence>{(at === undefined || show) && children}</AnimatePresence>;
}

function TableRow({
  row,
  columns,
  rowHeight,
  fontSize,
  wrap,
  cellPad,
}: {
  row: Row;
  columns: Column[];
  rowHeight: number;
  fontSize: number;
  wrap?: boolean;
  cellPad: number;
}) {
  const isNew = row.tone === 'new' || row.tone === 'focus';
  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: rowHeight, opacity: row.tone === 'dim' ? 0.38 : 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.7, ease: EASE }}
      style={{ overflow: 'hidden', position: 'relative', borderBottom: '1px solid var(--rule-soft)' }}
    >
      {isNew && (
        <motion.div
          initial={{ opacity: 1, backgroundColor: 'var(--green-dim)' }}
          animate={{ opacity: 1, backgroundColor: 'var(--green-ghost)' }}
          transition={{ duration: 1.6 }}
          style={{ position: 'absolute', inset: 0, boxShadow: 'inset 5px 0 0 var(--green)' }}
        />
      )}
      <motion.div
        initial={isNew ? { x: -60 } : false}
        animate={{ x: 0 }}
        transition={{ duration: 0.8, ease: EASE }}
        style={{ display: 'flex', height: rowHeight, padding: `0 ${PAD_X}px`, position: 'relative' }}
      >
        {columns.map((c) => (
          <CellView
            key={c.key}
            col={c}
            cell={norm(row.cells[c.key] ?? null)}
            fontSize={fontSize}
            wrap={wrap}
            strong={isNew}
            pad={cellPad}
          />
        ))}
      </motion.div>
    </motion.div>
  );
}

function CellView({ col, cell, fontSize, wrap, strong, pad }: { col: Column; cell: Cell; fontSize: number; wrap?: boolean; strong?: boolean; pad: number }) {
  const isNull = cell.v === null;
  const text = isNull ? 'NULL' : String(cell.v);
  return (
    <motion.div
      initial={false}
      animate={{ width: col.hidden ? 0 : col.width, opacity: col.hidden ? 0 : 1 }}
      transition={{ duration: 0.8, ease: EASE }}
      style={{
        flex: 'none',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: col.align === 'right' ? 'flex-end' : 'flex-start',
      }}
    >
      <AnimatePresence>
        {cell.changed && (
          <motion.div
            key="hl"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            style={{
              position: 'absolute',
              inset: '6px 4px',
              borderRadius: 10,
              background: 'var(--green-dim)',
              boxShadow: 'inset 0 0 0 2px var(--green)',
            }}
          />
        )}
      </AnimatePresence>
      {/* old + new value share one grid cell, so a fast UPDATE can never leave both or neither */}
      <span style={{ display: 'grid', position: 'relative', justifyItems: col.align === 'right' ? 'end' : 'start' }}>
      <AnimatePresence initial={false}>
        <motion.span
          key={text}
          className="mono tnum"
          initial={{ y: rowShift(fontSize), opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -rowShift(fontSize), opacity: 0 }}
          transition={{ duration: 0.55, ease: EASE }}
          style={{
            gridArea: '1 / 1',
            position: 'relative',
            padding: `0 ${pad}px`,
            fontSize,
            lineHeight: wrap ? 1.28 : 1,
            whiteSpace: wrap ? 'normal' : 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            color: isNull ? 'var(--ink-3)' : cell.changed ? 'var(--ink)' : cell.tone ? TONE[cell.tone] : strong ? 'var(--ink)' : 'var(--ink-2)',
            fontStyle: isNull ? 'italic' : undefined,
            fontWeight: cell.changed || strong ? 650 : 450,
            maxWidth: col.width,
          }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
      </span>
    </motion.div>
  );
}

const rowShift = (fs: number) => Math.round(fs * 1.3);
