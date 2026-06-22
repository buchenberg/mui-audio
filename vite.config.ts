/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';
import { resolve } from 'path';

export default defineConfig({
  plugins: [
    react(),
    dts({
      include: ['src'],
      exclude: ['src/**/*.test.tsx', 'src/**/*.stories.tsx', 'src/test-setup.ts'],
      rollupTypes: false,
      tsconfigPath: './tsconfig.build.json',
    }),
  ],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'MuiAudio',
      fileName: (format) => (format === 'es' ? 'index.js' : 'index.cjs'),
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', '@mui/material', '@emotion/react', '@emotion/styled'],
      output: {
        preserveModules: false,
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'react/jsx-runtime': 'react_jsx_runtime',
          '@mui/material': 'MuiMaterial',
        },
      },
    },
    sourcemap: true,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test-setup.ts',
    env: {
      // React 19 only exports `act` from the development build.
      // Force dev mode so react-dom/test-utils can call React.act.
      NODE_ENV: 'development',
    },
    css: false,
    server: {
      deps: {
        // MUI v9 ships internal .mjs files with directory imports that need
        // to be resolved through the Vite SSR pipeline, not native ESM.
        inline: ['@mui/material', '@mui/system', '@mui/utils', '@mui/base'],
      },
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
});
