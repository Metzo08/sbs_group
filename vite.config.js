import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { sbsApiVitePlugin } from './server/apiRouter.js';

export default defineConfig({
  plugins: [react(), sbsApiVitePlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-icons': ['lucide-react'],
        },
      },
    },
  },
  server: {
    port: 3006,
    strictPort: true,
    host: '127.0.0.1',
  },
  preview: {
    port: 3006,
    strictPort: true,
    host: '127.0.0.1',
  },
});
