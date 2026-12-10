import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Vitest keeps its own config so the build-time config stays free of test
// types (vitest bundles its own Vite copy, and mixing the two breaks `tsc -b`).
export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
