import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sanitizePath } from "../src/pathSanitizer.ts";

interface SanitizePathCase {
    description: string;
    value: string;
    expected: string;
}

const cases: SanitizePathCase[] = [
    {
        description: "the path unchanged when it has no quotes",
        value: "ruta/de/ejemplo",
        expected: "ruta/de/ejemplo",
    },
    {
        description:
            "the path without quotes when it is wrapped in double quotes",
        value: '"ruta/de/ejemplo"',
        expected: "ruta/de/ejemplo",
    },
    {
        description:
            "the path without quotes when it is wrapped in single quotes",
        value: "'ruta/de/ejemplo'",
        expected: "ruta/de/ejemplo",
    },
    {
        description:
            "the path without quotes when it starts with a double quote and ends with a single quote",
        value: "\"ruta/de/ejemplo'",
        expected: "ruta/de/ejemplo",
    },
    {
        description:
            "the path without quotes when it only has a leading double quote",
        value: '"ruta/de/ejemplo',
        expected: "ruta/de/ejemplo",
    },
    {
        description:
            "the path without quotes or spaces when it is wrapped in double quotes and it is surrounded by spaces",
        value: '" ruta/de/ejemplo "',
        expected: "ruta/de/ejemplo",
    },
    {
        description:
            "the path without quotes or spaces when it only has a leading double quote and it is surrounded by spaces",
        value: '" ruta/de/ejemplo ',
        expected: "ruta/de/ejemplo",
    },
    {
        description: "the path unchanged when it contains an apostrophe",
        value: "ruta/de/e'jemplo",
        expected: "ruta/de/e'jemplo",
    },
];

describe("sanitizePath", () => {
    for (const { description, value, expected } of cases) {
        it(`returns ${description}`, () => {
            const result = sanitizePath(value);
            assert.strictEqual(result, expected);
        });
    }
});
