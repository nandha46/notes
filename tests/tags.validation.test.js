import test from "node:test";
import assert from "node:assert/strict";

process.env.notes_jwt_private_key = process.env.notes_jwt_private_key || "test-jwt-secret";

const { validateTag } = await import("../routes/tags.js");

test("validateTag trims and accepts valid tag names", () => {
  const { error, value } = validateTag({ name: "  Sci-Fi  " });
  assert.equal(error, undefined);
  assert.equal(value.name, "Sci-Fi");
});

test("validateTag rejects empty or overly long tag names", () => {
  const emptyResult = validateTag({ name: "   " });
  assert.ok(emptyResult.error);

  const longResult = validateTag({ name: "a".repeat(51) });
  assert.ok(longResult.error);
});
