/**
 * Static route table of the Next.js App Router tree in src/app, for Node tests.
 *
 * Each page.jsx becomes `{ path, guards }`, where `path` uses React Router
 * pattern syntax (`/a/:id`, `/a/:section?`, `*`) so it can be compared with
 * `routeMetadata`, and `guards` lists every component that wraps the page:
 * the JSX of each enclosing layout (client layouts from RouteLayouts.jsx are
 * expanded to the guards and shells they render) plus the page's own wrappers.
 * Redirects declared in next.config.mjs are returned with `redirect: true`.
 */
import { readdir, readFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import * as espree from "espree";

const root = fileURLToPath(new URL("../..", import.meta.url));
const appDirectory = join(root, "src/app");
const routeLayoutsFile = join(root, "src/components/routing/RouteLayouts.jsx");

const parse = (source) =>
  espree.parse(source, {
    ecmaVersion: "latest",
    sourceType: "module",
    ecmaFeatures: { jsx: true },
  });

/** Every JSX element name inside `node`, in document order. */
function jsxNames(node, names = []) {
  if (!node || typeof node !== "object") return names;
  if (node.type === "JSXElement") {
    const name = node.openingElement.name;
    if (name.type === "JSXIdentifier") names.push(name.name);
  }
  for (const [key, value] of Object.entries(node)) {
    if (key === "parent") continue;
    if (Array.isArray(value)) value.forEach((child) => jsxNames(child, names));
    else if (value && typeof value === "object" && value.type)
      jsxNames(value, names);
  }
  return names;
}

/** JSX names in the default export of a page or layout module. */
function defaultExportNames(source) {
  const ast = parse(source);
  const declaration = ast.body.find(
    (node) => node.type === "ExportDefaultDeclaration",
  );
  return declaration ? jsxNames(declaration) : [];
}

/** Named exports of RouteLayouts.jsx → JSX names they render (including slot content). */
async function routeLayoutExpansions() {
  const ast = parse(await readFile(routeLayoutsFile, "utf8"));
  const expansions = new Map();
  for (const node of ast.body) {
    if (
      node.type === "ExportNamedDeclaration" &&
      node.declaration?.type === "FunctionDeclaration"
    )
      expansions.set(node.declaration.id.name, jsxNames(node.declaration));
  }
  return expansions;
}

function segmentPattern(segment) {
  if (segment.startsWith("(") && segment.endsWith(")")) return null;
  const optionalCatchAll = segment.match(/^\[\[\.\.\.(.+)\]\]$/);
  if (optionalCatchAll) return `:${optionalCatchAll[1]}?`;
  const catchAll = segment.match(/^\[\.\.\.(.+)\]$/);
  if (catchAll) return "*";
  const dynamic = segment.match(/^\[(.+)\]$/);
  if (dynamic) return `:${dynamic[1]}`;
  return segment;
}

async function walk(directory, layouts, expansions, routes) {
  const entries = await readdir(directory, { withFileTypes: true });
  const names = new Set(entries.map((entry) => entry.name));
  const own = [...layouts];
  if (names.has("layout.jsx")) {
    const source = await readFile(join(directory, "layout.jsx"), "utf8");
    for (const name of defaultExportNames(source))
      own.push(name, ...(expansions.get(name) || []));
  }
  if (names.has("page.jsx")) {
    const source = await readFile(join(directory, "page.jsx"), "utf8");
    const segments = relative(appDirectory, directory)
      .split(sep)
      .filter(Boolean)
      .map(segmentPattern)
      .filter(Boolean);
    const path = segments[0] === "*" ? "*" : `/${segments.join("/")}`;
    routes.push({
      path,
      file: relative(root, join(directory, "page.jsx")),
      guards: [...own, ...defaultExportNames(source)],
    });
  }
  for (const entry of entries)
    if (entry.isDirectory())
      await walk(join(directory, entry.name), own, expansions, routes);
}

/** Redirect sources from next.config.mjs (former `<Navigate>` routes). */
async function configRedirects() {
  const source = await readFile(join(root, "next.config.mjs"), "utf8");
  const block = source.slice(
    source.indexOf("const legacyRedirects"),
    source.indexOf("];", source.indexOf("const legacyRedirects")),
  );
  return [...block.matchAll(/\["([^"]+)",\s*"([^"]+)"\]/g)].map(
    ([, path, to]) => ({ path, to, redirect: true, guards: [] }),
  );
}

/** All page routes plus configured redirects. */
export async function loadAppRoutes() {
  const routes = [];
  await walk(appDirectory, [], await routeLayoutExpansions(), routes);
  return [...routes, ...(await configRedirects())];
}
