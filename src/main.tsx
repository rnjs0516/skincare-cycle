import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import '@fontsource/poppins/300.css';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/600.css';
import '@fontsource/montserrat/400.css';
import '@fontsource/montserrat/600.css';
import './styles.css';

// 웹(https)으로 배포했을 때만 오프라인용 서비스워커 등록 (Electron file://, 개발 서버 제외)
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
