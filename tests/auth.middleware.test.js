import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";

process.env.notes_jwt_private_key = process.env.notes_jwt_private_key || "test-jwt-secret";

const { default: verifyToken } = await import("../middleware/auth.js");

function createMockRes() {
  const res = {
    locals: {},
    statusCode: 200,
    redirectedTo: null,
    clearedCookies: [],
    jsonBody: null,
    redirect(code, url) {
      this.statusCode = code;
      this.redirectedTo = url;
      return this;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.jsonBody = body;
      return this;
    },
    clearCookie(name) {
      this.clearedCookies.push(name);
      return this;
    },
  };
  return res;
}

test("verifyToken redirects to /login when jwt cookie is missing on page route", () => {
  const req = { cookies: {}, originalUrl: "/films/all", xhr: false };
  const res = createMockRes();
  let nextCalled = false;

  verifyToken(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 302);
  assert.equal(res.redirectedTo, "/login");
});

test("verifyToken returns 401 JSON when jwt cookie is missing on /api route", () => {
  const req = { cookies: {}, originalUrl: "/api/v1/movies", xhr: false };
  const res = createMockRes();
  let nextCalled = false;

  verifyToken(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.jsonBody, { error: "Authentication required" });
});

test("verifyToken clears cookie and redirects on invalid jwt for page route", () => {
  const req = { cookies: { jwt: "invalid.token.here" }, originalUrl: "/persons", xhr: false };
  const res = createMockRes();
  let nextCalled = false;

  verifyToken(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.deepEqual(res.clearedCookies, ["jwt"]);
  assert.equal(res.statusCode, 302);
  assert.equal(res.redirectedTo, "/login");
});

test("verifyToken clears cookie and returns 401 JSON on invalid jwt for /api route", () => {
  const req = { cookies: { jwt: "invalid.token.here" }, originalUrl: "/api/v1/persons", xhr: false };
  const res = createMockRes();
  let nextCalled = false;

  verifyToken(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.deepEqual(res.clearedCookies, ["jwt"]);
  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.jsonBody, { error: "Invalid or expired token" });
});

test("verifyToken sets res.locals.user and calls next on valid jwt", () => {
  const token = jwt.sign(
    { _id: "user123", email: "test@example.com", isAdmin: false },
    process.env.notes_jwt_private_key
  );
  const req = { cookies: { jwt: token }, originalUrl: "/films/all", xhr: false };
  const res = createMockRes();
  let nextCalled = false;

  verifyToken(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(res.locals.user.email, "test@example.com");
  assert.equal(res.locals.user._id, "user123");
});
