import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nodePolyfills } from 'vite-plugin-node-polyfills'
import path from 'path'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    nodePolyfills({
      // Use globals injection instead of protocol imports to avoid resolution issues
      globals: { Buffer: true, global: true, process: true },
      protocolImports: false,
    }),
  ],
  resolve: {
    alias: {
      '@web3-wallet/ui': path.resolve(__dirname, '../../packages/ui/src'),
      '@web3-wallet/wallet-core': path.resolve(__dirname, '../../packages/wallet-core/src'),
      'viem': path.resolve(__dirname, '../../packages/wallet-core/node_modules/viem'),
      'viem/chains': path.resolve(__dirname, '../../packages/wallet-core/node_modules/viem/chains'),
      'viem/accounts': path.resolve(__dirname, '../../packages/wallet-core/node_modules/viem/accounts'),
      // Resolve polyfill shims explicitly for production build (rolldown compat)
      'vite-plugin-node-polyfills/shims/buffer': path.resolve(__dirname, 'node_modules/vite-plugin-node-polyfills/shims/buffer/dist/index.js'),
      'vite-plugin-node-polyfills/shims/global': path.resolve(__dirname, 'node_modules/vite-plugin-node-polyfills/shims/global/dist/index.js'),
      'vite-plugin-node-polyfills/shims/process': path.resolve(__dirname, 'node_modules/vite-plugin-node-polyfills/shims/process/dist/index.js'),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: path.resolve(__dirname, 'popup.html'),
        background: path.resolve(__dirname, 'src/background/index.ts'),
      },
      output: {
        // Flat output — extensions need predictable filenames
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
})
