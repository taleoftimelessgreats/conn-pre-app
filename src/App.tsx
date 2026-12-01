import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { CAMERA_EASE } from './engine/Camera';
import { IdleGuard } from './engine/idle';
import { Presentation } from './engine/Presentation';
import { Hub } from './hub/Hub';
import { DOMAINS, findDomain } from './modules/registry';

/** #/ is the home hub; #/<domain>/<scene>/<beat> is a session. */
function parseRoute(): string | null {
  const id = window.location.hash.replace(/^#\/?/, '').split('/')[0];
  return findDomain(id) ? id : null;
}

const EASE = CAMERA_EASE as unknown as [number, number, number, number];

export function App() {
  const [route, setRoute] = useState<string | null>(parseRoute);

  useEffect(() => {
    const onHash = () => setRoute(parseRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const domain = findDomain(route);

  // Hub → session pushes the camera into the chosen card; session → hub pulls back out.
  return (
    <>
    <AnimatePresence initial={false}>
      {domain ? (
        <motion.div
          key={domain.id}
          className="route"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1, transition: { duration: 0.8, ease: EASE, delay: 0.15 } }}
          exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.45, ease: EASE } }}
        >
          <Presentation
            mod={domain.module}
            onHome={() => {
              window.location.hash = '#/';
            }}
          />
        </motion.div>
      ) : (
        <motion.div
          key="hub"
          className="route"
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1, transition: { duration: 0.8, ease: EASE, delay: 0.15 } }}
          exit={{ opacity: 0, scale: 1.1, transition: { duration: 0.5, ease: EASE } }}
        >
          <Hub
            domains={DOMAINS}
            onOpen={(id) => {
              window.location.hash = `#/${id}`;
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
    {/* auto sign-out after inactivity (only when served with sign-in on) */}
    <IdleGuard />
    </>
  );
}
