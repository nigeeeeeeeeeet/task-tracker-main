import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  define: { "process.env.NODE_ENV": '"production"' },
  build: {
    outDir: "../static/frontend",
    emptyOutDir: true,
    rollupOptions: { input: "src/main.tsx", output: { entryFileNames: "widgets.js" } },
  },
});
