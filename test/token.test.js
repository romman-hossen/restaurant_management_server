import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { after, before, test } from "node:test";
import { exportJWK, generateKeyPair, SignJWT } from "jose-cjs";
import { readToken } from "../src/common/token.js";

// A small stand-in for the website: it only shows its public key
let site;
let server;
let ours;
let theirs;

before(async () => {
  ours = await generateKeyPair("EdDSA");
  theirs = await generateKeyPair("EdDSA");
  const key = { ...(await exportJWK(ours.publicKey)), kid: "1", alg: "EdDSA" };

  server = createServer((req, res) => res.end(JSON.stringify({ keys: [key] })));
  server.listen(0);
  await once(server, "listening");
  site = `http://localhost:${server.address().port}`;
  process.env.BETTER_AUTH_URL = `${site}/`;
});

after(() => server.close());

const makeToken = ({ key = ours.privateKey, from = site, to = site, until = "5m" } = {}) =>
  new SignJWT({ sid: "session" })
    .setProtectedHeader({ alg: "EdDSA", kid: "1" })
    .setSubject("user")
    .setIssuer(from)
    .setAudience(to)
    .setExpirationTime(until)
    .sign(key);

const refused = (token) => assert.rejects(readToken(token), { statusCode: 401 });

test("a token of the website tells who the user is", async () => {
  const { sub, sid } = await readToken(await makeToken());
  assert.deepEqual([sub, sid], ["user", "session"]);
});

test("a token signed by somebody else is refused", async () => {
  await refused(await makeToken({ key: theirs.privateKey }));
});

test("an old token is refused", async () => {
  await refused(await makeToken({ until: new Date(Date.now() - 60_000) }));
});

test("a token of or for another website is refused", async () => {
  await refused(await makeToken({ from: "https://example.com" }));
  await refused(await makeToken({ to: "https://example.com" }));
});

test("a token without a signature, or plain nonsense, is refused", async () => {
  const part = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  await refused(`${part({ alg: "none" })}.${part({ sub: "user", iss: site, aud: site })}.`);
  await refused("nonsense");
});
