module.exports = {
  testEnvironment: "node",
  verbose: true,
  // roots: ["<rootDir>/tests"],
  testMatch: ["**/*.test.js"],
  collectCoverage: true,
  coverageDirectory: "coverage",
  coveragePathIgnorePatterns: [
    "/node_modules/",
  ],
  collectCoverageFrom: [
    "src/**/*.js"
  ],
  roots: [
    "<rootDir>/tests",
    "<rootDir>/src"
  ],
  // testRegex: "((\\.|/*.)(test))\\.js?$",
  moduleFileExtensions: [
    "ts",
    "tsx",
    "js",
    "jsx",
    "json",
    "node"
  ]
};