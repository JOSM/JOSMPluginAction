import { group, setFailed, setOutput } from "@actions/core";
import { runSvn } from "../../shared/svn.js";
import { join } from "path";

async function cloneCoreSubRepos(
  directory: string,
  depth: string | null,
): Promise<void> {
  const output = await runSvn(["propget", "svn:externals", directory]);
  const promises: ReturnType<typeof runSvn>[] = [];
  for (const line of output.stdout.split("\n")) {
    if (line.includes("core")) {
      const parts = line.split(" ");
      const repo = parts[0];
      const dir = join(directory, parts[1]);
      const args: string[] = ["checkout"];
      if (depth != null) {
        args.push(`--depth=${depth}`);
      }
      args.push(repo);
      args.push(dir);
      promises.push(runSvn(args));
    }
  }
  await Promise.all(promises);
}

async function cloneJosmFiles(directory: string): Promise<void> {
  await runSvn([
    "checkout",
    "--depth=immediates",
    "https://josm.openstreetmap.de/osmsvn/applications/editors/josm",
    join(directory, "josm"),
  ]);
  await runSvn([
    "update",
    "--set-depth=immediates",
    join(directory, "josm", "core"),
  ]);
  await runSvn([
    "update",
    "--set-depth=immediates",
    join(directory, "josm", "plugins"),
  ]);
  for (const dir of [
    "00_core_test_config",
    "00_core_test_lib",
    "00_core_tools",
    "00_tools",
  ]) {
    await runSvn([
      "update",
      "--set-depth=infinity",
      "--accept=theirs-full",
      join(directory, "josm", "plugins", dir),
    ]);
  }
  await runSvn([
    "update",
    "--set-depth=infinity",
    "--accept=theirs-full",
    join(directory, "josm", "i18n"),
  ]);
  await cloneCoreSubRepos(join(directory, "josm"), "empty");
  await runSvn([
    "update",
    "--set-depth=empty",
    join(directory, "josm", "core", "nodist"),
  ]);
  await runSvn([
    "update",
    join(directory, "josm", "core", "ivy.xml"),
    join(directory, "josm", "core", "ivysettings.xml"),
    join(directory, "josm", "core", "pom.xml"),
    join(directory, "josm", "core", "nodist", "pom.xml"),
  ]);
  await cloneCoreSubRepos(join(directory, "josm", "plugins"), null);
}

async function run(): Promise<void> {
  await group("Clone JOSM files", async () => {
    await cloneJosmFiles(".");
  });
  setOutput("plugin-dir", join("josm", "plugins"));
}

run().catch((err) => {
  setFailed(err);
});
