import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite config - "npm start" is aliased to "vite" in package.json
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
  },
});
