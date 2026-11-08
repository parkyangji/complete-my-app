import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { BrowserRouter } from 'react-router'

// main.tsx: 애플리케이션의 진입점(Entry Point) 역할만 수행
createRoot(document.getElementById('root')!).render(
  // <StrictMode></StrictMode>,
  <BrowserRouter>
    <App />
  </BrowserRouter>
)
