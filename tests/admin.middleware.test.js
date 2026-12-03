import test from "node:test";
import assert from "node:assert/strict";

import adminOnly from "../middleware/admin.js";

function createMockRes(user) {
  return {
    locals: { user },
    statusCode: 200,
    renderedView: null,
    renderedData: null,
    jsonBody: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    render(view, data) {
      this.renderedView = view;
      this.renderedData = data;
      return this;
    },
    json(body) {
      this.jsonBody = body;
      return this;
    },
  };
}

test("adminOnly blocks non-admin users on page routes with 403", () => {
  const req = { originalUrl: "/list-users", xhr: false };
  const res = createMockRes({ _id: "1", isAdmin: false });
  let nextCalled = false;

  adminOnly(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 403);
  assert.equal(res.renderedView, "auth/error");
  assert.deepEqual(res.renderedData, { code: 403 });
});

test("adminOnly blocks non-admin users on API routes with 403 JSON", () => {
  const req = { originalUrl: "/api/v1/admin", xhr: false };
  const res = createMockRes({ _id: "1", isAdmin: false });
  let nextCalled = false;

  adminOnly(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 403);
  assert.deepEqual(res.jsonBody, { error: "Forbidden" });
});

test("adminOnly allows admin users through", () => {
  const req = { originalUrl: "/list-users", xhr: false };
  const res = createMockRes({ _id: "1", isAdmin: true });
  let nextCalled = false;

  adminOnly(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
});
