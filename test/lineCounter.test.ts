import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { countLines } from "../src/lineCounter.ts";

interface CountLinesCase {
    description: string;
    content: string;
    expected: number;
}

const cases: CountLinesCase[] = [
    {
        description: "two lines when the text ends with a newline",
        content: "a\nb\n",
        expected: 2,
    },
    {
        description: "two lines when the text does not end with a newline",
        content: "a\nb",
        expected: 2,
    },
    {
        description: "one line for a single newline",
        content: "\n",
        expected: 1,
    },
    {
        description: "no lines when there is no text or newlines",
        content: "",
        expected: 0,
    },
    {
        description: "two lines for two newlines",
        content: "\n\n",
        expected: 2,
    },
    {
        description: "two lines for one line of text and two newlines",
        content: "a\n\n",
        expected: 2,
    },
    {
        description:
            "three lines when there is an empty line between two lines of text",
        content: "a\n\nb",
        expected: 3,
    },
    {
        description: "two lines for Windows line endings",
        content: "a\r\nb\r\n",
        expected: 2,
    },
];

describe("countLines", () => {
    for (const { description, content, expected } of cases) {
        it(`returns ${description}`, () => {
            const result = countLines(content);
            assert.strictEqual(result, expected);
        });
    }
});
