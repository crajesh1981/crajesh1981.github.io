import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Relative base keeps asset URLs correct under https://<user>.github.io/<repo>/
// without hard-coding the repository name. Combined with HashRouter, deep links
// and refreshes never hit GitHub's 404 page.
export default defineConfig({
  base: "./",
  plugins: [react()],
});
