import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validateEntry } from "../src/entryValidator.ts";
import { err, ok } from "../src/result.ts";

interface ValidateEntryCase {
    description: string;
    key: string;
    language: string;
    existingEntries?: Record<string, string>;
    expected: ReturnType<typeof validateEntry>;
}

const cases: ValidateEntryCase[] = [
    {
        description:
            "a valid entry when the key contains neither wildcards nor dots",
        key: "Justfile",
        language: "makefile",
        expected: ok({ key: "Justfile", language: "makefile" }),
    },
    {
        description:
            "a valid entry when the key is an exact filename with multiple dots",
        key: "docker-compose.override.yml",
        language: "yml",
        expected: ok({ key: "docker-compose.override.yml", language: "yml" }),
    },
    {
        description:
            "a valid entry when there are spaces surrounding the fields",
        key: " *.sh ",
        language: " sh ",
        expected: ok({ key: "*.sh", language: "sh" }),
    },
    {
        description:
            "a valid entry when the map is empty and the key is 'toString'",
        key: "toString",
        language: "sh",
        existingEntries: {},
        expected: ok({ key: "toString", language: "sh" }),
    },
    {
        description:
            "a valid entry when the map has content but the entry is not in it",
        key: "*.zshrc",
        language: "zsh",
        existingEntries: { "*.sh": "bash" },
        expected: ok({ key: "*.zshrc", language: "zsh" }),
    },
    {
        description: "'EMPTY_FILE_NAME' when there is no filename or pattern",
        key: "  ",
        language: "sh",
        expected: err("EMPTY_FILE_NAME"),
    },
    {
        description: "'EMPTY_FILE_NAME' when both fields are empty",
        key: "  ",
        language: "  ",
        expected: err("EMPTY_FILE_NAME"),
    },
    {
        description: "'EMPTY_LANGUAGE' when there is no language code",
        key: "*.sh",
        language: "  ",
        expected: err("EMPTY_LANGUAGE"),
    },
    {
        description: "'INVALID_FILE_NAME' when the key includes a slash",
        key: "dir/file.sh",
        language: "sh",
        expected: err("INVALID_FILE_NAME"),
    },
    {
        description: "'INVALID_FILE_NAME' when the key includes a backslash",
        key: "dir\\file.sh",
        language: "sh",
        expected: err("INVALID_FILE_NAME"),
    },
    {
        description: "'INVALID_FILE_NAME' when the key is just a dot",
        key: ".",
        language: "sh",
        expected: err("INVALID_FILE_NAME"),
    },
    {
        description: "'INVALID_FILE_NAME' when the key is just two dots",
        key: "..",
        language: "sh",
        expected: err("INVALID_FILE_NAME"),
    },
    {
        description: "'INVALID_FILE_NAME' when the key is just a wildcard",
        key: "*",
        language: "sh",
        expected: err("INVALID_FILE_NAME"),
    },
    {
        description: "'INVALID_FILE_NAME' when the key is just two wildcards",
        key: "**",
        language: "sh",
        expected: err("INVALID_FILE_NAME"),
    },
    {
        description:
            "'INVALID_FILE_NAME' when the key includes a wildcard that is not at the beginning",
        key: "sh*",
        language: "sh",
        expected: err("INVALID_FILE_NAME"),
    },
    {
        description:
            "'INVALID_FILE_NAME' when the key has a wildcard at the end",
        key: "*.s*",
        language: "sh",
        expected: err("INVALID_FILE_NAME"),
    },
    {
        description:
            "'INVALID_FILE_NAME' when the key is a pattern without extension",
        key: "*.",
        language: "sh",
        expected: err("INVALID_FILE_NAME"),
    },
    {
        description:
            "'INVALID_FILE_NAME' when the key includes a wildcard and has more than one dot",
        key: "*.tar.gz",
        language: "gz",
        expected: err("INVALID_FILE_NAME"),
    },
    {
        description:
            "'DUPLICATE_ENTRY' when the entry is already in the dictionary",
        key: "*.zshrc",
        language: "zsh",
        existingEntries: { "*.zshrc": "zsh" },
        expected: err("DUPLICATE_ENTRY"),
    },
    {
        description:
            "'DUPLICATE_ENTRY' when the entry is already in the dictionary but the language code does not match",
        key: "*.zshrc",
        language: "zsh",
        existingEntries: { "*.zshrc": "bash" },
        expected: err("DUPLICATE_ENTRY"),
    },
    {
        description:
            "'DUPLICATE_ENTRY' when the entry is surrounded by spaces and is already in the dictionary",
        key: " *.zshrc ",
        language: " zsh ",
        existingEntries: { "*.zshrc": "zsh" },
        expected: err("DUPLICATE_ENTRY"),
    },
];

describe("validateEntry", () => {
    for (const {
        description,
        key,
        language,
        existingEntries,
        expected,
    } of cases) {
        it(`returns ${description}`, () => {
            const result = validateEntry(key, language, existingEntries);
            assert.deepStrictEqual(result, expected);
        });
    }
});
