import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        // Cache Three's core separately from the WebGL renderer and scene code.
        manualChunks(id) {
          if (id.endsWith('/three/build/three.core.js')) return 'three-core'
        },
      },
    },
  },
})
