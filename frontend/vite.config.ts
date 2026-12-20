import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'   // o plugin do Tailwind
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],          // lista de plugins ativos
})