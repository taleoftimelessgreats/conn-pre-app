import { AnimatePresence, motion } from 'framer-motion';
import { useBeatTime } from '../../../engine/clock';
import type { SceneDef } from '../../../engine/types';
import { ArrowUpIcon, VEHICLE_ICON } from '../../../components/icons';
import type { Cast } from '../cast';
import { At, Box, Count, EASE, Reveal } from './kit';

const ACT2 = { n: 2, title: 'The Solution' };

/* ================================================================== */
/* Scene 7: Building RideEase                                          */
/* ================================================================== */

const FARE_MODEL = [
  { type: 'Bike' as const, base: 20, perKm: 7.8, note: '1 rider · fastest in traffic' },
  { type: 'Auto' as const, base: 28, perKm: 13, note: 'up to 3 riders' },
  { type: 'Cab' as const, base: 52, perKm: 20, note: 'up to 4 riders · AC' },
];
const ARJUN_KM = 15;

function BuildingLayer() {
  return (
    <Box x={1200} y={196} w={624}>
      <Reveal t={1.2}>
        <div className="label" style={{ fontSize: 17, marginBottom: 14 }}>
          Fare shown before you book
        </div>
      </Reveal>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {FARE_MODEL.map((f, i) => {
          const Icon = VEHICLE_ICON[f.type];
          const fare = Math.round(f.base + f.perKm * ARJUN_KM);
          return (
            <Reveal key={f.type} t={1.6 + i * 0.3} dx={40} dy={0}>
              <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 22, padding: '20px 26px' }}>
                <div style={{ width: 70, height: 70, borderRadius: 18, background: 'var(--green-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
                  <Icon size={44} color="var(--green)" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 32, fontWeight: 750 }}>{f.type}</div>
                  <div className="mono" style={{ fontSize: 18, color: 'var(--ink-2)', marginTop: 4 }}>
                    ₹{f.base} base + ₹{f.perKm}/km
                  </div>
                  <div style={{ fontSize: 16, color: 'var(--ink-3)', marginTop: 2 }}>{f.note}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="mono" style={{ fontSize: 14, color: 'var(--ink-3)' }}>
                    15 km
                  </div>
                  <div className="tnum" style={{ fontSize: 36, fontWeight: 750 }}>
                    ₹{fare}
                  </div>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
      <Reveal t={3.2} style={{ marginTop: 22 }}>
        <div className="card" style={{ padding: '22px 26px', borderColor: 'var(--green)', background: 'var(--green-ghost)' }}>
          <div style={{ fontSize: 22, color: 'var(--ink-2)' }}>Arjun's 15 km trip, on RideEase</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 22, marginTop: 8 }}>
            <span className="tnum" style={{ fontSize: 64, fontWeight: 800, color: 'var(--ink)' }}>
              ₹223
            </span>
            <span style={{ fontSize: 24, color: 'var(--ink-2)' }}>one auto, no haggling</span>
          </div>
          <div style={{ fontSize: 22, color: 'var(--ink-3)', marginTop: 6 }}>
            instead of <span style={{ textDecoration: 'line-through', textDecorationColor: 'var(--red)', textDecorationThickness: 3 }}>₹700 and a missed interview</span>
          </div>
        </div>
      </Reveal>
    </Box>
  );
}

export const building: SceneDef<Cast> = {
  id: 'building-rideease',
  number: 7,
  act: ACT2,
  title: 'Building RideEase',
  beats: 1,
  headline: 'So Arjun and his friends build RideEase.',
  notes:
    'Arjun teams up with Sneha and Vikram. RideEase lets you book a bike, auto or cab on demand, with the fare shown upfront: base fare plus a per-km rate. His ₹700 trip would have cost about ₹223.',
  cast: () => ({
    arjun: { x: 96, y: 470, height: 430, pose: 'laptop', mood: 'determined', tag: 'product' },
    sneha: { x: 296, y: 480, height: 420, pose: 'laptop', mood: 'happy', tag: 'backend', from: { dx: -80, dy: 0 } },
    vikram: { x: 492, y: 470, height: 430, pose: 'think', mood: 'happy', tag: 'design', from: { dx: -80, dy: 0 } },
    phone: { x: 760, y: 196, scale: 0.92, screen: 'splash', from: { dy: 120 } },
  }),
  Layer: BuildingLayer,
};

/* ================================================================== */
/* Scene 8: RideEase goes live                                         */
/* ================================================================== */

const AREAS = ['Ameerpet', 'Madhapur', 'Kukatpally', 'Gachibowli', 'Banjara Hills', 'Kondapur', 'Begumpet', 'Miyapur', 'Secunderabad', 'HITEC City', 'Tolichowki', 'Uppal'];
const TYPES = ['Bike', 'Auto', 'Cab'] as const;
const FEED = Array.from({ length: 24 }, (_, i) => {
  const type = TYPES[(i * 7 + 1) % 3];
  const from = AREAS[(i * 5) % AREAS.length];
  const to = AREAS[(i * 5 + 3 + (i % 4)) % AREAS.length];
  const base = type === 'Bike' ? 48 : type === 'Auto' ? 96 : 210;
  return { id: `RD-2611${String(2908100 + i * 37)}`, type, from, to, fare: base + ((i * 37) % 90) };
});

function LiveFeed() {
  const t = useBeatTime(4, 30);
  const n = Math.max(0, Math.min(FEED.length, Math.floor((t - 0.8) / 0.75) + 1));
  const shown = FEED.slice(0, n).reverse().slice(0, 7);
  return (
    <Box x={1372} y={446} w={452} h={537} className="card" style={{ overflow: 'hidden', padding: '20px 22px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <motion.span className="dot" style={{ color: 'var(--green)' }} animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.4, repeat: Infinity }} />
        <span className="label" style={{ fontSize: 15 }}>
          Live · new rides
        </span>
      </div>
      {/* explicit y per slot instead of `layout`: layout animations mis-measure inside the scaled canvas */}
      <div style={{ position: 'relative', height: 7 * 68 }}>
        <AnimatePresence initial={false}>
          {shown.map((r, idx) => {
            const Icon = VEHICLE_ICON[r.type];
            return (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, x: 30, y: 0, backgroundColor: 'var(--green-dim)' }}
                animate={{ opacity: 1, x: 0, y: idx * 68, backgroundColor: 'var(--surface)' }}
                exit={{ opacity: 0, y: idx * 68 + 30 }}
                transition={{ duration: 0.5, ease: EASE, backgroundColor: { duration: 1.4 } }}
                style={{ position: 'absolute', left: 0, right: 0, top: 0, display: 'flex', alignItems: 'center', gap: 12, padding: '10px 10px', borderRadius: 12 }}
              >
                <Icon size={26} color="var(--green)" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="mono" style={{ fontSize: 14, color: 'var(--ink-3)' }}>
                    {r.id}
                  </div>
                  <div style={{ fontSize: 17, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {r.from} → {r.to}
                  </div>
                </div>
                <span className="mono tnum" style={{ fontSize: 18, fontWeight: 650 }}>
                  ₹{r.fare}
                </span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </Box>
  );
}

function LiveTile({ x, label, to, delta, t }: { x: number; label: string; to: number; delta: string; t: number }) {
  return (
    <Box x={x} y={196} w={626}>
      <Reveal t={t}>
        <div className="card" style={{ padding: '22px 30px 24px' }}>
          <div style={{ fontSize: 24, color: 'var(--ink-2)', fontWeight: 550 }}>{label}</div>
          <div style={{ fontSize: 86, fontWeight: 650, letterSpacing: '-0.04em', lineHeight: 1.05, margin: '6px 0 12px' }}>
            <Count to={to} start={t + 0.3} duration={3.6} />
          </div>
          <span className="chip green" style={{ fontSize: 17 }}>
            <ArrowUpIcon size={16} color="var(--green)" /> {delta}
          </span>
        </div>
      </Reveal>
    </Box>
  );
}

function LiveLayer() {
  return (
    <>
      <LiveTile x={540} label="Users" to={124580} delta="9,840 joined this week" t={0.2} />
      <LiveTile x={1198} label="Rides completed" to={386214} delta="31,200 rides this week" t={0.4} />
      <At t={0.6}>
        <LiveFeed />
      </At>
    </>
  );
}

export const live: SceneDef<Cast> = {
  id: 'rideease-live',
  number: 8,
  act: ACT2,
  title: 'RideEase goes live',
  beats: 1,
  headline: 'RideEase goes live.',
  notes:
    'Within a year: over 1.2 lakh users and nearly 4 lakh rides. Every dot on the map is a ride, and the live feed on the right is what the backend sees. Ask: "Where does all of this get stored?"',
  cast: () => ({
    phone: { x: 96, y: 196, scale: 0.92, screen: 'home-live' },
    map: { x: 540, y: 446, scale: 0.68, mode: 'live', from: { dy: 60 } },
  }),
  Layer: LiveLayer,
};
