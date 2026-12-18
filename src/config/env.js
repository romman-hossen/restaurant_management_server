// Says which setting is missing, so a forgotten one is easy to find.
export const missingEnv = () =>
  ["MONGO_URI", "JWT_SECRET"].filter((name) => !process.env[name]);
