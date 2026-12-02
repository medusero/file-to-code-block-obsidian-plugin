export function countLines(content: string): number {
    const lines = content.split("\n");
    if (lines[lines.length - 1] === "") {
        lines.pop();
    }

    return lines.length;
}
