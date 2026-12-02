import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { useEffect } from 'react';
import type { StageProps } from '../../engine/types';
import { WorldStage } from '../../engine/WorldStage';
import { CASHIER, CLAIMS, CLERK, CODER, DOCTOR, DOCTOR_ABROAD, LAB_TECH, PHARMACIST, RAVI } from '../../components/Character';
import { EASE } from '../../components/kit';
import { WorldAvatar, WorldFigure } from '../../components/WorldFigure';
import type { Cast, Paid } from './cast';
import { CODER_NAME } from './data';
import { FLOOR, Foreground, P, World } from './World';

const rupees = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

/** Counts from the previous total to the new one when Ravi pays (at `at` seconds into the beat). */
function MeterValue({ paid }: { paid: Paid }) {
  const v = useMotionValue(paid.total);
  const text = useTransform(v, rupees);
  useEffect(() => {
    const run = animate(v, paid.total, { delay: paid.at ?? 0, duration: 0.9, ease: 'easeOut' });
    return () => run.stop();
  }, [v, paid.total, paid.at]);
  return <motion.span className="tnum">{text}</motion.span>;
}

/** Top right, under the wordmark: what Ravi has paid so far. It stays put while the scenes change. */
function PaidMeter({ paid }: { paid?: Paid }) {
  return (
    <AnimatePresence>
      {paid && (
        <motion.div
          key="meter"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, transition: { duration: 0.3 } }}
          transition={{ duration: 0.5, ease: EASE, delay: 0.3 }}
          className="card"
          style={{ position: 'absolute', right: 96, top: 124, zIndex: 9, padding: '12px 22px', display: 'flex', alignItems: 'baseline', gap: 16, borderRadius: 16 }}
        >
          <span className="label" style={{ fontSize: 15 }}>
            {paid.label ?? 'Ravi has paid'}
          </span>
          <span style={{ fontSize: 40, fontWeight: 780, letterSpacing: '-0.02em', color: 'var(--amber)' }}>
            <MeterValue paid={paid} />
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** The billing & coding office sits dark until the story needs it (Act 3). */
function LightsOff({ on }: { on: boolean }) {
  const a = P.annex;
  return (
    <motion.div
      initial={false}
      // once the lights are on, drop the overlay entirely so the camera never composites it
      animate={on ? { opacity: 0.82, display: 'block' } : { opacity: 0, transitionEnd: { display: 'none' } }}
      transition={{ duration: 0.9, delay: on ? 0 : 0.8 }}
      style={{ position: 'absolute', left: a.x0 - 24, top: 100, width: a.x1 - a.x0 + 48, height: FLOOR - 100, background: '#0d110f', pointerEvents: 'none' }}
    />
  );
}

export function McStage(props: StageProps<Cast>) {
  const cast = props.scene.cast(props.beat);
  return (
    <WorldStage
      {...props}
      camera={cast.camera}
      hud={<PaidMeter paid={cast.paid} />}
      world={
        <>
          <World />
          <WorldFigure id="clerk" f={cast.clerk} look={CLERK} />
          <WorldFigure id="doctor" f={cast.doctor} look={DOCTOR} />
          <WorldFigure id="labTech" f={cast.labTech} look={LAB_TECH} />
          <WorldFigure id="pharmacist" f={cast.pharmacist} look={PHARMACIST} />
          <WorldFigure id="docAbroad" f={cast.docAbroad} look={DOCTOR_ABROAD} />
          <WorldFigure id="claims" f={cast.claims} look={CLAIMS} />
          <WorldFigure id="coder" f={cast.coder} look={CODER} />
          <WorldFigure id="cashier" f={cast.cashier} look={CASHIER} />
          <WorldFigure id="ravi" f={cast.ravi} look={RAVI} />
          <WorldAvatar f={cast.climber} look={CODER} name={CODER_NAME} />
          <WorldFigure id="labCoder" f={cast.labCoder} look={CODER} />
          <Foreground />
          <LightsOff on={!cast.lit} />
        </>
      }
    />
  );
}
