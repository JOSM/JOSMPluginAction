import { getInput, error } from "@actions/core";
import { downloadAntTool } from "./ant-setup.js";

async function run(): Promise<string> {
  let version = getInput("ant-version");
  if (version == null || version.trim() === "") {
    version = "1.10.18";
  }
  return await downloadAntTool(version);
}

run().catch((err) => {
  error(err);
});
