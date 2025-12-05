import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css'; // <--- 這一行最重要，沒這行就不會變漂亮
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
