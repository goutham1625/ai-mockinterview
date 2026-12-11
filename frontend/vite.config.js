import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          charts: ['chart.js', 'react-chartjs-2'],
          pdf: ['jspdf'],
          canvas: ['html2canvas'],
          vendor: ['react', 'react-dom', 'react-router-dom', 'axios']
        }
      }
    }
  }
});
