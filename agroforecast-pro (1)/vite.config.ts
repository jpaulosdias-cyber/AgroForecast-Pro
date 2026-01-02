import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    return {
      plugins: [react()],
      define: {
        // Isto injeta a variável diretamente no código que corre no browser
        'process.env.VITE_API_KEY': JSON.stringify(env.VITE_API_KEY),
        'window.VITE_API_KEY': JSON.stringify(env.VITE_API_KEY)
      },
      resolve: {
        alias: { '@': path.resolve(__dirname, '.') }
      }
    };
});