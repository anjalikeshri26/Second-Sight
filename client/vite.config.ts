import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl';

// Phones only allow camera access over HTTPS, so the dev server uses a
// self-signed certificate. Open https://<your-computer-ip>:5173 on the phone.
export default defineConfig({
  plugins: [react(), basicSsl()],
  build: { chunkSizeWarningLimit: 1500 }, // TensorFlow.js is large but loads lazily
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:5000', changeOrigin: true },
    },
  },
});
