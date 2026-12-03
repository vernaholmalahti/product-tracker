// ESLint: finds likely mistakes without running the code (npm run lint).
// Expo's recommended rules, incl. React hooks rules. https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

// Layers (clean architecture): presentation (app/, components/, hooks/, admin/) → data → domain.
// Imports may only point inward, so the business rules in domain/ stay plain, testable TypeScript.
const presentation = ["@/app/*", "@/components/*", "@/hooks/*", "@/admin/*", "@/theme"];

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*", ".expo/*", "android/*", "ios/*"],
  },
  {
    files: ["src/domain/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/data/*", ...presentation, "react", "react-native", "@react-native-async-storage/*", "expo*"],
              message: "domain/ holds plain rules: no React, storage, network or UI. Pass outside things in through an interface.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/data/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [{ group: presentation, message: "data/ must not depend on screens, components or hooks." }] },
      ],
    },
  },
]);
