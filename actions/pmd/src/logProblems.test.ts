import { EOL } from "node:os";
import { describe, expect, jest, test } from "@jest/globals";
import { logProblems } from "./logProblems.js";
describe("Test action/logProblems", function () {
  test("Simple logging", () => {
    const previousExitCode = process.exitCode;
    const log = jest.spyOn(process.stdout, "write");
    const problem = {
      file: "org/openstreetmap/josm/actions/JoinAreasAction.java",
      startColumn: 23,
      endColumn: 26,
      startLine: 1349,
      endLine: 1349,
      title: "Best Practices/UnusedLocalVariable",
      info: "https://pmd.github.io/pmd-6.53.0/pmd_rules_java_bestpractices.html#unusedlocalvariable",
    };
    try {
      logProblems([problem]);
      expect(log).toHaveBeenCalledTimes(2);
      expect(log).toHaveBeenNthCalledWith(
        1,
        "::error title=Best Practices/UnusedLocalVariable,file=org/openstreetmap/josm/actions/JoinAreasAction.java,line=1349,endLine=1349,col=23,endColumn=26::https://pmd.github.io/pmd-6.53.0/pmd_rules_java_bestpractices.html#unusedlocalvariable" +
          EOL,
      );
      expect(log).toHaveBeenNthCalledWith(
        2,
        "::error::There was 1 problem." + EOL,
      );
    } finally {
      log.mockRestore();
      process.exitCode = previousExitCode;
    }
  });
});
