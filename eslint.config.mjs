import js from "@eslint/js";
import { defineConfig } from "eslint/config";

export default defineConfig([
  {
    files: ["src/**/*.js"],
    plugins: { js },
    extends: ["js/recommended"],
    languageOptions: {
      globals: {
        process: "readonly",
        __dirname: "readonly",
        setImmediate: "readonly",
        setTimeout: "readonly",
        setInterval: "readonly",
        Buffer: "readonly",
      }
    },
  },
  {
    files: ["src/**/*.js"],
    languageOptions: { sourceType: "commonjs" },
    rules: {
      "no-console": "warn",
      "indent": ["warn", 2],
      "no-unused-vars": "warn",
      "camelcase": ["warn", { properties: "never" }],
      "max-lines": ["warn", { max: 1000 }],
      "func-names": ["warn", "always"],
      "no-var": "warn",
      "arrow-spacing": "warn",

      // "id-match": ["warn", "^[a-z][a-zA-Z0-9]*$", {
      //   properties: false,
      //   onlyDeclarations: true
      // }],

      "prefer-const": "warn",
      "eqeqeq": ["warn", "always"],
      "semi": "warn",
      "quotes": ["warn", "double"],
      "comma-dangle": ["warn", "always-multiline"],
      "space-before-function-paren": ["warn", "never"],
    }
  },
]);