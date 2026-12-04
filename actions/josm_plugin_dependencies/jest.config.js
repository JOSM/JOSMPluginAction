/*
 * For a detailed explanation regarding each configuration property, visit:
 * https://jestjs.io/docs/configuration
 */
import { createDefaultEsmPreset } from "ts-jest";

const tsJestEsmPreset = createDefaultEsmPreset();
/** @type {import("jest").Config} **/
export default {
  testEnvironment: "node",
  ...tsJestEsmPreset,
  clearMocks: true,
  collectCoverage: true,
  coverageDirectory: "./coverage",
  moduleNameMapper: {
    "^(\\.{1,2}/.*)\\.js$": "$1",
  },
  transformIgnorePatterns: ["node_modules/(?!(node-fetch))"]
};