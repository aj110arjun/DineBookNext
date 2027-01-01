/**
 * Test-only Vite configuration. The app itself is built by Next.js; Vite is
 * kept as a dev dependency solely to SSR-bundle components for the
 * `*.render.test.js` suites and to serve the visual previews in tests/
 * (`npm run previews`, then open /tests/<name>-preview.html).
 */
import { defineConfig } from "vite";

export default defineConfig({
  esbuild: { jsx: "automatic", jsxImportSource: "react" },
  // Render tests assert production markup (no development-only helpers).
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  server: { host: "0.0.0.0" },
});
