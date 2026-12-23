/**
 * Author: Domonick Mack
 * Date: 2026-12-23
 * Description: Application entry point; mounts the React root in StrictMode and loads global styles.
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
