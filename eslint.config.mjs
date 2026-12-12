import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".workstation/**",
    "reports/**",
    ".stryker-tmp/**",
    "playwright-report/**",
    "test-results/**",
    "app/generated/**",
  ]),
  {
    files: ["**/*.ts", "**/*.tsx"],
    rules: {
      "@typescript-eslint/ban-ts-comment": [
        "error",
        {
          "ts-ignore": true,
          "ts-nocheck": true,
          "ts-expect-error": "allow-with-description",
        },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "CallExpression[callee.type='MemberExpression'][callee.property.name='only'][callee.object.name=/^(test|it|describe)$/]",
          message: "Focused tests (.only) are not allowed.",
        },
        {
          selector:
            "CallExpression[callee.type='MemberExpression'][callee.property.name='waitForTimeout']",
          message:
            "Avoid waitForTimeout(); use deterministic web-first assertions instead.",
        },
      ],
    },
  },
  {
    files: ["lib/**/*.ts", "tests/unit/**/*.ts", "tests/pbt/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@playwright/test",
              message:
                "Domain libraries, unit tests, and PBT tests must not import @playwright/test.",
            },
          ],
        },
      ],
    },
  },
]);

export default eslintConfig;
