const { defineConfig } = require("vite");

module.exports = defineConfig({
  server: {
    host: "127.0.0.1",
    strictPort: false
  },
  preview: {
    host: "127.0.0.1"
  },
  optimizeDeps: {
    noDiscovery: true,
    include: []
  },
  build: {
    target: "esnext",
    emptyOutDir: false,
    minify: false,
    cssMinify: false
  }
});
