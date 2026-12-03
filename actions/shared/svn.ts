import { warning } from "@actions/core";
import { getExecOutput, type ExecOptions } from "@actions/exec";
import { setTimeout } from "node:timers/promises";

const retryDelays = [2000, 5000];

// SVN uses E170013 for both connection failures and permanent repository errors.
// Match the underlying transport diagnostic instead of retrying E170013 alone.
const transientError =
  /^svn: E\d+: .*\b(?:connection timed out|operation timed out|connection reset by peer|temporary failure in name resolution|HTTP(?: status)? (?:502|503|504))\b/im;

export async function runSvn(args: string[], options: ExecOptions = {}) {
  for (let attempt = 0; ; attempt++) {
    const result = await getExecOutput("svn", args, {
      ...options,
      env: { ...process.env, ...options.env, LC_ALL: "C" },
      ignoreReturnCode: true,
    });
    if (result.exitCode === 0) {
      return result;
    }

    const delay = retryDelays[attempt];
    if (delay === undefined || !transientError.test(result.stderr)) {
      throw new Error(`svn ${args[0]} exited with code ${result.exitCode}`);
    }

    warning(`svn ${args[0]} hit a temporary network error; retrying in ${delay / 1000}s`);
    await setTimeout(delay);
  }
}
