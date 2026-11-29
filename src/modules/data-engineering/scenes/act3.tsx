import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useAt, useBeatTime } from '../../../engine/clock';
import type { LayerProps, SceneDef } from '../../../engine/types';
import { CheckIcon, CrossIcon, DatabaseIcon, UserIcon } from '../../../components/icons';
import type { Cast } from '../cast';
import { SIGNUP_DONE_AT, signupState } from '../PhoneScreens';
import { BOOKING, KIRAN_FORM, LIFECYCLE, PAYLOAD_VALUE, STUDENTS, SUBMIT, USER_COLUMNS, lifecycleIndex } from '../data';
import { At, Box, EASE, Reveal } from './kit';

const ACT3 = { n: 3, title: 'Data Engineering' };

/* ================================================================== */
/* Scene 9: User onboarding                                            */
/* ================================================================== */

function PayloadCard() {
  const t = useBeatTime(30, SIGNUP_DONE_AT + 1);
  const st = signupState(t);
  return (
    <Box x={1000} y={196} w={824} className="card" style={{ padding: '28px 34px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <span className="dot" style={{ color: 'var(--green)', width: 14, height: 14 }} />
        <span style={{ fontSize: 30, fontWeight: 750 }}>What the app is collecting</span>
      </div>
      <div style={{ fontSize: 21, color: 'var(--ink-3)', marginTop: 8 }}>Held on the phone until Kiran taps Create account.</div>
      <pre className="mono" style={{ margin: '26px 0 0', fontSize: 26, lineHeight: 1.72, color: 'var(--syn-punct)' }}>
        {'{\n'}
        {KIRAN_FORM.map((f, i) => {
          const s = st[i];
          const key = `"${f.key}"`.padEnd(17, ' ');
          return (
            <div key={f.key} style={{ position: 'relative' }}>
              {s.active && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{ position: 'absolute', left: -14, right: -14, top: 2, bottom: 2, borderRadius: 8, background: 'var(--green-ghost)' }}
                />
              )}
              <span style={{ position: 'relative' }}>
                {'  '}
                <span style={{ color: s.active || s.done ? 'var(--ink)' : 'var(--ink-3)' }}>{key}</span>
                {': '}
                {s.done ? (
                  <motion.span initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} style={{ color: 'var(--syn-str)', fontWeight: 600 }}>
                    "{PAYLOAD_VALUE[f.key]}"
                  </motion.span>
                ) : s.active ? (
                  <span style={{ color: 'var(--ink-3)' }}>
                    "{'prefix' in f ? f.prefix : ''}
                    {s.value}
                    <span style={{ display: 'inline-block', width: 12, height: 24, background: 'var(--green)', verticalAlign: '-3px' }} />
                  </span>
                ) : (
                  <span style={{ color: 'var(--ink-3)' }}>…</span>
                )}
                {i < KIRAN_FORM.length - 1 ? ',' : ''}
              </span>
            </div>
          );
        })}
        {'}'}
      </pre>
      <At t={SIGNUP_DONE_AT}>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} style={{ display: 'flex', gap: 12, marginTop: 24 }}>
          <span className="chip green">
            <CheckIcon size={18} color="var(--green)" /> 7 fields captured
          </span>
          <span className="chip">Each field will become a column</span>
        </motion.div>
      </At>
    </Box>
  );
}

function MeetKiran() {
  return (
    <Box x={1000} y={250} w={824}>
      <Reveal t={0.3}>
        <div style={{ fontSize: 140, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1 }}>Kiran</div>
      </Reveal>
      <Reveal t={0.6}>
        <div style={{ fontSize: 34, color: 'var(--ink-2)', marginTop: 20, lineHeight: 1.4 }}>
          23, QA engineer. Starts a new job in HITEC City this week.
        </div>
      </Reveal>
      <Reveal t={1.2}>
        <div className="card" style={{ marginTop: 40, padding: '24px 28px', display: 'flex', gap: 18, alignItems: 'center' }}>
          <UserIcon size={40} color="var(--green)" />
          <div style={{ fontSize: 26, lineHeight: 1.4 }}>
            Arjun told him about RideEase.
            <div className="mono" style={{ fontSize: 20, color: 'var(--ink-3)', marginTop: 4 }}>
              referral code · <span style={{ color: 'var(--green)', fontWeight: 700 }}>ARJUN50</span>
            </div>
          </div>
        </div>
      </Reveal>
      <Reveal t={3.2}>
        <div style={{ display: 'flex', gap: 12, marginTop: 26 }}>
          <span className="chip green">
            <CheckIcon size={18} color="var(--green)" /> Installed
          </span>
          <span className="chip">New user · not in the database yet</span>
        </div>
      </Reveal>
    </Box>
  );
}

function OnboardingLayer({ beat }: LayerProps) {
  return (
    <AnimatePresence initial={false}>
      <motion.div key={beat} exit={{ opacity: 0, transition: { duration: 0.3 } }}>
        {beat === 0 ? <MeetKiran /> : <PayloadCard />}
      </motion.div>
    </AnimatePresence>
  );
}

export const onboarding: SceneDef<Cast> = {
  id: 'user-onboarding',
  number: 9,
  act: ACT3,
  title: 'User onboarding',
  beats: 2,
  headline: ['Kiran downloads RideEase.', 'Every field he types is data.'],
  notes: [
    'Meet Kiran, our second character. He installs RideEase from the Play Store. Right now the app knows nothing about him. Press → to sign up.',
    'Watch the phone and the card together. Name, mobile, email, gender, date of birth, city, referral code: each one is a piece of data. Ask: "Where should this go so the app remembers Kiran tomorrow?"',
  ],
  cast: (beat) => ({
    kiran: { x: 150, y: 420, height: 480, pose: 'phone', mood: 'happy', from: { dx: -120, dy: 0 } },
    phone: { x: 520, y: 196, scale: 0.96, screen: beat === 0 ? 'store' : 'signup-typing' },
  }),
  Layer: OnboardingLayer,
};

/* ================================================================== */
/* Scene 10: What is a database? (classroom)                           */
/* ================================================================== */

const NAMES = [
  'Aditi', 'Bharath', 'Charan', 'Deepika', 'Eshwar', 'Farhan', 'Gayatri', 'Harsha', 'Ishaan', 'Jahnavi',
  'Karthik', 'Lakshmi', 'Manoj', 'Nandini', 'Omkar', 'Pooja', 'Raghav', 'Sahithi', 'Tarun', 'Uma',
  'Varun', 'Wasim', 'Yamini', 'Zoya', 'Abhinav', ...STUDENTS.map((s) => s.name),
];
const TONES = ['#8ab4cc', '#9fd5b5', '#f2b544', '#bec8c0', '#b9ffd9', '#d3dcd4', '#a9b8af'];
const DESK = { x0: 150, y0: 340, dx: 94, dy: 106 };
const desk = (i: number) => ({ x: DESK.x0 + (i % 6) * DESK.dx, y: DESK.y0 + Math.floor(i / 6) * DESK.dy });
const initials = (n: string) => n.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
/** row centre in the students table (table actor at 820,196) */
const studentRow = (i: number) => ({ x: 846, y: 196 + 66 + 50 + 46 + i * 52 + 26 });

function Avatar({ name, tone, size = 60 }: { name: string; tone: string; size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        background: tone,
        color: '#000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 800,
        fontSize: size * 0.34,
        boxShadow: '0 0 0 3px var(--bg)',
      }}
    >
      {initials(name)}
    </div>
  );
}

function DatabaseLayer({ beat }: LayerProps) {
  const meeraIn = useAt(beat === 1 ? 0.2 : undefined);
  return (
    <>
      <Box x={120} y={226} w={620}>
        <Reveal t={0.1}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ fontSize: 28, fontWeight: 700 }}>Class of 2025 · CSE, Section B</span>
          </div>
          <div className="mono" style={{ fontSize: 18, color: 'var(--ink-3)', marginTop: 6 }}>
            {beat === 0 ? '30 students' : '30 → 31 students'}
          </div>
        </Reveal>
      </Box>
      {NAMES.map((n, i) => {
        const p = desk(i);
        const highlight = i >= 25;
        return (
          <motion.div
            key={n}
            className="abs"
            initial={{ left: p.x - 30, top: p.y - 30, scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: beat === 1 ? 0.55 : 1 }}
            transition={{ delay: 0.2 + i * 0.03, type: 'spring', stiffness: 320, damping: 18 }}
          >
            <div style={{ position: 'relative' }}>
              <Avatar name={n} tone={TONES[i % TONES.length]} />
              {highlight && beat === 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 0] }}
                  transition={{ delay: 1.3 + (i - 25) * 0.22, duration: 0.9 }}
                  style={{ position: 'absolute', inset: -6, borderRadius: '50%', boxShadow: '0 0 0 3px var(--green)' }}
                />
              )}
            </div>
          </motion.div>
        );
      })}

      {/* beat 1: each of the last row's students becomes one table row */}
      {beat === 0 &&
        STUDENTS.map((s, i) => {
          const from = desk(25 + i);
          const to = studentRow(i);
          return (
            <motion.div
              key={s.name}
              className="abs"
              initial={{ left: from.x - 20, top: from.y - 20, opacity: 0, scale: 1 }}
              animate={{ left: [from.x - 20, (from.x + to.x) / 2, to.x - 20], top: [from.y - 20, Math.min(from.y, to.y) - 90, to.y - 20], opacity: [0, 1, 1, 0], scale: [1, 1.1, 0.7] }}
              transition={{ delay: 1.5 + i * 0.22, duration: 0.65, ease: 'easeInOut', opacity: { delay: 1.5 + i * 0.22, duration: 0.65, times: [0, 0.1, 0.85, 1] } }}
            >
              <Avatar name={s.name} tone={TONES[(25 + i) % TONES.length]} size={40} />
            </motion.div>
          );
        })}

      <AnimatePresence>
        {beat === 0 && (
          <motion.div key="annot" exit={{ opacity: 0 }} className="abs" style={{ left: 120, top: 900 }}>
            <Reveal t={3.4}>
              <div style={{ display: 'flex', gap: 12 }}>
                <span className="chip green" style={{ fontSize: 19 }}>1 student = 1 row</span>
                <span className="chip green" style={{ fontSize: 19 }}>1 detail = 1 column</span>
                <span className="chip" style={{ fontSize: 19 }}>the whole sheet = a table</span>
              </div>
            </Reveal>
          </motion.div>
        )}
      </AnimatePresence>

      {/* beat 2: a new student joins */}
      {beat === 1 && (
        <>
          <motion.div
            className="abs"
            initial={{ left: -80, top: desk(30).y - 30, opacity: 0 }}
            animate={{ left: meeraIn ? desk(30).x - 30 : -80, opacity: meeraIn ? 1 : 0 }}
            transition={{ duration: 0.9, ease: EASE }}
          >
            <div style={{ position: 'relative' }}>
              <Avatar name="Meera Iyer" tone="var(--green)" />
              <motion.div initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ delay: 1.6, duration: 0.6 }} style={{ position: 'absolute', inset: -8, borderRadius: '50%', boxShadow: '0 0 0 3px var(--green)' }} />
            </div>
          </motion.div>
          <Reveal t={0.8} className="abs" style={{ left: desk(30).x + 44, top: desk(30).y - 20 }} dx={-10} dy={0}>
            <span className="chip green" style={{ fontSize: 19 }}>Meera Iyer · new admission</span>
          </Reveal>
          <motion.div
            className="abs"
            initial={{ left: desk(30).x - 20, top: desk(30).y - 20, opacity: 0 }}
            animate={{ left: [desk(30).x - 20, 560, studentRow(5).x - 20], top: [desk(30).y - 20, 700, studentRow(5).y - 20], opacity: [0, 1, 1, 0] }}
            transition={{ delay: 0.9, duration: 0.55, ease: 'easeInOut', opacity: { delay: 0.9, duration: 0.55, times: [0, 0.1, 0.85, 1] } }}
          >
            <Avatar name="Meera Iyer" tone="var(--green)" size={40} />
          </motion.div>
          <Reveal t={1.3} className="abs" style={{ left: 636, top: studentRow(5).y - 26 }} dx={-20} dy={0}>
            <span className="mono" style={{ fontSize: 34, fontWeight: 800, color: 'var(--green)', letterSpacing: '0.04em' }}>
              INSERT →
            </span>
          </Reveal>
        </>
      )}
    </>
  );
}

export const database: SceneDef<Cast> = {
  id: 'what-is-a-database',
  number: 10,
  act: ACT3,
  title: 'What is a database?',
  beats: 2,
  headline: ['What is a database?', 'A new student joins. That is an INSERT.'],
  notes: [
    'Classroom analogy. A class of 30. The office keeps a sheet: name, contact number, email, date of birth, location. One student = one row. One detail = one column. That structured sheet is a database table.',
    'Meera joins mid-semester. We do not rewrite the sheet. We add one row at the bottom. That operation is called INSERT. Read the SQL aloud: INSERT INTO students, the column list, then VALUES.',
  ],
  cast: (beat) => ({
    table: { x: 820, y: 196, variant: beat === 0 ? 'students-build' : 'students-insert', from: { dx: 80, dy: 0 } },
    sql: beat === 1 ? { x: 820, y: 700, width: 1004, id: 'students-insert', fontSize: 20, startAt: 1.9, from: { dy: 40 } } : undefined,
  }),
  Layer: DatabaseLayer,
};

/* ================================================================== */
/* Scene 11: INSERT in action                                          */
/* ================================================================== */

const PHONE11 = { x: 96, y: 196, s: 0.85 };
const fieldPos = (i: number) => ({ x: PHONE11.x + (12 + 24 + 16) * PHONE11.s, y: PHONE11.y + (12 + 54 + 112 + 76 * i + 44) * PHONE11.s });
const colOffset = (key: string) => {
  let x = 0;
  for (const c of USER_COLUMNS) {
    if (c.key === key) break;
    x += c.width;
  }
  return x;
};
const cellPos = (key: string) => ({ x: 500 + 12 + colOffset(key) + 14, y: 196 + 66 + 50 + 46 + 3 * 56 + 28 });

const FLY = [
  { col: 'full_name', text: 'Kiran Kumar', from: fieldPos(0) },
  { col: 'phone', text: '+91 98765 43210', from: fieldPos(1) },
  { col: 'email', text: 'kiran.k@gmail.com', from: fieldPos(2) },
  { col: 'city', text: 'Hyderabad', from: fieldPos(5) },
  { col: 'signup_source', text: 'android', from: { x: PHONE11.x + 120, y: PHONE11.y + 660 } },
];

const COMPANIES_INSERT = ['Instagram', 'Zomato', 'Swiggy', 'Uber', 'Rapido'];

function InsertLayer({ beat }: LayerProps) {
  return (
    <>
      {beat === 0 &&
        FLY.map((f, k) => {
          const to = cellPos(f.col);
          const at = SUBMIT.flyStart + k * 0.1;
          return (
            <motion.div
              key={f.col}
              className="abs mono"
              initial={{ left: f.from.x, top: f.from.y - 18, opacity: 0 }}
              animate={{ left: [f.from.x, (f.from.x + to.x) / 2, to.x], top: [f.from.y - 18, Math.min(f.from.y, to.y) - 120, to.y - 18], opacity: [0, 1, 1, 0] }}
              transition={{ delay: at, duration: 1.2, ease: 'easeInOut', opacity: { delay: at, duration: 1.3, times: [0, 0.08, 0.85, 1] } }}
              style={{ padding: '6px 12px', borderRadius: 10, background: 'var(--green)', color: 'var(--on-green)', fontSize: 18, fontWeight: 700, whiteSpace: 'nowrap', zIndex: 20 }}
            >
              {f.text}
            </motion.div>
          );
        })}
      {beat === 0 && (
        <>
          {(['user_id', 'created_at'] as const).map((col) => (
            <Reveal key={col} t={3.4} className="abs mono" style={{ left: cellPos(col).x - 2, top: 588, fontSize: 15, color: 'var(--green)', whiteSpace: 'nowrap' }} dy={-8}>
              ↑ generated by the server
            </Reveal>
          ))}
        </>
      )}
      {beat === 1 && (
        <Box x={500} y={900} w={1316}>
          <Reveal t={0.3}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ fontSize: 24, color: 'var(--ink-2)', whiteSpace: 'nowrap' }}>Same INSERT, every sign-up on</span>
              {COMPANIES_INSERT.map((c, i) => (
                <motion.span
                  key={c}
                  className="chip"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + i * 0.18, duration: 0.5, ease: EASE }}
                  style={{ fontSize: 21, color: 'var(--ink)', position: 'relative', overflow: 'visible' }}
                >
                  {c}
                  <motion.span
                    className="mono"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: [0, 1, 1, 0], scale: [0.7, 1, 1, 0.9] }}
                    transition={{ delay: 1.4 + i * 0.35, duration: 1.6, times: [0, 0.15, 0.75, 1], repeat: Infinity, repeatDelay: 1.6 }}
                    style={{ position: 'absolute', right: -10, top: -16, fontSize: 14, fontWeight: 700, color: 'var(--on-green)', background: 'var(--green)', borderRadius: 999, padding: '1px 8px' }}
                  >
                    +1 row
                  </motion.span>
                </motion.span>
              ))}
            </div>
          </Reveal>
        </Box>
      )}
    </>
  );
}

export const insert: SceneDef<Cast> = {
  id: 'insert-in-action',
  number: 11,
  act: ACT3,
  title: 'INSERT in action',
  beats: 2,
  headline: ['Kiran taps Create account.', 'Every app you use does this.'],
  notes: [
    'Kiran taps the button. His details fly into the users table as one new row, and the matching INSERT runs underneath. Point out user_id and created_at: Kiran never typed them; the server generates them.',
    'Instagram, Zomato, Swiggy, Uber, Rapido: every one of them runs this same INSERT each time someone signs up. Different table and columns, same idea.',
  ],
  cast: (beat) => ({
    phone: { x: PHONE11.x, y: PHONE11.y, scale: PHONE11.s, screen: beat === 0 ? 'signup-submit' : 'welcome' },
    table: { x: 500, y: 196, variant: beat === 0 ? 'users-insert' : 'users-inserted', from: { dx: 80, dy: 0 } },
    sql: { x: 500, y: 630, width: 1316, id: 'users-insert', fontSize: 22, startAt: beat === 0 ? SUBMIT.sqlAt : undefined },
  }),
  Layer: InsertLayer,
};

/* ================================================================== */
/* Scene 12: Booking a ride                                            */
/* ================================================================== */

function Compare({ who, fare, detail, chip, tone, t }: { who: string; fare: string; detail: string; chip: ReactNode; tone: string; t: number }) {
  return (
    <Reveal t={t}>
      <div className="card" style={{ padding: '20px 22px', borderLeft: `5px solid ${tone}` }}>
        <div className="mono" style={{ fontSize: 15, color: 'var(--ink-3)', letterSpacing: '0.12em' }}>
          {who}
        </div>
        <div className="tnum" style={{ fontSize: 56, fontWeight: 800, letterSpacing: '-0.03em', marginTop: 4 }}>
          {fare}
        </div>
        <div style={{ fontSize: 19, color: 'var(--ink-2)', marginTop: 2, lineHeight: 1.35 }}>{detail}</div>
        <div style={{ marginTop: 12 }}>{chip}</div>
      </div>
    </Reveal>
  );
}

function BookingLayer({ beat }: LayerProps) {
  return (
    <AnimatePresence initial={false}>
      {beat === 0 ? (
        <motion.div key="b0" exit={{ opacity: 0, transition: { duration: 0.3 } }}>
          <Box x={1536} y={196} w={288} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Compare
              t={0.6}
              who="ARJUN · 2025"
              fare="₹700"
              detail="2h 15m · 3 vehicles · haggling"
              tone="var(--red)"
              chip={
                <span className="chip red" style={{ fontSize: 15 }}>
                  <CrossIcon size={14} color="var(--red)" /> Interview missed
                </span>
              }
            />
            <Compare
              t={BOOKING.routeAt + 1.2}
              who="KIRAN · TODAY"
              fare="₹148"
              detail="~28 min · 1 auto · same corridor"
              tone="var(--green)"
              chip={
                <span className="chip green" style={{ fontSize: 15 }}>
                  <CheckIcon size={14} color="var(--green)" /> Fare upfront
                </span>
              }
            />
          </Box>
          <Box x={560} y={858} w={1264}>
            <Reveal t={BOOKING.bookAt + 0.3}>
              <div className="card" style={{ padding: '20px 26px', display: 'flex', alignItems: 'center', gap: 18 }}>
                <DatabaseIcon size={36} color="var(--green)" />
                <span style={{ fontSize: 26 }}>
                  When Kiran taps <b>Book</b>, RideEase writes one new row into the <span className="mono" style={{ color: 'var(--green)' }}>rides</span> table.
                </span>
              </div>
            </Reveal>
          </Box>
        </motion.div>
      ) : (
        <motion.div key="b1" exit={{ opacity: 0 }}>
          <Reveal t={1.2} className="abs" style={{ left: 1622, top: 186 + 66 + 50 + 46 + 2 * 70 + 16 }} dx={20} dy={0}>
            <span className="chip green" style={{ fontSize: 19 }}>← Kiran's ride</span>
          </Reveal>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export const booking: SceneDef<Cast> = {
  id: 'booking-a-ride',
  number: 12,
  act: ACT3,
  title: 'Booking a ride',
  beats: 2,
  headline: ['Kiran books an auto to HITEC City.', 'One tap. One new row in rides.'],
  notes: [
    'Same corridor Arjun struggled with: Jubilee Hills to HITEC City. Kiran picks Auto, sees ₹148 before booking, taps Book. A driver is assigned in seconds. Press → to see what that did to the database.',
    'A new row lands in rides, between other people\'s rides, and Kiran\'s is highlighted. Walk the columns: ride_id, rider_id (that is Kiran\'s user_id from the last scene), driver_id, vehicle, addresses, status, fare, distance, time. (Simplified: real systems usually insert as REQUESTED, then update when a driver accepts. Scene 13 shows that.)',
  ],
  cast: (beat) =>
    beat === 0
      ? {
          phone: { x: 96, y: 186, scale: 0.98, screen: 'booking' },
          map: { x: 560, y: 196, scale: 0.8, mode: 'rideease', from: { dx: 60, dy: 0 } },
        }
      : {
          phone: { x: 96, y: 650, scale: 0.42, screen: 'assigned' },
          table: { x: 96, y: 186, variant: 'rides-insert', from: { dy: 60 } },
          sql: { x: 300, y: 650, width: 1524, id: 'rides-insert', fontSize: 20, startAt: 1.4 },
        },
  Layer: BookingLayer,
};

/* ================================================================== */
/* Scene 13: UPDATE in action                                          */
/* ================================================================== */

function QuestionCard() {
  return (
    <Box x={300} y={650} w={1524} h={340}>
      <Reveal t={0.5}>
        <div className="card" style={{ height: 340, padding: '34px 44px', display: 'flex', alignItems: 'center', gap: 40, borderColor: 'var(--green)' }}>
          <div style={{ flex: 1 }}>
            <div className="label green" style={{ fontSize: 18 }}>
              Question for the room
            </div>
            <div style={{ fontSize: 30, color: 'var(--ink-2)', marginTop: 14 }}>The trip has just started.</div>
            <div style={{ fontSize: 68, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.08, marginTop: 6 }}>What changes in the database?</div>
            <Reveal t={2.0}>
              <div style={{ display: 'flex', gap: 12, marginTop: 22 }}>
                {['Which row?', 'Which columns?', 'What stays the same?'].map((q) => (
                  <span key={q} className="chip" style={{ fontSize: 19 }}>
                    {q}
                  </span>
                ))}
              </div>
            </Reveal>
          </div>
          <motion.div
            animate={{ scale: [1, 1.07, 1] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ width: 200, height: 200, borderRadius: 100, background: 'var(--green-dim)', border: '3px solid var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 800, color: 'var(--green)', flex: 'none' }}
          >
            ?
          </motion.div>
        </div>
      </Reveal>
    </Box>
  );
}

function ChangeSummary() {
  return (
    <Box x={300} y={928} w={1524}>
      <Reveal t={1.4}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <span className="chip" style={{ fontSize: 19 }}>
            WHERE ride_id = … → <b style={{ color: 'var(--ink)' }}>1 row</b>
          </span>
          <span className="chip green" style={{ fontSize: 19 }}>
            <CheckIcon size={18} color="var(--green)" /> 2 columns changed
          </span>
          <span className="chip" style={{ fontSize: 19 }}>
            9 columns untouched
          </span>
          <span style={{ fontSize: 21, color: 'var(--ink-3)', marginLeft: 8 }}>No new row. Same ride, new state.</span>
        </div>
      </Reveal>
    </Box>
  );
}

const STRIP = { x: 300, y: 650, w: 1524, h: 150 };
/** main path takes the left ~1180px; the CANCELLED branch sits in its own block on the right */
const nodeX = (i: number) => 120 + i * (970 / (LIFECYCLE.length - 1));

function LifecycleStrip() {
  const t = useBeatTime(10, 10);
  const idx = lifecycleIndex(t);
  return (
    <Box x={STRIP.x} y={STRIP.y} w={STRIP.w} h={STRIP.h} className="card" style={{ overflow: 'visible' }}>
      <svg width={STRIP.w} height={STRIP.h} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        {LIFECYCLE.slice(1).map((_, i) => {
          const x1 = nodeX(i) + 30;
          const x2 = nodeX(i + 1) - 30;
          const passed = idx > i;
          return (
            <g key={i}>
              <line x1={x1} y1={52} x2={x2} y2={52} stroke={passed ? 'var(--green)' : 'var(--rule)'} strokeWidth={4} strokeLinecap="round" style={{ transition: 'stroke 0.4s' }} />
              <path d={`M${x2 - 10} 44 L${x2} 52 L${x2 - 10} 60`} fill="none" stroke={passed ? 'var(--green)' : 'var(--rule)'} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
        })}
      </svg>
      {LIFECYCLE.map((s, i) => {
        const state = i < idx ? 'past' : i === idx ? 'now' : 'next';
        return (
          <div key={s.status} style={{ position: 'absolute', left: nodeX(i) - 120, top: 26, width: 240, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <motion.div
              animate={{ scale: state === 'now' ? 1.15 : 1 }}
              style={{
                width: 52,
                height: 52,
                borderRadius: 26,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: state === 'now' ? 'var(--green)' : 'var(--surface)',
                border: `4px solid ${state === 'next' ? 'var(--rule)' : 'var(--green)'}`,
                boxShadow: state === 'now' ? '0 0 0 10px var(--green-dim)' : 'none',
                transition: 'background 0.3s, border-color 0.3s',
              }}
            >
              {state === 'past' && <CheckIcon size={24} color="var(--green)" />}
            </motion.div>
            <div className="mono" style={{ fontSize: 17, fontWeight: 700, marginTop: 10, color: state === 'next' ? 'var(--ink-3)' : 'var(--ink)' }}>
              {s.status}
            </div>
            <div style={{ fontSize: 15, color: 'var(--ink-3)', marginTop: 2 }}>{s.note}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 1236, top: 22, bottom: 22, width: 1, background: 'var(--rule)' }} />
      <div style={{ position: 'absolute', left: 1262, top: 26, right: 20, display: 'flex', gap: 16, alignItems: 'flex-start' }}>
        <div style={{ width: 52, height: 52, borderRadius: 26, border: '4px dashed var(--red)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
          <CrossIcon size={22} color="var(--red)" />
        </div>
        <div>
          <div className="mono" style={{ fontSize: 17, fontWeight: 700, color: 'var(--red)', marginTop: 4 }}>
            or CANCELLED
          </div>
          <div style={{ fontSize: 15, color: 'var(--ink-3)', marginTop: 4, lineHeight: 1.35 }}>from any step before IN_PROGRESS</div>
        </div>
      </div>
    </Box>
  );
}

function UpdateLayer({ beat }: LayerProps) {
  return (
    <AnimatePresence initial={false}>
      <motion.div key={beat} exit={{ opacity: 0, transition: { duration: 0.3 } }}>
        {beat === 0 && <QuestionCard />}
        {beat === 1 && <ChangeSummary />}
        {beat === 2 && <LifecycleStrip />}
      </motion.div>
    </AnimatePresence>
  );
}

export const update: SceneDef<Cast> = {
  id: 'update-in-action',
  number: 13,
  act: ACT3,
  title: 'UPDATE in action',
  beats: 3,
  headline: ['Ramesh checks the OTP. The trip begins.', 'Only what changed gets updated.', 'Every status change is an UPDATE.'],
  notes: [
    'Stop and ask the room. Let them answer. Hints: which row? which columns? Notice the new started_at column, NULL for Kiran right now. Do not press → until someone commits to an answer.',
    'Only two cells change: ride_status goes DRIVER_ASSIGNED → IN_PROGRESS, and started_at gets a timestamp. Every other field stays the same. No new row. That is an UPDATE. The WHERE clause is what picks exactly one row: without it, every ride would change.',
    'The full life of one ride. It is born with an INSERT as REQUESTED, then every step is an UPDATE on the same row: DRIVER_ASSIGNED, DRIVER_ARRIVED, IN_PROGRESS, COMPLETED. Or CANCELLED. Wrap up: INSERT adds rows, UPDATE changes them. Next module: SELECT, reading it all back.',
  ],
  cast: (beat) => ({
    table: { x: 96, y: 186, variant: beat === 0 ? 'rides-question' : beat === 1 ? 'rides-updated' : 'rides-lifecycle' },
    phone: { x: 96, y: 650, scale: 0.42, screen: beat === 2 ? 'lifecycle' : 'trip-started' },
    sql:
      beat === 1
        ? { x: 300, y: 650, width: 1524, id: 'rides-update', fontSize: 26, startAt: 1.6 }
        : beat === 2
          ? { x: 300, y: 830, width: 1524, id: 'rides-lifecycle', fontSize: 20 }
          : undefined,
  }),
  Layer: UpdateLayer,
};
