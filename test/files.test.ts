import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { isDirectoryEmpty } from "../src/core/files.js";

const temporaryDirectories: string[] = [];

afterEach(async () => {
  await Promise.all(
    temporaryDirectories.splice(0).map((dir) =>
      rm(dir, { recursive: true, force: true }),
    ),
  );
});

async function temporaryDirectory(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), "mn-rails-files-"));
  temporaryDirectories.push(dir);
  return dir;
}

describe("isDirectoryEmpty", () => {
  it("将只有隐藏文件和隐藏目录的目录视为空目录", async () => {
    const dir = await temporaryDirectory();
    await mkdir(join(dir, ".git"));
    await mkdir(join(dir, ".cache"));
    await writeFile(join(dir, ".gitignore"), "custom-rule\n");
    await writeFile(join(dir, ".DS_Store"), "");

    await expect(isDirectoryEmpty(dir)).resolves.toBe(true);
  });

  it("存在可见内容时返回非空", async () => {
    const fileDir = await temporaryDirectory();
    await writeFile(join(fileDir, "README.md"), "existing\n");
    await expect(isDirectoryEmpty(fileDir)).resolves.toBe(false);

    const dirDir = await temporaryDirectory();
    await mkdir(join(dirDir, "src"));
    await expect(isDirectoryEmpty(dirDir)).resolves.toBe(false);
  });
});
