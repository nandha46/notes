import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";

process.env.notes_jwt_private_key = process.env.notes_jwt_private_key || "test-jwt-secret";

const { default: UserExport } = await import("../models/user.js");
const { User, validateUser } = UserExport;

test("validateUser accepts valid user payload", () => {
  const { error } = validateUser({
    name: "Alice",
    email: "alice@example.com",
    password: "password123",
  });
  assert.equal(error, undefined);
});

test("validateUser rejects short password and invalid email", () => {
  const shortPass = validateUser({
    name: "Alice",
    email: "alice@example.com",
    password: "123",
  });
  assert.ok(shortPass.error);

  const badEmail = validateUser({
    name: "Alice",
    email: "not-an-email",
    password: "password123",
  });
  assert.ok(badEmail.error);
});

test("User.generateAuthToken returns a verifiable JWT with user claims", () => {
  const user = new User({
    name: "Alice",
    email: "alice@example.com",
    password: "hashedpassword",
    isAdmin: true,
  });

  const token = user.generateAuthToken();
  const decoded = jwt.verify(token, process.env.notes_jwt_private_key);

  assert.equal(decoded.email, "alice@example.com");
  assert.equal(decoded.name, "Alice");
  assert.equal(decoded.isAdmin, true);
  assert.ok(decoded.exp > decoded.iat);
});
