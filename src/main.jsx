import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ThemeModeProvider } from './context/ThemeContext';
import { store } from './store/store';
import 'antd/dist/reset.css';
import './index.css';
import App from './App.jsx';

// Глобальный обработчик непойманных ошибок JavaScript и промисов,
// чтобы приложение не вылетало с белым экраном при неочевидных сбоях.
function handleGlobalError(event) {
  console.error('Непойманная ошибка:', event.error ?? event.message ?? event);
}

// Ошибки в обычном коде (не в промисах).
window.addEventListener('error', handleGlobalError);

// Ошибки в промисах (unhandled rejection).
window.addEventListener('unhandledrejection', (event) => {
  console.error('Непойманный промис:', event.reason);
  event.preventDefault();
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeModeProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ThemeModeProvider>
    </Provider>
  </StrictMode>
);
