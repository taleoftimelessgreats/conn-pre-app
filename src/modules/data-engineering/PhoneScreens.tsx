import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { scheduleTyping, useAt, useBeatTime, useCountUp, useCue, useTyped } from '../../engine/clock';
import { StatusBar } from '../../components/Phone';
import { RideEaseIcon, RideEaseMark } from '../../components/Wordmark';
import { CheckIcon, PinIcon, StarIcon, VEHICLE_ICON } from '../../components/icons';
import { BOOKING, DRIVER, FARES, KIRAN_FORM, KIRAN_RIDE, KIRAN_USER, LIFECYCLE, SIGNUP_TYPING, SUBMIT, inr, lifecycleIndex } from './data';

const EASE = [0.16, 1, 0.3, 1] as const;

export type ScreenId =
  | 'splash'
  | 'home-live'
  | 'store'
  | 'signup-typing'
  | 'signup-submit'
  | 'welcome'
  | 'booking'
  | 'assigned'
  | 'trip-started'
  | 'lifecycle';

const TIME: Record<ScreenId, string> = {
  splash: '9:41',
  'home-live': '9:41',
  store: '10:39',
  'signup-typing': '10:41',
  'signup-submit': '10:42',
  welcome: '10:42',
  booking: '10:45',
  assigned: '10:46',
  'trip-started': '10:51',
  lifecycle: '10:51',
};

export function PhoneScreen({ screen }: { screen: ScreenId }) {
  return (
    // screens are absolutely positioned, so a plain (sync) crossfade is safe under rapid clicks
    <AnimatePresence initial={false}>
      <motion.div
        key={screen}
        initial={{ opacity: 0, x: 60 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -60 }}
        transition={{ duration: 0.5, ease: EASE }}
        style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', background: 'var(--screen)' }}
      >
        <StatusBar time={TIME[screen]} />
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>{SCREENS[screen]()}</div>
      </motion.div>
    </AnimatePresence>
  );
}

const SCREENS: Record<ScreenId, () => ReactNode> = {
  splash: () => <Splash />,
  'home-live': () => <HomeLive />,
  store: () => <Store />,
  'signup-typing': () => <SignupTyping />,
  'signup-submit': () => <SignupSubmit />,
  welcome: () => <Welcome />,
  booking: () => <Booking />,
  assigned: () => <Assigned />,
  'trip-started': () => <TripStarted />,
  lifecycle: () => <Lifecycle />,
};

/* ------------------------------------------------------------------ */

const pad = { padding: '0 24px' };

function Button({ children, pressed, tone = 'green', style }: { children: ReactNode; pressed?: boolean; tone?: 'green' | 'ghost'; style?: React.CSSProperties }) {
  return (
    <motion.div
      animate={{ scale: pressed ? 0.95 : 1 }}
      transition={{ duration: 0.18 }}
      style={{
        height: 56,
        borderRadius: 16,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        fontSize: 19,
        fontWeight: 700,
        background: tone === 'green' ? 'var(--green)' : 'var(--screen-3)',
        color: tone === 'green' ? '#000' : 'var(--ink)',
        position: 'relative',
        overflow: 'hidden',
        ...style,
      }}
    >
      {children}
      <AnimatePresence>
        {pressed && (
          <motion.span
            initial={{ scale: 0, opacity: 0.5 }}
            animate={{ scale: 8, opacity: 0 }}
            transition={{ duration: 0.7 }}
            style={{ position: 'absolute', width: 40, height: 40, borderRadius: 20, background: '#fff', left: '50%', top: '50%', marginLeft: -20, marginTop: -20 }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function Tap({ x, y, at }: { x: number; y: number; at: number }) {
  const on = useAt(at);
  return (
    <AnimatePresence>
      {on && (
        <motion.div
          initial={{ scale: 0.6, opacity: 0.9 }}
          animate={{ scale: 1.6, opacity: 0 }}
          transition={{ duration: 0.8 }}
          style={{ position: 'absolute', left: x - 24, top: y - 24, width: 48, height: 48, borderRadius: 24, background: 'var(--ink)', pointerEvents: 'none', zIndex: 30 }}
        />
      )}
    </AnimatePresence>
  );
}

/* ---------------- S7 splash ---------------- */

function Splash() {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26, paddingBottom: 60 }}>
      <motion.div initial={{ scale: 0.2, rotate: -30, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ delay: 0.5, duration: 1, ease: EASE }}>
        <RideEaseIcon size={120} />
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.7, ease: EASE }}>
        <RideEaseMark size={56} icon={false} />
      </motion.div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 }}
        style={{ fontSize: 18, color: 'var(--ink-2)', textAlign: 'center', lineHeight: 1.4, padding: '0 40px' }}
      >
        The right ride, on demand.
        <br />
        Fair fare, shown upfront.
      </motion.div>
      <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
        {FARES.map((f, i) => {
          const Icon = VEHICLE_ICON[f.type];
          return (
            <motion.div
              key={f.type}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 2.0 + i * 0.15, duration: 0.5, ease: EASE }}
              style={{ padding: '10px 14px', borderRadius: 14, background: 'var(--screen-3)', display: 'flex', alignItems: 'center', gap: 8, fontWeight: 650, fontSize: 16 }}
            >
              <Icon size={22} color="var(--green)" /> {f.type}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- mini map used in-app ---------------- */

function MiniMap({ route = false, routeAt = 0, dots = false, progress }: { route?: boolean; routeAt?: number; dots?: boolean; progress?: number }) {
  const path = 'M300 250 L250 215 L190 190 L130 160 L96 120 L70 96';
  return (
    <svg viewBox="0 0 376 300" width={376} height={300} style={{ display: 'block' }}>
      <rect width={376} height={300} fill="var(--screen-2)" />
      {['M0 260 L376 150', 'M60 0 L120 300', 'M0 120 L376 60', 'M250 0 L310 300', 'M0 200 L376 280', 'M180 0 L160 300'].map((p) => (
        <path key={p} d={p} stroke="var(--rule)" strokeWidth={9} fill="none" strokeLinecap="round" />
      ))}
      <ellipse cx={220} cy={262} rx={46} ry={20} fill="var(--map-water)" />
      {route && (
        <>
          <motion.path d={path} stroke="var(--green)" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: routeAt, duration: 1, ease: 'easeInOut' }} />
          <circle cx={300} cy={250} r={9} fill="var(--screen)" stroke="var(--green)" strokeWidth={4} />
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: routeAt + 0.8 }}>
            <circle cx={70} cy={96} r={9} fill="var(--green)" />
          </motion.g>
          {progress !== undefined && (
            <motion.circle r={11} fill="var(--amber)" stroke="var(--screen)" strokeWidth={3} initial={false} animate={{ cx: 300 - progress * 230, cy: 250 - progress * 154 }} transition={{ duration: 1.2, ease: EASE }} />
          )}
        </>
      )}
      {dots &&
        [
          [60, 230], [120, 140], [200, 90], [300, 200], [250, 120], [90, 60], [330, 70], [160, 250],
        ].map(([x, y], i) => (
          <motion.circle
            key={i}
            cx={x}
            cy={y}
            r={7}
            fill="var(--green)"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.4, 1] }}
            transition={{ delay: 0.3 + i * 0.25, duration: 2.4, repeat: Infinity }}
          />
        ))}
    </svg>
  );
}

/* ---------------- S8 live home ---------------- */

function HomeLive() {
  const live = useCountUp(2341, 0.6, 3);
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MiniMap dots />
      <div style={{ ...pad, paddingTop: 22 }}>
        <div style={{ fontSize: 15, color: 'var(--ink-3)' }}>Good morning</div>
        <div style={{ fontSize: 26, fontWeight: 750, marginTop: 4 }}>Where are you going?</div>
        <div style={{ marginTop: 16, height: 54, borderRadius: 14, background: 'var(--screen-3)', display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px', color: 'var(--ink-3)', fontSize: 17 }}>
          <PinIcon size={20} color="var(--green)" /> Search destination
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
          {FARES.map((f) => {
            const Icon = VEHICLE_ICON[f.type];
            return (
              <div key={f.type} style={{ flex: 1, padding: '12px 0', borderRadius: 14, background: 'var(--screen-2)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, fontSize: 15, fontWeight: 650 }}>
                <Icon size={28} color="var(--green)" />
                {f.type}
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 18, padding: '14px 16px', borderRadius: 14, border: '1px solid var(--rule)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="dot" style={{ color: 'var(--green)' }} />
          <span className="mono tnum" style={{ fontSize: 16 }}>
            {inr(live)} rides happening now
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------------- S9 store ---------------- */

function Store() {
  const t = useBeatTime(30, 8);
  const progress = Math.max(0, Math.min(1, (t - 1.1) / 1.7));
  const installed = t >= 2.9;
  return (
    <div style={{ position: 'absolute', inset: 0, ...pad, paddingTop: 6 }}>
      <div className="mono" style={{ fontSize: 13, letterSpacing: '0.14em', color: 'var(--ink-3)' }}>
        PLAY STORE
      </div>
      <div style={{ marginTop: 12, height: 50, borderRadius: 25, background: 'var(--screen-3)', display: 'flex', alignItems: 'center', padding: '0 20px', fontSize: 17, color: 'var(--ink-2)' }}>
        <TypedInline text="rideease" start={0.2} cps={12} />
      </div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.6, ease: EASE }}>
        <div style={{ display: 'flex', gap: 16, marginTop: 26, alignItems: 'center' }}>
          <RideEaseIcon size={84} />
          <div>
            <div style={{ fontSize: 25, fontWeight: 750 }}>RideEase</div>
            <div style={{ fontSize: 15, color: 'var(--green)', marginTop: 2 }}>RideEase Mobility</div>
            <div style={{ fontSize: 14, color: 'var(--ink-3)', marginTop: 2 }}>Bike · Auto · Cab</div>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 22, padding: '14px 4px', borderTop: '1px solid var(--rule-soft)', borderBottom: '1px solid var(--rule-soft)' }}>
          {[
            ['4.6', 'rating', true],
            ['1L+', 'downloads', false],
            ['18 MB', 'size', false],
          ].map(([a, b, star]) => (
            <div key={String(b)} style={{ textAlign: 'center', flex: 1 }}>
              <div style={{ fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                {a} {star && <StarIcon size={15} color="var(--ink)" />}
              </div>
              <div style={{ fontSize: 13, color: 'var(--ink-3)', marginTop: 2 }}>{b}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 22, position: 'relative' }}>
          {installed ? (
            <Button pressed={t >= 3.4}>Open</Button>
          ) : progress > 0 ? (
            <div style={{ height: 56, borderRadius: 16, background: 'var(--screen-3)', overflow: 'hidden', position: 'relative' }}>
              <div style={{ position: 'absolute', inset: 0, width: `${progress * 100}%`, background: 'var(--green-dim)' }} />
              <div className="mono tnum" style={{ position: 'relative', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, fontWeight: 600 }}>
                Installing · {Math.round(progress * 100)}%
              </div>
            </div>
          ) : (
            <Button pressed={t >= 0.95}>Install</Button>
          )}
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ flex: 1, height: 220, borderRadius: 14, background: 'var(--screen-2)', border: '1px solid var(--rule-soft)', overflow: 'hidden', display: 'flex', alignItems: 'flex-end', padding: 10 }}>
              <div style={{ width: '100%' }}>
                <div style={{ height: 8, width: '70%', borderRadius: 4, background: 'var(--rule)' }} />
                <div style={{ height: 8, width: '45%', borderRadius: 4, background: i === 1 ? 'var(--green)' : 'var(--rule)', marginTop: 6 }} />
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function TypedInline({ text, start, cps }: { text: string; start: number; cps: number }) {
  const t = useTyped(text, start, cps);
  return (
    <span>
      {t.value}
      {!t.done && <Caret />}
    </span>
  );
}

function Caret() {
  return (
    <motion.span
      animate={{ opacity: [1, 0, 1] }}
      transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 1], ease: 'linear' }}
      style={{ display: 'inline-block', width: 2, height: '1.1em', background: 'var(--green)', marginLeft: 1, verticalAlign: '-0.15em' }}
    />
  );
}

/* ---------------- S9 / S11 sign-up form ---------------- */

export const SIGNUP_SLOTS = scheduleTyping(
  KIRAN_FORM.map((f) => ({
    key: f.key,
    text: f.text,
    pause: f.key === 'phone' ? 0.6 : 0,
    tapDuration: f.key === 'gender' ? 0.5 : undefined,
  })),
  SIGNUP_TYPING.startAt,
  SIGNUP_TYPING.cps,
  SIGNUP_TYPING.gap,
);

export const SIGNUP_DONE_AT = SIGNUP_SLOTS[SIGNUP_SLOTS.length - 1].end + 0.3;

/** visible text of each field at time t */
export function signupState(t: number) {
  return SIGNUP_SLOTS.map((s) => {
    const p = s.instant ? (t >= s.end ? 1 : 0) : Math.max(0, Math.min(1, (t - s.start) / (s.end - s.start)));
    const n = Math.floor(p * s.text.length + 1e-6);
    return { key: s.key, value: s.text.slice(0, n), active: t >= s.start - 0.15 && t < s.end + 0.25, done: p >= 1 };
  });
}

export const FIELD_Y0 = 112; // first field top, relative to content area (below status bar)
export const FIELD_STEP = 76;

function SignupForm({ t, filled, pressed }: { t: number; filled?: boolean; pressed?: boolean }) {
  const st = filled ? KIRAN_FORM.map((f) => ({ key: f.key, value: f.text, active: false, done: true })) : signupState(t);
  return (
    <div style={{ position: 'absolute', inset: 0, ...pad }}>
      <div style={{ paddingTop: 8 }}>
        <RideEaseMark size={26} />
        <div style={{ fontSize: 26, fontWeight: 750, marginTop: 16, letterSpacing: '-0.01em' }}>Create your account</div>
      </div>
      {KIRAN_FORM.map((f, i) => {
        const s = st[i];
        const top = FIELD_Y0 + i * FIELD_STEP;
        return (
          <div key={f.key} style={{ position: 'absolute', left: 24, right: 24, top }}>
            <div style={{ fontSize: 13, color: s.active ? 'var(--green)' : 'var(--ink-3)', marginBottom: 5, fontWeight: 600 }}>{f.label}</div>
            {'options' in f ? (
              <div style={{ display: 'flex', gap: 8 }}>
                {f.options.map((o) => {
                  const on = s.done && o === f.text;
                  return (
                    <div
                      key={o}
                      style={{
                        flex: 1,
                        height: 44,
                        borderRadius: 12,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 16,
                        fontWeight: 600,
                        border: `2px solid ${on ? 'var(--green)' : 'var(--rule)'}`,
                        background: on ? 'var(--green-dim)' : 'transparent',
                        color: on ? 'var(--ink)' : 'var(--ink-3)',
                        transition: 'all 0.25s',
                      }}
                    >
                      {o}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                style={{
                  height: 46,
                  borderRadius: 12,
                  border: `2px solid ${s.active ? 'var(--green)' : 'var(--rule)'}`,
                  background: 'var(--screen-2)',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0 14px',
                  fontSize: 18,
                  fontWeight: 550,
                  transition: 'border-color 0.2s',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                }}
              >
                {'prefix' in f && <span style={{ color: 'var(--ink-3)', marginRight: 6 }}>{f.prefix.trim()}</span>}
                <span className="tnum">{s.value}</span>
                {s.active && !s.done && <Caret />}
                <span style={{ flex: 1 }} />
                {f.key === 'phone' && s.done && (
                  <motion.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: 'var(--green)', fontWeight: 700 }}>
                    <CheckIcon size={16} color="var(--green)" /> OTP
                  </motion.span>
                )}
              </div>
            )}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 24, right: 24, top: FIELD_Y0 + KIRAN_FORM.length * FIELD_STEP + 8 }}>
        <Button pressed={pressed} style={{ opacity: filled || t >= SIGNUP_DONE_AT ? 1 : 0.45 }}>
          Create account
        </Button>
      </div>
    </div>
  );
}

function SignupTyping() {
  const t = useBeatTime(30, SIGNUP_DONE_AT + 1);
  return <SignupForm t={t} />;
}

function SignupSubmit() {
  const pressed = useAt(SUBMIT.tap);
  const success = useAt(SUBMIT.success);
  return (
    <>
      <SignupForm t={99} filled pressed={pressed} />
      <Tap x={188} y={FIELD_Y0 + KIRAN_FORM.length * FIELD_STEP + 36} at={SUBMIT.tap} />
      <AnimatePresence>
        {success && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            style={{ position: 'absolute', inset: 0, background: 'var(--screen)', zIndex: 10 }}
          >
            <WelcomeBody delay={0.2} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function WelcomeBody({ delay = 0 }: { delay?: number }) {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, padding: '0 30px 80px', textAlign: 'center' }}>
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay, type: 'spring', stiffness: 260, damping: 16 }}
        style={{ width: 96, height: 96, borderRadius: 48, background: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <CheckIcon size={52} color="#000" />
      </motion.div>
      <div style={{ fontSize: 27, fontWeight: 750 }}>Welcome, Kiran</div>
      <div style={{ fontSize: 17, color: 'var(--ink-2)', lineHeight: 1.4 }}>Your RideEase account is ready.</div>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: delay + 0.6 }}
        className="mono"
        style={{ marginTop: 8, padding: '10px 16px', borderRadius: 12, background: 'var(--screen-3)', fontSize: 15, color: 'var(--ink-2)' }}
      >
        user_id <span style={{ color: 'var(--green)', fontWeight: 700 }}>{KIRAN_USER.user_id}</span>
      </motion.div>
    </div>
  );
}

function Welcome() {
  return <WelcomeBody />;
}

/* ---------------- S12 booking ---------------- */

function Field({ dot, label, value, active }: { dot: string; label: string; value: ReactNode; active?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 14px', borderRadius: 14, background: 'var(--screen-2)', border: `2px solid ${active ? 'var(--green)' : 'transparent'}` }}>
      <span style={{ width: 12, height: 12, borderRadius: dot === 'drop' ? 3 : 6, background: dot === 'drop' ? 'var(--ink)' : 'var(--green)', flex: 'none' }} />
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 12, color: 'var(--ink-3)', fontWeight: 600 }}>{label}</div>
        <div style={{ fontSize: 17, fontWeight: 650, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{value}</div>
      </div>
    </div>
  );
}

function Booking() {
  const cue = useCue([BOOKING.dropTypeAt, BOOKING.optionsAt, BOOKING.selectAt, BOOKING.bookAt, BOOKING.assignedAt]);
  const drop = useTyped(KIRAN_RIDE.drop_address, BOOKING.dropTypeAt, 16);
  const selected = cue >= 2;
  const booking = cue >= 3;
  const assigned = cue >= 4;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MiniMap route routeAt={BOOKING.routeAt} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 250, bottom: 0, background: 'var(--screen)', borderRadius: '26px 26px 0 0', boxShadow: '0 -10px 30px #0004', ...pad, paddingTop: 18 }}>
        <AnimatePresence>
          {!booking ? (
            <motion.div key="plan" exit={{ opacity: 0, y: -10 }} style={{ position: 'absolute', left: 24, right: 24, top: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Field dot="pick" label="Pickup · current location" value={KIRAN_RIDE.pickup_address} />
              <Field
                dot="drop"
                label="Drop"
                active={!drop.done && cue >= 0}
                value={
                  <>
                    {drop.value || <span style={{ color: 'var(--ink-3)', fontWeight: 500 }}>Where to?</span>}
                    {drop.active && <Caret />}
                  </>
                }
              />
              <AnimatePresence>
                {cue >= 1 && (
                  <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
                    {FARES.map((f) => {
                      const Icon = VEHICLE_ICON[f.type];
                      const on = selected && f.type === 'Auto';
                      return (
                        <div
                          key={f.type}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 14,
                            padding: '10px 14px',
                            borderRadius: 14,
                            border: `2px solid ${on ? 'var(--green)' : 'var(--rule-soft)'}`,
                            background: on ? 'var(--green-ghost)' : 'transparent',
                            transition: 'all 0.3s',
                          }}
                        >
                          <Icon size={32} color={on ? 'var(--green)' : 'var(--ink-2)'} />
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 17, fontWeight: 700 }}>{f.type}</div>
                            <div style={{ fontSize: 13, color: 'var(--ink-3)' }}>
                              {f.eta} away · {f.seats}
                            </div>
                          </div>
                          <div className="tnum" style={{ fontSize: 19, fontWeight: 750 }}>
                            ₹{f.fare}
                          </div>
                        </div>
                      );
                    })}
                    <Button pressed={false} style={{ marginTop: 4, opacity: selected ? 1 : 0.4 }}>
                      Book Auto · ₹148
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : !assigned ? (
            <motion.div key="search" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'absolute', left: 24, right: 24, top: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, paddingTop: 40 }}>
              <div style={{ position: 'relative', width: 120, height: 120 }}>
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0.3, opacity: 0.8 }}
                    animate={{ scale: 1.4, opacity: 0 }}
                    transition={{ delay: i * 0.45, duration: 1.4, repeat: Infinity }}
                    style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '3px solid var(--green)' }}
                  />
                ))}
                <div style={{ position: 'absolute', inset: 34, borderRadius: '50%', background: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <VEHICLE_ICON.Auto size={30} color="#000" />
                </div>
              </div>
              <div style={{ fontSize: 21, fontWeight: 700 }}>Finding your auto…</div>
              <div style={{ fontSize: 15, color: 'var(--ink-3)' }}>Fare locked at ₹148</div>
            </motion.div>
          ) : (
            <motion.div key="assigned" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} style={{ position: 'absolute', left: 24, right: 24, top: 18 }}>
              <DriverCard />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <Tap x={300} y={250 + 18 + 70 * 2 + 10 + 80 + 34} at={BOOKING.selectAt} />
      <Tap x={188} y={250 + 18 + 70 * 2 + 10 + 3 * 70 + 40} at={BOOKING.bookAt} />
    </div>
  );
}

function DriverCard({ status = 'Arriving in 3 min' }: { status?: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span className="dot" style={{ color: 'var(--green)' }} />
        <span style={{ fontSize: 20, fontWeight: 750 }}>{status}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 14, borderRadius: 16, background: 'var(--screen-2)' }}>
        <div style={{ width: 54, height: 54, borderRadius: 27, background: 'var(--amber)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#000', fontSize: 22 }}>R</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
            {DRIVER.name} <StarIcon size={15} color="var(--amber)" /> <span style={{ fontSize: 15, color: 'var(--ink-2)' }}>{DRIVER.rating}</span>
          </div>
          <div className="mono" style={{ fontSize: 14, color: 'var(--ink-2)', marginTop: 2 }}>
            {DRIVER.vehicle} · Auto
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <div style={{ flex: 1, padding: '12px 14px', borderRadius: 14, border: '1px solid var(--rule)' }}>
          <div style={{ fontSize: 12, color: 'var(--ink-3)', fontWeight: 600 }}>OTP</div>
          <div className="mono" style={{ fontSize: 24, fontWeight: 800, letterSpacing: '0.18em' }}>
            {DRIVER.otp}
          </div>
        </div>
        <div style={{ flex: 1, padding: '12px 14px', borderRadius: 14, border: '1px solid var(--rule)' }}>
          <div style={{ fontSize: 12, color: 'var(--ink-3)', fontWeight: 600 }}>Fare</div>
          <div style={{ fontSize: 24, fontWeight: 800 }}>₹148</div>
        </div>
      </div>
      <div className="mono" style={{ fontSize: 13, color: 'var(--ink-3)' }}>
        ride_id {KIRAN_RIDE.ride_id}
      </div>
    </div>
  );
}

function Assigned() {
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MiniMap route routeAt={0} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 250, bottom: 0, background: 'var(--screen)', borderRadius: '26px 26px 0 0', ...pad, paddingTop: 20 }}>
        <DriverCard />
      </div>
    </div>
  );
}

/* ---------------- S13 trip ---------------- */

function TripStarted() {
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MiniMap route routeAt={0} progress={0.12} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 250, bottom: 0, background: 'var(--screen)', borderRadius: '26px 26px 0 0', ...pad, paddingTop: 20 }}>
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: EASE }}
          style={{ padding: '14px 16px', borderRadius: 16, background: 'var(--green)', color: '#000', display: 'flex', alignItems: 'center', gap: 12 }}
        >
          <CheckIcon size={26} color="#000" />
          <div>
            <div style={{ fontSize: 20, fontWeight: 800 }}>Trip started</div>
            <div style={{ fontSize: 14, fontWeight: 600, opacity: 0.75 }}>OTP {DRIVER.otp} verified · 10:51 AM</div>
          </div>
        </motion.div>
        <div style={{ marginTop: 16 }}>
          <DriverCard status="On the way to Cyber Towers" />
        </div>
      </div>
    </div>
  );
}

const LIFECYCLE_COPY: Record<string, string> = {
  REQUESTED: 'Finding your auto…',
  DRIVER_ASSIGNED: 'Ramesh is on the way',
  DRIVER_ARRIVED: 'Ramesh has arrived · OTP 4827',
  IN_PROGRESS: 'Trip in progress',
  COMPLETED: 'You have arrived · ₹148 paid',
};

function Lifecycle() {
  const t = useBeatTime(15, 9);
  const idx = Math.max(0, lifecycleIndex(t));
  const s = LIFECYCLE[idx].status;
  const progress = [0, 0, 0, 0.45, 1][idx];
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MiniMap route routeAt={0} progress={progress} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 250, bottom: 0, background: 'var(--screen)', borderRadius: '26px 26px 0 0', ...pad, paddingTop: 20 }}>
        <div style={{ display: 'grid' }}>
        <AnimatePresence initial={false}>
          <motion.div
            key={s}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: EASE }}
            style={{
              gridArea: '1 / 1',
              padding: '14px 16px',
              borderRadius: 16,
              background: s === 'COMPLETED' || s === 'IN_PROGRESS' ? 'var(--green)' : 'var(--screen-3)',
              color: s === 'COMPLETED' || s === 'IN_PROGRESS' ? '#000' : 'var(--ink)',
            }}
          >
            <div style={{ fontSize: 20, fontWeight: 800 }}>{LIFECYCLE_COPY[s]}</div>
            <div className="mono" style={{ fontSize: 13, fontWeight: 600, opacity: 0.7, marginTop: 2 }}>
              status: {s}
            </div>
          </motion.div>
        </AnimatePresence>
        </div>
        <div style={{ marginTop: 16 }}>
          <DriverCard status="Ramesh · Auto" />
        </div>
      </div>
    </div>
  );
}
