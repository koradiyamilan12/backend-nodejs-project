import js from "@eslint/js";
import globals from "globals";
import { defineConfig } from "eslint/config";

export default defineConfig([
  {
    files: ["src/**/*.js"],
    plugins: { js },
    extends: ["js/recommended"],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ["src/**/*.js"],
    languageOptions: { sourceType: "commonjs" },
    rules: {
      "no-console": "warn",
      // "semi": ["warn", "always"],
      "indent": ["warn", 2],
      "no-unused-vars": "warn",
      camelcase: ["warn", { properties: "never" }],
      // "min-lines": ["error", { min: 10 }],
      "max-lines": ["warn", { max: 100 }],
      "func-names": ["warn", "always"],
      "no-var": "warn",
      "arrow-spacing": "warn",
    }
  },
]);
