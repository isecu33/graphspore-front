import '@fontsource-variable/geist';
import '@mantine/core/styles.layer.css';
import '@mantine/carousel/styles.layer.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { registerServiceWorker } from './appUpdate';

const root = document.getElementById('root');
if (!root) throw new Error('index.html has no #root');
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// While developing it would answer with files from before the last change.
if (import.meta.env.PROD) void registerServiceWorker();
