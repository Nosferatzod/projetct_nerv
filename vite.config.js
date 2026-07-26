import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  server: {
    port: 3000,
    open: true,
    // Os vídeos em public/ são enormes; sem isso o dev server tenta
    // observar cada byte e o watcher fica lento no Windows.
    watch: {
      ignored: ['**/public/videos/**', '**/public/wallpapers/**'],
    },
  },

  preview: {
    port: 4173,
  },

  build: {
    outDir: 'dist',
    // Sourcemaps só sob demanda: reduz o tamanho do deploy e evita expor
    // o código original em produção.
    sourcemap: false,
    target: 'es2020',
    cssCodeSplit: true,
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        // Separa as libs pesadas do código da aplicação: o usuário só
        // rebaixa o vendor quando a dependência muda, não a cada deploy.
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('firebase') || id.includes('@firebase')) return 'firebase';
          if (id.includes('swiper')) return 'swiper';
          if (id.includes('react-icons')) return 'icons';
          if (id.includes('react-router')) return 'router';
          if (id.includes('react-dom') || id.includes('/react/')) return 'react';
          return 'vendor';
        },
      },
    },
  },

  // Evita que o Vite tente pré-empacotar o SDK inteiro do Firebase.
  optimizeDeps: {
    include: ['firebase/app', 'firebase/auth', 'firebase/firestore'],
  },
});
