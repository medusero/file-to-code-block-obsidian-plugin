import assert from "node:assert/strict";
import { homedir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { expandHomePath } from "../src/pathExpander.ts";

interface ExpandHomePathCase {
    description: string;
    inputPath: string;
    platform?: string;
    expected: string;
}

const cases: ExpandHomePathCase[] = [
    {
        description: "the home directory for a bare tilde",
        inputPath: "~",
        expected: homedir(),
    },
    {
        description: "the expanded path for a tilde-prefixed path",
        inputPath: "~/.zshrc",
        expected: join(homedir(), ".zshrc"),
    },
    {
        description: "the unchanged path when there is no tilde",
        inputPath: join(homedir(), ".zshrc"),
        expected: join(homedir(), ".zshrc"),
    },
    {
        description:
            "the unchanged path when the tilde is not followed by a separator",
        inputPath: "~something",
        expected: "~something",
    },
    {
        description: "the expanded path for a backslash after tilde on Windows",
        inputPath: "~\\.gitconfig",
        platform: "win32",
        expected: join(homedir(), "\\.gitconfig"),
    },
    {
        description: "the unchanged path for a backslash after tilde on Linux",
        inputPath: "~\\.gitconfig",
        platform: "linux",
        expected: "~\\.gitconfig",
    },
];

describe("expandHomePath", () => {
    for (const { description, inputPath, platform, expected } of cases) {
        it(`returns ${description}`, () => {
            const result = expandHomePath(inputPath, platform);
            assert.strictEqual(result, expected);
        });
    }
});
