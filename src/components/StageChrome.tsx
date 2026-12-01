import { AnimatePresence, motion } from 'framer-motion';
import { Wordmark } from './Wordmark';

const EASE = [0.16, 1, 0.3, 1] as const;

/** Kicker + headline, top left. Old and new overlap (absolute) during the crossfade: no "wait" mode to stall on fast clicks. */
export function Headline({ kicker, text }: { kicker?: string; text?: string }) {
  return (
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
            style={{
              position: 'absolute',
              left: 0,
              top: 38,
              whiteSpace: 'nowrap',
              margin: 0,
              fontSize: 54,
              lineHeight: 1.1,
              fontWeight: 750,
              letterSpacing: '-0.025em',
              color: 'var(--ink)',
            }}
          >
            {text}
          </motion.h1>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Connectoi wordmark, top right. The module + scene number lives in the control bar, not here. */
export function BrandBar({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{ position: 'absolute', right: 96, top: 70, zIndex: 8, pointerEvents: 'none' }}
        >
          <Wordmark size={30} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Soft fade behind the headline so it stays legible over a full-bleed world. */
export function HeadlineScrim({ show = true }: { show?: boolean }) {
  return (
    <motion.div
      initial={false}
      animate={{ opacity: show ? 1 : 0 }}
      transition={{ duration: 0.5 }}
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        height: 260,
        zIndex: 7,
        pointerEvents: 'none',
        background: 'linear-gradient(to bottom, color-mix(in srgb, var(--bg) 92%, transparent) 0%, color-mix(in srgb, var(--bg) 70%, transparent) 55%, transparent 100%)',
      }}
    />
  );
}
