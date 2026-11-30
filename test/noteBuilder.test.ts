import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildCodeBlock, computeFence } from "../src/noteBuilder.ts";

interface ComputeFenceCase {
    description: string;
    content: string;
    expected: string;
}

interface BuildCodeBlockCase {
    description: string;
    content: string;
    language: string | undefined;
    expected: string;
}

const computeFenceCases: ComputeFenceCase[] = [
    {
        description: "a fence of three backticks when the content has none",
        content: "content with no backticks",
        expected: "```",
    },
    {
        description: "a fence of four backticks when the content has three",
        content: "content with ```3``` backticks",
        expected: "````",
    },
    {
        description:
            "a fence one backtick longer than the longest run in the content",
        content: "content with ``2`` and ````4```` backticks",
        expected: "`````",
    },
];

const contentText = "Sample content";
const backticks = "```";

const buildCodeBlockCases: BuildCodeBlockCase[] = [
    {
        description: "the code block without the trailing newline",
        content: `${contentText}\n`,
        language: "",
        expected: `${backticks}\n${contentText}\n${backticks}`,
    },
    {
        description:
            "the code block unchanged when there is no trailing newline",
        content: `${contentText}`,
        language: "",
        expected: `${backticks}\n${contentText}\n${backticks}`,
    },
    {
        description: "the code block keeping the leading newline",
        content: `\n${contentText}`,
        language: "",
        expected: `${backticks}\n\n${contentText}\n${backticks}`,
    },
    {
        description: "the code block with the language after the opening fence",
        content: `${contentText}`,
        language: "ts",
        expected: `${backticks}ts\n${contentText}\n${backticks}`,
    },
    {
        description: "the code block without a language when it is undefined",
        content: `${contentText}`,
        language: undefined,
        expected: `${backticks}\n${contentText}\n${backticks}`,
    },
];

describe("computeFence", () => {
    for (const { description, content, expected } of computeFenceCases) {
        it(`returns ${description}`, () => {
            const result = computeFence(content);
            assert.strictEqual(result, expected);
        });
    }
});
describe("buildCodeBlock", () => {
    for (const {
        description,
        content,
        language,
        expected,
    } of buildCodeBlockCases) {
        it(`returns ${description}`, () => {
            const result = buildCodeBlock(content, language);
            assert.strictEqual(result, expected);
        });
    }
});
