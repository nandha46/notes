import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";

process.env.NODE_ENV = "test";
process.env.notes_jwt_private_key = process.env.notes_jwt_private_key || "test-jwt-secret";

const { default: authRoutes } = await import("../routes/auth.js");
const { default: apiRoutes } = await import("../routes/api.js");
const { default: moviesRoutes } = await import("../routes/movies.js");
const { default: personsRoutes } = await import("../routes/persons.js");
const { default: usersRoutes } = await import("../routes/users.js");
const { default: errorMiddleware } = await import("../middleware/error.js");

function createTestServer() {
  const app = express();
  app.set("view engine", "ejs");
  app.set("views", "./views");
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  app.use("/", authRoutes);
  app.use("/films", moviesRoutes);
  app.use("/", personsRoutes);
  app.use("/", usersRoutes);
  app.use("/api", apiRoutes);
  app.use(errorMiddleware);

  return new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test("HTTP integration tests for auth, API protection, admin guard, and 404 handling", async (t) => {
  const { server, baseUrl } = await createTestServer();
  t.after(() => server.close());

  const userToken = jwt.sign(
    { _id: "507f1f77bcf86cd799439011", email: "user@example.com", isAdmin: false, name: "User" },
    process.env.notes_jwt_private_key
  );

  // 1. Login page renders
  const loginRes = await fetch(`${baseUrl}/login`);
  assert.equal(loginRes.status, 200);
  const loginHtml = await loginRes.text();
  assert.match(loginHtml, /<form/i);

  // 2. Unauthenticated page route redirects to /login
  const unauthPage = await fetch(`${baseUrl}/films/all`, { redirect: "manual" });
  assert.equal(unauthPage.status, 302);
  assert.equal(unauthPage.headers.get("location"), "/login");

  // 3. Unauthenticated API route returns 401 JSON
  const unauthApi = await fetch(`${baseUrl}/api/v1/movies`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({}),
  });
  assert.equal(unauthApi.status, 401);
  assert.deepEqual(await unauthApi.json(), { error: "Authentication required" });

  // 4. Non-admin accessing /list-users gets 403
  const forbiddenRes = await fetch(`${baseUrl}/list-users`, {
    headers: { cookie: `jwt=${userToken}` },
  });
  assert.equal(forbiddenRes.status, 403);
  const forbiddenHtml = await forbiddenRes.text();
  assert.match(forbiddenHtml, /403/);

  // 5. Invalid ObjectId on /films/:id returns 404
  const badFilmRes = await fetch(`${baseUrl}/films/not-a-valid-id`, {
    headers: { cookie: `jwt=${userToken}` },
  });
  assert.equal(badFilmRes.status, 404);

  // 6. Invalid ObjectId on /persons/:id returns 404
  const badPersonRes = await fetch(`${baseUrl}/persons/not-a-valid-id`, {
    headers: { cookie: `jwt=${userToken}` },
  });
  assert.equal(badPersonRes.status, 404);

  // 7. Logout clears jwt cookie and redirects to /login
  const logoutRes = await fetch(`${baseUrl}/logout`, { redirect: "manual" });
  assert.equal(logoutRes.status, 302);
  assert.equal(logoutRes.headers.get("location"), "/login");
  assert.match(logoutRes.headers.get("set-cookie") || "", /jwt=;/);
});
