import assert from "node:assert/strict";
import { chmod, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";
import { readTextFile, type FileReadError } from "../src/fileReader.ts";
import { err, ok, type Failure } from "../src/result.ts";

interface FileReadErrorCase {
    description: string;
    fileName: string;
    expected: Failure<FileReadError>;
}

interface FileReadOkCase {
    description: string;
    fileName: string;
}

let folder = "";
const smallFileName = "small-file.txt";
const largeFileName = "large-file.txt";
const limitSizeFileName = "limit-size-file.txt";
const noPermissionsFileName = "no-permission-file.txt";
const noFileName = "no=file.txt";
const manyLinesFileName = "many-lines-file.txt";
const manyLinesNoNewlineFileName = "many-lines-no-newline-file.txt";
const maxLinesFileName = "max-lines-file.txt";
const maxLinesNoNewlineFileName = "max-lines-no-newline-file.txt";
const contentFileName = "content-file.txt";
const fileContent = "file content";
const dirName = "not-file";

describe("readTextFile", () => {
    before(async () => {
        folder = await mkdtemp(join(tmpdir(), "ftcb-test-"));
        await writeFile(
            join(folder, smallFileName),
            Buffer.alloc(1 * 1024 * 1024),
        );
        await writeFile(
            join(folder, largeFileName),
            Buffer.alloc(2 * 1024 * 1024),
        );
        await writeFile(
            join(folder, limitSizeFileName),
            Buffer.alloc(2 * 1024 * 1024 - 1),
        );
        await writeFile(join(folder, noPermissionsFileName), "test");
        await chmod(join(folder, noPermissionsFileName), 0o000);
        await writeFile(join(folder, manyLinesFileName), "Line\n".repeat(1001));
        await writeFile(join(folder, maxLinesFileName), "Line\n".repeat(1000));
        await writeFile(
            join(folder, manyLinesNoNewlineFileName),
            "Line\n".repeat(1000) + "Line",
        );
        await writeFile(
            join(folder, maxLinesNoNewlineFileName),
            "Line\n".repeat(999) + "Line",
        );
        await writeFile(join(folder, contentFileName), fileContent);
        await mkdir(join(folder, dirName));
    });

    after(async () => {
        if (folder) {
            await rm(folder, { recursive: true }).catch((e) => {
                console.error(e);
            });
        }
    });

    const errorCases: FileReadErrorCase[] = [
        {
            description: "'FILE_TOO_LARGE' when the file equals or exceeds 2MB",
            fileName: largeFileName,
            expected: err("FILE_TOO_LARGE"),
        },
        {
            description: "'PERMISSION_DENIED' when the file is not readable",
            fileName: noPermissionsFileName,
            expected: err("PERMISSION_DENIED"),
        },
        {
            description: "'FILE_NOT_FOUND' when the file is missing",
            fileName: noFileName,
            expected: err("FILE_NOT_FOUND"),
        },
        {
            description: "'TOO_MANY_LINES' when the file has 1001 lines",
            fileName: manyLinesFileName,
            expected: err("TOO_MANY_LINES"),
        },
        {
            description:
                "'TOO_MANY_LINES' when the file has 1001 lines without a trailing newline",
            fileName: manyLinesNoNewlineFileName,
            expected: err("TOO_MANY_LINES"),
        },
        {
            description: "'UNKNOWN_ERROR' when the path is a directory",
            fileName: dirName,
            expected: err("UNKNOWN_ERROR"),
        },
    ];

    const okCases: FileReadOkCase[] = [
        {
            description: "when the file is smaller than 2MB",
            fileName: smallFileName,
        },
        {
            description: "when the file is 1 byte smaller than 2MB",
            fileName: limitSizeFileName,
        },
        {
            description:
                "when the file has exactly 1000 lines with a trailing newline",
            fileName: maxLinesFileName,
        },
        {
            description:
                "when the file has exactly 1000 lines without a trailing newline",
            fileName: maxLinesNoNewlineFileName,
        },
    ];

    describe("error cases", () => {
        for (const { description, fileName, expected } of errorCases) {
            it(`returns ${description}`, async () => {
                const filePath = join(folder, fileName);
                const result = await readTextFile(filePath);
                assert.deepStrictEqual(result, expected);
            });
        }
    });

    describe("ok cases", () => {
        for (const { description, fileName } of okCases) {
            it(`returns ok ${description}`, async () => {
                const filePath = join(folder, fileName);
                const result = await readTextFile(filePath);
                assert.equal(result.ok, true);
            });
        }

        it("returns ok with the file content when the file is readable", async () => {
            const filePath = join(folder, contentFileName);
            const result = await readTextFile(filePath);
            assert.deepStrictEqual(result, ok(fileContent));
        });
    });
});
