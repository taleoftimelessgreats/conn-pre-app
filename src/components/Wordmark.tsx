/**
 * The Connectoi lockup: "conn" + green "ec" + "toi", with the green rule under
 * "ec". Set in Figtree (the font connectoi.in uses for it) as live text so it
 * stays crisp at any projector size and follows the light/dark theme.
 */
export function Wordmark({ size = 32 }: { size?: number }) {
  return (
    <span
      aria-label="Connectoi"
      style={{
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontSize: size,
        letterSpacing: '-0.035em',
        lineHeight: 1,
        color: 'var(--ink)',
        display: 'inline-flex',
        alignItems: 'baseline',
        whiteSpace: 'nowrap',
      }}
    >
      conn
      <span style={{ color: 'var(--green)', position: 'relative', display: 'inline-block' }}>
        ec
        <span
          style={{
            position: 'absolute',
            left: '0.02em',
            right: '0.02em',
            bottom: '-0.2em',
            height: '0.11em',
            borderRadius: '0.06em',
            background: 'var(--green)',
          }}
        />
      </span>
      toi
    </span>
  );
}

/** RideEase: the story's fictional startup. Green route-pin glyph + wordmark. */
export function RideEaseMark({ size = 40, wordmark = true, icon = true }: { size?: number; wordmark?: boolean; icon?: boolean }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.3 }}>
      {icon && <RideEaseIcon size={size} />}
      {wordmark && (
        <span style={{ fontWeight: 800, fontSize: size * 0.72, letterSpacing: '-0.03em', color: 'var(--ink)' }}>
          Ride<span style={{ color: 'var(--green)' }}>Ease</span>
        </span>
      )}
    </span>
  );
}

export function RideEaseIcon({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden style={{ flex: 'none' }}>
      <rect width={48} height={48} rx={13} fill="#0dcf76" />
      <path d="M14 33 C14 24 22 24 24 24 C26 24 34 24 34 15" stroke="#000" strokeWidth={4.2} strokeLinecap="round" fill="none" />
      <circle cx={14} cy={33} r={4.6} fill="#000" />
      <circle cx={34} cy={15} r={4.6} fill="none" stroke="#000" strokeWidth={3.6} />
    </svg>
  );
}
