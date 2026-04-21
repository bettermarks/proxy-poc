module.exports = {
  roots: ["<rootDir>"],
  testMatch: ["**/*.test.ts"],
  moduleFileExtensions: ["ts", "js"],
  transform: {
    "^.+\\.(t|j)sx?$": "@swc/jest",
  },
};
