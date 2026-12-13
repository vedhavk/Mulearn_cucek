import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const { FlatCompat } = createRequire(import.meta.url)("@eslint/eslintrc");
const compat = new FlatCompat({ baseDirectory: fileURLToPath(new URL(".", import.meta.url)) });
const config = [{ ignores: [".next/**", ".next-dev/**", "next-env.d.ts"] }, ...compat.extends("next/core-web-vitals", "next/typescript")];
export default config;
