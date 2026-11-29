import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import '@fontsource-variable/figtree/wght.css';
import '@fontsource-variable/jetbrains-mono/wght.css';
import './styles/global.css';
import { Presentation } from './engine/Presentation';
import { dataEngineering } from './modules/data-engineering';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <Presentation mod={dataEngineering} />
    </MotionConfig>
  </StrictMode>,
);
