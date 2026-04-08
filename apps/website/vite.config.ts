import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nodePolyfills } from 'vite-plugin-node-polyfills'
import path from 'path'

export default defineConfig({
  plugins: [react(), tailwindcss(), nodePolyfills()],
  resolve: {
    alias: {
      '@web3-wallet/ui': path.resolve(__dirname, '../../packages/ui/src'),
      '@web3-wallet/wallet-core': path.resolve(__dirname, '../../packages/wallet-core/src'),
      'viem': path.resolve(__dirname, '../../packages/wallet-core/node_modules/viem'),
      'viem/chains': path.resolve(__dirname, '../../packages/wallet-core/node_modules/viem/chains'),
      'viem/accounts': path.resolve(__dirname, '../../packages/wallet-core/node_modules/viem/accounts'),
    },
  },
})
