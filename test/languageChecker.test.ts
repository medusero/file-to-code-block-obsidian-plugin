import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isKnownLanguage, KNOWN_LANGUAGES } from "../src/languageChecker.ts";

interface KnownLanguageCase {
    description: string;
    language: string;
    knownLanguages: readonly string[];
    expected: boolean;
}

const cases: KnownLanguageCase[] = [
    {
        description: "true for a match",
        language: "bash",
        knownLanguages: ["bash", "ini"],
        expected: true,
    },
    {
        description: "true for a match that is not in the first position",
        language: "ini",
        knownLanguages: ["bash", "ini"],
        expected: true,
    },
    {
        description: "true for a match, even if it is capitalized",
        language: "Bash",
        knownLanguages: ["bash", "ini"],
        expected: true,
    },
    {
        description: "true for a match, even if it is in all caps",
        language: "BASH",
        knownLanguages: ["bash", "ini"],
        expected: true,
    },
    {
        description: "true for a match, even if it is surrounded by spaces",
        language: " bash ",
        knownLanguages: ["bash", "ini"],
        expected: true,
    },
    {
        description: "false when the list is empty",
        language: "bash",
        knownLanguages: [],
        expected: false,
    },
    {
        description: "false when the language is empty",
        language: "",
        knownLanguages: ["bash", "ini"],
        expected: false,
    },
    {
        description: "false when the language only contains spaces",
        language: "  ",
        knownLanguages: ["bash", "ini"],
        expected: false,
    },
    {
        description: "false when the language is not in the list",
        language: "klingon",
        knownLanguages: ["bash", "ini"],
        expected: false,
    },
    {
        description: "false for an incomplete match",
        language: "bas",
        knownLanguages: ["bash", "ini"],
        expected: false,
    },
    {
        description: "false for a language that contains a match",
        language: "bashx",
        knownLanguages: ["bash", "ini"],
        expected: false,
    },
    {
        description: "false for a language with an inner space",
        language: "ba sh",
        knownLanguages: ["bash", "ini"],
        expected: false,
    },
];

describe("isKnownLanguage", () => {
    for (const { description, language, knownLanguages, expected } of cases) {
        it(`returns ${description}`, () => {
            const result = isKnownLanguage(language, knownLanguages);
            assert.strictEqual(result, expected);
        });
    }
});

describe("KNOWN_LANGUAGES", () => {
    for (const language of KNOWN_LANGUAGES) {
        it(`"${language}" is lowercase and has no leading or trailing spaces`, () => {
            assert.strictEqual(language, language.toLowerCase().trim());
        });
    }
});
