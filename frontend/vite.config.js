import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { nodePolyfills } from 'vite-plugin-node-polyfills'

// https://vitejs.dev/config/
export default defineConfig({
  // nodePolyfills() = Buffer / global / process ko browser me sahi se inject karta hai
  // (shpjs + jszip ke liye zaroori)
  plugins: [react(), nodePolyfills()],
  server: {
    port: 5173,
    open: true,
  },
})
