import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true, // must stay 5173, because CLIENT_URL in server/.env says 5173
    // In development, /api calls are forwarded to the Node server.
    proxy: { "/api": "http://localhost:5000" },
  },
});
