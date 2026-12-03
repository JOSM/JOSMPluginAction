import { spawnSync } from "node:child_process";
import { equal, match } from "node:assert/strict";
import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

test("the packaged Checkstyle action runs without workspace dependencies", (t) => {
  const directory = mkdtempSync(join(tmpdir(), "checkstyle-bundle-"));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  cpSync(new URL("../dist/", import.meta.url), directory, { recursive: true });
  const report = join(directory, "checkstyle.xml");
  writeFileSync(join(directory, "Example.java"), "");
  writeFileSync(
    report,
    '<checkstyle><file name="Example.java"><error line="3" column="1" ' +
      'severity="error" message="Example violation" source="ExampleCheck"/>' +
      "</file></checkstyle>",
  );

  const result = spawnSync(process.execPath, [join(directory, "index.js")], {
    cwd: directory,
    encoding: "utf8",
    env: { ...process.env, INPUT_FILE: report },
  });

  if (result.error) throw result.error;
  equal(result.status, 1, result.stderr);
  match(result.stdout, /::error .*Example violation/, result.stderr);
  match(result.stdout, /There was 1 problem/);
});
