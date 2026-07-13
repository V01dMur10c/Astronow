import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// 开发模式：后端固定 8787（scripts/dev.*）
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { "/api": "http://127.0.0.1:8787" },
  },
  test: {
    environment: "jsdom",
    globals: true,
  },
});
