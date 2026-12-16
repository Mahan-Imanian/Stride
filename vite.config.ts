import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { sitePages } from "./scripts/site-pages";

export default defineConfig(({ mode }) => ({
  base: mode === "extension" ? "./" : "/Stride/",
  plugins: [react(), sitePages()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  build: {
    outDir: mode === "extension" ? "dist-extension" : "dist",
    emptyOutDir: true,
    target: "es2020",
    modulePreload: { polyfill: false },
    rollupOptions: {
      input: mode === "extension" ? ["index.html"] : ["index.html", "page.html"],
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    globals: true,
  },
}));
