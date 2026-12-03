// ESLint: finds likely mistakes without running the code (npm run lint).
// Expo's recommended rules, incl. React hooks rules. https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*", ".expo/*", "android/*", "ios/*"],
  },
]);
