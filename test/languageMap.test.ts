import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { detectLanguage } from "../src/languageMap.ts";

interface LanguageMapCase {
    description: string;
    fileName: string;
    customLanguageMap?: Record<string, string>;
    expected: string | undefined;
}

const cases: LanguageMapCase[] = [
    {
        description:
            "the correct language code for an extension that is in the list",
        fileName: "compose.json",
        expected: "json",
    },
    {
        description: "undefined for an extension that is not in the list",
        fileName: "README.md",
        expected: undefined,
    },
    {
        description: "'yaml' for a '*.yml' file",
        fileName: "compose.yml",
        expected: "yaml",
    },
    {
        description: "'yaml' for a '*.yaml' file",
        fileName: "compose.yaml",
        expected: "yaml",
    },
    {
        description: "'bash' for a '.zshrc' file",
        fileName: ".zshrc",
        expected: "bash",
    },
    {
        description:
            "the custom language code for an extension in the custom map",
        fileName: "config.kdl",
        customLanguageMap: { "*.kdl": "kdl" },
        expected: "kdl",
    },
    {
        description: "the custom language code over the known files list",
        fileName: ".zshrc",
        customLanguageMap: { ".zshrc": "ts" },
        expected: "ts",
    },
    {
        description: "the custom language code over the known extensions list",
        fileName: "config.json",
        customLanguageMap: { "*.json": "jsonc" },
        expected: "jsonc",
    },
    {
        description:
            "the custom language code for the exact filename over a custom pattern",
        fileName: ".zshrc",
        customLanguageMap: { ".zshrc": "zsh", "*.zshrc": "x" },
        expected: "zsh",
    },
    {
        description:
            "the custom language code for the custom pattern over a known filename",
        fileName: ".zshrc",
        customLanguageMap: { "*.zshrc": "x" },
        expected: "x",
    },
    {
        description:
            "undefined for a filename without an extension, even if it matches a custom extension",
        fileName: "kdl",
        customLanguageMap: { "*.kdl": "kdl" },
        expected: undefined,
    },
    {
        description:
            "undefined for a filename that is a known extension without a dot",
        fileName: "yaml",
        expected: undefined,
    },
    {
        description:
            "undefined for 'toString', a method name from Object.prototype",
        fileName: "toString",
        expected: undefined,
    },
    {
        description:
            "undefined for 'valueOf', a method name from Object.prototype",
        fileName: "valueOf",
        expected: undefined,
    },
    {
        description:
            "undefined for 'hasOwnProperty', a method name from Object.prototype",
        fileName: "hasOwnProperty",
        expected: undefined,
    },
    {
        description:
            "undefined when the extension matches a method name from Object.prototype",
        fileName: "notas.toString",
        expected: undefined,
    },
];

describe("detectLanguage", () => {
    for (const {
        description,
        fileName,
        customLanguageMap,
        expected,
    } of cases) {
        it(`returns ${description}`, () => {
            const result = detectLanguage(fileName, customLanguageMap);
            assert.strictEqual(result, expected);
        });
    }
});
