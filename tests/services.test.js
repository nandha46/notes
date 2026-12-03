import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";

import fileExists from "../services/file_service.js";
import delay from "../services/delay_service.js";

test("fileExists returns true for existing file and false for missing file", async () => {
  const existing = await fileExists(path.resolve("package.json"));
  const missing = await fileExists(path.resolve("does-not-exist-12345.txt"));

  assert.equal(existing, true);
  assert.equal(missing, false);
});

test("delay resolves after at least the requested duration", async () => {
  const start = Date.now();
  await delay(25);
  const elapsed = Date.now() - start;

  assert.ok(elapsed >= 15);
});
