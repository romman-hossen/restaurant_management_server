import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";
import jwt from "jsonwebtoken";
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

test("admin routes refuse a visitor", async () => {
  const routes = [
    ["POST", "/categories"],
    ["PATCH", "/categories/abc"],
    ["DELETE", "/categories/abc"],
    ["POST", "/menu"],
    ["PATCH", "/menu/abc"],
    ["DELETE", "/menu/abc"],
    ["GET", "/orders"],
    ["PATCH", "/orders/abc/status"],
    ["PATCH", "/orders/abc/payment"],
    ["DELETE", "/orders/abc"],
    ["GET", "/reservations"],
    ["PATCH", "/reservations/abc"],
    ["DELETE", "/reservations/abc"],
    ["GET", "/customers"],
    ["POST", "/customers"],
    ["PATCH", "/customers/abc"],
    ["DELETE", "/customers/abc"],
    ["POST", "/customers/abc/password"],
    ["GET", "/messages"],
    ["PATCH", "/messages/abc"],
    ["DELETE", "/messages/abc"],
    ["GET", "/stats"],
    ["GET", "/alerts"],
    ["GET", "/audit-logs"],
    ["GET", "/audit-logs/users"],
    ["PATCH", "/settings"],
  ];

  for (const [method, path] of routes) {
    const response = await fetch(baseUrl + path, { method });
    assert.equal(response.status, 401, `${method} ${path}`);
  }
});

test("customer routes ask for a login", async () => {
  const routes = [
    ["POST", "/orders"],
    ["GET", "/orders/mine"],
    ["PUT", "/menu/abc/rating"],
    ["POST", "/reservations"],
    ["GET", "/reservations/mine"],
    ["PATCH", "/reservations/abc/cancel"],
    ["GET", "/auth/me"],
    ["POST", "/auth/logout"],
  ];

  for (const [method, path] of routes) {
    const response = await fetch(baseUrl + path, { method });
    assert.equal(response.status, 401, `${method} ${path}`);
  }
});

test("a token signed with another secret is refused", async () => {
  process.env.JWT_SECRET = "test-secret";
  const token = jwt.sign({}, "someone-else", { subject: "a".repeat(24), expiresIn: "1h" });
  const response = await fetch(`${baseUrl}/stats`, {
    headers: { authorization: `Bearer ${token}` },
  });

  assert.equal(response.status, 401);
});

test("category lookup rejects a malformed id", async () => {
  const response = await fetch(`${baseUrl}/categories/not-an-id`);

  assert.equal(response.status, 400);
  assert.equal((await response.json()).message, "Invalid category id");
});

test("lists reject a bad filter", async () => {
  for (const path of ["/menu?limit=0", "/menu?category=x", "/categories?status=maybe"]) {
    assert.equal((await fetch(baseUrl + path)).status, 400, path);
  }
});

test("the contact form rejects an empty message", async () => {
  const response = await sendJson("/messages", "POST", { name: "Rahim" });

  assert.equal(response.status, 400);
});
