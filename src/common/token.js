import { createRemoteJWKSet, jwtVerify } from "jose-cjs";
import { AppError } from "./index.js";

// The website (Better Auth) signs the tokens with a private key. Here we only
// need its public keys, so this server holds no login secret at all.
let keys;

// These mean the token itself is bad. Anything else: the website did not answer.
const BAD_TOKEN =
  /^ERR_(JWT|JWS|JOSE_ALG|JOSE_NOT_SUPPORTED|JWKS_NO_MATCHING_KEY|JWKS_MULTIPLE)/;

export const readToken = async (token) => {
  const site = new URL(process.env.BETTER_AUTH_URL).origin;
  keys ??= createRemoteJWKSet(new URL("/api/auth/jwks", site));

  try {
    const { payload } = await jwtVerify(token, keys, {
      issuer: site,
      audience: site,
      algorithms: ["EdDSA"],
    });
    return payload;
  } catch (error) {
    if (BAD_TOKEN.test(error.code)) throw new AppError("Please log in again", 401);
    console.error("Cannot read the public keys of the website:", error.message);
    throw new AppError("The login service is not reachable", 503);
  }
};
