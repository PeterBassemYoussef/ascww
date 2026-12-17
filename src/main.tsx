import React from 'react';
import ReactDOM from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { RootErrorBoundary } from './components/RootErrorBoundary';
import { SiteLanguageProvider } from './context/SiteLanguageContext';
import { isEnglishPathname } from './utils/localizedRoutes';
import './input.css';
import '../css/main.css';
import './responsive-overrides.css';

const routerBasename = isEnglishPathname(window.location.pathname) ? '/en' : '/';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RootErrorBoundary>
      <HelmetProvider>
        <BrowserRouter basename={routerBasename}>
          <SiteLanguageProvider>
            <App />
          </SiteLanguageProvider>
        </BrowserRouter>
      </HelmetProvider>
    </RootErrorBoundary>
  </React.StrictMode>
);



