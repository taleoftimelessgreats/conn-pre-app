import type { ReactNode } from 'react';

export const PHONE_W = 400;
export const PHONE_H = 820;
/** inner screen offset from the phone's outer edge */
export const SCREEN_INSET = 12;
export const SCREEN_W = PHONE_W - SCREEN_INSET * 2;
export const SCREEN_H = PHONE_H - SCREEN_INSET * 2;

export function Phone({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        width: PHONE_W,
        height: PHONE_H,
        borderRadius: 60,
        background: 'var(--phone-body)',
        boxShadow: '0 40px 90px -30px #000c, inset 0 0 0 2px var(--phone-edge), 0 0 0 1px #0006',
        position: 'relative',
      }}
    >
      {/* side buttons */}
      <div style={{ position: 'absolute', left: -4, top: 170, width: 4, height: 64, borderRadius: 2, background: 'var(--phone-edge)' }} />
      <div style={{ position: 'absolute', right: -4, top: 220, width: 4, height: 96, borderRadius: 2, background: 'var(--phone-edge)' }} />
      <div
        style={{
          position: 'absolute',
          inset: SCREEN_INSET,
          borderRadius: 48,
          overflow: 'hidden',
          background: 'var(--screen)',
          color: 'var(--ink)',
        }}
      >
        {children}
        {/* camera island */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: '50%',
            width: 110,
            height: 30,
            marginLeft: -55,
            borderRadius: 20,
            background: '#000',
            zIndex: 20,
          }}
        />
      </div>
    </div>
  );
}

export function StatusBar({ time }: { time: string }) {
  return (
    <div
      style={{
        height: 54,
        padding: '0 30px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontSize: 16,
        fontWeight: 650,
        color: 'var(--ink)',
        position: 'relative',
        zIndex: 5,
      }}
    >
      <span className="tnum">{time}</span>
      <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={i * 4.6} y={9 - i * 3} width={3.2} height={3 + i * 3} rx={1} fill="currentColor" />
          ))}
        </svg>
        <span className="mono" style={{ fontSize: 12 }}>
          5G
        </span>
        <svg width="26" height="12" viewBox="0 0 26 12" aria-hidden>
          <rect x={0.5} y={0.5} width={22} height={11} rx={3} fill="none" stroke="currentColor" opacity={0.5} />
          <rect x={2} y={2} width={16} height={8} rx={1.5} fill="currentColor" />
          <rect x={23.5} y={4} width={2} height={4} rx={1} fill="currentColor" opacity={0.5} />
        </svg>
      </span>
    </div>
  );
}
