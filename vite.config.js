import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig(() => ({
  plugins: [vue()],
  resolve: { 
    alias: { 
      '@': fileURLToPath(new URL('./src', import.meta.url))
    } 
  },
  server: {
    port: 5500,
    host: true,
    strictPort: false,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
        secure: false,
        configure: proxy => proxy.on('error', (error, req, res) => {
          if (res && !res.headersSent) {
            res.writeHead(503, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false, message: 'Backend server is unavailable.', error: error.code || 'ECONNREFUSED' }));
          }
        })
      }
    }
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    chunkSizeWarningLimit: 600
  }
}));
