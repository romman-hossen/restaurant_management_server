// Says which setting is missing, so a forgotten one is easy to find.
export const missingEnv = () =>
  ["MONGO_URI", "BETTER_AUTH_URL"].filter((name) => !process.env[name]);
