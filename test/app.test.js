import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";
import app from "../src/app.js";

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("GET / returns the health response", async () => {
  const response = await fetch(baseUrl);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    success: true,
    message: "hello world",
  });
});

test("unknown routes return 404", async () => {
  const response = await fetch(`${baseUrl}/not-found`);

  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), {
    success: false,
    message: "Route not found",
  });
});

test("registration rejects invalid input before database access", async () => {
  const response = await fetch(`${baseUrl}/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "not-an-email" }),
  });

  assert.equal(response.status, 400);
  const body = await response.json();
  assert.equal(body.success, false);
  assert.equal(body.message, "Request validation failed");
  assert.ok(body.errors.length > 0);
});


const sendJson = (path, method, body) =>
  fetch(baseUrl + path, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

test("category creation rejects a missing name", async () => {
  const response = await sendJson("/categories", "POST", {});

  assert.equal(response.status, 400);
  assert.equal((await response.json()).message, "Request validation failed");
});

test("category update rejects an empty body", async () => {
  const response = await sendJson("/categories/abc", "PATCH", {});

  assert.equal(response.status, 400);
});

test("category lookup rejects a malformed id", async () => {
  const response = await fetch(`${baseUrl}/categories/not-an-id`);

  assert.equal(response.status, 400);
  assert.equal((await response.json()).message, "Invalid category id");
});
