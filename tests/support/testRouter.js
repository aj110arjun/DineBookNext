/**
 * Loads `MemoryRouter` / `StaticRouter` from src/navigation for Node render
 * tests. The navigation contexts are process-wide singletons, so this copy
 * works with page bundles built separately by each test.
 */
import { build } from "vite";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export async function loadTestRouter() {
  const output = await build({
    configFile: "tests/vite.config.mjs",
    logLevel: "silent",
    build: { ssr: "src/navigation/index.jsx", write: false },
  });
  const directory = await mkdtemp(
    join(process.cwd(), "node_modules/.navigation-test-"),
  );
  try {
    for (const chunk of output.output)
      if (chunk.type === "chunk")
        await writeFile(join(directory, chunk.fileName), chunk.code);
    return await import(pathToFileURL(join(directory, "index.js")));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}
