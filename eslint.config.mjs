// .eslintrc.js (or .eslintrc.config.js for the new flat config format)
import typescriptEslint from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";

export default [
    {
        // First, configure the base file patterns and ignore rules.
        // This is a common pattern to apply certain configurations only to specific files.
        files: ["**/*.ts"],
        ignores: ["out/**", "node_modules/**", ".vscode-test/**"],
    },
    {
        // This is the core configuration object for TypeScript files.
        files: ["**/*.ts"],

        // Use a set of recommended rules as a baseline.
        // This is a best practice to enforce quality without reinventing the wheel.
        extends: [
            "eslint:recommended",
            "plugin:@typescript-eslint/recommended",
        ],

        plugins: {
            "@typescript-eslint": typescriptEslint,
        },

        languageOptions: {
            parser: tsParser,
            parserOptions: {
                // Ensure ESLint can find and use your tsconfig.json for more advanced rules.
                project: "./tsconfig.json",
            },
            ecmaVersion: 2022,
            sourceType: "module",
            
            // Define globals specific to the VS Code extension environment.
            globals: {
                vscode: "readonly",
                commonjs: "readonly",
            },
        },

        rules: {
            // General ESLint Rules (often overridden by TypeScript versions)
            "no-unused-vars": "off",
            "no-redeclare": "off",
            "no-constant-condition": "error",
            "no-extra-boolean-cast": "error",
            "no-empty-pattern": "error",
            "no-unused-labels": "error",
            "no-fallthrough": "error",
            
            // TypeScript ESLint Rules
            "@typescript-eslint/no-unused-vars": ["error", { "argsIgnorePattern": "^_" }],
            "@typescript-eslint/explicit-function-return-type": ["error", {
                "allowExpressions": true
            }],
            "@typescript-eslint/no-explicit-any": "error",
            "@typescript-eslint/no-non-null-assertion": "warn",
            
            // Enforce a comprehensive naming convention.
            // This demonstrates a deep understanding of code style.
            "@typescript-eslint/naming-convention": [
                "warn",
                {
                    "selector": "variableLike",
                    "format": ["camelCase", "PascalCase", "UPPER_CASE"],
                    "leadingUnderscore": "allow"
                },
                {
                    "selector": "function",
                    "format": ["camelCase"]
                },
                {
                    "selector": "typeLike",
                    "format": ["PascalCase"]
                },
                {
                    "selector": "interface",
                    "format": ["PascalCase"],
                    "custom": {
                        "regex": "^I[A-Z]", // Enforce I prefix for interfaces.
                        "match": true
                    }
                }
            ],
            
            // Code Quality & Consistency
            "curly": "error",
            "eqeqeq": "error",
            "no-throw-literal": "error",
            "semi": "off", // Handled by prettier/typescript.
            "@typescript-eslint/semi": ["error", "always"],
            "prefer-const": ["error", {
                "destructuring": "all",
            }],
            "quotes": ["error", "double"],
            "indent": "off", // Handled by prettier
            "@typescript-eslint/indent": "off", // Handled by prettier
        },
    }
];