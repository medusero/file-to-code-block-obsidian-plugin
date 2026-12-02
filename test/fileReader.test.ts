import assert from "node:assert/strict";
import { chmod, mkdir, rm, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";
import { readTextFile, type FileReadError } from "../src/fileReader.ts";
import { err, type Failure } from "../src/result.ts";

interface FileReadCase {
    description: string;
    fileName: string;
    expected: Failure<FileReadError>;
}

const folder = import.meta.dirname;
const smallFileName = "small-file.txt";
const largeFileName = "large-file.txt";
const noPermissionsFileName = "no-permission-file.txt";
const noFileName = "no=file.txt";
const manyLinesFileName = "many-lines-file.txt";
const dirName = "not-file";

describe("readTextFile", () => {
    before(async () => {
        await writeFile(
            join(folder, smallFileName),
            Buffer.alloc(1 * 1024 * 1024),
        );
        await writeFile(
            join(folder, largeFileName),
            Buffer.alloc(2 * 1024 * 1024),
        );
        await writeFile(join(folder, noPermissionsFileName), "test");
        await chmod(join(folder, noPermissionsFileName), 0o000);
        await writeFile(join(folder, manyLinesFileName), "Line\n".repeat(1001));
        await mkdir(join(folder, dirName));
    });

    after(async () => {
        await unlink(join(folder, smallFileName)).catch((e) => {
            console.error(e);
        });
        await unlink(join(folder, largeFileName)).catch((e) => {
            console.error(e);
        });
        await chmod(join(folder, noPermissionsFileName), 0o644);
        await unlink(join(folder, noPermissionsFileName)).catch((e) => {
            console.error(e);
        });
        await unlink(join(folder, manyLinesFileName)).catch((e) => {
            console.error(e);
        });
        await rm(join(folder, dirName), { recursive: true }).catch((e) => {
            console.error(e);
        });
    });

    const cases: FileReadCase[] = [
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
            description: "'TOO_MANY_LINES' when the file has too many lines",
            fileName: manyLinesFileName,
            expected: err("TOO_MANY_LINES"),
        },
        {
            description: "'UNKNOWN_ERROR' when the path is a directory",
            fileName: dirName,
            expected: err("UNKNOWN_ERROR"),
        },
    ];

    for (const { description, fileName, expected } of cases) {
        it(`returns ${description}`, async () => {
            const filePath = join(folder, fileName);
            const result = await readTextFile(filePath);
            assert.deepStrictEqual(result, expected);
        });
    }

    it("returns ok when the file is smaller than 2MB", async () => {
        const result = await readTextFile(join(folder, smallFileName));
        assert.equal(result.ok, true);
    });
});
