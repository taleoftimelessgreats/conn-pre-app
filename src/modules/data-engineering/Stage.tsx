import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useAt, useBeatTime, useCue } from '../../engine/clock';
import { perBeat, type StageProps } from '../../engine/types';
import { ARJUN, Character, KIRAN, SNEHA, VIKRAM, type Look } from '../../components/Character';
import { DataTable, type Row } from '../../components/DataTable';
import { Phone } from '../../components/Phone';
import { SqlPanel } from '../../components/SqlPanel';
import { Swap } from '../../components/Swap';
import { Wordmark } from '../../components/Wordmark';
import { CityMap } from './CityMap';
import { PhoneScreen } from './PhoneScreens';
import type { Cast, CharCast, Pose, SqlId, TableVariant } from './cast';
import {
  KIRAN_RIDE,
  KIRAN_USER,
  LIFECYCLE,
  NEW_STUDENT,
  RIDE_COLUMNS,
  RIDE_INSERT_SQL,
  RIDE_UPDATE_SQL,
  RIDES_AFTER,
  RIDES_BEFORE,
  STUDENT_COLUMNS,
  STUDENT_INSERT_SQL,
  STUDENTS,
  SUBMIT,
  TRIP_STARTED_AT,
  USER_COLUMNS,
  USER_INSERT_SQL,
  USERS,
  USERS_BEFORE,
  inr,
  lifecycleIndex,
  type Ride,
} from './data';

export const EASE = [0.16, 1, 0.3, 1] as const;

/* ------------------------------------------------------------------ */
/* Actor: a persistent element that glides between poses               */
/* ------------------------------------------------------------------ */

function Actor({ id, pose, z, children }: { id: string; pose?: Pose; z: number; children: ReactNode }) {
  return (
    <AnimatePresence>
      {pose && (
        <motion.div
          key={id}
          className="actor"
          style={{ zIndex: z, originX: 0, originY: 0 }}
          initial={{
            x: pose.x + (pose.from?.dx ?? 0),
            y: pose.y + (pose.from?.dy ?? 50),
            scale: pose.scale ?? 1,
            opacity: 0,
          }}
          animate={{ x: pose.x, y: pose.y, scale: pose.scale ?? 1, opacity: pose.opacity ?? 1 }}
          exit={{
            x: pose.x + (pose.from?.dx ?? 0),
            y: pose.y + (pose.from?.dy ?? 50),
            opacity: 0,
            transition: { duration: 0.5, ease: EASE },
          }}
          transition={{ duration: 1.1, ease: EASE }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Person({ look, c, name }: { look: Look; c: CharCast; name: string }) {
  return (
    <div style={{ position: 'relative' }}>
      <Character look={look} pose={c.pose} mood={c.mood} height={c.height ?? 480} cap={c.cap} capToss={c.capToss} buzz={c.buzz} flip={c.flip} />
      <AnimatePresence>
        {c.tag && (
          <div key={c.tag} style={{ position: 'absolute', left: '50%', top: '100%', width: 0, display: 'flex', justifyContent: 'center', marginTop: 10 }}>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.6 }}
              className="mono"
              style={{ whiteSpace: 'nowrap', fontSize: 17, color: 'var(--ink-2)' }}
            >
              <span style={{ color: 'var(--ink)', fontWeight: 700 }}>{name}</span> · {c.tag}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Table actor: one table card that becomes students → users → rides   */
/* ------------------------------------------------------------------ */

const rideRow = (r: Ride, over: Partial<Record<keyof Ride, Row['cells'][string]>> = {}, tone?: Row['tone'], enterAt?: number): Row => ({
  id: r.ride_id,
  tone,
  enterAt,
  cells: {
    ride_id: r.ride_id,
    rider_id: r.rider_id,
    driver_id: r.driver_id,
    vehicle_type: r.vehicle_type,
    pickup_address: r.pickup_address,
    drop_address: r.drop_address,
    ride_status: { v: r.ride_status, tone: r.ride_status === 'COMPLETED' ? 'muted' : r.ride_status === 'IN_PROGRESS' ? 'green' : r.ride_status === 'REQUESTED' ? 'amber' : undefined },
    est_fare: r.est_fare,
    distance_km: r.distance_km.toFixed(1),
    requested_at: r.requested_at,
    started_at: r.started_at,
    ...over,
  },
});

function InsertBadge({ at, label = 'INSERT' }: { at?: number; label?: string }) {
  const on = useAt(at ?? 0);
  return (
    <AnimatePresence>
      {on && (
        <motion.span
          key={label}
          className="chip green"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 18 }}
          style={{ fontSize: 15, fontWeight: 700, letterSpacing: '0.12em', padding: '5px 12px', marginRight: 8 }}
        >
          {label}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

/** Row count that ticks up once per insert time (negative = already inserted). */
function RowCount({ before, bumps = [], noun }: { before: number; bumps?: number[]; noun: string }) {
  const n = before + useCue(bumps) + 1;
  return (
    <span>
      <Swap k={n}>
        <span style={{ fontWeight: 700, color: 'var(--ink)' }}>{inr(n)}</span>
      </Swap>{' '}
      {noun}
    </span>
  );
}

const STUDENT_ROWS: Row[] = STUDENTS.map((s, i) => ({ id: `s${i}`, cells: { ...s } }));

function TableActor({ variant }: { variant: TableVariant }) {
  const t = useBeatTime(10, 10);

  if (variant === 'students-build' || variant === 'students-insert') {
    const build = variant === 'students-build';
    const rows: Row[] = STUDENT_ROWS.map((r, i) => ({ ...r, enterAt: build ? 2.1 + i * 0.22 : undefined }));
    if (!build) rows.push({ id: 'new', cells: { ...NEW_STUDENT }, tone: 'new', enterAt: 1.3 });
    return (
      <DataTable
        name="students"
        badge={!build ? <InsertBadge at={1.3} /> : undefined}
        caption={<RowCount before={30} bumps={build ? [] : [1.3]} noun="rows" />}
        columns={STUDENT_COLUMNS}
        rows={rows}
        rowHeight={52}
        fontSize={18}
        headerFontSize={15}
        ellipsis={{ label: '25 more students', position: 'top' }}
      />
    );
  }

  if (variant === 'users-insert' || variant === 'users-inserted') {
    const live = variant === 'users-insert';
    const rows: Row[] = USERS.map((u) => ({ id: u.user_id, cells: { ...u } }));
    rows.push({ id: KIRAN_USER.user_id, cells: { ...KIRAN_USER }, tone: live ? 'new' : 'focus', enterAt: live ? SUBMIT.rowAt : undefined });
    return (
      <DataTable
        name="users"
        badge={<InsertBadge at={live ? SUBMIT.rowAt : undefined} />}
        caption={<RowCount before={USERS_BEFORE} bumps={[live ? SUBMIT.rowAt : -1]} noun="rows" />}
        columns={USER_COLUMNS}
        rows={rows}
        rowHeight={56}
        fontSize={18}
        headerFontSize={15}
        ellipsis={{ label: `${inr(USERS_BEFORE - USERS.length)} earlier users`, position: 'top' }}
      />
    );
  }

  // rides
  const RIDES_TOTAL = 386214;
  const withStarted = variant !== 'rides-insert';
  const columns = RIDE_COLUMNS.map((c) => (c.key === 'started_at' ? { ...c, hidden: !withStarted } : c));
  const focus = variant !== 'rides-insert';
  const others: Row['tone'] = focus ? 'dim' : undefined;

  let kiran: Row;
  let badge: ReactNode = null;
  if (variant === 'rides-insert') {
    kiran = rideRow(KIRAN_RIDE, {}, 'new', 0.8);
    badge = <InsertBadge at={0.8} />;
  } else if (variant === 'rides-question') {
    kiran = rideRow(KIRAN_RIDE, {}, 'focus');
  } else if (variant === 'rides-updated') {
    const done = t >= 0.9;
    kiran = rideRow(
      KIRAN_RIDE,
      done
        ? { ride_status: { v: 'IN_PROGRESS', changed: true }, started_at: { v: TRIP_STARTED_AT, changed: true } }
        : {},
      'focus',
    );
    badge = <InsertBadge at={0.9} label="UPDATE" />;
  } else {
    const idx = Math.max(0, lifecycleIndex(t));
    const st = LIFECYCLE[idx].status;
    kiran = rideRow(
      KIRAN_RIDE,
      {
        ride_status: { v: st, changed: true },
        driver_id: idx === 0 ? null : KIRAN_RIDE.driver_id,
        started_at: idx >= 3 ? TRIP_STARTED_AT : null,
      },
      'focus',
    );
    badge = <InsertBadge at={0} label={idx === 0 ? 'INSERT' : 'UPDATE'} />;
  }

  const rows: Row[] = [
    ...RIDES_BEFORE.map((r) => rideRow(r, {}, others)),
    kiran,
    ...RIDES_AFTER.map((r) => rideRow(r, {}, others, variant === 'rides-insert' ? 3.4 : undefined)),
  ];

  return (
    <DataTable
      name="rides"
      badge={badge}
      caption={<RowCount before={RIDES_TOTAL} bumps={variant === 'rides-insert' ? [0.8, 3.4] : [-1, -1]} noun="rows" />}
      columns={columns}
      rows={rows}
      rowHeight={70}
      fontSize={17}
      headerFontSize={14}
      cellPad={12}
      wrap
      ellipsis={{ label: `${inr(RIDES_TOTAL - 2)} earlier rides`, position: 'top' }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* SQL actor                                                           */
/* ------------------------------------------------------------------ */

const LIFECYCLE_SQL: Record<string, string> = {
  REQUESTED: `INSERT INTO rides (ride_id, rider_id, vehicle_type, ride_status, est_fare, requested_at)
VALUES ('RD-26112908912', 'USR-7F3K9Q2M', 'Auto', 'REQUESTED', 148, '2026-11-29 10:45:32');`,
  DRIVER_ASSIGNED: `UPDATE rides SET ride_status = 'DRIVER_ASSIGNED', driver_id = 'DRV-48211'
WHERE ride_id = 'RD-26112908912';`,
  DRIVER_ARRIVED: `UPDATE rides SET ride_status = 'DRIVER_ARRIVED'
WHERE ride_id = 'RD-26112908912';`,
  IN_PROGRESS: `UPDATE rides SET ride_status = 'IN_PROGRESS', started_at = '2026-11-29 10:51:08'
WHERE ride_id = 'RD-26112908912';`,
  COMPLETED: `UPDATE rides SET ride_status = 'COMPLETED', completed_at = '2026-11-29 11:19:44', final_fare = 148
WHERE ride_id = 'RD-26112908912';`,
};

function SqlActor({ id, width, fontSize, startAt }: { id: SqlId; width: number; fontSize?: number; startAt?: number }) {
  const t = useBeatTime(10, 10);
  if (id === 'rides-lifecycle') {
    const st = LIFECYCLE[Math.max(0, lifecycleIndex(t))].status;
    return (
      <motion.div key={st} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
        <SqlPanel sql={LIFECYCLE_SQL[st]} op={st === 'REQUESTED' ? 'INSERT' : 'UPDATE'} width={width} fontSize={fontSize ?? 20} result="" />
      </motion.div>
    );
  }
  const map: Record<Exclude<SqlId, 'rides-lifecycle'>, { sql: string; op: string; result: string }> = {
    'students-insert': { sql: STUDENT_INSERT_SQL, op: 'INSERT', result: 'Query OK · 1 row affected · students now has 31 rows' },
    'users-insert': { sql: USER_INSERT_SQL, op: 'INSERT', result: 'Query OK · 1 row affected · 3 ms' },
    'rides-insert': { sql: RIDE_INSERT_SQL, op: 'INSERT', result: 'Query OK · 1 row affected · 4 ms' },
    'rides-update': { sql: RIDE_UPDATE_SQL, op: 'UPDATE', result: 'Query OK · 1 row matched · 1 row changed · 2 ms' },
  };
  const s = map[id];
  return <SqlPanel key={id} sql={s.sql} op={s.op} width={width} fontSize={fontSize} startAt={startAt} result={s.result} />;
}

/* ------------------------------------------------------------------ */
/* Headline + brand chrome                                             */
/* ------------------------------------------------------------------ */

function Headline({ kicker, text }: { kicker?: string; text?: string }) {
  return (
    // Old and new headlines overlap (absolute) during the crossfade: no "wait" mode to stall on fast clicks.
    <div style={{ position: 'absolute', left: 96, top: 58, width: 1500, height: 110, zIndex: 8, pointerEvents: 'none' }}>
      <AnimatePresence initial={false}>
        {kicker && (
          <motion.div
            key={kicker}
            className="label green"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ duration: 0.5, ease: EASE }}
            style={{ position: 'absolute', left: 0, top: 0, fontSize: 20, height: 30, whiteSpace: 'nowrap' }}
          >
            {kicker}
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence initial={false}>
        {text && (
          <motion.h1
            key={text}
            initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -12, filter: 'blur(4px)', transition: { duration: 0.22 } }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.16 }}
            style={{ position: 'absolute', left: 0, top: 38, whiteSpace: 'nowrap', margin: 0, fontSize: 54, lineHeight: 1.1, fontWeight: 750, letterSpacing: '-0.025em', color: 'var(--ink)' }}
          >
            {text}
          </motion.h1>
        )}
      </AnimatePresence>
    </div>
  );
}

function BrandBar({ show, label }: { show: boolean; label: string }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{ position: 'absolute', right: 96, top: 66, zIndex: 8, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12, pointerEvents: 'none' }}
        >
          <Wordmark size={30} />
          <span className="mono" style={{ fontSize: 14, letterSpacing: '0.14em', color: 'var(--ink-3)' }}>
            {label}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* Stage                                                               */
/* ------------------------------------------------------------------ */

export function DataEngineeringStage({ scene, beat, runId }: StageProps<Cast>) {
  const cast = scene.cast(beat);
  const Layer = scene.Layer;
  const Backdrop = scene.Backdrop;
  const act = scene.act ? `ACT ${scene.act.n} · ${scene.act.title.toUpperCase()}` : undefined;
  const kicker = perBeat(scene.kicker, beat) ?? act;
  const headline = perBeat(scene.headline, beat);
  const layerKey = `${scene.id}:${runId}`;

  return (
    <>
      <AnimatePresence>
        {Backdrop && (
          <motion.div key={layerKey} className="layer" style={{ zIndex: 0 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.4 } }}>
            <Backdrop beat={beat} runId={runId} />
          </motion.div>
        )}
      </AnimatePresence>

      <Actor id="map" pose={cast.map} z={1}>
        {cast.map && <CityMap mode={cast.map.mode} step={cast.map.step} runId={runId} />}
      </Actor>
      <Actor id="table" pose={cast.table} z={2}>
        {/* not keyed by variant: the same card morphs students → users → rides */}
        {cast.table && <TableActor variant={cast.table.variant} />}
      </Actor>
      <Actor id="arjun" pose={cast.arjun} z={3}>
        {/* keyed by runId so Replay re-runs one-shot moments like the cap toss */}
        {cast.arjun && <Person key={runId} look={ARJUN} c={cast.arjun} name="Arjun" />}
      </Actor>
      <Actor id="sneha" pose={cast.sneha} z={3}>
        {cast.sneha && <Person look={SNEHA} c={cast.sneha} name="Sneha" />}
      </Actor>
      <Actor id="vikram" pose={cast.vikram} z={3}>
        {cast.vikram && <Person look={VIKRAM} c={cast.vikram} name="Vikram" />}
      </Actor>
      <Actor id="kiran" pose={cast.kiran} z={3}>
        {cast.kiran && <Person look={KIRAN} c={cast.kiran} name="Kiran" />}
      </Actor>
      <Actor id="phone" pose={cast.phone} z={4}>
        {cast.phone && (
          <Phone>
            <PhoneScreen key={runId} screen={cast.phone.screen} />
          </Phone>
        )}
      </Actor>
      <Actor id="sql" pose={cast.sql} z={5}>
        {cast.sql && <SqlActor key={`${cast.sql.id}:${beat}:${runId}`} id={cast.sql.id} width={cast.sql.width} fontSize={cast.sql.fontSize} startAt={cast.sql.startAt} />}
      </Actor>

      <Headline kicker={kicker} text={headline} />
      <BrandBar show={scene.number !== 0} label={`DATA ENGINEERING · ${String(scene.number).padStart(2, '0')}`} />

      {/* sync crossfade between scene layers (see Swap.tsx for why not mode="wait") */}
      <AnimatePresence>
        {Layer && (
          <motion.div
            key={layerKey}
            className="layer"
            style={{ zIndex: 10 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.35, delay: 0.1 } }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
          >
            <Layer beat={beat} runId={runId} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
