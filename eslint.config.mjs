import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import betterTailwindcss from "eslint-plugin-better-tailwindcss";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import tseslint from "typescript-eslint";

// eslint-config-next already registers jsx-a11y, and ESLint does not allow a
// plugin to be registered twice, so reuse its instance to get the full ruleset.
const jsxA11y = nextVitals.find((config) => config.plugins?.["jsx-a11y"])
  .plugins["jsx-a11y"];

// Tailwind's built-in palette, e.g. bg-red-500 or hover:text-zinc-900/50.
const PALETTE_CLASS =
  "^.*-(?:slate|gray|zinc|neutral|stone|mauve|olive|mist|taupe|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:50|[1-9]00|950)(?:/.+)?!?$";

// Found automatically, so new features follow the import rules too.
const featuresDir = join(import.meta.dirname, "features");
const features = existsSync(featuresDir)
  ? readdirSync(featuresDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
  : [];

// Code files that Next.js gives a special meaning to inside app/.
const ROUTE_FILES =
  "{page,layout,template,loading,error,global-error,not-found,global-not-found,forbidden,unauthorized,default,route,icon,apple-icon,opengraph-image,twitter-image,sitemap,robots,manifest}";

const eslintConfig = defineConfig([
  // Override default ignores of eslint-config-next.
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "coverage/**",
    "next-env.d.ts",
  ]),

  { linterOptions: { reportUnusedDisableDirectives: "error" } },

  js.configs.recommended,
  ...nextVitals,
  ...nextTs,

  // Type-aware rules need type information, so they only run on TypeScript.
  {
    files: ["**/*.{ts,tsx,mts,cts}"],
    extends: [
      tseslint.configs.recommendedTypeChecked,
      tseslint.configs.stylisticTypeChecked,
    ],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/consistent-type-imports": "error",
      // Allow async event handlers such as onClick={async () => {}}.
      "@typescript-eslint/no-misused-promises": [
        "error",
        { checksVoidReturn: { attributes: false } },
      ],
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      // Server Actions must be async even when they do not await anything.
      "@typescript-eslint/require-await": "off",
      "@typescript-eslint/switch-exhaustiveness-check": [
        "error",
        { considerDefaultExhaustiveForUnions: true },
      ],
    },
  },

  // Accessibility and React.
  {
    files: ["**/*.{jsx,tsx}"],
    rules: {
      ...jsxA11y.flatConfigs.recommended.rules,
      // Keep checking next/image as well as <img>.
      "jsx-a11y/alt-text": ["error", { img: ["Image"] }],
      "react-hooks/exhaustive-deps": "error",
      "react/button-has-type": "error",
      "react/jsx-no-useless-fragment": ["error", { allowExpressions: true }],
      "react/no-array-index-key": "error",
      "react/self-closing-comp": "error",
    },
  },

  // Imports.
  {
    files: ["**/*.{js,jsx,mjs,ts,tsx,mts,cts}"],
    plugins: { "simple-import-sort": simpleImportSort },
    rules: {
      "import/first": "error",
      "import/newline-after-import": "error",
      "import/no-cycle": "error",
      "import/no-duplicates": "error",
      "simple-import-sort/exports": "error",
      "simple-import-sort/imports": "error",
    },
  },

  // Project structure (see README.md). Imports only go one way:
  // app -> features -> components -> lib
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    rules: {
      "import/no-restricted-paths": [
        "error",
        {
          basePath: import.meta.dirname,
          zones: [
            {
              target: "./lib",
              from: ["./app", "./features", "./components"],
              message: "lib/ can't import from app/, features/ or components/.",
            },
            {
              target: "./components",
              from: ["./app", "./features"],
              message: "components/ can't import from app/ or features/.",
            },
            {
              target: "./features",
              from: "./app",
              message: "features/ can't import from app/.",
            },
            ...features.map((feature) => ({
              target: `./features/${feature}`,
              from: "./features",
              except: [`./${feature}`],
              message:
                "Features can't import each other. Move shared code to components/ or lib/.",
            })),
          ],
        },
      ],
    },
  },
  {
    files: ["app/**/*.{js,jsx,ts,tsx}"],
    ignores: [`app/**/${ROUTE_FILES}.{js,jsx,ts,tsx}`],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "Program",
          message:
            "app/ is only for Next.js route files. Move this to features/, components/ or lib/.",
        },
      ],
    },
  },

  // Tailwind CSS. Prettier handles class order and line wrapping.
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    plugins: { "better-tailwindcss": betterTailwindcss },
    settings: {
      "better-tailwindcss": { entryPoint: "styles/globals.css" },
    },
    rules: {
      "better-tailwindcss/enforce-canonical-classes": "error",
      "better-tailwindcss/no-concatenated-classes": "error",
      "better-tailwindcss/no-conflicting-classes": "error",
      "better-tailwindcss/no-deprecated-classes": "error",
      "better-tailwindcss/no-duplicate-classes": "error",
      "better-tailwindcss/no-restricted-classes": [
        "error",
        {
          restrict: [
            {
              pattern: PALETTE_CLASS,
              message:
                "Use a color token from styles/theme.css (such as bg-primary) instead of a palette color.",
            },
          ],
        },
      ],
      "better-tailwindcss/no-unknown-classes": "error",
    },
  },

  // Turns off rules that conflict with Prettier. Keep this after the rulesets.
  prettier,

  // General rules. `curly: all` is Prettier-safe, but must come after it
  // because eslint-config-prettier turns `curly` off.
  {
    rules: {
      curly: ["error", "all"],
      eqeqeq: ["error", "always", { null: "ignore" }],
      "no-alert": "error",
      "no-console": ["error", { allow: ["warn", "error"] }],
      "object-shorthand": "error",
    },
  },
]);

export default eslintConfig;
