import { tmpdir } from "os";
import {
  describe,
  expect,
  test,
  beforeEach,
  afterEach,
  beforeAll,
} from "@jest/globals";
import { downloadAntTool } from "./ant-setup.js";
import { join, delimiter } from "path";
import { mkdirP, rmRF } from "@actions/io";
import { existsSync } from "fs";

describe("test downloadTool", () => {
  const tempDir = join(tmpdir(), "runner");
  process.env.RUNNER_TEMP = join(tempDir, "temp");
  process.env.RUNNER_TOOL_CACHE = join(tempDir, "cache");
  const originalPath = process.env.PATH;
  beforeAll(async () => {
    await mkdirP(tempDir);
  });
  afterEach(async () => {
    await rmRF(tempDir);
  });
  beforeEach(async () => {
    await mkdirP(tempDir);
    if (process.env.RUNNER_TEMP != null) {
      await mkdirP(process.env.RUNNER_TEMP);
    }
    if (process.env.RUNNER_TOOL_CACHE != null) {
      await mkdirP(process.env.RUNNER_TOOL_CACHE);
    }
  });

  afterEach(async () => {
    if (existsSync(tempDir)) {
      await rmRF(tempDir);
    }
  });

  test("1.10.18", async () => {
    await downloadAntTool("1.10.18");
    const expectedAddition = join(
      tempDir,
      "cache",
      "apache-ant",
      "1.10.18",
      process.arch,
      "bin",
    );
    try {
      expect(process.env.PATH?.split(delimiter)).toContain(expectedAddition);
    } finally {
      if (originalPath === undefined) {
        delete process.env.PATH;
      } else {
        process.env.PATH = originalPath;
      }
      await rmRF("1.10.18");
    }
  }, 15_000);
});
