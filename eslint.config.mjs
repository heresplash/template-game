import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config({ ignores: ["electron/dist/**", "output/**", "release/**"] }, js.configs.recommended, ...tseslint.configs.recommended);
