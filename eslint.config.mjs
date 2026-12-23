import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";
const config = [...next, ...ts,
  { rules: { "@typescript-eslint/no-unused-vars": ["warn", { varsIgnorePattern: "^_", argsIgnorePattern: "^_" }] } },
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts", "data/**", "scripts/*.cjs", "test-results/**", "playwright-report/**"] }];
export default config;
