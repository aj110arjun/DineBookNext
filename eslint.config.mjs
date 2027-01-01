import { defineConfig, globalIgnores } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import globals from "globals";

const testFiles = ["src/**/*.{test,spec}.{js,jsx}", "tests/**/*.{js,jsx,mjs}"];

export default defineConfig([
  globalIgnores([".next/**", "out/**", "node_modules/**", "coverage/**"]),
  ...nextCoreWebVitals,
  {
    files: ["**/*.{js,jsx,mjs}"],
    rules: {
      // JavaScript files do not have a runtime prop-type system. Component
      // contracts are progressively documented through focused tests instead.
      "react/prop-types": "off",
      // `_name` marks a deliberately unused binding; rest siblings are how this
      // codebase omits keys from objects (`const { id, ...rest } = item`).
      "no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
          ignoreRestSiblings: true,
        },
      ],
      // Images are user/Cloudinary/Unsplash URLs with layout-specific CSS; they
      // stay plain <img> elements to keep the existing rendering (see MIGRATION.md).
      "@next/next/no-img-element": "off",
    },
  },
  {
    // The React Compiler rules shipped with react-hooks v7 flag long-standing,
    // working patterns throughout the migrated code. They are reported as
    // warnings so the migration does not rewrite unrelated logic.
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
      "react-hooks/purity": "warn",
      "react-hooks/immutability": "warn",
      "react-hooks/preserve-manual-memoization": "warn",
      "react-hooks/static-components": "warn",
      "react-hooks/use-memo": "warn",
      "react-hooks/incompatible-library": "warn",
      "react-hooks/globals": "warn",
      "react-hooks/error-boundaries": "warn",
      "react-hooks/set-state-in-render": "warn",
      "react-hooks/unsupported-syntax": "warn",
      "react-hooks/config": "warn",
      "react-hooks/gating": "warn",
      "react-hooks/component-hook-factories": "warn",
    },
  },
  {
    files: testFiles,
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  {
    files: ["*.config.{js,mjs}", "tests/*.config.mjs"],
    languageOptions: { globals: globals.node },
  },
]);
