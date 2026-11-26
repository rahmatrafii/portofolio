import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { domAnimation, LazyMotion } from 'framer-motion';
import PortfolioRouter from './components/PortfolioRouter.jsx';
import 'lenis/dist/lenis.css';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LazyMotion features={domAnimation} strict>
      <PortfolioRouter />
    </LazyMotion>
  </StrictMode>,
);
