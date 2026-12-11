import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import {restoreCachedPwaBranding} from './lib/pwaBranding';
import './index.css';

restoreCachedPwaBranding();
registerSW({immediate: true});

createRoot(document.getElementById('root')!).render(<App />);
