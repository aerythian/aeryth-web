import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import tsconfigPaths from 'vite-tsconfig-paths';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: [['formatjs', { idInterpolationPattern: '[sha512:contenthash:base64:8]', ast: true }]],
      },
    }),
    tailwindcss(),
    tsconfigPaths(),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          query: ['@tanstack/react-query'],
          charts: ['recharts'],
        },
      },
    },
  },
  server: {
    // host:true binds 0.0.0.0 so the container port is reachable from the host.
    host: true,
    port: 3000,
    strictPort: true,
    // Bind-mounted source under OrbStack doesn't emit native FS events reliably,
    // so poll for changes to keep HMR working inside the container.
    watch: { usePolling: true },
  },
});
