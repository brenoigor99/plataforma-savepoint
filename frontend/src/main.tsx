// StrictMode: modo de desenvolvimento que ajuda a achar bugs (roda alguns efeitos 2 vezes de propósito)
import { StrictMode } from 'react'
// createRoot: liga o React ao <div id="root"> do index.html
import { createRoot } from 'react-dom/client'
// BrowserRouter: passa a vigiar o endereço do navegador (necessário para o React Router)
import { BrowserRouter } from 'react-router'
import './index.css' // carrega o Tailwind
import App from './App.tsx'

// Pega o <div id="root"> da página e desenha o App dentro dele
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Tudo que estiver dentro do BrowserRouter pode usar rotas e links */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)