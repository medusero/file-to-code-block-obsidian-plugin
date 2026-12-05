import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { extractPrismLanguages } from "../src/prismLanguages.ts";

interface ExtractPrismLanguagesCase {
    description: string;
    prism: unknown;
    expected: string[] | undefined;
}

const cases: ExtractPrismLanguagesCase[] = [
    {
        description: "undefined for undefined",
        prism: undefined,
        expected: undefined,
    },
    {
        description: "undefined for null",
        prism: null,
        expected: undefined,
    },
    {
        description: "undefined when prism is not an object",
        prism: "foo",
        expected: undefined,
    },
    {
        description: "undefined when prism has no language property",
        prism: {},
        expected: undefined,
    },
    {
        description: "undefined when languages is null",
        prism: { languages: null },
        expected: undefined,
    },
    {
        description: "undefined when languages is a string",
        prism: { languages: "bash" },
        expected: undefined,
    },
    {
        description: "undefined when languages is an array",
        prism: { languages: [{}] },
        expected: undefined,
    },
    {
        description: "undefined when languages is empty",
        prism: { languages: {} },
        expected: undefined,
    },
    {
        description: "undefined when languages only has functions",
        prism: { languages: { extend() {} } },
        expected: undefined,
    },
    {
        description: "the language names when every value is an object",
        prism: { languages: { bash: {}, sh: {} } },
        expected: ["bash", "sh"],
    },
    {
        description: "only the language names, ignoring functions",
        prism: {
            languages: { bash: {}, extend() {}, insertBefore() {}, DFS() {} },
        },
        expected: ["bash"],
    },
    {
        description: "only the language names, ignoring arrays",
        prism: {
            languages: { bash: {}, list: [] },
        },
        expected: ["bash"],
    },
    {
        description:
            "only the language names, ignoring values that are not objects",
        prism: { languages: { bash: {}, broken: null } },
        expected: ["bash"],
    },
];

describe("extractPrismLanguages", () => {
    for (const { description, prism, expected } of cases) {
        it(`returns ${description}`, () => {
            const result = extractPrismLanguages(prism);
            assert.deepStrictEqual(result, expected);
        });
    }
});
