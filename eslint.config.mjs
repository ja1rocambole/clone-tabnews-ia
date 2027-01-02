import { defineConfig, globalIgnores } from "eslint/config";
import js from "@eslint/js";
import nextVitals from "eslint-config-next/core-web-vitals";
import vitest from "@vitest/eslint-plugin";

const eslintConfig = defineConfig([
  ...nextVitals,
  js.configs.recommended,
  {
    files: ["tests/**"],
    plugins: {
      vitest,
    },
    languageOptions: vitest.configs.env.languageOptions,
    rules: {
      ...vitest.configs.recommended.rules,
      "vitest/no-restricted-vi-methods": [
        "error",
        {
          doMock: "Mocks are not allowed in tests; use the real database.",
          fn: "Mocks are not allowed in tests; use the real database.",
          importMock: "Mocks are not allowed in tests; use the real database.",
          mock: "Mocks are not allowed in tests; use the real database.",
          mockObject: "Mocks are not allowed in tests; use the real database.",
          spyOn: "Mocks are not allowed in tests; use the real database.",
        },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
