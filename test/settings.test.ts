import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
    DEFAULT_SETTINGS,
    parseSettings,
    type PluginSettings,
} from "../src/settings.ts";

interface ParseSettingsCase {
    description: string;
    raw: unknown;
    expected: PluginSettings;
}

const cases: ParseSettingsCase[] = [
    {
        description: "default values for undefined",
        raw: undefined,
        expected: { customLanguageMap: {} },
    },
    {
        description: "default values for null",
        raw: null,
        expected: { customLanguageMap: {} },
    },
    {
        description: "default values for an array",
        raw: ["a", "b"],
        expected: { customLanguageMap: {} },
    },
    {
        description: "default values for a number",
        raw: 42,
        expected: { customLanguageMap: {} },
    },
    {
        description: "default values for a string",
        raw: "foo",
        expected: { customLanguageMap: {} },
    },
    {
        description: "default values when the object has no customLanguageMap",
        raw: { 3: 14 },
        expected: { customLanguageMap: {} },
    },
    {
        description: "the custom language map when every entry is a string",
        raw: { customLanguageMap: { uno: "uno", dos: "dos" } },
        expected: { customLanguageMap: { uno: "uno", dos: "dos" } },
    },
    {
        description: "default values when customLanguageMap is not an object",
        raw: { customLanguageMap: "foo" },
        expected: { customLanguageMap: {} },
    },
    {
        description: "default values when customLanguageMap is an array",
        raw: { customLanguageMap: ["a", "b"] },
        expected: { customLanguageMap: {} },
    },
    {
        description: "only the string entries when a value is an object",
        raw: { customLanguageMap: { uno: "a", dos: { 2: "b" } } },
        expected: { customLanguageMap: { uno: "a" } },
    },
    {
        description: "only the string entries when a value is a number",
        raw: { customLanguageMap: { uno: 1, dos: "dos" } },
        expected: { customLanguageMap: { dos: "dos" } },
    },
];

describe("parseSettings", () => {
    for (const { description, raw, expected } of cases) {
        it(`returns ${description}`, () => {
            const result = parseSettings(raw);
            assert.deepStrictEqual(result, expected);
        });
    }
    it("returns a fresh custom language map, not the shared default", () => {
        assert.notStrictEqual(
            parseSettings(undefined).customLanguageMap,
            DEFAULT_SETTINGS.customLanguageMap,
        );
    });
});
