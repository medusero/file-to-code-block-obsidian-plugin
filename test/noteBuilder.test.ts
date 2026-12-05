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

const defaultContent = "Sample content";
const defaultFence = "```";
const contentWithBackticks =
    "Sample content with ``2`` and ````4```` backticks";
const longFence = "`````";

const buildCodeBlockCases: BuildCodeBlockCase[] = [
    {
        description: "the code block without the trailing newline",
        content: `${defaultContent}\n`,
        language: "",
        expected: `${defaultFence}\n${defaultContent}\n${defaultFence}`,
    },
    {
        description: "the code block without the multiple trailing newlines",
        content: `${defaultContent}\n\n\n`,
        language: "",
        expected: `${defaultFence}\n${defaultContent}\n${defaultFence}`,
    },
    {
        description: "the code block without spaces at the end",
        content: `${defaultContent}   `,
        language: "",
        expected: `${defaultFence}\n${defaultContent}\n${defaultFence}`,
    },
    {
        description:
            "the code block unchanged when there is no trailing newline",
        content: defaultContent,
        language: "",
        expected: `${defaultFence}\n${defaultContent}\n${defaultFence}`,
    },
    {
        description: "the code block keeping the leading newline",
        content: `\n${defaultContent}`,
        language: "",
        expected: `${defaultFence}\n\n${defaultContent}\n${defaultFence}`,
    },
    {
        description: "the code block with the language after the opening fence",
        content: defaultContent,
        language: "ts",
        expected: `${defaultFence}ts\n${defaultContent}\n${defaultFence}`,
    },
    {
        description: "the code block without a language when it is undefined",
        content: defaultContent,
        language: undefined,
        expected: `${defaultFence}\n${defaultContent}\n${defaultFence}`,
    },
    {
        description:
            "the code block with a fence longer than the longest backtick run",
        content: contentWithBackticks,
        language: "",
        expected: `${longFence}\n${contentWithBackticks}\n${longFence}`,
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
