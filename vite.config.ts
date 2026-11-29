import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { viteSingleFile } from "vite-plugin-singlefile"

// The build inlines all JS/CSS into dist/index.html so the page also opens by
// double-click (file://). The 3D pen assets stay as files in public/assets/pen;
// over file:// the page reads them from the bundled pen-data.js instead.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  server: { port: 5173 },
})
