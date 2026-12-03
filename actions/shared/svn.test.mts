import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import type { ExecOptions, ExecOutput } from "@actions/exec";

const timeout: ExecOutput = {
  exitCode: 1,
  stdout: "",
  stderr:
    "svn: E170013: Unable to connect to a repository at URL\n" +
    "svn: E000110: Error running context: Connection timed out\n",
};
const args = ["checkout", "https://example.org/repository", "josm"];
const svn = mock.fn(
  async (_file: string, _args: string[], _options: ExecOptions) => timeout,
);
const sleep = mock.fn(async (_delay: number) => {});
mock.module("@actions/exec", { exports: { getExecOutput: svn } });
mock.module("@actions/core", { exports: { warning: () => {} } });
mock.module("node:timers/promises", { exports: { setTimeout: sleep } });

const { runSvn } = await import("./svn.ts");

afterEach(() => {
  svn.mock.resetCalls();
  sleep.mock.resetCalls();
});

test("retries a connection timeout and returns only successful output", async () => {
  const success = {
    exitCode: 0,
    stdout: "Checked out revision 19044.",
    stderr: "",
  };
  svn.mock.mockImplementationOnce(async () => timeout, 0);
  svn.mock.mockImplementationOnce(async () => success, 1);

  assert.deepEqual(await runSvn(args, { cwd: "workspace" }), success);
  assert.equal(svn.mock.callCount(), 2);
  assert.deepEqual(sleep.mock.calls.map((call) => call.arguments[0]), [2000]);
  const [file, command, options] = svn.mock.calls[1].arguments;
  assert.equal(file, "svn");
  assert.deepEqual(command, args);
  assert.equal(options.cwd, "workspace");
  assert.equal(options.ignoreReturnCode, true);
});

test("stops after three failed attempts", async () => {
  await assert.rejects(runSvn(args), /svn checkout exited with code 1/);
  assert.equal(svn.mock.callCount(), 3);
  assert.deepEqual(sleep.mock.calls.map((call) => call.arguments[0]), [2000, 5000]);
});

test("fails immediately for a missing repository", async () => {
  svn.mock.mockImplementationOnce(async () => ({
    ...timeout,
    stderr:
      "svn: E170013: Unable to connect to a repository at URL\n" +
      "svn: E160013: Repository path not found\n",
  }));

  await assert.rejects(runSvn(args), /svn checkout exited with code 1/);
  assert.equal(svn.mock.callCount(), 1);
  assert.equal(sleep.mock.callCount(), 0);
});
