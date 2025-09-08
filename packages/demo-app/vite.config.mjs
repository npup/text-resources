import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  server: {
    port: 8001,
    strictPort: true,
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@base": path.resolve(__dirname, "../base/src"),
    },
  },
});
